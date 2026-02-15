// Goods
export type PrimaryGood = 'rubber_ducks' | 'plastic_beads' | 'solar_panels' | 'blue_paint' | 'phone_booths';
export type IntermediateGood = 'satellites' | 'linear_accelerator' | 'invisible_ducks' | 'modern_radio' | 'diet_pills';
export type FinalGood10 = 'economy' | 'modern_art' | 'science';
export type FinalGood30 = 'religion' | 'politics' | 'medicine' | 'military';
export type Good = PrimaryGood | IntermediateGood | FinalGood10 | FinalGood30;

// Energy
export type EnergyType = 'red' | 'yellow' | 'blue';

// Board
export interface TileSlot {
  tileId: string | null;
}

export interface Planet {
  id: string;
  name: string;
  x: number;
  y: number;
  slots: TileSlot[];
  isStartingPlanet: boolean;
}

export interface Comet {
  id: string;
  x: number;
  y: number;
  routeId: string;
  routeCube?: string; // playerId if occupied
}

export interface Route {
  id: string;
  planetA: string;
  planetB: string;
  comets: string[]; // comet IDs along this route
}

// Tiles
export interface Mine {
  type: 'mine';
  produces: PrimaryGood;
  startingPlanetId?: string;
  privilege?: string;
}

export interface Factory {
  type: 'factory';
  inputs: Good[];
  output: IntermediateGood | FinalGood10 | FinalGood30;
  built: boolean;
  vpOnBuild: number;
  privilege?: string;
}

export interface Spaceport {
  type: 'spaceport';
  upgradeType: 'cargo' | 'pilot' | 'builder' | 'merchant';
  cost: Good[];
  built: boolean;
  vpOnBuild: number;
  privilege?: string;
}

export interface Customer {
  type: 'customer';
  requires: Good;
  vp: number;
  built: boolean;
  vpOnBuild: number;
  privilege?: string;
}

export type Tile = Mine | Factory | Spaceport | Customer;

// Ship
export type ShipClass = 'scout' | 'cruiser' | 'cargo';

export interface ShipSlot {
  index: number;
  threshold: number; // 8, 5, or 2
  content: 'empty' | 'cargo' | 'pilot' | 'builder' | 'merchant';
}

export interface Ship {
  slots: ShipSlot[];
  baseCargoCapacity: number;
}

// Player
export interface Player {
  id: string;
  name: string;
  color: string;
  planetId: string;
  cometId?: string;
  ship: Ship;
  energy: { red: number; yellow: number; blue: number };
  goods: Good[];
  routeCubesRemaining: number;
  privilegeDiscsRemaining: number;
  schrodingerPortals: { entrance?: string; exit?: string }[];
  portalsPlaced: number;
  score: number;
}

// Game State
export interface ActionState {
  routesPlacedThisTurn: number;
  hasPlacedTurnCube: boolean;
}

export type TurnPhase = 'choose' | 'accumulate' | 'action';
export type GamePhase = 'lobby' | 'setup' | 'playing' | 'finished';

export interface GameState {
  id: string;
  phase: GamePhase;
  players: Player[];
  currentPlayerIndex: number;
  turnTrack: (string | null)[]; // 24 slots
  currentTurn: number;
  board: {
    planets: Planet[];
    routes: Route[];
    comets: Comet[];
  };
  tiles: Record<string, Tile>;
  customerDeck: Customer[];
  energySupply: { red: number; yellow: number; blue: number };
  factorySupply: Factory[];
  turnPhase: TurnPhase;
  actionState?: ActionState;
}

// Actions
export type GameAction =
  | { type: 'accumulate_energy'; energyType: EnergyType }
  | { type: 'start_action_turn' }
  | { type: 'place_route'; cometId: string }
  | { type: 'move'; path: string[] }
  | { type: 'build_factory'; planetId: string; factoryIndex: number }
  | { type: 'build_customer'; planetId: string }
  | { type: 'build_spaceport'; planetId: string }
  | { type: 'claim_privilege'; planetId: string; slotIndex: number }
  | { type: 'trade_mine'; planetId: string }
  | { type: 'trade_factory'; planetId: string }
  | { type: 'trade_spaceport'; planetId: string; upgradeType: string }
  | { type: 'trade_customer'; planetId: string; good: Good }
  | { type: 'place_portal'; entrance: string; exit: string }
  | { type: 'end_turn' }
  | { type: 'discard_goods'; goods: Good[] };

// Lobby types
export interface LobbyGame {
  id: string;
  name: string;
  players: { id: string; name: string }[];
  maxPlayers: number;
  status: 'waiting' | 'in_progress' | 'finished';
}
