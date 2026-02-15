import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Player } from '@duck-dealer/shared';

interface EnergyDisplayProps {
  player: Player;
}

const ENERGY_COLORS: Record<string, string> = {
  red: '#c0392b',
  yellow: '#d4ac0d',
  blue: '#2471a3',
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
            <View style={[styles.dot, { backgroundColor: ENERGY_COLORS[type] }]}>
              <Text style={[styles.count, type === 'yellow' && { color: '#000' }]}>
                {player.energy[type]}
              </Text>
            </View>
            <Text style={styles.label}>{ENERGY_LABELS[type]}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1b2838',
    borderRadius: 8,
    padding: 10,
    flex: 1,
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
    gap: 12,
    justifyContent: 'center',
  },
  energyItem: {
    alignItems: 'center',
  },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  count: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  label: {
    color: '#5a7a9a',
    fontSize: 9,
    marginTop: 3,
  },
});
