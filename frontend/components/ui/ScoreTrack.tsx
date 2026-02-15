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
      {sorted.map((player, i) => (
        <View key={player.id} style={styles.row}>
          <View style={[styles.colorDot, { backgroundColor: player.color }]} />
          <Text style={styles.name}>{player.name}</Text>
          <Text style={styles.score}>{player.score} VP</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a2e',
    borderRadius: 8,
    padding: 10,
  },
  title: {
    color: '#e0e0e0',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  name: {
    color: '#ccc',
    fontSize: 13,
    flex: 1,
  },
  score: {
    color: '#f1c40f',
    fontSize: 13,
    fontWeight: 'bold',
  },
});
