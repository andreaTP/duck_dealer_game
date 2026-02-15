import { GameState, Route, Comet } from '@duck-dealer/shared';

// Find routes connected to a planet
function getRoutesFromPlanet(state: GameState, planetId: string): Route[] {
  return state.board.routes.filter(r => r.planetA === planetId || r.planetB === planetId);
}

// Find routes connected to a comet
function getRouteForComet(state: GameState, cometId: string): Route | undefined {
  return state.board.routes.find(r => r.comets.includes(cometId));
}

// Get adjacent nodes (planets/comets) from a given position
function getAdjacentNodes(state: GameState, nodeId: string): string[] {
  const adjacent: string[] = [];

  // Check if nodeId is a planet
  const isPlanet = state.board.planets.some(p => p.id === nodeId);
  if (isPlanet) {
    const routes = getRoutesFromPlanet(state, nodeId);
    for (const route of routes) {
      // Can move to first comet on this route (from this planet's side)
      if (route.planetA === nodeId && route.comets.length > 0) {
        adjacent.push(route.comets[0]);
      } else if (route.planetB === nodeId && route.comets.length > 0) {
        adjacent.push(route.comets[route.comets.length - 1]);
      }
      // Can also move directly to adjacent planet if route has no comets
      if (route.comets.length === 0) {
        adjacent.push(route.planetA === nodeId ? route.planetB : route.planetA);
      }
    }
    return adjacent;
  }

  // Check if nodeId is a comet
  const route = getRouteForComet(state, nodeId);
  if (route) {
    const idx = route.comets.indexOf(nodeId);
    // Can move to previous comet or planetA
    if (idx === 0) {
      adjacent.push(route.planetA);
    } else {
      adjacent.push(route.comets[idx - 1]);
    }
    // Can move to next comet or planetB
    if (idx === route.comets.length - 1) {
      adjacent.push(route.planetB);
    } else {
      adjacent.push(route.comets[idx + 1]);
    }
  }

  return adjacent;
}

// Calculate movement capacity based on ship upgrades
function getMovementCapacity(state: GameState, playerId: string): number {
  const player = state.players.find(p => p.id === playerId)!;
  const pilotCount = player.ship.slots.filter(s => s.content === 'pilot').length;
  // Base movement is 2 (cargo class), +3 per pilot upgrade tier
  // Threshold 8 = scout (fast), 5 = cruiser, 2 = cargo
  // Each pilot in a slot with threshold X contributes movement
  let movement = 2; // base
  for (const slot of player.ship.slots) {
    if (slot.content === 'pilot') {
      movement += slot.threshold === 8 ? 3 : slot.threshold === 5 ? 2 : 1;
    }
  }
  return movement;
}

export function moveShip(state: GameState, playerId: string, path: string[]): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState;
  const player = newState.players.find(p => p.id === playerId);
  if (!player) throw new Error('Player not found');

  if (newState.turnPhase !== 'action') {
    throw new Error('Cannot move outside of action phase');
  }

  if (newState.players[newState.currentPlayerIndex].id !== playerId) {
    throw new Error('Not your turn');
  }

  if (path.length === 0) {
    throw new Error('Path must not be empty');
  }

  // Calculate red energy cost (1 per step)
  const steps = path.length;
  const maxMovement = getMovementCapacity(newState, playerId);

  if (steps > maxMovement) {
    throw new Error(`Cannot move ${steps} steps, max movement is ${maxMovement}`);
  }

  const redCost = steps;
  if (player.energy.red < redCost) {
    throw new Error(`Need ${redCost} red energy, have ${player.energy.red}`);
  }

  // Validate path connectivity
  let currentPos = player.cometId || player.planetId;
  for (const nextPos of path) {
    const adjacent = getAdjacentNodes(newState, currentPos);
    if (!adjacent.includes(nextPos)) {
      throw new Error(`Cannot move from ${currentPos} to ${nextPos} - not adjacent`);
    }
    currentPos = nextPos;
  }

  // Check that comets on the path are passable (not blocked by other player's route cubes unless player owns them)
  for (const nodeId of path) {
    const comet = newState.board.comets.find(c => c.id === nodeId);
    if (comet && comet.routeCube && comet.routeCube !== playerId) {
      // Can pass through other player's route cubes but must pay
      // For simplicity, we allow passage
    }
  }

  // Apply movement
  player.energy.red -= redCost;
  newState.energySupply.red += redCost;

  const finalPos = path[path.length - 1];
  const isPlanet = newState.board.planets.some(p => p.id === finalPos);

  if (isPlanet) {
    player.planetId = finalPos;
    player.cometId = undefined;
  } else {
    // On a comet
    player.cometId = finalPos;
    const route = newState.board.routes.find(r => r.comets.includes(finalPos));
    if (route) {
      // Stay associated with a nearby planet for reference
      player.planetId = route.planetA;
    }
  }

  return newState;
}

// Helper: find shortest path between two planets (BFS)
export function findPath(state: GameState, from: string, to: string): string[] | null {
  if (from === to) return [];

  const visited = new Set<string>();
  const queue: { node: string; path: string[] }[] = [{ node: from, path: [] }];
  visited.add(from);

  while (queue.length > 0) {
    const { node, path } = queue.shift()!;
    const adjacent = getAdjacentNodes(state, node);

    for (const next of adjacent) {
      if (visited.has(next)) continue;
      const newPath = [...path, next];

      if (next === to) return newPath;

      visited.add(next);
      queue.push({ node: next, path: newPath });
    }
  }

  return null;
}
