import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Player } from '@duck-dealer/shared';

interface ScoreTrackProps {
  players: Player[];
}

export default function ScoreTrack({ players }: ScoreTrackProps) {
  const sorted = [...players].sort((a, b) => b.score - a.score);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Scores</Text>
      {sorted.map((player) => (
        <View key={player.id} style={styles.row}>
          <View style={[styles.colorDot, { backgroundColor: player.color }]} />
          <Text style={styles.name} numberOfLines={1}>{player.name}</Text>
          <Text style={styles.score}>{player.score}</Text>
        </View>
      ))}
    </View>
  );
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  name: {
    color: '#bbb',
    fontSize: 12,
    flex: 1,
  },
  score: {
    color: '#f1c40f',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
