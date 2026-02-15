import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { GameState, GameAction, EnergyType, Factory } from '@duck-dealer/shared';

interface ActionPanelProps {
  gameState: GameState;
  playerId: string;
  onAction: (action: GameAction) => void;
  selectedPlanet: string | null;
  actionError: string | null;
}

type SubMenu = null | 'energy' | 'move' | 'build' | 'trade';

export default function ActionPanel({
  gameState, playerId, onAction, selectedPlanet, actionError,
}: ActionPanelProps) {
  const [subMenu, setSubMenu] = useState<SubMenu>(null);
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const isMyTurn = currentPlayer.id === playerId;
  const me = gameState.players.find(p => p.id === playerId);

  if (!isMyTurn || !me) {
    return (
      <View style={styles.container}>
        <Text style={styles.waiting}>
          Waiting for {currentPlayer.name}...
        </Text>
        {actionError && <Text style={styles.error}>{actionError}</Text>}
      </View>
    );
  }

  if (gameState.phase === 'finished') {
    return (
      <View style={styles.container}>
        <Text style={styles.finished}>Game Over!</Text>
        {gameState.players
          .sort((a, b) => b.score - a.score)
          .map((p, i) => (
            <Text key={p.id} style={styles.finalScore}>
              {i + 1}. {p.name}: {p.score} VP
            </Text>
          ))}
      </View>
    );
  }

  // Choose phase: accumulate or action
  if (gameState.turnPhase === 'choose') {
    return (
      <View style={styles.container}>
        <Text style={styles.prompt}>Choose your turn type:</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.actionButton, styles.energyButton]}
            onPress={() => setSubMenu('energy')}
          >
            <Text style={styles.buttonText}>Accumulate Energy</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionTurnButton]}
            onPress={() => onAction({ type: 'start_action_turn' })}
          >
            <Text style={styles.buttonText}>Perform Actions</Text>
          </TouchableOpacity>
        </View>
        {subMenu === 'energy' && (
          <View style={styles.subMenu}>
            <Text style={styles.subTitle}>Choose energy type:</Text>
            <View style={styles.buttonRow}>
              {(['red', 'yellow', 'blue'] as EnergyType[]).map(type => (
                <TouchableOpacity
                  key={type}
                  style={[styles.energyChoice, { backgroundColor: energyColor(type) }]}
                  onPress={() => {
                    onAction({ type: 'accumulate_energy', energyType: type });
                    setSubMenu(null);
                  }}
                >
                  <Text style={styles.buttonText}>{energyLabel(type)}</Text>
                  <Text style={styles.smallText}>{gameState.energySupply[type]} left</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
        {actionError && <Text style={styles.error}>{actionError}</Text>}
      </View>
    );
  }

  // Action phase
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.prompt}>Action Phase - Choose actions:</Text>
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: '#e74c3c' }]}
          onPress={() => setSubMenu(subMenu === 'move' ? null : 'move')}
        >
          <Text style={styles.buttonText}>Move</Text>
          <Text style={styles.smallText}>{me.energy.red} energy</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: '#f1c40f' }]}
          onPress={() => setSubMenu(subMenu === 'build' ? null : 'build')}
        >
          <Text style={[styles.buttonText, { color: '#000' }]}>Build</Text>
          <Text style={[styles.smallText, { color: '#333' }]}>{me.energy.yellow} energy</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: '#3498db' }]}
          onPress={() => setSubMenu(subMenu === 'trade' ? null : 'trade')}
        >
          <Text style={styles.buttonText}>Trade</Text>
          <Text style={styles.smallText}>{me.energy.blue} energy</Text>
        </TouchableOpacity>
      </View>

      {subMenu === 'move' && selectedPlanet && (
        <View style={styles.subMenu}>
          <Text style={styles.subTitle}>Move to {selectedPlanet}</Text>
          <TouchableOpacity
            style={styles.confirmButton}
            onPress={() => {
              onAction({ type: 'move', path: [selectedPlanet] });
              setSubMenu(null);
            }}
          >
            <Text style={styles.buttonText}>Confirm Move</Text>
          </TouchableOpacity>
          <Text style={styles.hint}>Select a planet on the map first</Text>
        </View>
      )}

      {subMenu === 'move' && !selectedPlanet && (
        <View style={styles.subMenu}>
          <Text style={styles.hint}>Select a destination planet on the map</Text>
        </View>
      )}

      {subMenu === 'build' && (
        <View style={styles.subMenu}>
          <Text style={styles.subTitle}>Build on {me.planetId}</Text>
          <View style={styles.buttonCol}>
            {gameState.factorySupply.length > 0 && (
              <TouchableOpacity
                style={styles.subButton}
                onPress={() => {
                  onAction({ type: 'build_factory', planetId: me.planetId, factoryIndex: 0 });
                  setSubMenu(null);
                }}
              >
                <Text style={styles.buttonText}>
                  Build Factory ({gameState.factorySupply[0].output})
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.subButton}
              onPress={() => {
                onAction({ type: 'build_customer', planetId: me.planetId });
                setSubMenu(null);
              }}
            >
              <Text style={styles.buttonText}>Build Customer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.subButton}
              onPress={() => {
                onAction({ type: 'build_spaceport', planetId: me.planetId });
                setSubMenu(null);
              }}
            >
              <Text style={styles.buttonText}>Build Spaceport</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {subMenu === 'trade' && (
        <View style={styles.subMenu}>
          <Text style={styles.subTitle}>Trade on {me.planetId}</Text>
          <View style={styles.buttonCol}>
            <TouchableOpacity
              style={styles.subButton}
              onPress={() => {
                onAction({ type: 'trade_mine', planetId: me.planetId });
                setSubMenu(null);
              }}
            >
              <Text style={styles.buttonText}>Mine (get primary good)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.subButton}
              onPress={() => {
                onAction({ type: 'trade_factory', planetId: me.planetId });
                setSubMenu(null);
              }}
            >
              <Text style={styles.buttonText}>Use Factory</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.subButton}
              onPress={() => {
                onAction({ type: 'trade_spaceport', planetId: me.planetId, upgradeType: 'cargo' });
                setSubMenu(null);
              }}
            >
              <Text style={styles.buttonText}>Upgrade Ship</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <TouchableOpacity
        style={[styles.actionButton, styles.endTurnButton]}
        onPress={() => {
          onAction({ type: 'end_turn' });
          setSubMenu(null);
        }}
      >
        <Text style={styles.buttonText}>End Turn</Text>
      </TouchableOpacity>

      {actionError && <Text style={styles.error}>{actionError}</Text>}
    </ScrollView>
  );
}

