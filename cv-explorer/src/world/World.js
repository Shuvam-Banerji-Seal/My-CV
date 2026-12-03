import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Planet } from './Planet.js';
import { Beacons } from './Beacons.js';
import { Rover } from './Rover.js';
import { Sky } from './Sky.js';
import { Effects } from './Effects.js';
import { CameraRig } from './CameraRig.js';
import { PLANET_RADIUS as R } from './constants.js';

const FOG_COLOR = new THREE.Color('#e4ebf1');

/**
 * Owns the renderer and every object in the scene. Knows nothing about the
 * DOM chrome or the game rules; `main.js` drives it.
 */
export class World {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {ReturnType<import('../game/layout.js').layoutPlanet>} layout
   * @param {{lowPower: boolean}} options
   */
  constructor(canvas, layout, { lowPower = false } = {}) {
    this.canvas = canvas;
    this.lowPower = lowPower;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = !lowPower;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = FOG_COLOR.clone();
    this.scene.fog = new THREE.FogExp2(FOG_COLOR.clone(), 0);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 2000);
    this.rig = new CameraRig(this.camera);

    this.sky = new Sky();
    this.planet = new Planet(layout.faceDistrict);
    this.beacons = new Beacons(layout.beacons);
    this.rover = new Rover();
    this.rover.place(layout.spawn.pos, layout.spawn.fwd);
    this.effects = new Effects();
    this.scene.add(this.sky.group, this.planet.group, this.beacons.group, this.rover.group, this.effects.group);

    this.#addLights();
    this.raycaster = new THREE.Raycaster();
    this.sunDir = new THREE.Vector3(0.5, 0.75, 0.4).normalize();
    this.resize();
  }

  #addLights() {
    this.hemi = new THREE.HemisphereLight('#e6eef6', '#39404a', 1.1);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight('#fff6ea', 2.4);
    this.sun.castShadow = !this.lowPower;
    this.sun.shadow.mapSize.set(2048, 2048);
    const s = this.sun.shadow.camera;
    s.left = -28;
    s.right = 28;
    s.top = 28;
    s.bottom = -28;
    s.near = 1;
    s.far = 160;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.04;
    this.scene.add(this.sun, this.sun.target);
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Keep the sun at a flattering angle relative to wherever the car is: high,
   * slightly ahead and to the left. On a planet you can circle in seconds a
   * fixed sun would leave half of it in night.
   */
  #updateSun() {
    const rover = this.rover;
    if (this.rig.mode === 'orbit' && !this.rig.swooping) {
      this.sunDir.set(0.5, 0.75, 0.4).normalize();
    } else {
      const want = rover.pos
        .clone()
        .multiplyScalar(0.8)
        .addScaledVector(rover.right, -0.42)
        .addScaledVector(rover.fwd, 0.3)
        .normalize();
      this.sunDir.lerp(want, 0.05).normalize();
    }
    const focus = this.rig.mode === 'orbit' ? new THREE.Vector3() : rover.worldPosition();
    this.sun.target.position.copy(focus);
    this.sun.position.copy(focus).addScaledVector(this.sunDir, 80);
  }

  /**
   * @param {number} dt seconds
   * @param {number} time seconds since start
   * @param {{input, focusIndex: number, calm: boolean, driving: boolean}} state
   */
  update(dt, time, { input, focusIndex, calm, driving }) {
    if (driving) this.rover.update(dt, input, this.planet);
    else this.rover.update(dt, { throttle: 0, steer: 0, boost: false }, this.planet);

    this.rig.update(dt, this.rover, calm);
    this.beacons.update(time, focusIndex, calm);
    this.effects.update(dt);
    this.#updateSun();

    // Fog only while driving: from orbit the whole molecule should be crisp.
    const height = this.camera.position.length() - R;
    this.scene.fog.density = THREE.MathUtils.clamp(0.0045 - height * 0.00004, 0, 0.0045);
    const skyUp = this.rig.mode === 'orbit' && !this.rig.swooping ? new THREE.Vector3(0, 1, 0) : this.camera.up;
    this.sky.update(time, skyUp, this.sunDir, this.camera.position);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  /** Beacon index under normalised device coordinates, or -1. */
  pick(ndc) {
    this.raycaster.setFromCamera(ndc, this.camera);
    return this.beacons.pick(this.raycaster);
  }

  /**
   * Screen position (CSS px) of a world point, plus whether it is in front of
   * the camera and not hidden behind the planet.
   */
  project(point) {
    const toPoint = point.clone().sub(this.camera.position);
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    const inFront = toPoint.dot(forward) > 0;

    // Behind the planet? Test the segment camera→point against the sphere.
    const o = this.camera.position;
    const d = toPoint.clone().normalize();
    const b = o.dot(d);
    const c = o.lengthSq() - R * R;
    const disc = b * b - c;
    let occluded = false;
    if (disc > 0) {
      const t = -b - Math.sqrt(disc);
      occluded = t > 0 && t < toPoint.length() - 1;
    }

    const ndc = point.clone().project(this.camera);
    return {
      x: (ndc.x * 0.5 + 0.5) * window.innerWidth,
      y: (-ndc.y * 0.5 + 0.5) * window.innerHeight,
      visible: inFront && !occluded && Math.abs(ndc.x) < 1.1 && Math.abs(ndc.y) < 1.1,
      distance: toPoint.length()
    };
  }
}
