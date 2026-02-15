import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useGameStore } from '../../store/game-store';
import { useGameSocket } from '../../hooks/useGameSocket';
import GalaxyMap from '../../components/board/GalaxyMap';
import ShipBoard from '../../components/player/ShipBoard';
import EnergyDisplay from '../../components/player/EnergyDisplay';
import GoodsInventory from '../../components/player/GoodsInventory';
import ActionPanel from '../../components/actions/ActionPanel';
import ScoreTrack from '../../components/ui/ScoreTrack';
import TurnInfo from '../../components/ui/TurnInfo';

export default function GameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { gameState, playerId, selectedPlanet, actionError } = useGameStore();
  const { joinGame, sendAction } = useGameSocket();

  useEffect(() => {
    if (id) {
      joinGame(id);
    }
  }, [id, joinGame]);

  if (!gameState) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Loading game...</Text>
      </View>
    );
  }

  const me = gameState.players.find(p => p.id === playerId);

  return (
    <View style={styles.container}>
      {/* Top bar: Turn info + Scores */}
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <TurnInfo gameState={gameState} currentPlayerId={playerId} />
        </View>
        <View style={styles.topRight}>
          <ScoreTrack players={gameState.players} />
        </View>
      </View>

      {/* Main area: Galaxy map */}
      <View style={styles.mapContainer}>
        <GalaxyMap gameState={gameState} />
      </View>

      {/* Bottom area: Player info + Actions */}
      <View style={styles.bottomArea}>
        {me && (
          <View style={styles.playerInfo}>
            <View style={styles.playerInfoRow}>
              <EnergyDisplay player={me} />
              <ShipBoard player={me} />
            </View>
            <GoodsInventory player={me} />
          </View>
        )}
        <ActionPanel
          gameState={gameState}
          playerId={playerId}
          onAction={(action) => sendAction(gameState.id, action)}
          selectedPlanet={selectedPlanet}
          actionError={actionError}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#16213e',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#16213e',
  },
  loadingText: {
    color: '#e0e0e0',
    fontSize: 18,
  },
  topBar: {
    flexDirection: 'row',
    padding: 8,
    gap: 8,
  },
  topLeft: {
    flex: 1,
  },
  topRight: {
    flex: 1,
  },
  mapContainer: {
    flex: 1,
    margin: 8,
  },
  bottomArea: {
    padding: 8,
    gap: 8,
  },
  playerInfo: {
    gap: 6,
  },
  playerInfoRow: {
    flexDirection: 'row',
    gap: 8,
  },
});
