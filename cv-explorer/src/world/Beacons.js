import * as THREE from 'three';
import { DISTRICTS } from '../game/districts.js';
import { moleculeGeometry } from './molecules.js';
import { PLANET_RADIUS as R } from './constants.js';

const BEAM_HEIGHT = 30;
const MODEL_HEIGHT = 5;
const MODEL_SCALE = 1.7;
const FOUND_TINT = new THREE.Color('#9aa5b1');
const WHITE = new THREE.Color('#ffffff');

/** Vertical alpha ramp for the light beams, built without a canvas. */
function beamAlphaTexture() {
  const h = 64;
  const data = new Uint8Array(h * 4);
  for (let i = 0; i < h; i++) {
    const t = i / (h - 1);
    const a = Math.round(255 * Math.pow(1 - t, 1.6) * (0.35 + 0.65 * Math.min(1, t * 6)));
    data.set([a, a, a, 255], i * 4);
  }
  const texture = new THREE.DataTexture(data, 1, h, THREE.RGBAFormat);
  texture.needsUpdate = true;
  return texture;
}

/** Orthonormal frame with `up` along the surface normal at `dir`. */
function frameAt(dir) {
  const up = dir.clone().normalize();
  const ref = Math.abs(up.y) < 0.95 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const right = new THREE.Vector3().crossVectors(ref, up).normalize();
  const back = new THREE.Vector3().crossVectors(right, up).normalize();
  return new THREE.Matrix4().makeBasis(right, up, back);
}

/**
 * Every beacon on the planet, drawn with instancing: one mesh per district for
 * the molecule's balls and one for its sticks, plus one mesh each for all
 * beams and all ground rings. About fifteen draw calls for the whole CV.
 */
export class Beacons {
  /** @param {Array<{milestone, district, dir}>} beacons from layoutPlanet */
  constructor(beacons) {
    this.list = beacons.map((b, index) => ({
      ...b,
      index,
      frame: frameAt(b.dir),
      phase: index * 1.7,
      found: false,
      focus: 0
    }));
    this.group = new THREE.Group();
    this.group.name = 'beacons';
    this.models = [];
    this.#buildModels();
    this.#buildBeams();
    this.#buildRings();
  }

