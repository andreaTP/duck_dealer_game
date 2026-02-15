import { Server, Socket } from 'socket.io';
import { GameAction } from '@duck-dealer/shared';
import { applyAction } from '../engine/game-engine';
import * as lobby from '../lobby/lobby-manager';

export function setupGameHandlers(io: Server): void {
  io.on('connection', (socket: Socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on('join_game', (data: { gameId: string; playerId: string; playerName: string }) => {
      const { gameId, playerId, playerName } = data;
      try {
        const lobbyInfo = lobby.joinGame(gameId, playerId, playerName);
        socket.join(gameId);
        io.to(gameId).emit('lobby_update', lobbyInfo);

        // If game is already in progress, send current state
        const state = lobby.getGameState(gameId);
        if (state) {
          socket.emit('game_state', state);
        }
      } catch (err: any) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('start_game', (data: { gameId: string }) => {
      try {
        const state = lobby.startGame(data.gameId);
        io.to(data.gameId).emit('game_state', state);
      } catch (err: any) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('game_action', (data: { gameId: string; playerId: string; action: GameAction }) => {
      const { gameId, playerId, action } = data;
      try {
        const currentState = lobby.getGameState(gameId);
        if (!currentState) {
          socket.emit('error', { message: 'Game not found' });
          return;
        }

        const newState = applyAction(currentState, playerId, action);
        lobby.updateGameState(gameId, newState);
        io.to(gameId).emit('game_state', newState);
      } catch (err: any) {
        socket.emit('action_error', { message: err.message, action });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);
    });
  });
}
