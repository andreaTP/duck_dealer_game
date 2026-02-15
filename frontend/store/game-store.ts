import { create } from 'zustand';
import { GameState, LobbyGame } from '@duck-dealer/shared';

interface GameStore {
  // Player identity
  playerId: string;
  playerName: string;
  setPlayerInfo: (id: string, name: string) => void;

  // Lobby
  lobbyGames: LobbyGame[];
  currentLobby: LobbyGame | null;
  setLobbyGames: (games: LobbyGame[]) => void;
  setCurrentLobby: (lobby: LobbyGame | null) => void;

  // Game
  gameState: GameState | null;
  setGameState: (state: GameState) => void;

  // UI state
  selectedPlanet: string | null;
  setSelectedPlanet: (planetId: string | null) => void;
  actionError: string | null;
  setActionError: (error: string | null) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  playerId: '',
  playerName: '',
  setPlayerInfo: (id, name) => set({ playerId: id, playerName: name }),

  lobbyGames: [],
  currentLobby: null,
  setLobbyGames: (games) => set({ lobbyGames: games }),
  setCurrentLobby: (lobby) => set({ currentLobby: lobby }),

  gameState: null,
  setGameState: (state) => set({ gameState: state }),

  selectedPlanet: null,
  setSelectedPlanet: (planetId) => set({ selectedPlanet: planetId }),
  actionError: null,
  setActionError: (error) => set({ actionError: error }),
}));
