import * as THREE from 'three';

/**
 * Movement on the surface of a sphere.
 *
 * A traveller is a unit position `pos` and a unit heading `fwd` tangent to the
 * sphere at `pos`. Every function here keeps that pair orthonormal, so driving
 * all the way around the planet never drifts off the surface or tilts the car.
 *
 * Sign convention: with `pos` as "up", a positive angle turns or points to the
 * LEFT (counter-clockwise seen from above), matching right-handed rotation
 * about `pos`.
 */

const _axis = new THREE.Vector3();
const _tmp = new THREE.Vector3();

/** Re-project `fwd` onto the tangent plane at `pos` and renormalise both. */
export function reorthonormalize(pos, fwd) {
  pos.normalize();
  fwd.addScaledVector(pos, -fwd.dot(pos));
  if (fwd.lengthSq() < 1e-12) {
    // Degenerate heading: pick any tangent.
    fwd.set(1, 0, 0).addScaledVector(pos, -pos.x);
    if (fwd.lengthSq() < 1e-12) fwd.set(0, 0, 1).addScaledVector(pos, -pos.z);
  }
  fwd.normalize();
}

/**
 * Travel along the great circle through `pos` in direction `fwd` by `angle`
 * radians (arc length / radius). Mutates and returns both vectors.
 */
export function advance(pos, fwd, angle) {
  if (angle === 0) return { pos, fwd };
  _axis.crossVectors(pos, fwd).normalize();
  pos.applyAxisAngle(_axis, angle);
  fwd.applyAxisAngle(_axis, angle);
  reorthonormalize(pos, fwd);
  return { pos, fwd };
}

/** Rotate the heading about the local up by `angle` radians (positive = left). */
export function turn(pos, fwd, angle) {
  if (angle === 0) return fwd;
  fwd.applyAxisAngle(pos, angle);
  reorthonormalize(pos, fwd);
  return fwd;
}

/** Great-circle angle between two direction vectors, in radians. Stable near 0 and π. */
export function angularDistance(a, b) {
  const cross = _tmp.crossVectors(a, b).length();
  return Math.atan2(cross, a.dot(b));
}

/** Unit tangent at `pos` pointing along the great circle toward `target`. */
export function tangentToward(pos, target, out = new THREE.Vector3()) {
  out.copy(target).addScaledVector(pos, -target.dot(pos));
  if (out.lengthSq() < 1e-12) return out.set(0, 0, 0);
  return out.normalize();
}

/**
 * Signed angle from the heading to the direction of `target`, in radians.
 * 0 = dead ahead, positive = to the left, ±π = behind.
 */
export function bearing(pos, fwd, target) {
  const t = tangentToward(pos, target, new THREE.Vector3());
  if (t.lengthSq() === 0) return 0;
  const left = _tmp.crossVectors(pos, fwd);
  return Math.atan2(t.dot(left), t.dot(fwd));
}

/** Spherical interpolation between two unit vectors. */
export function slerpUnit(a, b, t, out = new THREE.Vector3()) {
  const omega = angularDistance(a, b);
  if (omega < 1e-6) return out.copy(a);
  const s = Math.sin(omega);
  const wa = Math.sin((1 - t) * omega) / s;
  const wb = Math.sin(t * omega) / s;
  return out.set(
    a.x * wa + b.x * wb,
    a.y * wa + b.y * wb,
    a.z * wa + b.z * wb
  ).normalize();
}

/**
 * Shortest angular distance from point `p` to the great-circle arc from `a`
 * to `b` (all unit vectors). Used for the bump when the car crosses a bond.
 */
export function distanceToArc(p, a, b) {
  const n = new THREE.Vector3().crossVectors(a, b);
  const nLen = n.length();
  if (nLen < 1e-9) return angularDistance(p, a);
  n.divideScalar(nLen);

  // Project p onto the arc's plane and check whether it falls between a and b.
  const proj = p.clone().addScaledVector(n, -p.dot(n));
  if (proj.lengthSq() > 1e-12) {
    proj.normalize();
    const ab = angularDistance(a, b);
    if (Math.abs(angularDistance(a, proj) + angularDistance(proj, b) - ab) < 1e-6) {
      return Math.abs(Math.asin(THREE.MathUtils.clamp(p.dot(n), -1, 1)));
    }
  }
  return Math.min(angularDistance(p, a), angularDistance(p, b));
}
