import { GameState, Factory, Customer, Tile } from '@duck-dealer/shared';

function findAvailableSlot(state: GameState, planetId: string): number {
  const planet = state.board.planets.find(p => p.id === planetId);
  if (!planet) throw new Error('Planet not found');
  const emptyIdx = planet.slots.findIndex(s => s.tileId === null);
  if (emptyIdx === -1) throw new Error('No available slots on this planet');
  return emptyIdx;
}

export function buildFactory(
  state: GameState, playerId: string, planetId: string, factoryIndex: number
): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState;
  const player = newState.players.find(p => p.id === playerId);
  if (!player) throw new Error('Player not found');

  if (newState.turnPhase !== 'action') throw new Error('Cannot build outside action phase');
  if (newState.players[newState.currentPlayerIndex].id !== playerId) throw new Error('Not your turn');
  if (player.planetId !== planetId) throw new Error('Must be on the planet to build');

  // Check yellow energy
  if (player.energy.yellow < 1) throw new Error('Need yellow energy to build');

  // Check builder crew for discount/ability
  const builderCount = player.ship.slots.filter(s => s.content === 'builder').length;

  // Get factory from supply
  if (factoryIndex < 0 || factoryIndex >= newState.factorySupply.length) {
    throw new Error('Invalid factory index');
  }

  const factory = newState.factorySupply[factoryIndex];

  // Place on planet
  const planet = newState.board.planets.find(p => p.id === planetId);
  if (!planet) throw new Error('Planet not found');

  const slotIdx = findAvailableSlot(newState, planetId);
  const tileId = `factory_${planetId}_${Date.now()}`;
  planet.slots[slotIdx].tileId = tileId;

  // Mark as built and assign to tiles
  const builtFactory: Factory = { ...factory, built: true };
  newState.tiles[tileId] = builtFactory;

  // Remove from supply
  newState.factorySupply.splice(factoryIndex, 1);

  // Pay energy
  player.energy.yellow -= 1;
  newState.energySupply.yellow += 1;

  // Award VP
  player.score += factory.vpOnBuild;

  return newState;
}

export function buildCustomer(state: GameState, playerId: string, planetId: string): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState;
  const player = newState.players.find(p => p.id === playerId);
  if (!player) throw new Error('Player not found');

  if (newState.turnPhase !== 'action') throw new Error('Cannot build outside action phase');
  if (newState.players[newState.currentPlayerIndex].id !== playerId) throw new Error('Not your turn');
  if (player.planetId !== planetId) throw new Error('Must be on the planet to build');

  if (player.energy.yellow < 1) throw new Error('Need yellow energy to build');
  if (newState.customerDeck.length === 0) throw new Error('No customers available');

  const planet = newState.board.planets.find(p => p.id === planetId);
  if (!planet) throw new Error('Planet not found');

  const slotIdx = findAvailableSlot(newState, planetId);
  const customer = newState.customerDeck.shift()!;
  const tileId = `customer_${planetId}_${Date.now()}`;
  planet.slots[slotIdx].tileId = tileId;

  const builtCustomer: Customer = { ...customer, built: true };
  newState.tiles[tileId] = builtCustomer;

  player.energy.yellow -= 1;
  newState.energySupply.yellow += 1;
  player.score += customer.vpOnBuild;

  return newState;
}

export function buildSpaceport(state: GameState, playerId: string, planetId: string): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState;
  const player = newState.players.find(p => p.id === playerId);
  if (!player) throw new Error('Player not found');

  if (newState.turnPhase !== 'action') throw new Error('Cannot build outside action phase');
  if (newState.players[newState.currentPlayerIndex].id !== playerId) throw new Error('Not your turn');
  if (player.planetId !== planetId) throw new Error('Must be on the planet to build');

  if (player.energy.yellow < 1) throw new Error('Need yellow energy to build');

  // Find an unbuilt spaceport on this planet
  const planet = newState.board.planets.find(p => p.id === planetId);
  if (!planet) throw new Error('Planet not found');

  let spaceportTileId: string | null = null;
  for (const slot of planet.slots) {
    if (slot.tileId) {
      const tile = newState.tiles[slot.tileId];
      if (tile && tile.type === 'spaceport' && !tile.built) {
        spaceportTileId = slot.tileId;
        break;
      }
    }
  }

  if (!spaceportTileId) throw new Error('No unbuilt spaceport on this planet');

  const spaceport = newState.tiles[spaceportTileId] as any;
  spaceport.built = true;

  player.energy.yellow -= 1;
  newState.energySupply.yellow += 1;
  player.score += spaceport.vpOnBuild;

  return newState;
}

export function placeRoute(state: GameState, playerId: string, cometId: string): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState;
  const player = newState.players.find(p => p.id === playerId);
  if (!player) throw new Error('Player not found');

  if (newState.turnPhase !== 'action') throw new Error('Cannot place route outside action phase');
  if (newState.players[newState.currentPlayerIndex].id !== playerId) throw new Error('Not your turn');

  if (player.routeCubesRemaining <= 0) throw new Error('No route cubes remaining');

  const comet = newState.board.comets.find(c => c.id === cometId);
  if (!comet) throw new Error('Comet not found');
  if (comet.routeCube) throw new Error('Comet already has a route cube');

  // Player must be on one of the planets at the endpoints of this route, or on a comet on this route
  const route = newState.board.routes.find(r => r.id === comet.routeId);
  if (!route) throw new Error('Route not found');

  const isOnRoute = player.planetId === route.planetA ||
    player.planetId === route.planetB ||
    (player.cometId && route.comets.includes(player.cometId));

  if (!isOnRoute) throw new Error('Must be on this route or its endpoint planets to place a route cube');

  comet.routeCube = playerId;
  player.routeCubesRemaining -= 1;

  // Track routes placed this turn
  if (newState.actionState) {
    newState.actionState.routesPlacedThisTurn += 1;
  }

  return newState;
}
