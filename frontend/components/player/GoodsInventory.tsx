import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Player, Good } from '@duck-dealer/shared';

interface GoodsInventoryProps {
  player: Player;
}

const GOOD_COLORS: Record<string, string> = {
  rubber_ducks: '#f1c40f',
  plastic_beads: '#e74c3c',
  solar_panels: '#3498db',
  blue_paint: '#2980b9',
  phone_booths: '#e67e22',
  satellites: '#9b59b6',
  linear_accelerator: '#1abc9c',
  invisible_ducks: '#95a5a6',
  modern_radio: '#d35400',
  diet_pills: '#27ae60',
  economy: '#f39c12',
  modern_art: '#8e44ad',
  science: '#2c3e50',
  religion: '#c0392b',
  politics: '#7f8c8d',
  medicine: '#16a085',
  military: '#2c3e50',
};

function shortName(good: Good): string {
  const names: Record<string, string> = {
    rubber_ducks: 'Ducks',
    plastic_beads: 'Beads',
    solar_panels: 'Solar',
    blue_paint: 'Paint',
    phone_booths: 'Phone',
    satellites: 'Sat',
    linear_accelerator: 'Accel',
    invisible_ducks: 'Invis',
    modern_radio: 'Radio',
    diet_pills: 'Pills',
    economy: 'Econ',
    modern_art: 'Art',
    science: 'Sci',
    religion: 'Relig',
    politics: 'Polit',
    medicine: 'Med',
    military: 'Mil',
  };
  return names[good] || good;
}

export default function GoodsInventory({ player }: GoodsInventoryProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cargo ({player.goods.length})</Text>
      <View style={styles.goodsRow}>
        {player.goods.map((good, i) => (
          <View
            key={`${good}-${i}`}
            style={[styles.goodChip, { backgroundColor: GOOD_COLORS[good] || '#666' }]}
          >
            <Text style={styles.goodText}>{shortName(good)}</Text>
          </View>
        ))}
        {player.goods.length === 0 && (
          <Text style={styles.empty}>Empty</Text>
        )}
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
  goodsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  goodChip: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  goodText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  empty: {
    color: '#666',
    fontSize: 12,
  },
});
