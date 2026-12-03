import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { c60 } from '../game/c60.js';
import { slerpUnit, distanceToArc, angularDistance } from '../game/sphere.js';
import { DISTRICTS } from '../game/districts.js';
import {
  PLANET_RADIUS as R,
  ATOM_RADIUS,
  ATOM_LIFT,
  BOND_RADIUS,
  BOND_LIFT
} from './constants.js';

const NEUTRAL = new THREE.Color('#5f6875');
const GROUT = new THREE.Color('#262a31');
const TILE_GAP = 0.055;
const SUBDIV = 5;
const BUMP_WIDTH = 1.5;
const BUMP_HEIGHT = 0.7;

/**
 * The planet: a C60 cage at true proportions.
 *
 * Faces are tiles you drive on, bonds are the raised seams between them, and
 * the 60 carbon atoms stand at the corners as solid landmarks. Faces owned by
 * a district are tinted its colour; finishing a district makes its faces glow.
 */
export class Planet {
  /**
   * @param {(string|null)[]} faceDistrict district id per face, from layoutPlanet
   */
  constructor(faceDistrict) {
    this.group = new THREE.Group();
    this.group.name = 'planet';
    this.structure = c60();
    this.faceDistrict = faceDistrict;
    this.tileMaterials = new Map();

    this.#buildGrout();
    this.#buildTiles();
    this.#buildBonds();
    this.#buildAtoms();
  }

