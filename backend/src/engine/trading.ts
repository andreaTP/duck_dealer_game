import { GameState, Good, Mine, Factory, Spaceport, Customer, Tile } from '@duck-dealer/shared';

function getCargoCapacity(state: GameState, playerId: string): number {
  const player = state.players.find(p => p.id === playerId)!;
  let capacity = player.ship.baseCargoCapacity;
  for (const slot of player.ship.slots) {
    if (slot.content === 'cargo') {
      capacity += slot.threshold === 8 ? 3 : slot.threshold === 5 ? 2 : 1;
    }
  }
  return capacity;
}

function getTilesOnPlanet(state: GameState, planetId: string): { tileId: string; tile: Tile }[] {
  const planet = state.board.planets.find(p => p.id === planetId);
  if (!planet) return [];
  const result: { tileId: string; tile: Tile }[] = [];
  for (const slot of planet.slots) {
    if (slot.tileId && state.tiles[slot.tileId]) {
      result.push({ tileId: slot.tileId, tile: state.tiles[slot.tileId] });
    }
  }
  return result;
}

export function tradeMine(state: GameState, playerId: string, planetId: string): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState;
  const player = newState.players.find(p => p.id === playerId);
  if (!player) throw new Error('Player not found');

  if (newState.turnPhase !== 'action') throw new Error('Cannot trade outside action phase');
  if (newState.players[newState.currentPlayerIndex].id !== playerId) throw new Error('Not your turn');
  if (player.planetId !== planetId) throw new Error('Must be on the planet to trade');

  if (player.energy.blue < 1) throw new Error('Need blue energy to trade');

  // Find a mine on this planet
  const tiles = getTilesOnPlanet(newState, planetId);
  const mine = tiles.find(t => t.tile.type === 'mine');
  if (!mine) throw new Error('No mine on this planet');

  const mineData = mine.tile as Mine;
  const capacity = getCargoCapacity(newState, playerId);

  if (player.goods.length >= capacity) {
    throw new Error('Cargo hold is full');
  }

  player.goods.push(mineData.produces);
  player.energy.blue -= 1;
  newState.energySupply.blue += 1;

  return newState;
}

export function tradeFactory(state: GameState, playerId: string, planetId: string): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState;
  const player = newState.players.find(p => p.id === playerId);
  if (!player) throw new Error('Player not found');

  if (newState.turnPhase !== 'action') throw new Error('Cannot trade outside action phase');
  if (newState.players[newState.currentPlayerIndex].id !== playerId) throw new Error('Not your turn');
  if (player.planetId !== planetId) throw new Error('Must be on the planet to trade');

  if (player.energy.blue < 1) throw new Error('Need blue energy to trade');

  const tiles = getTilesOnPlanet(newState, planetId);
  const factoryEntry = tiles.find(t => t.tile.type === 'factory' && (t.tile as Factory).built);
  if (!factoryEntry) throw new Error('No built factory on this planet');

  const factory = factoryEntry.tile as Factory;

  // Check player has required inputs
  const playerGoods = [...player.goods];
  for (const input of factory.inputs) {
    const idx = playerGoods.indexOf(input);
    if (idx === -1) {
      throw new Error(`Missing required input: ${input}`);
    }
    playerGoods.splice(idx, 1);
  }

  const capacity = getCargoCapacity(newState, playerId);
  // After removing inputs and adding output
  if (playerGoods.length + 1 > capacity) {
    throw new Error('Not enough cargo space for output');
  }

  // Remove inputs from player goods
  const newGoods = [...player.goods];
  for (const input of factory.inputs) {
    const idx = newGoods.indexOf(input);
    if (idx !== -1) newGoods.splice(idx, 1);
  }

  // Add output
  newGoods.push(factory.output);
  player.goods = newGoods;

  player.energy.blue -= 1;
  newState.energySupply.blue += 1;

  return newState;
}

export function tradeSpaceport(
  state: GameState, playerId: string, planetId: string, upgradeType: string
): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState;
  const player = newState.players.find(p => p.id === playerId);
  if (!player) throw new Error('Player not found');

  if (newState.turnPhase !== 'action') throw new Error('Cannot trade outside action phase');
  if (newState.players[newState.currentPlayerIndex].id !== playerId) throw new Error('Not your turn');
  if (player.planetId !== planetId) throw new Error('Must be on the planet to trade');

  if (player.energy.blue < 1) throw new Error('Need blue energy to trade');

  const tiles = getTilesOnPlanet(newState, planetId);
  const spaceportEntry = tiles.find(t =>
    t.tile.type === 'spaceport' && (t.tile as Spaceport).built
  );
  if (!spaceportEntry) throw new Error('No built spaceport on this planet');

  const spaceport = spaceportEntry.tile as Spaceport;
  if (spaceport.upgradeType !== upgradeType) {
    throw new Error(`This spaceport upgrades ${spaceport.upgradeType}, not ${upgradeType}`);
  }

  // Find first empty slot on ship to fill with this upgrade
  const validUpgrade = upgradeType as 'cargo' | 'pilot' | 'builder' | 'merchant';
  const emptySlot = player.ship.slots.find(s => s.content === 'empty');
  if (!emptySlot) throw new Error('No empty ship slots');

  emptySlot.content = validUpgrade;

  player.energy.blue -= 1;
  newState.energySupply.blue += 1;

  return newState;
}

export function tradeCustomer(
  state: GameState, playerId: string, planetId: string, good: Good
): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState;
  const player = newState.players.find(p => p.id === playerId);
  if (!player) throw new Error('Player not found');

  if (newState.turnPhase !== 'action') throw new Error('Cannot trade outside action phase');
  if (newState.players[newState.currentPlayerIndex].id !== playerId) throw new Error('Not your turn');
  if (player.planetId !== planetId) throw new Error('Must be on the planet to trade');

  if (player.energy.blue < 1) throw new Error('Need blue energy to trade');

  const tiles = getTilesOnPlanet(newState, planetId);
  const customerEntry = tiles.find(t =>
    t.tile.type === 'customer' &&
    (t.tile as Customer).built &&
    (t.tile as Customer).requires === good
  );
  if (!customerEntry) throw new Error('No matching customer on this planet');

  const customer = customerEntry.tile as Customer;

  // Check player has the required good
  const goodIdx = player.goods.indexOf(good);
  if (goodIdx === -1) throw new Error(`You don't have ${good}`);

  // Remove good and award VP
  player.goods.splice(goodIdx, 1);
  player.score += customer.vp;

  player.energy.blue -= 1;
  newState.energySupply.blue += 1;

  return newState;
}

export function discardGoods(state: GameState, playerId: string, goods: Good[]): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState;
  const player = newState.players.find(p => p.id === playerId);
  if (!player) throw new Error('Player not found');

  const newGoods = [...player.goods];
  for (const good of goods) {
    const idx = newGoods.indexOf(good);
    if (idx === -1) throw new Error(`You don't have ${good}`);
    newGoods.splice(idx, 1);
  }
  player.goods = newGoods;

  return newState;
}
