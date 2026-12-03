import * as THREE from 'three';
import { slerpUnit } from '../game/sphere.js';
import { PLANET_RADIUS as R } from './constants.js';

const ORBIT_SPEED = 0.06;
const SWOOP_SECONDS = 2.6;

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Two camera modes and the one move between them.
 *
 *   orbit  the whole molecule turning slowly in view (the title screen)
 *   chase  behind and above the nanocar, with the car's "up" as the camera's
 *
 * `start()` swoops from the first to the second: the single orchestrated
 * motion in the experience. With reduced motion it cuts instead.
 */
export class CameraRig {
  constructor(camera) {
    this.camera = camera;
    this.mode = 'orbit';
    this.orbitAngle = 0;
    this.swoop = 1;
    this.yawOffset = 0;
    this.pitchOffset = 0;
    this.dragging = false;
    this.zoom = 1;
    this.snap = false;

    this.eye = new THREE.Vector3(0, 60, 190);
    this.target = new THREE.Vector3();
    this.up = new THREE.Vector3(0, 1, 0);
    this.fromEye = new THREE.Vector3();
    this.fromTarget = new THREE.Vector3();
    this.fromUp = new THREE.Vector3();
  }

  /** Distance at which the planet fills most of the narrower screen axis. */
  orbitDistance() {
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * this.camera.aspect);
    const fov = Math.min(vFov, hFov);
    return (R * 1.32) / Math.sin(fov / 2);
  }

  start(calm = false) {
    this.fromEye.copy(this.camera.position);
    this.fromTarget.copy(this.target);
    this.fromUp.copy(this.camera.up);
    this.mode = 'chase';
    this.swoop = calm ? 1 : 0;
    // Without a swoop, cut straight to the chase view: easing from the orbit
    // in a straight line would pass through the planet.
    this.snap = calm;
  }

  showOrbit() {
    this.mode = 'orbit';
  }

  #orbitPose(dt, eye, target, up, focusDir) {
    this.orbitAngle += dt * ORBIT_SPEED;
    const d = this.orbitDistance();
    // Circle around the focus (the car's spot) so the start is in view.
    const base = focusDir.clone();
    const side = new THREE.Vector3().crossVectors(base, new THREE.Vector3(0, 1, 0));
    if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
    side.normalize();
    const dir = base
      .multiplyScalar(Math.cos(this.orbitAngle * 0.5) * 0.6 + 0.4)
      .addScaledVector(side, Math.sin(this.orbitAngle))
      .add(new THREE.Vector3(0, 0.35, 0))
      .normalize();
    eye.copy(dir).multiplyScalar(d);
    target.set(0, 0, 0);
    up.set(0, 1, 0);
  }

  #chasePose(eye, target, up, rover) {
    const carUp = rover.pos;
    const back = rover.fwd.clone().negate();
    back.applyAxisAngle(carUp, this.yawOffset);
    const carPos = rover.worldPosition();
    const boost = rover.speedFraction;
    const distance = (11 + boost * 3.5) * this.zoom;
    const height = (4.6 + this.pitchOffset * 6) * this.zoom;
    eye.copy(carPos).addScaledVector(back, distance).addScaledVector(carUp, height);
    target.copy(carPos).addScaledVector(rover.fwd, 6).addScaledVector(carUp, 1.4);
    up.copy(carUp);
  }

  update(dt, rover, calm = false) {
    const eye = new THREE.Vector3();
    const target = new THREE.Vector3();
    const up = new THREE.Vector3();

    if (this.mode === 'orbit') {
      // The orbit is already smooth; snapping avoids easing through the planet.
      this.#orbitPose(calm ? 0 : dt, eye, target, up, rover.pos.clone());
      this.eye.copy(eye);
      this.target.copy(target);
      this.up.copy(up);
    } else {
      if (!this.dragging) {
        this.yawOffset *= Math.exp(-2.2 * dt);
        this.pitchOffset *= Math.exp(-2.2 * dt);
      }
      this.#chasePose(eye, target, up, rover);

      if (this.swoop < 1) {
        this.swoop = Math.min(1, this.swoop + dt / SWOOP_SECONDS);
        const t = easeInOut(this.swoop);
        // Interpolate direction and distance separately so the path arcs
        // around the planet instead of cutting through it.
        const fromLen = this.fromEye.length();
        const toLen = eye.length();
        const dir = slerpUnit(this.fromEye.clone().normalize(), eye.clone().normalize(), t);
        this.eye.copy(dir).multiplyScalar(THREE.MathUtils.lerp(fromLen, toLen, t));
        this.target.lerpVectors(this.fromTarget, target, t);
        this.up.lerpVectors(this.fromUp, up, t).normalize();
      } else if (this.snap) {
        this.snap = false;
        this.eye.copy(eye);
        this.target.copy(target);
        this.up.copy(up);
      } else {
        const k = 1 - Math.exp(-7 * dt);
        this.eye.lerp(eye, k);
        this.target.lerp(target, 1 - Math.exp(-10 * dt));
        this.up.lerp(up, k).normalize();
      }
    }

    this.camera.position.copy(this.eye);
    this.camera.up.copy(this.up);
    this.camera.lookAt(this.target);
    this.#frame();
  }

  /**
   * On wide screens the title card covers the left of the view, so shift the
   * molecule right while in orbit, and ease it back to centre during the swoop.
   */
  #frame() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const wide = w > 900 && w / h > 1.15;
    const portrait = h > w * 1.15;
    const weight = this.mode === 'orbit' ? 1 : 1 - easeInOut(this.swoop);
    const shiftX = wide ? 0.16 * w * weight : 0;
    // In portrait the card sits at the bottom: raise the molecule instead.
    const shiftY = portrait ? 0.24 * h * weight : 0;
    if (shiftX > 0.5 || shiftY > 0.5) this.camera.setViewOffset(w, h, -shiftX, shiftY, w, h);
    else if (this.camera.view?.enabled) this.camera.clearViewOffset();
  }

  get swooping() {
    return this.mode === 'chase' && this.swoop < 1;
  }
}
