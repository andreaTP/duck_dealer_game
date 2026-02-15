import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Player } from '@duck-dealer/shared';

interface EnergyDisplayProps {
  player: Player;
}

const ENERGY_COLORS: Record<string, string> = {
  red: '#e74c3c',
  yellow: '#f1c40f',
  blue: '#3498db',
};

const ENERGY_LABELS: Record<string, string> = {
  red: 'Move',
  yellow: 'Build',
  blue: 'Trade',
};

export default function EnergyDisplay({ player }: EnergyDisplayProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Energy</Text>
      <View style={styles.row}>
        {(['red', 'yellow', 'blue'] as const).map(type => (
          <View key={type} style={styles.energyItem}>
            <View style={[styles.dot, { backgroundColor: ENERGY_COLORS[type] }]} />
            <Text style={styles.count}>{player.energy[type]}</Text>
            <Text style={styles.label}>{ENERGY_LABELS[type]}</Text>
          </View>
        ))}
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
  title: {
    color: '#e0e0e0',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 16,
  },
  energyItem: {
    alignItems: 'center',
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginBottom: 2,
  },
  count: {
    color: '#e0e0e0',
    fontSize: 16,
    fontWeight: 'bold',
  },
  label: {
    color: '#888',
    fontSize: 9,
  },
});