  #buildGrout() {
    const geometry = new THREE.SphereGeometry(R - 0.2, 96, 48);
    const material = new THREE.MeshStandardMaterial({ color: GROUT, roughness: 1 });
    this.group.add(new THREE.Mesh(geometry, material));
  }

  /** One merged mesh per district (and one for unclaimed faces) so each can glow on its own. */
  #buildTiles() {
    const { atoms, faces } = this.structure;
    const groups = new Map();

    for (const face of faces) {
      const id = this.faceDistrict[face.index] ?? 'neutral';
      const district = DISTRICTS.find((d) => d.id === id);
      const accent = district ? new THREE.Color(district.color) : NEUTRAL.clone();
      const inner = district ? NEUTRAL.clone().lerp(accent, 0.3) : NEUTRAL.clone();
      const outer = district ? NEUTRAL.clone().lerp(accent, 0.85) : NEUTRAL.clone().multiplyScalar(0.82);
      const geometry = Planet.tileGeometry(face, atoms, inner, outer);
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(geometry);
    }

    for (const [id, geometries] of groups) {
      const district = DISTRICTS.find((d) => d.id === id);
      const material = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.82,
        metalness: 0.04,
        emissive: district ? new THREE.Color(district.color) : new THREE.Color(0),
        emissiveIntensity: 0
      });
      const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
      mesh.name = `tiles:${id}`;
      mesh.receiveShadow = true;
      this.group.add(mesh);
      this.tileMaterials.set(id, material);
      for (const g of geometries) g.dispose();
    }
  }

  /** A spherical polygon, inset from the bonds, fan-triangulated and subdivided to follow the curve. */
  static tileGeometry(face, atoms, inner, outer) {
    const corners = face.atoms.map((i) => slerpUnit(atoms[i], face.center, TILE_GAP));
    const positions = [];
    const colors = [];
    const color = new THREE.Color();
    const p = new THREE.Vector3();

    const push = (wc, wa, wb, a, b) => {
      p.set(0, 0, 0)
        .addScaledVector(face.center, wc)
        .addScaledVector(a, wa)
        .addScaledVector(b, wb)
        .normalize();
      positions.push(p.x * R, p.y * R, p.z * R);
      // Outer band carries the district colour; a soft darkening toward the
      // rim stands in for ambient occlusion along the bonds.
      const rim = 1 - wc;
      color.copy(inner).lerp(outer, THREE.MathUtils.smoothstep(rim, 0.72, 0.98));
      color.multiplyScalar(1.06 - 0.12 * rim * rim);
      colors.push(color.r, color.g, color.b);
    };

    const n = corners.length;
    for (let k = 0; k < n; k++) {
      const a = corners[k];
      const b = corners[(k + 1) % n];
      // Barycentric grid over triangle (centre, a, b).
      for (let i = 0; i < SUBDIV; i++) {
        for (let j = 0; j < SUBDIV - i; j++) {
          const w = (ii, jj) => [1 - (ii + jj) / SUBDIV, ii / SUBDIV, jj / SUBDIV];
          const t1 = [w(i, j), w(i + 1, j), w(i, j + 1)];
          for (const [wc, wa, wb] of t1) push(wc, wa, wb, a, b);
          if (j < SUBDIV - i - 1) {
            const t2 = [w(i + 1, j), w(i + 1, j + 1), w(i, j + 1)];
            for (const [wc, wa, wb] of t2) push(wc, wa, wb, a, b);
          }
        }
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    // Radial normals: the tiles shade as one smooth sphere.
    const normals = positions.map((v) => v / R);
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    return geometry;
  }

  /**
   * Bonds as tubes along the surface. C60 alternates bond orders: the 30 bonds
   * shared by two hexagons are double bonds, drawn as a pair of tubes; the 60
   * pentagon–hexagon bonds are single.
   */
  #buildBonds() {
    const { atoms, edges, faces } = this.structure;
    const pentagonAtoms = new Set();
    for (const f of faces) if (f.sides === 5) for (const i of f.atoms) pentagonAtoms.add(i);

    this.bondArcs = [];
    const geometries = [];
    const side = new THREE.Vector3();

    for (const [i, j] of edges) {
      const a = atoms[i];
      const b = atoms[j];
      const mid = a.clone().add(b).normalize();
      this.bondArcs.push({ a, b, mid });

      // A bond is 5:6 (single) if it lies on a pentagon edge; both atoms are
      // then pentagon atoms. Every atom is on exactly one pentagon, so a 6:6
      // bond joins atoms of two different pentagons.
      const onPentagon = faces.some(
        (f) => f.sides === 5 && f.atoms.includes(i) && f.atoms.includes(j)
      );
      const offsets = onPentagon ? [0] : [-0.42, 0.42];
      const radius = onPentagon ? BOND_RADIUS : BOND_RADIUS * 0.62;
      side.crossVectors(mid, b.clone().sub(a)).normalize();

      for (const offset of offsets) {
        const points = [];
        for (let k = 0; k <= 10; k++) {
          const dir = slerpUnit(a, b, k / 10);
          points.push(
            dir.clone().multiplyScalar(R + BOND_LIFT).addScaledVector(side, offset)
          );
        }
        const curve = new THREE.CatmullRomCurve3(points);
        geometries.push(new THREE.TubeGeometry(curve, 12, radius, 8, false));
      }
    }

    const material = new THREE.MeshPhysicalMaterial({
      color: '#dfe6ee',
      roughness: 0.32,
      metalness: 0.05,
      clearcoat: 0.6,
      clearcoatRoughness: 0.3
    });
    this.bonds = new THREE.Mesh(mergeGeometries(geometries), material);
    this.bonds.name = 'bonds';
    this.bonds.castShadow = true;
    this.bonds.receiveShadow = true;
    this.group.add(this.bonds);
    for (const g of geometries) g.dispose();
  }

  #buildAtoms() {
    const { atoms } = this.structure;
    const geometry = new THREE.SphereGeometry(ATOM_RADIUS, 40, 24);
    this.atomMaterial = new THREE.MeshPhysicalMaterial({
      color: '#2c3139',
      roughness: 0.3,
      metalness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.18
    });
    this.atoms = new THREE.InstancedMesh(geometry, this.atomMaterial, atoms.length);
    this.atoms.name = 'atoms';
    this.atoms.castShadow = true;
    this.atoms.receiveShadow = true;
    const m = new THREE.Matrix4();
    atoms.forEach((dir, i) => {
      m.makeTranslation(dir.x * (R + ATOM_LIFT), dir.y * (R + ATOM_LIFT), dir.z * (R + ATOM_LIFT));
      this.atoms.setMatrixAt(i, m);
      this.atoms.setColorAt(i, new THREE.Color('#ffffff'));
    });
    this.atoms.instanceMatrix.needsUpdate = true;
    this.group.add(this.atoms);
  }

  /**
   * Extra height under unit direction `p` from the bond seams, so the car
   * rides up and over a bond instead of clipping through it.
   */
  surfaceLift(p) {
    let lift = 0;
    for (const arc of this.bondArcs) {
      if (p.dot(arc.mid) < 0.95) continue;
      const d = distanceToArc(p, arc.a, arc.b) * R;
      if (d < BUMP_WIDTH) {
        lift = Math.max(lift, BUMP_HEIGHT * 0.5 * (1 + Math.cos((Math.PI * d) / BUMP_WIDTH)));
      }
    }
    return lift;
  }

  /**
   * Push a body of radius `radius` at unit direction `p` out of any carbon
   * atom it overlaps. Mutates `p`; returns the unit push direction (tangent)
   * of the deepest contact, or null when there was no contact.
   */
  collide(p, radius) {
    const { atoms } = this.structure;
    const reach = ATOM_RADIUS + radius;
    let normal = null;
    for (const atom of atoms) {
      if (p.dot(atom) < 0.97) continue;
      const d = angularDistance(p, atom) * R;
      if (d >= reach) continue;
      const away = p.clone().addScaledVector(atom, -p.dot(atom));
      if (away.lengthSq() < 1e-12) away.set(1, 0, 0).addScaledVector(p, -p.x);
      away.normalize();
      const push = (reach - d) / R;
      const axis = new THREE.Vector3().crossVectors(p, away).normalize();
      p.applyAxisAngle(axis, push).normalize();
      normal = away;
    }
    return normal;
  }

  /** Light a district's faces: 0 = plain, 1 = fully lit. */
  setDistrictGlow(id, amount) {
    const material = this.tileMaterials.get(id);
    if (material) material.emissiveIntensity = amount;
  }

  dispose() {
    this.group.traverse((child) => {
      child.geometry?.dispose();
      child.material?.dispose?.();
    });
  }
}
