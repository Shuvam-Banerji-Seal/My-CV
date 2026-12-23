/**
 * Layout and progress: every CV entry must land somewhere drivable, nothing
 * may overlap, and finds must survive a reload.
 */
import { describe, it, expect } from 'vitest';
import { layoutPlanet, faceCapacity } from '../src/game/layout.js';
import { c60 } from '../src/game/c60.js';
import { angularDistance } from '../src/game/sphere.js';
import { DISTRICTS, districtForKind } from '../src/game/districts.js';
import { Progress } from '../src/game/Progress.js';
import { orderedMilestones, KINDS } from '../src/data/cvData.js';
import { PLANET_RADIUS, ATOM_RADIUS } from '../src/world/constants.js';

const milestones = orderedMilestones();

describe('districts', () => {
  it('cover every CV kind exactly once', () => {
    const covered = DISTRICTS.flatMap((d) => d.kinds);
    expect(new Set(covered).size).toBe(covered.length);
    for (const kind of Object.keys(KINDS)) expect(covered).toContain(kind);
  });

  it('use distinct colours', () => {
    const colours = DISTRICTS.map((d) => d.color);
    expect(new Set(colours).size).toBe(colours.length);
  });
});

describe('layoutPlanet', () => {
  const layout = layoutPlanet(milestones);
  const { atoms, faces } = c60();

  it('places every milestone exactly once', () => {
    expect(layout.beacons).toHaveLength(milestones.length);
    const ids = layout.beacons.map((b) => b.milestone.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('puts each beacon on a face its district owns', () => {
    for (const b of layout.beacons) {
      expect(layout.faceDistrict[b.face]).toBe(b.district.id);
      expect(b.district).toBe(districtForKind(b.milestone.kind));
    }
  });

  it('never overfills a face', () => {
    const perFace = new Map();
    for (const b of layout.beacons) perFace.set(b.face, (perFace.get(b.face) ?? 0) + 1);
    for (const [face, n] of perFace) expect(n).toBeLessThanOrEqual(faceCapacity(faces[face]));
  });

  it('keeps beacons apart and clear of the carbon atoms', () => {
    const minGap = 8 / PLANET_RADIUS;
    const dirs = layout.beacons.map((b) => b.dir);
    for (let i = 0; i < dirs.length; i++) {
      for (let j = i + 1; j < dirs.length; j++) {
        expect(angularDistance(dirs[i], dirs[j])).toBeGreaterThan(minGap);
      }
      for (const atom of atoms) {
        expect(angularDistance(dirs[i], atom) * PLANET_RADIUS).toBeGreaterThan(ATOM_RADIUS + 3);
      }
    }
  });

  it('keeps each district in one connected patch of faces', () => {
    for (const d of DISTRICTS) {
      const mine = faces.filter((f) => layout.faceDistrict[f.index] === d.id);
      if (mine.length === 0) continue;
      const seen = new Set([mine[0].index]);
      const queue = [mine[0]];
      while (queue.length) {
        const f = queue.shift();
        for (const n of f.neighbours) {
          if (layout.faceDistrict[n] === d.id && !seen.has(n)) {
            seen.add(n);
            queue.push(faces[n]);
          }
        }
      }
      expect(seen.size).toBe(mine.length);
    }
  });

  it('spawns the car on an empty face, facing along the surface', () => {
    const { pos, fwd } = layout.spawn;
    expect(pos.length()).toBeCloseTo(1, 9);
    expect(fwd.length()).toBeCloseTo(1, 9);
    expect(pos.dot(fwd)).toBeCloseTo(0, 9);
    for (const b of layout.beacons) expect(angularDistance(pos, b.dir) * PLANET_RADIUS).toBeGreaterThan(6);
  });

  it('is deterministic', () => {
    const again = layoutPlanet(milestones);
    again.beacons.forEach((b, i) => {
      expect(b.milestone.id).toBe(layout.beacons[i].milestone.id);
      expect(b.dir.distanceTo(layout.beacons[i].dir)).toBe(0);
    });
  });
});

describe('Progress', () => {
  const entries = [
    { id: 'a', district: 'research' },
    { id: 'b', district: 'research' },
    { id: 'c', district: 'papers' }
  ];

  const memoryStorage = () => {
    const data = new Map();
    return {
      getItem: (k) => (data.has(k) ? data.get(k) : null),
      setItem: (k, v) => data.set(k, String(v)),
      data
    };
  };

  it('counts finds once and reports district completion', () => {
    const p = new Progress(entries, memoryStorage());
    expect(p.mark('a')).toBe(true);
    expect(p.mark('a')).toBe(false);
    expect(p.count).toBe(1);
    expect(p.isDistrictComplete('research')).toBe(false);
    p.mark('b');
    expect(p.isDistrictComplete('research')).toBe(true);
    expect(p.complete).toBe(false);
    p.mark('c');
    expect(p.complete).toBe(true);
  });

  it('survives a reload and drops ids that no longer exist', () => {
    const storage = memoryStorage();
    const first = new Progress(entries, storage);
    first.mark('a');
    storage.setItem('c60-cv:found:v1', JSON.stringify(['a', 'removed-entry']));
    const second = new Progress(entries, storage);
    expect(second.has('a')).toBe(true);
    expect(second.count).toBe(1);
  });

  it('ignores unknown ids and corrupt storage', () => {
    const storage = memoryStorage();
    storage.setItem('c60-cv:found:v1', '{not json');
    const p = new Progress(entries, storage);
    expect(p.count).toBe(0);
    expect(p.mark('nope')).toBe(false);
  });

  it('works with no storage at all', () => {
    const p = new Progress(entries, null);
    expect(p.mark('c')).toBe(true);
    expect(p.isDistrictComplete('papers')).toBe(true);
  });
});
