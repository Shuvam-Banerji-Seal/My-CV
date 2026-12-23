import * as THREE from 'three';
import { moleculeGeometry } from './molecules.js';

const SKY_RADIUS = 900;

/**
 * A pale, lab-bright sky. The gradient is computed against the traveller's
 * local "up", not the world's, so on a planet you can drive all the way round,
 * the horizon always sits where your eyes expect it.
 *
 * Far out, a few large molecules drift: the same models that mark the
 * beacons, at a scale that reads as weather.
 */
export class Sky {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'sky';

    this.uniforms = {
      uUp: { value: new THREE.Vector3(0, 1, 0) },
      uSun: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() },
      uHorizon: { value: new THREE.Color('#edf2f6') },
      uZenith: { value: new THREE.Color('#8ea8c6') },
      uGround: { value: new THREE.Color('#c3ccd6') }
    };

    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          vec4 p = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * p;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uUp;
        uniform vec3 uSun;
        uniform vec3 uHorizon;
        uniform vec3 uZenith;
        uniform vec3 uGround;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float h = dot(d, uUp);
          vec3 sky = mix(uHorizon, uZenith, pow(clamp(h, 0.0, 1.0), 0.55));
          sky = mix(sky, uGround, smoothstep(0.0, -0.35, h));
          float sun = max(dot(d, uSun), 0.0);
          sky += vec3(1.0, 0.96, 0.88) * (pow(sun, 900.0) * 1.4 + pow(sun, 24.0) * 0.12);
          gl_FragColor = vec4(sky, 1.0);
        }
      `
    });

    this.dome = new THREE.Mesh(new THREE.SphereGeometry(SKY_RADIUS, 48, 24), material);
    this.dome.name = 'sky-dome';
    this.dome.renderOrder = -1;
    this.dome.frustumCulled = false;
    this.group.add(this.dome);

    this.#addDistantMolecules();
  }

  #addDistantMolecules() {
    const material = new THREE.MeshStandardMaterial({
      color: '#b9c6d4',
      roughness: 0.9,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      fog: false
    });
    this.drifters = [];
    const names = ['benzene', 'helix', 'lattice', 'octahedron', 'benzene', 'helix', 'tetrahedron', 'water'];
    names.forEach((name, i) => {
      const { balls, sticks } = moleculeGeometry(name);
      const group = new THREE.Group();
      group.add(new THREE.Mesh(balls, material), new THREE.Mesh(sticks, material));
      // Deterministic spread on a shell well outside the planet.
      const theta = i * 2.399963; // golden angle
      const y = 1 - (2 * (i + 0.5)) / names.length;
      const r = Math.sqrt(1 - y * y);
      const dir = new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r);
      group.position.copy(dir).multiplyScalar(420 + (i % 3) * 60);
      group.scale.setScalar(16 + (i % 4) * 5);
      group.rotation.set(i * 0.7, i * 1.3, i * 0.4);
      this.drifters.push({ group, spin: 0.02 + (i % 3) * 0.012 });
      this.group.add(group);
    });
  }

  /**
   * @param {THREE.Vector3} up the traveller's local up (unit)
   * @param {THREE.Vector3} sun direction toward the sun (unit)
   */
  update(time, up, sun, cameraPosition) {
    this.uniforms.uUp.value.copy(up);
    this.uniforms.uSun.value.copy(sun);
    this.dome.position.copy(cameraPosition);
    for (const d of this.drifters) d.group.rotation.y = time * d.spin;
  }
}
