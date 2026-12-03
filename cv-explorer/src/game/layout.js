import * as THREE from 'three';
import { c60 } from './c60.js';
import { DISTRICTS, districtForKind } from './districts.js';
import { angularDistance, slerpUnit, tangentToward } from './sphere.js';

/** Beacons per face: three fit a hexagon, two a pentagon. */
export function faceCapacity(face) {
  return face.sides === 6 ? 3 : 2;
}

/**
 * Directions (unit vectors) for `count` beacons on `face`, set halfway between
 * the face centre and alternate bond midpoints so they keep clear of the
 * carbon atoms at the corners.
 */
export function slotDirections(face, atoms, count) {
  if (count <= 1) return [face.center.clone()];
  const n = face.atoms.length;
  const step = count === 2 ? Math.floor(n / 2) : 2;
  const out = [];
  for (let k = 0; k < count; k++) {
    const i = (k * step) % n;
    const mid = atoms[face.atoms[i]].clone().add(atoms[face.atoms[(i + 1) % n]]).normalize();
    out.push(slerpUnit(face.center, mid, 0.5));
  }
  return out;
}

/** Spread seed faces over the sphere: farthest-point sampling over hexagons. */
function pickSeeds(faces, count) {
  const hexes = faces.filter((f) => f.sides === 6);
  let first = hexes[0];
  for (const f of hexes) if (f.center.y > first.center.y) first = f;
  const seeds = [first];
  while (seeds.length < count) {
    let best = null;
    let bestScore = -Infinity;
    for (const f of hexes) {
      if (seeds.includes(f)) continue;
      const score = Math.min(...seeds.map((s) => angularDistance(s.center, f.center)));
      if (score > bestScore + 1e-9) {
        bestScore = score;
        best = f;
      }
    }
    seeds.push(best);
  }
  return seeds;
}

/**
 * Lay the CV out on the planet.
 *
 * Each district claims a contiguous patch of faces, grown outward from a seed
 * face, and fills it with its milestones in chronological order: driving away
 * from a district's seed is driving forward in time. The result is fully
 * deterministic, so a beacon is in the same place on every visit.
 *
 * @param {Array} milestones CV entries, already in chronological order
 */
export function layoutPlanet(milestones) {
  const { atoms, faces } = c60();

  const members = new Map(DISTRICTS.map((d) => [d.id, []]));
  for (const m of milestones) members.get(districtForKind(m.kind).id).push(m);

  const active = DISTRICTS.filter((d) => members.get(d.id).length > 0);
  const owner = new Array(faces.length).fill(null);
  const owned = new Map(active.map((d) => [d.id, []]));
  const capacity = new Map(active.map((d) => [d.id, 0]));

  const seeds = pickSeeds(faces, active.length);
  active.forEach((d, i) => {
    owner[seeds[i].index] = d.id;
    owned.get(d.id).push(seeds[i]);
    capacity.set(d.id, faceCapacity(seeds[i]));
  });

  const needsMore = (d) => capacity.get(d.id) < members.get(d.id).length;

  // Grow round-robin so no district walls another off.
  let guard = 0;
  while (active.some(needsMore) && guard++ < faces.length * 2) {
    for (const d of active) {
      if (!needsMore(d)) continue;
      const mine = owned.get(d.id);
      const centroid = new THREE.Vector3();
      for (const f of mine) centroid.add(f.center);
      centroid.normalize();

      let candidates = [];
      for (const f of mine) {
        for (const n of f.neighbours) if (owner[n] === null) candidates.push(faces[n]);
      }
      if (candidates.length === 0) candidates = faces.filter((f) => owner[f.index] === null);
      if (candidates.length === 0) break;

      let best = candidates[0];
      for (const f of candidates) {
        const better = angularDistance(f.center, centroid) < angularDistance(best.center, centroid) - 1e-9;
        const tie = Math.abs(angularDistance(f.center, centroid) - angularDistance(best.center, centroid)) <= 1e-9;
        if (better || (tie && f.index < best.index)) best = f;
      }
      owner[best.index] = d.id;
      mine.push(best);
      capacity.set(d.id, capacity.get(d.id) + faceCapacity(best));
    }
  }

  const beacons = [];
  for (const d of active) {
    const list = members.get(d.id);
    let cursor = 0;
    const patch = owned.get(d.id);
    patch.forEach((face, faceOrder) => {
      const remaining = list.length - cursor;
      const facesLeft = patch.length - faceOrder;
      // Spread evenly rather than packing the first faces full.
      const take = Math.min(faceCapacity(face), Math.ceil(remaining / facesLeft));
      const dirs = slotDirections(face, atoms, take);
      for (let k = 0; k < take; k++) {
        const milestone = list[cursor++];
        beacons.push({ milestone, district: d, face: face.index, dir: dirs[k] });
      }
    });
  }

  // Start on an empty face next to Education, so the first drive heads into
  // the beginning of the story.
  const education = owned.get('education')?.[0] ?? faces[0];
  const free = faces.filter((f) => owner[f.index] === null);
  let spawnFace = free[0] ?? faces[0];
  for (const f of free) {
    if (angularDistance(f.center, education.center) < angularDistance(spawnFace.center, education.center)) {
      spawnFace = f;
    }
  }
  const spawnPos = spawnFace.center.clone();
  const spawnFwd = tangentToward(spawnPos, education.center);
  if (spawnFwd.lengthSq() === 0) spawnFwd.set(1, 0, 0);

  return {
    beacons,
    faceDistrict: owner,
    spawn: { pos: spawnPos, fwd: spawnFwd }
  };
}
