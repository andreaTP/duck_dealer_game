import { GameState, GameAction, Player } from '../types/game-state';

export function validatePlayerTurn(state: GameState, playerId: string): string | null {
  if (state.phase !== 'playing') return 'Game is not in playing phase';
  if (state.players[state.currentPlayerIndex].id !== playerId) return 'Not your turn';
  return null;
}

export function getAvailableActions(state: GameState, playerId: string): string[] {
  const error = validatePlayerTurn(state, playerId);
  if (error) return [];

  const player = state.players.find(p => p.id === playerId);
  if (!player) return [];

  const actions: string[] = [];

  if (state.turnPhase === 'choose') {
    actions.push('accumulate_energy', 'start_action_turn');
  }

  if (state.turnPhase === 'action') {
    if (player.energy.red > 0) actions.push('move');
    if (player.energy.yellow > 0) actions.push('build_factory', 'build_customer', 'build_spaceport');
    if (player.energy.blue > 0) actions.push('trade_mine', 'trade_factory', 'trade_spaceport', 'trade_customer');
    if (player.routeCubesRemaining > 0) actions.push('place_route');
    actions.push('end_turn');
  }

  return actions;
}

export function getCurrentPlayer(state: GameState): Player {
  return state.players[state.currentPlayerIndex];
}

export function isGameOver(state: GameState): boolean {
  return state.phase === 'finished' ||
    state.turnTrack.every(s => s !== null);
}
