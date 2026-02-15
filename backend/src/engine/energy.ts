import { GameState, EnergyType } from '@duck-dealer/shared';

export function accumulateEnergy(state: GameState, playerId: string, energyType: EnergyType): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState;
  const player = newState.players.find(p => p.id === playerId);
  if (!player) throw new Error('Player not found');

  if (newState.turnPhase !== 'choose' && newState.turnPhase !== 'accumulate') {
    throw new Error('Cannot accumulate energy in current phase');
  }

  if (newState.players[newState.currentPlayerIndex].id !== playerId) {
    throw new Error('Not your turn');
  }

  if (newState.energySupply[energyType] <= 0) {
    throw new Error(`No ${energyType} energy available in supply`);
  }

  // Give player 1 energy token
  player.energy[energyType] += 1;
  newState.energySupply[energyType] -= 1;

  // Place turn cube on turn track
  const nextSlot = newState.turnTrack.findIndex(s => s === null);
  if (nextSlot !== -1) {
    newState.turnTrack[nextSlot] = playerId;
    newState.currentTurn = nextSlot;
  }

  // Advance to next player
  advanceToNextPlayer(newState);

  return newState;
}

export function advanceToNextPlayer(state: GameState): void {
  // Check if game is over (turn track full)
  const filledSlots = state.turnTrack.filter(s => s !== null).length;
  if (filledSlots >= state.turnTrack.length) {
    state.phase = 'finished';
    return;
  }

  state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
  state.turnPhase = 'choose';
  state.actionState = undefined;
}
