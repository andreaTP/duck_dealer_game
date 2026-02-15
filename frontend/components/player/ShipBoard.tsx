import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Player } from '@duck-dealer/shared';

interface ShipBoardProps {
  player: Player;
}

const SLOT_COLORS: Record<string, string> = {
  empty: '#1e3a5f',
  cargo: '#e67e22',
  pilot: '#c0392b',
  builder: '#d4ac0d',
  merchant: '#2471a3',
};

const SLOT_LABELS: Record<string, string> = {
  empty: '',
  cargo: 'C',
  pilot: 'P',
  builder: 'B',
  merchant: 'M',
};

export default function ShipBoard({ player }: ShipBoardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ship</Text>
      <View style={styles.slotsRow}>
        {player.ship.slots.map((slot, i) => (
          <View
            key={i}
            style={[styles.slot, { backgroundColor: SLOT_COLORS[slot.content] }]}
          >
            <Text style={styles.slotThreshold}>{slot.threshold}</Text>
            {slot.content !== 'empty' && (
              <Text style={[styles.slotLabel, slot.content === 'builder' && { color: '#000' }]}>
                {SLOT_LABELS[slot.content]}
              </Text>
            )}
          </View>
        ))}
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.info}>Routes: {player.routeCubesRemaining}</Text>
        <Text style={styles.info}>Priv: {player.privilegeDiscsRemaining}</Text>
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
  slotsRow: {
    flexDirection: 'row',
    gap: 3,
    marginBottom: 6,
  },
  slot: {
    width: 26,
    height: 26,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slotThreshold: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 7,
    position: 'absolute',
    top: 1,
    right: 2,
  },
  slotLabel: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  infoRow: {
    flexDirection: 'row',
    gap: 10,
  },
  info: {
    color: '#5a7a9a',
    fontSize: 10,
  },
});
