/**
 * The planet is a real C60 molecule and the car moves on a real sphere, so
 * these tests pin the chemistry and the maths rather than the pixels.
 */
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { c60 } from '../src/game/c60.js';
import {
  advance,
  turn,
  angularDistance,
  bearing,
  slerpUnit,
  distanceToArc,
  tangentToward
} from '../src/game/sphere.js';

describe('C60 structure', () => {
  const { atoms, edges, faces, neighbours } = c60();

  it('has 60 atoms, 90 bonds and 32 faces', () => {
    expect(atoms).toHaveLength(60);
    expect(edges).toHaveLength(90);
    expect(faces).toHaveLength(32);
  });

  it('has 12 pentagons and 20 hexagons', () => {
    expect(faces.filter((f) => f.sides === 5)).toHaveLength(12);
    expect(faces.filter((f) => f.sides === 6)).toHaveLength(20);
  });

  it('gives every atom three bonds and puts every atom on the unit sphere', () => {
    for (const n of neighbours) expect(n).toHaveLength(3);
    for (const a of atoms) expect(a.length()).toBeCloseTo(1, 9);
  });

  it('isolates pentagons: no two pentagons share a bond', () => {
    for (const f of faces) {
      if (f.sides !== 5) continue;
      for (const n of f.neighbours) expect(faces[n].sides).toBe(6);
    }
  });

  it('gives each face as many neighbouring faces as it has sides', () => {
    for (const f of faces) expect(f.neighbours).toHaveLength(f.sides);
  });

  it('winds every face counter-clockwise seen from outside', () => {
    for (const f of faces) {
      const [a, b, c] = f.atoms.slice(0, 3).map((i) => atoms[i]);
      const normal = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, b));
      expect(normal.dot(f.center)).toBeGreaterThan(0);
    }
  });
});

describe('sphere motion', () => {
  const start = () => ({ pos: new THREE.Vector3(0, 1, 0), fwd: new THREE.Vector3(0, 0, -1) });

  it('keeps position and heading unit length and orthogonal over a long drive', () => {
    const { pos, fwd } = start();
    for (let i = 0; i < 5000; i++) {
      advance(pos, fwd, 0.013);
      turn(pos, fwd, Math.sin(i * 0.01) * 0.02);
    }
    expect(pos.length()).toBeCloseTo(1, 9);
    expect(fwd.length()).toBeCloseTo(1, 9);
    expect(pos.dot(fwd)).toBeCloseTo(0, 9);
  });

  it('travels exactly the requested arc', () => {
    const { pos, fwd } = start();
    const origin = pos.clone();
    advance(pos, fwd, 0.7);
    expect(angularDistance(origin, pos)).toBeCloseTo(0.7, 9);
  });

  it('comes back to the start after a full great circle', () => {
    const { pos, fwd } = start();
    for (let i = 0; i < 100; i++) advance(pos, fwd, (2 * Math.PI) / 100);
    expect(pos.distanceTo(new THREE.Vector3(0, 1, 0))).toBeLessThan(1e-9);
  });

  it('turns left for a positive angle', () => {
    const { pos, fwd } = start();
    turn(pos, fwd, 0.3);
    // Heading -Z with +Y up: left is -X.
    expect(fwd.x).toBeLessThan(0);
  });

  it('reports bearing: ahead is 0, left is positive, behind is ±π', () => {
    const { pos, fwd } = start();
    expect(bearing(pos, fwd, new THREE.Vector3(0, 0.8, -0.6))).toBeCloseTo(0, 9);
    expect(bearing(pos, fwd, new THREE.Vector3(-0.6, 0.8, 0))).toBeCloseTo(Math.PI / 2, 9);
    expect(Math.abs(bearing(pos, fwd, new THREE.Vector3(0, 0.8, 0.6)))).toBeCloseTo(Math.PI, 9);
  });

  it('agrees with itself: steering by the bearing points straight at the target', () => {
    const pos = new THREE.Vector3(0.3, 0.9, 0.1).normalize();
    const fwd = tangentToward(pos, new THREE.Vector3(1, 0, 0));
    const target = new THREE.Vector3(-0.4, 0.2, -0.9).normalize();
    turn(pos, fwd, bearing(pos, fwd, target));
    expect(bearing(pos, fwd, target)).toBeCloseTo(0, 9);
  });

  it('slerps along the great circle', () => {
    const a = new THREE.Vector3(1, 0, 0);
    const b = new THREE.Vector3(0, 1, 0);
    const mid = slerpUnit(a, b, 0.5);
    expect(mid.x).toBeCloseTo(Math.SQRT1_2, 9);
    expect(mid.y).toBeCloseTo(Math.SQRT1_2, 9);
  });

  it('measures distance to an arc, including beyond its ends', () => {
    const a = new THREE.Vector3(1, 0, 0);
    const b = new THREE.Vector3(0, 1, 0);
    const above = new THREE.Vector3(1, 1, 0.2).normalize();
    expect(distanceToArc(above, a, b)).toBeCloseTo(Math.asin(above.z), 9);
    const beyond = new THREE.Vector3(1, -1, 0).normalize();
    expect(distanceToArc(beyond, a, b)).toBeCloseTo(Math.PI / 4, 9);
  });
});
