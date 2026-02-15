import React from 'react';
import { Circle, Text as SvgText, G } from 'react-native-svg';
import { Planet as PlanetType, Tile, Player } from '@duck-dealer/shared';

interface PlanetProps {
  planet: PlanetType;
  tiles: Record<string, Tile>;
  players: Player[];
  isSelected: boolean;
  onPress: () => void;
}

export default function Planet({ planet, tiles, players, isSelected, onPress }: PlanetProps) {
  const playersHere = players.filter(p => p.planetId === planet.id && !p.cometId);
  const radius = planet.isStartingPlanet ? 30 : 35;

  return (
    <G onPress={onPress}>
      {/* Planet circle */}
      <Circle
        cx={planet.x}
        cy={planet.y}
        r={radius}
        fill={planet.isStartingPlanet ? '#2c3e50' : '#34495e'}
        stroke={isSelected ? '#f1c40f' : '#7f8c8d'}
        strokeWidth={isSelected ? 3 : 1.5}
      />

      {/* Planet name */}
      <SvgText
        x={planet.x}
        y={planet.y - radius - 8}
        fill="#bdc3c7"
        fontSize={10}
        textAnchor="middle"
      >
        {planet.name}
      </SvgText>

      {/* Tile indicators */}
      {planet.slots.map((slot, i) => {
        const tile = slot.tileId ? tiles[slot.tileId] : null;
        const slotX = planet.x - 12 + i * 12;
        const slotY = planet.y + 8;
        let color = '#555';
        if (tile) {
          switch (tile.type) {
            case 'mine': color = '#e67e22'; break;
            case 'factory': color = '#9b59b6'; break;
            case 'spaceport': color = '#3498db'; break;
            case 'customer': color = '#2ecc71'; break;
          }
        }
        return (
          <Circle
            key={i}
            cx={slotX}
            cy={slotY}
            r={4}
            fill={color}
          />
        );
      })}

      {/* Player ships on this planet */}
      {playersHere.map((player, i) => {
        const shipX = planet.x - 10 + i * 10;
        const shipY = planet.y - 8;
        return (
          <Circle
            key={player.id}
            cx={shipX}
            cy={shipY}
            r={5}
            fill={player.color}
            stroke="#fff"
            strokeWidth={1}
          />
        );
      })}
    </G>
  );
}
