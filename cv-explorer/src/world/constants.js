/**
 * World scale. One world unit is set so the planet has the real radius of a
 * C60 cage (about 355 pm between the centre and an atom), which lets the HUD
 * quote distances in picometres.
 */
export const PLANET_RADIUS = 60;
export const PM_PER_UNIT = 355 / PLANET_RADIUS;

/** Carbon atoms at the 60 vertices: drawn this big and solid to the car. */
export const ATOM_RADIUS = 3.4;
/** How high the atom centres sit above the face surface. */
export const ATOM_LIFT = 0.9;

/** Bonds are tubes along the face edges; the car bumps over them. */
export const BOND_RADIUS = 0.5;
export const BOND_LIFT = 0.12;

/** A beacon counts as found when the car comes within this distance. */
export const FIND_RADIUS = 4.2;
/** Labels and the read prompt appear within this distance. */
export const NEAR_RADIUS = 9;
