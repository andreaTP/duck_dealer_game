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
  const progress = filledTurnSlots / gameState.turnTrack.length;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Turn</Text>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>
      <Text style={styles.turnCount}>{filledTurnSlots}/{gameState.turnTrack.length}</Text>
      <View style={styles.currentRow}>
        <View style={[styles.playerDot, { backgroundColor: currentPlayer.color }]} />
        <Text style={[styles.currentText, isMyTurn && styles.myTurn]}>
          {isMyTurn ? 'Your turn' : currentPlayer.name}
        </Text>
      </View>
      <View style={styles.phaseRow}>
        <View style={[styles.phaseBadge, phaseStyle(gameState.turnPhase)]}>
          <Text style={styles.phaseText}>{gameState.turnPhase}</Text>
        </View>
      </View>
    </View>
  );
}

function phaseStyle(phase: string) {
  switch (phase) {
    case 'choose': return { backgroundColor: '#2c3e50' };
    case 'accumulate': return { backgroundColor: '#27ae60' };
    case 'action': return { backgroundColor: '#e94560' };
    default: return { backgroundColor: '#333' };
  }
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1b2838',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#1e3a5f',
  },
  title: {
    color: '#8899aa',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#0d1b2a',
    borderRadius: 2,
    marginBottom: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#f1c40f',
    borderRadius: 2,
  },
  turnCount: {
    color: '#5a7a9a',
    fontSize: 10,
    marginBottom: 6,
  },
  currentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  playerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  currentText: {
    color: '#bbb',
    fontSize: 12,
  },
  myTurn: {
    color: '#2ecc71',
    fontWeight: 'bold',
  },
  phaseRow: {
    flexDirection: 'row',
  },
  phaseBadge: {
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  phaseText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
});
