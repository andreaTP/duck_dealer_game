import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { GameAction, GameState, LobbyGame } from '@duck-dealer/shared';
import { useGameStore } from '../store/game-store';

function getServerUrl(): string {
  if (process.env.EXPO_PUBLIC_SERVER_URL) return process.env.EXPO_PUBLIC_SERVER_URL;
  if (typeof window !== 'undefined' && window.location?.hostname !== 'localhost') {
    return window.location.origin; // Same origin in production
  }
  return 'http://localhost:3001';
}

const SERVER_URL = getServerUrl();

export function useGameSocket() {
  const socketRef = useRef<Socket | null>(null);
  const {
    setGameState,
    setCurrentLobby,
    setActionError,
    playerId,
    playerName,
  } = useGameStore();

  useEffect(() => {
    const socket = io(SERVER_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to server');
    });

    socket.on('game_state', (state: GameState) => {
      setGameState(state);
    });

    socket.on('lobby_update', (lobby: LobbyGame) => {
      setCurrentLobby(lobby);
    });

    socket.on('action_error', (data: { message: string }) => {
      setActionError(data.message);
      setTimeout(() => setActionError(null), 3000);
    });

    socket.on('error', (data: { message: string }) => {
      setActionError(data.message);
      setTimeout(() => setActionError(null), 3000);
    });

    return () => {
      socket.disconnect();
    };
  }, [setGameState, setCurrentLobby, setActionError]);

  const joinGame = useCallback((gameId: string) => {
    socketRef.current?.emit('join_game', { gameId, playerId, playerName });
  }, [playerId, playerName]);

  const startGame = useCallback((gameId: string) => {
    socketRef.current?.emit('start_game', { gameId });
  }, []);

  const sendAction = useCallback((gameId: string, action: GameAction) => {
    socketRef.current?.emit('game_action', { gameId, playerId, action });
  }, [playerId]);

  return { joinGame, startGame, sendAction };
}