  #buildModels() {
    for (const district of DISTRICTS) {
      const members = this.list.filter((b) => b.district.id === district.id);
      if (members.length === 0) continue;
      const { balls, sticks } = moleculeGeometry(district.model);
      const ballMaterial = new THREE.MeshPhysicalMaterial({
        color: district.color,
        vertexColors: true,
        roughness: 0.28,
        clearcoat: 1,
        clearcoatRoughness: 0.15,
        emissive: district.color,
        emissiveIntensity: 0.18
      });
      const stickMaterial = new THREE.MeshStandardMaterial({ color: '#e7ecf1', roughness: 0.4 });
      const ballMesh = new THREE.InstancedMesh(balls, ballMaterial, members.length);
      const stickMesh = new THREE.InstancedMesh(sticks, stickMaterial, members.length);
      ballMesh.castShadow = true;
      stickMesh.castShadow = true;
      ballMesh.name = `beacon-balls:${district.id}`;
      members.forEach((b, slot) => {
        b.modelSlot = slot;
        ballMesh.setColorAt(slot, WHITE);
      });
      ballMesh.userData.members = members;
      stickMesh.userData.members = members;
      this.models.push({ district, members, ballMesh, stickMesh });
      this.group.add(ballMesh, stickMesh);
    }
  }

  #buildBeams() {
    const geometry = new THREE.CylinderGeometry(0.2, 0.2, BEAM_HEIGHT, 10, 1, true);
    geometry.translate(0, BEAM_HEIGHT / 2, 0);
    const material = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      alphaMap: beamAlphaTexture(),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false
    });
    this.beams = new THREE.InstancedMesh(geometry, material, this.list.length);
    this.beams.name = 'beams';
    this.beams.renderOrder = 2;
    for (const b of this.list) this.beams.setColorAt(b.index, new THREE.Color(b.district.color));
    this.group.add(this.beams);
  }

  #buildRings() {
    const geometry = new THREE.RingGeometry(1.7, 2.3, 48);
    geometry.rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide, toneMapped: false });
    this.rings = new THREE.InstancedMesh(geometry, material, this.list.length);
    this.rings.name = 'rings';
    for (const b of this.list) this.rings.setColorAt(b.index, new THREE.Color(b.district.color));
    this.group.add(this.rings);
  }

  setFound(index, found) {
    const b = this.list[index];
    if (!b) return;
    b.found = found;
    const model = this.models.find((m) => m.district.id === b.district.id);
    model.ballMesh.setColorAt(b.modelSlot, found ? FOUND_TINT : WHITE);
    model.ballMesh.instanceColor.needsUpdate = true;
    this.rings.setColorAt(index, found ? new THREE.Color('#ffffff') : new THREE.Color(b.district.color));
    this.rings.instanceColor.needsUpdate = true;
  }

  /** Index of the beacon under a ray, or -1. */
  pick(raycaster) {
    const meshes = this.models.map((m) => m.ballMesh);
    const hits = raycaster.intersectObjects([...meshes, this.rings], false);
    for (const hit of hits) {
      if (hit.object === this.rings) return hit.instanceId;
      const members = hit.object.userData.members;
      if (members && hit.instanceId !== undefined) return members[hit.instanceId].index;
    }
    return -1;
  }

  /**
   * @param {number} time seconds
   * @param {number} focusIndex beacon the car is next to (-1 for none)
   * @param {boolean} calm reduced motion: no bob, slower spin
   */
  update(time, focusIndex, calm = false) {
    const m = new THREE.Matrix4();
    const local = new THREE.Matrix4();
    const scale = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const yAxis = new THREE.Vector3(0, 1, 0);

    for (const model of this.models) {
      model.members.forEach((b, slot) => {
        b.focus += ((b.index === focusIndex ? 1 : 0) - b.focus) * 0.12;
        const bob = calm ? 0 : Math.sin(time * 1.3 + b.phase) * 0.35;
        const spin = time * (calm ? 0.15 : b.found ? 0.25 : 0.6) + b.phase;
        const s = MODEL_SCALE * (b.found ? 0.8 : 1) * (1 + b.focus * 0.25);
        q.setFromAxisAngle(yAxis, spin);
        scale.setScalar(s);
        pos.set(0, R + MODEL_HEIGHT + bob, 0);
        local.compose(pos, q, scale);
        m.multiplyMatrices(b.frame, local);
        model.ballMesh.setMatrixAt(slot, m);
        model.stickMesh.setMatrixAt(slot, m);
      });
      model.ballMesh.instanceMatrix.needsUpdate = true;
      model.stickMesh.instanceMatrix.needsUpdate = true;
    }

    for (const b of this.list) {
      const height = b.found ? 0.0001 : 1;
      local.makeScale(1, height, 1).setPosition(0, R, 0);
      m.multiplyMatrices(b.frame, local);
      this.beams.setMatrixAt(b.index, m);

      const pulse = b.found || calm ? 1 : 1 + 0.08 * Math.sin(time * 2.4 + b.phase);
      local.makeScale(pulse, 1, pulse).setPosition(0, R + 0.08, 0);
      m.multiplyMatrices(b.frame, local);
      this.rings.setMatrixAt(b.index, m);
    }
    this.beams.instanceMatrix.needsUpdate = true;
    this.rings.instanceMatrix.needsUpdate = true;
  }

  /** World position at the top of the beacon's model, for labels and bursts. */
  topOf(index, out = new THREE.Vector3()) {
    const b = this.list[index];
    return out.copy(b.dir).multiplyScalar(R + MODEL_HEIGHT + 3);
  }

  dispose() {
    this.group.traverse((child) => {
      child.geometry?.dispose();
      child.material?.dispose?.();
    });
  }
}
