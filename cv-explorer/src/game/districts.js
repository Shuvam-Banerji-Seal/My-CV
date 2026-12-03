/**
 * The planet's six districts. Each groups several CV kinds, owns a patch of
 * neighbouring C60 faces, and borrows its colour from the CPK convention for
 * atoms (nitrogen blue, oxygen red, sulfur yellow, and so on), so the palette
 * belongs to chemistry rather than to a UI kit.
 *
 * `model` names the molecule that floats over each beacon in the district.
 */
export const DISTRICTS = [
  {
    id: 'research',
    name: 'Research',
    kinds: ['research'],
    color: '#2f62d6',
    model: 'helix',
    note: 'Thesis work and research positions'
  },
  {
    id: 'papers',
    name: 'Papers and data',
    kinds: ['publication', 'dataset'],
    color: '#d33b30',
    model: 'benzene',
    note: 'Peer-reviewed papers and open datasets'
  },
  {
    id: 'software',
    name: 'Software',
    kinds: ['project'],
    color: '#d9a40f',
    model: 'lattice',
    note: 'Open-source tools, apps and studies'
  },
  {
    id: 'honours',
    name: 'Prizes and hackathons',
    kinds: ['award', 'hackathon'],
    color: '#1f9d57',
    model: 'tetrahedron',
    note: 'Wins, ranks and scholarships'
  },
  {
    id: 'education',
    name: 'Education',
    kinds: ['education'],
    color: '#7044d0',
    model: 'water',
    note: 'Schools and degrees'
  },
  {
    id: 'community',
    name: 'Teaching, talks and ventures',
    kinds: ['teaching', 'talk', 'leadership', 'startup', 'work'],
    color: '#e06a14',
    model: 'octahedron',
    note: 'Teaching, service, leadership, startups and work'
  }
];

const BY_KIND = new Map();
for (const district of DISTRICTS) {
  for (const kind of district.kinds) BY_KIND.set(kind, district);
}

const BY_ID = new Map(DISTRICTS.map((d) => [d.id, d]));

/** District for a CV kind. Unknown kinds fall back to Software. */
export function districtForKind(kind) {
  return BY_KIND.get(kind) ?? BY_ID.get('software');
}

export function districtById(id) {
  return BY_ID.get(id);
}
