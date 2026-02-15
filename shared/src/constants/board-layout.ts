import { Planet, Route, Comet, PrimaryGood } from '../types/game-state';

// Galaxy layout: 5 inner starting planets + 7 outer planets in a ring-with-spokes pattern
// Coordinate system: center at (500, 500), inner ring ~radius 150, outer ring ~radius 350

const INNER_RADIUS = 150;
const OUTER_RADIUS = 350;
const CENTER_X = 500;
const CENTER_Y = 500;

function polarToXY(angle: number, radius: number): { x: number; y: number } {
  const rad = (angle * Math.PI) / 180;
  return {
    x: Math.round(CENTER_X + radius * Math.cos(rad)),
    y: Math.round(CENTER_Y + radius * Math.sin(rad)),
  };
}

// Inner starting planets (5, evenly spaced at 72° intervals)
const innerAngles = [90, 162, 234, 306, 18]; // starting from top

// Outer planets (7, distributed around the ring)
const outerAngles = [54, 108, 162, 216, 270, 324, 18];

const STARTING_MINES: PrimaryGood[] = [
  'rubber_ducks', 'plastic_beads', 'solar_panels', 'blue_paint', 'phone_booths'
];

const OUTER_MINES: PrimaryGood[] = [
  'rubber_ducks', 'solar_panels', 'phone_booths', 'blue_paint',
  'plastic_beads', 'rubber_ducks', 'solar_panels'
];

export const PLANETS: Planet[] = [
  // Inner starting planets
  ...innerAngles.map((angle, i) => {
    const pos = polarToXY(angle, INNER_RADIUS);
    return {
      id: `planet_inner_${i}`,
      name: `Alpha ${i + 1}`,
      x: pos.x,
      y: pos.y,
      slots: [{ tileId: `mine_start_${i}` }, { tileId: `spaceport_start_${i}` }],
      isStartingPlanet: true,
    };
  }),
  // Outer planets
  ...outerAngles.map((angle, i) => {
    const pos = polarToXY(angle, OUTER_RADIUS);
    return {
      id: `planet_outer_${i}`,
      name: `Beta ${i + 1}`,
      x: pos.x,
      y: pos.y,
      slots: [{ tileId: `mine_outer_${i}` }, { tileId: null }, { tileId: null }],
      isStartingPlanet: false,
    };
  }),
];

// Generate comets along routes
function generateComets(routeId: string, planetA: Planet, planetB: Planet, count: number): Comet[] {
  const comets: Comet[] = [];
  for (let i = 0; i < count; i++) {
    const t = (i + 1) / (count + 1);
    comets.push({
      id: `comet_${routeId}_${i}`,
      x: Math.round(planetA.x + (planetB.x - planetA.x) * t),
      y: Math.round(planetA.y + (planetB.y - planetA.y) * t),
      routeId,
    });
  }
  return comets;
}

// Route definitions: pairs of planet indices and comet counts
// Inner ring connections (between adjacent inner planets)
const ROUTE_DEFS: { a: string; b: string; comets: number }[] = [
  // Inner ring
  { a: 'planet_inner_0', b: 'planet_inner_1', comets: 2 },
  { a: 'planet_inner_1', b: 'planet_inner_2', comets: 2 },
  { a: 'planet_inner_2', b: 'planet_inner_3', comets: 2 },
  { a: 'planet_inner_3', b: 'planet_inner_4', comets: 2 },
  { a: 'planet_inner_4', b: 'planet_inner_0', comets: 2 },
  // Spokes (inner to outer)
  { a: 'planet_inner_0', b: 'planet_outer_0', comets: 3 },
  { a: 'planet_inner_0', b: 'planet_outer_6', comets: 3 },
  { a: 'planet_inner_1', b: 'planet_outer_1', comets: 3 },
  { a: 'planet_inner_1', b: 'planet_outer_2', comets: 3 },
  { a: 'planet_inner_2', b: 'planet_outer_2', comets: 3 },
  { a: 'planet_inner_2', b: 'planet_outer_3', comets: 3 },
  { a: 'planet_inner_3', b: 'planet_outer_4', comets: 3 },
  { a: 'planet_inner_4', b: 'planet_outer_5', comets: 3 },
  { a: 'planet_inner_4', b: 'planet_outer_6', comets: 3 },
  // Outer ring segments
  { a: 'planet_outer_0', b: 'planet_outer_1', comets: 2 },
  { a: 'planet_outer_3', b: 'planet_outer_4', comets: 2 },
  { a: 'planet_outer_5', b: 'planet_outer_6', comets: 2 },
];

const planetMap = new Map(PLANETS.map(p => [p.id, p]));

export const ALL_COMETS: Comet[] = [];
export const ROUTES: Route[] = ROUTE_DEFS.map((def, i) => {
  const routeId = `route_${i}`;
  const planetA = planetMap.get(def.a)!;
  const planetB = planetMap.get(def.b)!;
  const comets = generateComets(routeId, planetA, planetB, def.comets);
  ALL_COMETS.push(...comets);
  return {
    id: routeId,
    planetA: def.a,
    planetB: def.b,
    comets: comets.map(c => c.id),
  };
});

// Starting tiles
export function getStartingTiles() {
  const tiles: Record<string, any> = {};

  // Starting mines on inner planets
  STARTING_MINES.forEach((good, i) => {
    tiles[`mine_start_${i}`] = {
      type: 'mine' as const,
      produces: good,
      startingPlanetId: `planet_inner_${i}`,
    };
  });

  // Starting spaceports on inner planets (unbuilt)
  for (let i = 0; i < 5; i++) {
    const upgradeTypes: ('cargo' | 'pilot' | 'builder' | 'merchant')[] =
      ['cargo', 'pilot', 'builder', 'merchant', 'cargo'];
    tiles[`spaceport_start_${i}`] = {
      type: 'spaceport' as const,
      upgradeType: upgradeTypes[i],
      cost: [],
      built: false,
      vpOnBuild: 1,
    };
  }

  // Outer planet mines
  OUTER_MINES.forEach((good, i) => {
    tiles[`mine_outer_${i}`] = {
      type: 'mine' as const,
      produces: good,
    };
  });

  return tiles;
}

// Player colors
export const PLAYER_COLORS = ['#E74C3C', '#3498DB', '#2ECC71', '#F39C12', '#9B59B6'];

// Ship configuration
export const SHIP_SLOT_CONFIG: { index: number; threshold: number }[] = [
  { index: 0, threshold: 8 },
  { index: 1, threshold: 8 },
  { index: 2, threshold: 8 },
  { index: 3, threshold: 5 },
  { index: 4, threshold: 5 },
  { index: 5, threshold: 5 },
  { index: 6, threshold: 2 },
  { index: 7, threshold: 2 },
  { index: 8, threshold: 2 },
];

export const TURN_TRACK_LENGTH = 24;
export const MAX_PLAYERS = 5;
export const MIN_PLAYERS = 2;
export const STARTING_ROUTE_CUBES = 10;
export const STARTING_PRIVILEGE_DISCS = 5;
export const STARTING_ENERGY_SUPPLY = 30;
