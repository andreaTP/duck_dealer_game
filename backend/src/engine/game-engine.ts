import { GameState, GameAction } from '@duck-dealer/shared';
import { accumulateEnergy, advanceToNextPlayer } from './energy';
import { moveShip } from './movement';
import { buildFactory, buildCustomer, buildSpaceport, placeRoute } from './building';
import { tradeMine, tradeFactory, tradeSpaceport, tradeCustomer, discardGoods } from './trading';

export function applyAction(
  state: GameState,
  playerId: string,
  action: GameAction,
): GameState {
  // Verify it's this player's turn
  if (state.players[state.currentPlayerIndex].id !== playerId) {
    throw new Error('Not your turn');
  }

  if (state.phase !== 'playing') {
    throw new Error('Game is not in playing phase');
  }

  switch (action.type) {
    case 'accumulate_energy':
      return accumulateEnergy(state, playerId, action.energyType);

    case 'start_action_turn': {
      if (state.turnPhase !== 'choose') {
        throw new Error('Can only start action turn from choose phase');
      }
      const newState = JSON.parse(JSON.stringify(state)) as GameState;
      newState.turnPhase = 'action';
      newState.actionState = {
        routesPlacedThisTurn: 0,
        hasPlacedTurnCube: false,
      };
      // Place turn cube on TWO slots
      let placed = 0;
      for (let i = 0; i < newState.turnTrack.length && placed < 2; i++) {
        if (newState.turnTrack[i] === null) {
          newState.turnTrack[i] = playerId;
          newState.currentTurn = i;
          placed++;
        }
      }
      if (newState.actionState) {
        newState.actionState.hasPlacedTurnCube = true;
      }
      return newState;
    }

    case 'move':
      return moveShip(state, playerId, action.path);

    case 'place_route':
      return placeRoute(state, playerId, action.cometId);

    case 'build_factory':
      return buildFactory(state, playerId, action.planetId, action.factoryIndex);

    case 'build_customer':
      return buildCustomer(state, playerId, action.planetId);

    case 'build_spaceport':
      return buildSpaceport(state, playerId, action.planetId);

    case 'trade_mine':
      return tradeMine(state, playerId, action.planetId);

    case 'trade_factory':
      return tradeFactory(state, playerId, action.planetId);

    case 'trade_spaceport':
      return tradeSpaceport(state, playerId, action.planetId, action.upgradeType);

    case 'trade_customer':
      return tradeCustomer(state, playerId, action.planetId, action.good);

    case 'discard_goods':
      return discardGoods(state, playerId, action.goods);

    case 'end_turn': {
      if (state.turnPhase !== 'action') {
        throw new Error('Can only end turn during action phase');
      }
      const newState = JSON.parse(JSON.stringify(state)) as GameState;
      advanceToNextPlayer(newState);
      return newState;
    }

    case 'place_portal': {
      const newState = JSON.parse(JSON.stringify(state)) as GameState;
      const player = newState.players.find(p => p.id === playerId);
      if (!player) throw new Error('Player not found');
      if (player.portalsPlaced >= 2) throw new Error('All portals already placed');
      player.schrodingerPortals[player.portalsPlaced] = {
        entrance: action.entrance,
        exit: action.exit,
      };
      player.portalsPlaced += 1;
      return newState;
    }

    case 'claim_privilege': {
      const newState = JSON.parse(JSON.stringify(state)) as GameState;
      const player = newState.players.find(p => p.id === playerId);
      if (!player) throw new Error('Player not found');
      if (player.privilegeDiscsRemaining <= 0) throw new Error('No privilege discs remaining');

      const planet = newState.board.planets.find(p => p.id === action.planetId);
      if (!planet) throw new Error('Planet not found');
      if (player.planetId !== action.planetId) throw new Error('Must be on the planet');

      const slot = planet.slots[action.slotIndex];
      if (!slot || !slot.tileId) throw new Error('No tile in this slot');

      const tile = newState.tiles[slot.tileId];
      if (tile.privilege) throw new Error('Tile already has a privilege disc');

      tile.privilege = playerId;
      player.privilegeDiscsRemaining -= 1;
      return newState;
    }

    default:
      throw new Error(`Unknown action type: ${(action as any).type}`);
  }
}
