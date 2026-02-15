import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { GameState } from '@duck-dealer/shared';

interface TurnInfoProps {
  gameState: GameState;
  currentPlayerId: string;
}

export default function TurnInfo({ gameState, currentPlayerId }: TurnInfoProps) {
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const isMyTurn = currentPlayer.id === currentPlayerId;
  const filledTurnSlots = gameState.turnTrack.filter(s => s !== null).length;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>Turn: </Text>
        <Text style={styles.value}>{filledTurnSlots}/{gameState.turnTrack.length}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Current: </Text>
        <View style={[styles.playerDot, { backgroundColor: currentPlayer.color }]} />
        <Text style={[styles.value, isMyTurn && styles.myTurn]}>
          {isMyTurn ? 'Your turn!' : currentPlayer.name}
        </Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Phase: </Text>
        <Text style={styles.phase}>{gameState.turnPhase}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a2e',
    borderRadius: 8,
    padding: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  label: {
    color: '#888',
    fontSize: 12,
  },
  value: {
    color: '#e0e0e0',
    fontSize: 12,
    fontWeight: 'bold',
  },
  myTurn: {
    color: '#2ecc71',
  },
  phase: {
    color: '#f39c12',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  playerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
});