function energyColor(type: EnergyType): string {
  return { red: '#e74c3c', yellow: '#f1c40f', blue: '#3498db' }[type];
}

function energyLabel(type: EnergyType): string {
  return { red: 'Red (Move)', yellow: 'Yellow (Build)', blue: 'Blue (Trade)' }[type];
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a2e',
    borderRadius: 8,
    padding: 12,
    maxHeight: 300,
  },
  prompt: {
    color: '#e0e0e0',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  waiting: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
  },
  finished: {
    color: '#f1c40f',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  finalScore: {
    color: '#e0e0e0',
    fontSize: 16,
    marginBottom: 4,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  buttonCol: {
    gap: 6,
  },
  actionButton: {
    flex: 1,
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  energyButton: {
    backgroundColor: '#2c3e50',
  },
  actionTurnButton: {
    backgroundColor: '#e94560',
  },
  endTurnButton: {
    backgroundColor: '#7f8c8d',
    marginTop: 8,
  },
  energyChoice: {
    flex: 1,
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  smallText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
  },
  subMenu: {
    backgroundColor: '#0f3460',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  subTitle: {
    color: '#e0e0e0',
    fontSize: 13,
    marginBottom: 8,
  },
  subButton: {
    backgroundColor: '#16213e',
    borderRadius: 6,
    padding: 10,
    alignItems: 'center',
  },
  confirmButton: {
    backgroundColor: '#2ecc71',
    borderRadius: 6,
    padding: 10,
    alignItems: 'center',
    marginBottom: 4,
  },
  hint: {
    color: '#888',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 4,
  },
  error: {
    color: '#e74c3c',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },
});
