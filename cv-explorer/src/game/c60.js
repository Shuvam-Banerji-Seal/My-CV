import * as THREE from 'three';

/**
 * Buckminsterfullerene, C60: a truncated icosahedron.
 *
 * 60 carbon atoms, 90 bonds, 12 pentagonal and 20 hexagonal faces. The planet,
 * the car's wheels and the district layout are all built from this one
 * structure, so it is computed exactly rather than approximated.
 *
 * Coordinates (edge length 2) are the cyclic permutations of
 *   (0, ±1, ±3φ), (±1, ±(2+φ), ±2φ), (±φ, ±2, ±(2φ+1)).
 */

const PHI = (1 + Math.sqrt(5)) / 2;
const EDGE = 2;

function cyclic([x, y, z]) {
  return [
    [x, y, z],
    [y, z, x],
    [z, x, y]
  ];
}

function signs([x, y, z]) {
  const out = [];
  for (const sx of x === 0 ? [1] : [1, -1]) {
    for (const sy of y === 0 ? [1] : [1, -1]) {
      for (const sz of z === 0 ? [1] : [1, -1]) {
        out.push([x * sx, y * sy, z * sz]);
      }
    }
  }
  return out;
}

function buildVertices() {
  const bases = [
    [0, 1, 3 * PHI],
    [1, 2 + PHI, 2 * PHI],
    [PHI, 2, 2 * PHI + 1]
  ];
  const vertices = [];
  for (const base of bases) {
    for (const signed of signs(base)) {
      for (const [x, y, z] of cyclic(signed)) {
        vertices.push(new THREE.Vector3(x, y, z));
      }
    }
  }
  return vertices;
}

function buildEdges(vertices) {
  const edges = [];
  const neighbours = vertices.map(() => []);
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      if (Math.abs(vertices[i].distanceTo(vertices[j]) - EDGE) < 1e-6) {
        edges.push([i, j]);
        neighbours[i].push(j);
        neighbours[j].push(i);
      }
    }
  }
  return { edges, neighbours };
}

/**
 * Walk every face of the convex polyhedron: from directed edge u→v the next
 * vertex is the neighbour of v that turns left when seen from outside.
 */
function buildFaces(vertices, neighbours) {
  const faces = [];
  const seen = new Set();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();

  const next = (u, v) => {
    for (const w of neighbours[v]) {
      if (w === u) continue;
      a.subVectors(vertices[v], vertices[u]);
      b.subVectors(vertices[w], vertices[v]);
      if (a.cross(b).dot(vertices[v]) > 0) return w;
    }
    return -1;
  };

  for (let u = 0; u < vertices.length; u++) {
    for (const v of neighbours[u]) {
      const key = `${u}>${v}`;
      if (seen.has(key)) continue;
      const cycle = [u];
      let prev = u;
      let cur = v;
      let guard = 0;
      while (cur !== u && guard++ < 10) {
        seen.add(`${prev}>${cur}`);
        cycle.push(cur);
        const nxt = next(prev, cur);
        prev = cur;
        cur = nxt;
      }
      seen.add(`${prev}>${cur}`);
      faces.push(cycle);
    }
  }
  return faces;
}

let cached = null;

/**
 * Unit-sphere C60. `atoms` are unit vectors; `faces[i].center` is the unit
 * normal of face i; `faces[i].atoms` lists atom indices counter-clockwise seen
 * from outside; `faces[i].neighbours` lists faces sharing a bond with it.
 */
export function c60() {
  if (cached) return cached;

  const raw = buildVertices();
  const { edges, neighbours } = buildEdges(raw);
  const faceCycles = buildFaces(raw, neighbours);
  const atoms = raw.map((v) => v.clone().normalize());

  const faces = faceCycles.map((cycle, index) => {
    const center = new THREE.Vector3();
    for (const i of cycle) center.add(raw[i]);
    center.normalize();
    return {
      index,
      atoms: cycle,
      sides: cycle.length,
      center,
      neighbours: []
    };
  });

  // Faces are adjacent when they share a bond (two consecutive atoms).
  const edgeOwner = new Map();
  for (const face of faces) {
    const n = face.atoms.length;
    for (let k = 0; k < n; k++) {
      const i = face.atoms[k];
      const j = face.atoms[(k + 1) % n];
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      const other = edgeOwner.get(key);
      if (other === undefined) {
        edgeOwner.set(key, face.index);
      } else {
        face.neighbours.push(other);
        faces[other].neighbours.push(face.index);
      }
    }
  }

  cached = { atoms, edges, faces, neighbours };
  return cached;
}
