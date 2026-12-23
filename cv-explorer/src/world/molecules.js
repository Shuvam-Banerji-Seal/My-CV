import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { c60 } from '../game/c60.js';

/**
 * Ball-and-stick models, one per district, floated over every beacon:
 *
 *   research     a double helix (the RNA in the thesis)
 *   papers       benzene
 *   software     a body-centred cubic unit cell
 *   honours      methane, a tetrahedron
 *   education    water
 *   community    sulfur hexafluoride, an octahedron
 *
 * Each model is returned as two merged geometries, `balls` (vertex-coloured:
 * white where the district colour should show, pale grey for hydrogen-like
 * end atoms) and `sticks`, so one InstancedMesh per part draws every copy.
 */

const MAIN = new THREE.Color(1, 1, 1);
const END = new THREE.Color('#c9d2dc');

function ball(position, radius, color) {
  const g = new THREE.SphereGeometry(radius, 20, 14);
  g.translate(position.x, position.y, position.z);
  const colors = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < colors.length; i += 3) {
    colors[i] = color.r;
    colors[i + 1] = color.g;
    colors[i + 2] = color.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

function stick(a, b, radius = 0.09) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const length = dir.length();
  const g = new THREE.CylinderGeometry(radius, radius, length, 10, 1, true);
  g.translate(0, length / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  g.applyQuaternion(q);
  g.translate(a.x, a.y, a.z);
  return g;
}

const v = (x, y, z) => new THREE.Vector3(x, y, z);

function helix() {
  const balls = [];
  const sticks = [];
  const turns = 1.25;
  const steps = 9;
  const height = 2.6;
  const r = 0.62;
  let prevA = null;
  let prevB = null;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const angle = t * turns * Math.PI * 2;
    const y = (t - 0.5) * height;
    const a = v(Math.cos(angle) * r, y, Math.sin(angle) * r);
    const b = v(Math.cos(angle + Math.PI) * r, y, Math.sin(angle + Math.PI) * r);
    balls.push(ball(a, 0.2, MAIN), ball(b, 0.2, MAIN));
    if (i % 2 === 0) sticks.push(stick(a, b, 0.06));
    if (prevA) sticks.push(stick(prevA, a), stick(prevB, b));
    prevA = a;
    prevB = b;
  }
  return { balls, sticks };
}

function benzene() {
  const balls = [];
  const sticks = [];
  const ring = [];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    ring.push(v(Math.cos(angle) * 0.85, 0, Math.sin(angle) * 0.85));
  }
  ring.forEach((p, i) => {
    const h = p.clone().multiplyScalar(1.75);
    balls.push(ball(p, 0.27, MAIN), ball(h, 0.16, END));
    sticks.push(stick(p, ring[(i + 1) % 6], 0.08), stick(p, h, 0.07));
  });
  return { balls, sticks };
}

function lattice() {
  const balls = [];
  const sticks = [];
  const s = 0.82;
  const corners = [];
  for (const x of [-s, s]) for (const y of [-s, s]) for (const z of [-s, s]) corners.push(v(x, y, z));
  for (const c of corners) balls.push(ball(c, 0.2, END));
  balls.push(ball(v(0, 0, 0), 0.34, MAIN));
  for (let i = 0; i < corners.length; i++) {
    for (let j = i + 1; j < corners.length; j++) {
      if (Math.abs(corners[i].distanceTo(corners[j]) - 2 * s) < 1e-6) sticks.push(stick(corners[i], corners[j], 0.05));
    }
    sticks.push(stick(v(0, 0, 0), corners[i], 0.06));
  }
  return { balls, sticks };
}

function tetrahedron() {
  const balls = [ball(v(0, 0, 0), 0.36, MAIN)];
  const sticks = [];
  const d = 1.05;
  const ends = [v(1, 1, 1), v(1, -1, -1), v(-1, 1, -1), v(-1, -1, 1)].map((p) => p.normalize().multiplyScalar(d));
  for (const e of ends) {
    balls.push(ball(e, 0.2, END));
    sticks.push(stick(v(0, 0, 0), e, 0.08));
  }
  return { balls, sticks };
}

function water() {
  const half = (104.5 / 2) * (Math.PI / 180);
  const o = v(0, 0.2, 0);
  const h1 = v(Math.sin(half) * 1.05, 0.2 - Math.cos(half) * 1.05, 0);
  const h2 = v(-Math.sin(half) * 1.05, 0.2 - Math.cos(half) * 1.05, 0);
  return {
    balls: [ball(o, 0.42, MAIN), ball(h1, 0.24, END), ball(h2, 0.24, END)],
    sticks: [stick(o, h1, 0.09), stick(o, h2, 0.09)]
  };
}

function octahedron() {
  const balls = [ball(v(0, 0, 0), 0.36, MAIN)];
  const sticks = [];
  const d = 1.05;
  for (const e of [v(d, 0, 0), v(-d, 0, 0), v(0, d, 0), v(0, -d, 0), v(0, 0, d), v(0, 0, -d)]) {
    balls.push(ball(e, 0.19, END));
    sticks.push(stick(v(0, 0, 0), e, 0.07));
  }
  return { balls, sticks };
}

const BUILDERS = { helix, benzene, lattice, tetrahedron, water, octahedron };

/** Merged ball and stick geometries for a model name (see DISTRICTS[].model). */
export function moleculeGeometry(name) {
  const build = BUILDERS[name] ?? lattice;
  const { balls, sticks } = build();
  const merged = {
    balls: mergeGeometries(balls),
    sticks: mergeGeometries(sticks)
  };
  for (const g of [...balls, ...sticks]) g.dispose();
  return merged;
}

export const MODEL_NAMES = Object.keys(BUILDERS);

/**
 * A small C60 for the nanocar's wheels: pentagons dark, hexagons light, so it
 * reads as the molecule (and, inevitably, as a football).
 */
export function buckyballGeometry(radius = 1) {
  const { atoms, faces } = c60();
  const positions = [];
  const colors = [];
  const dark = new THREE.Color('#23272e');
  const light = new THREE.Color('#eef2f6');
  for (const face of faces) {
    const color = face.sides === 5 ? dark : light;
    const pts = face.atoms.map((i) => atoms[i]);
    for (let k = 1; k < pts.length - 1; k++) {
      for (const p of [pts[0], pts[k], pts[k + 1]]) {
        positions.push(p.x * radius, p.y * radius, p.z * radius);
        colors.push(color.r, color.g, color.b);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}
