import { v4 as uuid } from 'uuid';
import {
  GameState, Player, Ship, ShipSlot, Customer, Factory, Good,
} from '@duck-dealer/shared';
import {
  PLANETS, ROUTES, ALL_COMETS, getStartingTiles, PLAYER_COLORS,
  SHIP_SLOT_CONFIG, TURN_TRACK_LENGTH, STARTING_ROUTE_CUBES,
  STARTING_PRIVILEGE_DISCS, STARTING_ENERGY_SUPPLY,
} from '@duck-dealer/shared';
import { ALL_RECIPES } from '@duck-dealer/shared';

function createShip(): Ship {
  const slots: ShipSlot[] = SHIP_SLOT_CONFIG.map(cfg => ({
    index: cfg.index,
    threshold: cfg.threshold,
    content: 'empty' as const,
  }));
  return { slots, baseCargoCapacity: 1 };
}

function createPlayer(id: string, name: string, colorIndex: number, startPlanetId: string): Player {
  return {
    id,
    name,
    color: PLAYER_COLORS[colorIndex],
    planetId: startPlanetId,
    ship: createShip(),
    energy: { red: 0, yellow: 0, blue: 0 },
    goods: [],
    routeCubesRemaining: STARTING_ROUTE_CUBES,
    privilegeDiscsRemaining: STARTING_PRIVILEGE_DISCS,
    schrodingerPortals: [
      { entrance: undefined, exit: undefined },
      { entrance: undefined, exit: undefined },
    ],
    portalsPlaced: 0,
    score: 0,
  };
}

function createCustomerDeck(): Customer[] {
  const allGoods: Good[] = [
    'satellites', 'linear_accelerator', 'invisible_ducks', 'modern_radio', 'diet_pills',
    'economy', 'modern_art', 'science',
    'religion', 'politics', 'medicine', 'military',
  ];

  const customers: Customer[] = allGoods.map(good => {
    let vp: number;
    if (['satellites', 'linear_accelerator', 'invisible_ducks', 'modern_radio', 'diet_pills'].includes(good)) {
      vp = 5;
    } else if (['economy', 'modern_art', 'science'].includes(good)) {
      vp = 10;
    } else {
      vp = 30;
    }
    return {
      type: 'customer' as const,
      requires: good,
      vp,
      built: false,
      vpOnBuild: 1,
    };
  });

  // Shuffle
  for (let i = customers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [customers[i], customers[j]] = [customers[j], customers[i]];
  }

  return customers;
}

function createFactorySupply(): Factory[] {
  return ALL_RECIPES.map(recipe => ({
    type: 'factory' as const,
    inputs: recipe.inputs,
    output: recipe.output,
    built: false,
    vpOnBuild: recipe.vpOnBuild,
  }));
}

export function createGameState(
  gameId: string,
  playerInfos: { id: string; name: string }[],
): GameState {
  const tiles = getStartingTiles();
  const players = playerInfos.map((info, i) =>
    createPlayer(info.id, info.name, i, `planet_inner_${i}`)
  );

  const turnTrack: (string | null)[] = new Array(TURN_TRACK_LENGTH).fill(null);

  return {
    id: gameId,
    phase: 'playing',
    players,
    currentPlayerIndex: 0,
    turnTrack,
    currentTurn: 0,
    board: {
      planets: JSON.parse(JSON.stringify(PLANETS)),
      routes: JSON.parse(JSON.stringify(ROUTES)),
      comets: JSON.parse(JSON.stringify(ALL_COMETS)),
    },
    tiles,
    customerDeck: createCustomerDeck(),
    energySupply: {
      red: STARTING_ENERGY_SUPPLY,
      yellow: STARTING_ENERGY_SUPPLY,
      blue: STARTING_ENERGY_SUPPLY,
    },
    factorySupply: createFactorySupply(),
    turnPhase: 'choose',
    actionState: undefined,
  };
}
