import { v4 as uuid } from 'uuid';
import { GameState, LobbyGame } from '@duck-dealer/shared';
import { MAX_PLAYERS, MIN_PLAYERS } from '@duck-dealer/shared';
import { createGameState } from '../engine/setup';

interface LobbyEntry {
  lobby: LobbyGame;
  gameState?: GameState;
}

const games = new Map<string, LobbyEntry>();

export function createGame(name: string, creatorId: string, creatorName: string): LobbyGame {
  const id = uuid();
  const lobby: LobbyGame = {
    id,
    name,
    players: [{ id: creatorId, name: creatorName }],
    maxPlayers: MAX_PLAYERS,
    status: 'waiting',
  };
  games.set(id, { lobby });
  return lobby;
}

export function joinGame(gameId: string, playerId: string, playerName: string): LobbyGame {
  const entry = games.get(gameId);
  if (!entry) throw new Error('Game not found');
  if (entry.lobby.status !== 'waiting') throw new Error('Game already started');
  if (entry.lobby.players.length >= entry.lobby.maxPlayers) throw new Error('Game is full');
  if (entry.lobby.players.some(p => p.id === playerId)) {
    return entry.lobby; // already joined
  }
  entry.lobby.players.push({ id: playerId, name: playerName });
  return entry.lobby;
}

export function startGame(gameId: string): GameState {
  const entry = games.get(gameId);
  if (!entry) throw new Error('Game not found');
  if (entry.lobby.status !== 'waiting') throw new Error('Game already started');
  if (entry.lobby.players.length < MIN_PLAYERS) {
    throw new Error(`Need at least ${MIN_PLAYERS} players`);
  }

  entry.lobby.status = 'in_progress';
  const state = createGameState(gameId, entry.lobby.players);
  entry.gameState = state;
  return state;
}

export function getGameState(gameId: string): GameState | undefined {
  return games.get(gameId)?.gameState;
}

export function updateGameState(gameId: string, state: GameState): void {
  const entry = games.get(gameId);
  if (entry) {
    entry.gameState = state;
    if (state.phase === 'finished') {
      entry.lobby.status = 'finished';
    }
  }
}

export function listGames(): LobbyGame[] {
  return Array.from(games.values()).map(e => e.lobby);
}

export function getGame(gameId: string): LobbyEntry | undefined {
  return games.get(gameId);
}
