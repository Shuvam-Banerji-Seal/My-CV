import * as THREE from 'three';
import { advance, turn, reorthonormalize } from '../game/sphere.js';
import { buckyballGeometry } from './molecules.js';
import { PLANET_RADIUS as R } from './constants.js';

const WHEEL_RADIUS = 0.62;
const BODY_RADIUS = 1.7; // for collisions with atoms
const MAX_SPEED = 15;
const BOOST_SPEED = 26;
const REVERSE_SPEED = 6;
const TURN_RATE = 1.85;

/**
 * The nanocar. Real nanocars are single molecules that roll on fullerene
 * wheels; this one is a little larger, and drives on a fullerene.
 *
 * Built facing -Z with +Y up; `update` places it on the sphere using the
 * position/heading pair from `sphere.js`.
 */
export class Rover {
  constructor() {
    this.pos = new THREE.Vector3(0, 1, 0);
    this.fwd = new THREE.Vector3(0, 0, -1);
    this.speed = 0;
    this.lift = 0;
    this.roll = 0;
    this.pitch = 0;
    this.wheelSpin = 0;
    this.boosting = false;

    this.group = new THREE.Group();
    this.group.name = 'rover';
    this.body = new THREE.Group();
    this.group.add(this.body);
    this.#build();
  }

  #build() {
    const shell = new THREE.MeshPhysicalMaterial({
      color: '#f3f6f9',
      roughness: 0.25,
      clearcoat: 1,
      clearcoatRoughness: 0.12
    });
    const trim = new THREE.MeshStandardMaterial({ color: '#2a2f37', roughness: 0.5 });

    // Chassis: a rounded capsule along the direction of travel.
    const chassis = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.9, 8, 20), shell);
    chassis.rotation.x = Math.PI / 2;
    chassis.position.y = 0.95;
    chassis.castShadow = true;
    this.body.add(chassis);

    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshPhysicalMaterial({
        color: '#7fb2e5',
        roughness: 0.05,
        metalness: 0.1,
        transmission: 0,
        clearcoat: 1,
        transparent: true,
        opacity: 0.85
      })
    );
    canopy.scale.set(1, 0.9, 1.5);
    canopy.position.set(0, 1.4, -0.15);
    this.body.add(canopy);

    // Two axles, each a rigid rod, the way molecular nanocars are drawn.
    for (const z of [-1.05, 1.05]) {
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.6, 10), trim);
      axle.rotation.z = Math.PI / 2;
      axle.position.set(0, WHEEL_RADIUS, z);
      this.body.add(axle);
    }

    const wheelMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, flatShading: true });
    const wheelGeometry = buckyballGeometry(WHEEL_RADIUS);
    this.wheels = [];
    for (const x of [-1.3, 1.3]) {
      for (const z of [-1.05, 1.05]) {
        const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
        wheel.position.set(x, WHEEL_RADIUS, z);
        wheel.castShadow = true;
        this.wheels.push(wheel);
        this.body.add(wheel);
      }
    }

    // Antenna with a bead that takes the colour of the current target.
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 6), trim);
    mast.position.set(0.32, 1.85, 0.75);
    this.body.add(mast);
    this.beadMaterial = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.6 });
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), this.beadMaterial);
    bead.position.set(0.32, 2.32, 0.75);
    this.body.add(bead);

    // Thruster glow, visible while boosting.
    this.flameMaterial = new THREE.MeshBasicMaterial({
      color: '#ffb35c',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false
    });
    this.flame = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.4, 14, 1, true), this.flameMaterial);
    this.flame.rotation.x = Math.PI / 2; // tip points backward (+Z)
    this.flame.position.set(0, 0.95, 2.1);
    this.body.add(this.flame);
  }

  place(pos, fwd) {
    this.pos.copy(pos).normalize();
    this.fwd.copy(fwd);
    reorthonormalize(this.pos, this.fwd);
    this.speed = 0;
  }

  setBeadColor(color) {
    this.beadMaterial.color.set(color);
    this.beadMaterial.emissive.set(color);
  }

  /** Unit vector to the car's right on the surface. */
  get right() {
    return new THREE.Vector3().crossVectors(this.fwd, this.pos).normalize();
  }

  /** World-space point on the car's roof, used by the camera. */
  worldPosition(out = new THREE.Vector3()) {
    return out.copy(this.pos).multiplyScalar(R + this.lift + WHEEL_RADIUS * 0.2);
  }

  /**
   * @param {number} dt seconds
   * @param {{throttle: number, steer: number, boost: boolean}} input each in [-1, 1]
   * @param {import('./Planet.js').Planet} planet
   */
  update(dt, input, planet) {
    const { throttle, steer, boost } = input;
    this.boosting = boost && throttle > 0.1;

    const top = throttle >= 0 ? (this.boosting ? BOOST_SPEED : MAX_SPEED) : REVERSE_SPEED;
    const target = throttle * top;
    const braking = Math.sign(target) !== Math.sign(this.speed) || Math.abs(target) < Math.abs(this.speed);
    const rate = braking ? (throttle === 0 ? 1.6 : 4.5) : this.boosting ? 1.4 : 2.1;
    const previous = this.speed;
    this.speed += (target - this.speed) * (1 - Math.exp(-rate * dt));
    if (Math.abs(this.speed) < 0.02 && throttle === 0) this.speed = 0;

    const grip = THREE.MathUtils.clamp(Math.abs(this.speed) / 5, 0.35, 1);
    const direction = this.speed < -0.05 ? -1 : 1;
    turn(this.pos, this.fwd, steer * TURN_RATE * grip * direction * dt);
    advance(this.pos, this.fwd, (this.speed * dt) / R);

    const hit = planet.collide(this.pos, BODY_RADIUS);
    if (hit) {
      // Lose the part of the velocity pointing into the atom.
      const into = -this.fwd.dot(hit);
      if (into > 0) this.speed *= 1 - 0.8 * into;
      reorthonormalize(this.pos, this.fwd);
    }

    const lift = planet.surfaceLift(this.pos);
    this.lift += (lift - this.lift) * (1 - Math.exp(-14 * dt));

    const accel = (this.speed - previous) / Math.max(dt, 1e-4);
    this.roll += (-steer * (this.speed / BOOST_SPEED) * 0.22 - this.roll) * (1 - Math.exp(-6 * dt));
    this.pitch += (THREE.MathUtils.clamp(-accel * 0.006, -0.08, 0.08) - this.pitch) * (1 - Math.exp(-5 * dt));
    this.wheelSpin += (this.speed * dt) / WHEEL_RADIUS;

    this.#pose(dt);
  }

  #pose(dt) {
    const up = this.pos;
    const back = this.fwd.clone().negate();
    const right = new THREE.Vector3().crossVectors(up, back);
    const basis = new THREE.Matrix4().makeBasis(right, up, back);
    this.group.quaternion.setFromRotationMatrix(basis);
    this.group.position.copy(up).multiplyScalar(R + this.lift);

    this.body.rotation.set(this.pitch, 0, this.roll);
    for (const wheel of this.wheels) wheel.rotation.x = -this.wheelSpin;

    const flameTarget = this.boosting ? 0.85 : 0;
    this.flameMaterial.opacity += (flameTarget - this.flameMaterial.opacity) * (1 - Math.exp(-10 * dt));
    this.flame.scale.set(1, 0.7 + Math.random() * 0.5, 1);
  }

  get speedFraction() {
    return Math.abs(this.speed) / BOOST_SPEED;
  }
}

export const ROVER = { WHEEL_RADIUS, BODY_RADIUS, MAX_SPEED, BOOST_SPEED };
