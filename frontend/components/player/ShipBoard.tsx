import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Player } from '@duck-dealer/shared';

interface ShipBoardProps {
  player: Player;
}

const SLOT_COLORS: Record<string, string> = {
  empty: '#333',
  cargo: '#e67e22',
  pilot: '#e74c3c',
  builder: '#f1c40f',
  merchant: '#3498db',
};

export default function ShipBoard({ player }: ShipBoardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ship</Text>
      <View style={styles.slotsRow}>
        {player.ship.slots.map((slot, i) => (
          <View
            key={i}
            style={[
              styles.slot,
              { backgroundColor: SLOT_COLORS[slot.content] },
            ]}
          >
            <Text style={styles.slotThreshold}>{slot.threshold}</Text>
            {slot.content !== 'empty' && (
              <Text style={styles.slotLabel}>
                {slot.content.charAt(0).toUpperCase()}
              </Text>
            )}
          </View>
        ))}
      </View>
      <Text style={styles.info}>
        Route cubes: {player.routeCubesRemaining} | Privilege: {player.privilegeDiscsRemaining}
      </Text>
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
  slotsRow: {
    flexDirection: 'row',
    gap: 3,
    marginBottom: 6,
  },
  slot: {
    width: 28,
    height: 28,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#555',
  },
  slotThreshold: {
    color: '#aaa',
    fontSize: 8,
    position: 'absolute',
    top: 1,
    right: 2,
  },
  slotLabel: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  info: {
    color: '#888',
    fontSize: 11,
  },
});
