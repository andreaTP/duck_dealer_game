import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg from 'react-native-svg';
import { GameState } from '@duck-dealer/shared';
import PlanetComponent from './Planet';
import RouteComponent from './Route';
import { useGameStore } from '../../store/game-store';

interface GalaxyMapProps {
  gameState: GameState;
}

export default function GalaxyMap({ gameState }: GalaxyMapProps) {
  const { selectedPlanet, setSelectedPlanet } = useGameStore();

  return (
    <View style={styles.container}>
      <Svg viewBox="0 0 1000 1000" style={styles.svg}>
        {/* Routes (drawn first, behind planets) */}
        {gameState.board.routes.map(route => (
          <RouteComponent
            key={route.id}
            route={route}
            planets={gameState.board.planets}
            comets={gameState.board.comets}
            players={gameState.players}
          />
        ))}

        {/* Planets */}
        {gameState.board.planets.map(planet => (
          <PlanetComponent
            key={planet.id}
            planet={planet}
            tiles={gameState.tiles}
            players={gameState.players}
            isSelected={selectedPlanet === planet.id}
            onPress={() => setSelectedPlanet(
              selectedPlanet === planet.id ? null : planet.id
            )}
          />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050d1a',
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1e3a5f',
  },
  svg: {
    width: '100%',
    height: '100%',
  },
});
