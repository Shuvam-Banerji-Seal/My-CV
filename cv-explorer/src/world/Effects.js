import * as THREE from 'three';
import { PLANET_RADIUS as R } from './constants.js';

const BURST_PARTICLES = 48;
const BURST_LIFE = 1.3;

/** A soft round dot for the particles, built without a canvas. */
function dotTexture(size = 32) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - size / 2 + 0.5, y - size / 2 + 0.5) / (size / 2);
      const a = Math.round(255 * Math.max(0, Math.min(1, (1 - d) * 3)));
      data.set([255, 255, 255, a], (y * size + x) * 4);
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Short-lived feedback in the world: a burst of particles and an expanding
 * ring when a beacon is found. Bursts come from a small pool so finding many
 * beacons quickly allocates nothing.
 */
export class Effects {
  constructor() {
    this.dot = dotTexture();
    this.group = new THREE.Group();
    this.group.name = 'effects';
    this.bursts = [];
    for (let i = 0; i < 4; i++) this.bursts.push(this.#makeBurst());
  }

  #makeBurst() {
    const positions = new Float32Array(BURST_PARTICLES * 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const points = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        size: 0.75,
        map: this.dot,
        alphaTest: 0.02,
        transparent: true,
        depthWrite: false,
        opacity: 0,
        toneMapped: false
      })
    );
    points.frustumCulled = false;

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.15, 64),
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false
      })
    );

    this.group.add(points, ring);
    return {
      points,
      ring,
      velocities: new Float32Array(BURST_PARTICLES * 3),
      origin: new THREE.Vector3(),
      up: new THREE.Vector3(),
      age: Infinity
    };
  }

  /** Fire a burst at unit direction `dir` on the surface, in `color`. */
  burst(dir, color, calm = false) {
    const b = this.bursts.reduce((oldest, cur) => (cur.age > oldest.age ? cur : oldest));
    b.age = 0;
    b.up.copy(dir).normalize();
    b.origin.copy(b.up).multiplyScalar(R + 3.5);
    b.points.material.color.set(color);
    b.ring.material.color.set(color);

    const positions = b.points.geometry.attributes.position.array;
    const tangentA = new THREE.Vector3().crossVectors(b.up, new THREE.Vector3(0.3, 1, 0.1)).normalize();
    const tangentB = new THREE.Vector3().crossVectors(b.up, tangentA).normalize();
    const speed = calm ? 3 : 9;
    for (let i = 0; i < BURST_PARTICLES; i++) {
      const angle = (i / BURST_PARTICLES) * Math.PI * 2 + Math.random() * 0.3;
      const rise = 0.4 + Math.random() * 0.9;
      const v = tangentA
        .clone()
        .multiplyScalar(Math.cos(angle))
        .addScaledVector(tangentB, Math.sin(angle))
        .addScaledVector(b.up, rise)
        .multiplyScalar(speed * (0.6 + Math.random() * 0.5));
      b.velocities.set([v.x, v.y, v.z], i * 3);
      positions.set([b.origin.x, b.origin.y, b.origin.z], i * 3);
    }
    b.points.geometry.attributes.position.needsUpdate = true;

    b.ring.position.copy(b.up).multiplyScalar(R + 0.25);
    b.ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), b.up);
  }

  update(dt) {
    for (const b of this.bursts) {
      if (b.age > BURST_LIFE) {
        b.points.visible = false;
        b.ring.visible = false;
        continue;
      }
      b.age += dt;
      const t = Math.min(b.age / BURST_LIFE, 1);
      b.points.visible = true;
      b.ring.visible = true;

      const positions = b.points.geometry.attributes.position.array;
      for (let i = 0; i < BURST_PARTICLES; i++) {
        const k = i * 3;
        positions[k] += b.velocities[k] * dt;
        positions[k + 1] += b.velocities[k + 1] * dt;
        positions[k + 2] += b.velocities[k + 2] * dt;
        // Drag, and a gentle pull back toward the surface.
        b.velocities[k] = b.velocities[k] * 0.96 - b.up.x * 6 * dt;
        b.velocities[k + 1] = b.velocities[k + 1] * 0.96 - b.up.y * 6 * dt;
        b.velocities[k + 2] = b.velocities[k + 2] * 0.96 - b.up.z * 6 * dt;
      }
      b.points.geometry.attributes.position.needsUpdate = true;
      b.points.material.opacity = 1 - t;

      const s = 1 + t * 9;
      b.ring.scale.setScalar(s);
      b.ring.material.opacity = (1 - t) * 0.9;
    }
  }
}
