import React from 'react';
import { View, Text, Image, StyleSheet, ImageSourcePropType } from 'react-native';
import { Player, Good } from '@duck-dealer/shared';

interface GoodsInventoryProps {
  player: Player;
}

const GOOD_IMAGES: Record<string, ImageSourcePropType> = {
  rubber_ducks: require('../../assets/images/good_rubber_ducks.png'),
  plastic_beads: require('../../assets/images/good_plastic_beads.png'),
  solar_panels: require('../../assets/images/good_solar_panels.png'),
  blue_paint: require('../../assets/images/good_blue_paint.png'),
  phone_booths: require('../../assets/images/good_phone_booths.png'),
  satellites: require('../../assets/images/good_satellites.png'),
  linear_accelerator: require('../../assets/images/good_linear_accelerator.png'),
  invisible_ducks: require('../../assets/images/good_invisible_ducks.png'),
  modern_radio: require('../../assets/images/good_modern_radio.png'),
  diet_pills: require('../../assets/images/good_diet_pills.png'),
  economy: require('../../assets/images/good_economy.png'),
  modern_art: require('../../assets/images/good_modern_art.png'),
  science: require('../../assets/images/good_science.png'),
  religion: require('../../assets/images/good_religion.png'),
  politics: require('../../assets/images/good_politics.png'),
  medicine: require('../../assets/images/good_medicine.png'),
  military: require('../../assets/images/good_military.png'),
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
          <View key={`${good}-${i}`} style={styles.goodChip}>
            <Image source={GOOD_IMAGES[good]} style={styles.goodImage} />
            <Text style={styles.goodText}>{shortName(good)}</Text>
          </View>
        ))}
        {player.goods.length === 0 && (
          <Text style={styles.empty}>Empty cargo hold</Text>
        )}
      </View>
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
  goodsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  goodChip: {
    alignItems: 'center',
    backgroundColor: '#0f3460',
    borderRadius: 6,
    padding: 4,
    width: 52,
  },
  goodImage: {
    width: 36,
    height: 36,
    borderRadius: 4,
  },
  goodText: {
    color: '#ccc',
    fontSize: 8,
    marginTop: 2,
  },
  empty: {
    color: '#555',
    fontSize: 12,
    fontStyle: 'italic',
  },
});
