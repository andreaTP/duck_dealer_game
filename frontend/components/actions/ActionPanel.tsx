import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, ScrollView, ImageSourcePropType } from 'react-native';
import { GameState, GameAction, EnergyType } from '@duck-dealer/shared';

interface ActionPanelProps {
  gameState: GameState;
  playerId: string;
  onAction: (action: GameAction) => void;
  selectedPlanet: string | null;
  actionError: string | null;
}

type SubMenu = null | 'energy' | 'move' | 'build' | 'trade';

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

const TILE_IMAGES = {
  mine: require('../../assets/images/tile_mine.png'),
  factory: require('../../assets/images/tile_factory.png'),
  spaceport: require('../../assets/images/tile_spaceport.png'),
  customer: require('../../assets/images/tile_customer.png'),
};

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
        <View style={styles.waitingRow}>
          <View style={[styles.waitingDot, { backgroundColor: currentPlayer.color }]} />
          <Text style={styles.waiting}>
            Waiting for {currentPlayer.name}...
          </Text>
        </View>
        {actionError && <Text style={styles.error}>{actionError}</Text>}
      </View>
    );
  }

  if (gameState.phase === 'finished') {
    return (
      <View style={styles.container}>
        <Text style={styles.finished}>Game Over!</Text>
        {[...gameState.players]
          .sort((a, b) => b.score - a.score)
          .map((p, i) => (
            <View key={p.id} style={styles.finalRow}>
              <Text style={styles.rank}>{i === 0 ? '1st' : i === 1 ? '2nd' : i === 2 ? '3rd' : `${i+1}th`}</Text>
              <View style={[styles.finalDot, { backgroundColor: p.color }]} />
              <Text style={styles.finalName}>{p.name}</Text>
              <Text style={styles.finalVP}>{p.score} VP</Text>
            </View>
          ))}
      </View>
    );
  }

  // Choose phase
  if (gameState.turnPhase === 'choose') {
    return (
      <View style={styles.container}>
        <Text style={styles.prompt}>Choose your turn type:</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.actionButton, styles.energyButton]}
            onPress={() => setSubMenu(subMenu === 'energy' ? null : 'energy')}
          >
            <Text style={styles.buttonText}>Accumulate</Text>
            <Text style={styles.smallText}>+1 energy</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionTurnButton]}
            onPress={() => onAction({ type: 'start_action_turn' })}
          >
            <Text style={styles.buttonText}>Actions</Text>
            <Text style={styles.smallText}>spend energy</Text>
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
                  <Text style={[styles.buttonText, type === 'yellow' && { color: '#000' }]}>
                    {energyLabel(type)}
                  </Text>
                  <Text style={[styles.smallText, type === 'yellow' && { color: '#333' }]}>
                    {gameState.energySupply[type]} left
                  </Text>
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
  const planet = gameState.board.planets.find(p => p.id === me.planetId);
  const planetName = planet?.name || me.planetId;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.prompt}>Action Phase</Text>
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.actionButton, styles.moveBtn, subMenu === 'move' && styles.activeBtn]}
          onPress={() => setSubMenu(subMenu === 'move' ? null : 'move')}
        >
          <Text style={styles.buttonText}>Move</Text>
          <Text style={styles.smallText}>{me.energy.red} red</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.buildBtn, subMenu === 'build' && styles.activeBtn]}
          onPress={() => setSubMenu(subMenu === 'build' ? null : 'build')}
        >
          <Text style={[styles.buttonText, { color: '#000' }]}>Build</Text>
          <Text style={[styles.smallText, { color: '#333' }]}>{me.energy.yellow} yellow</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.tradeBtn, subMenu === 'trade' && styles.activeBtn]}
          onPress={() => setSubMenu(subMenu === 'trade' ? null : 'trade')}
        >
          <Text style={styles.buttonText}>Trade</Text>
          <Text style={styles.smallText}>{me.energy.blue} blue</Text>
        </TouchableOpacity>
      </View>

      {subMenu === 'move' && (
        <View style={styles.subMenu}>
          {selectedPlanet ? (
            <>
              <Text style={styles.subTitle}>Move to selected planet</Text>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={() => {
                  onAction({ type: 'move', path: [selectedPlanet] });
                  setSubMenu(null);
                }}
              >
                <Text style={styles.buttonText}>Confirm Move</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles.hint}>Tap a planet on the map to move there</Text>
          )}
        </View>
      )}

      {subMenu === 'build' && (
        <View style={styles.subMenu}>
          <Text style={styles.subTitle}>Build on {planetName}</Text>
          <View style={styles.buttonCol}>
            {gameState.factorySupply.slice(0, 3).map((factory, i) => (
              <TouchableOpacity
                key={i}
                style={styles.subButtonRow}
                onPress={() => {
                  onAction({ type: 'build_factory', planetId: me.planetId, factoryIndex: i });
                  setSubMenu(null);
                }}
              >
                <Image source={TILE_IMAGES.factory} style={styles.tileIcon} />
                <View style={styles.subButtonInfo}>
                  <Text style={styles.buttonText}>Factory: {factory.output.replace(/_/g, ' ')}</Text>
                  <View style={styles.recipeRow}>
                    {factory.inputs.map((inp, j) => (
                      GOOD_IMAGES[inp] ? (
                        <Image key={j} source={GOOD_IMAGES[inp]} style={styles.recipeIcon} />
                      ) : null
                    ))}
                    <Text style={styles.recipeArrow}> = </Text>
                    {GOOD_IMAGES[factory.output] && (
                      <Image source={GOOD_IMAGES[factory.output]} style={styles.recipeIcon} />
                    )}
                  </View>
                </View>
                <Text style={styles.vpBadge}>+{factory.vpOnBuild}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.subButtonRow}
              onPress={() => {
                onAction({ type: 'build_customer', planetId: me.planetId });
                setSubMenu(null);
              }}
            >
              <Image source={TILE_IMAGES.customer} style={styles.tileIcon} />
              <Text style={styles.buttonText}>Build Customer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.subButtonRow}
              onPress={() => {
                onAction({ type: 'build_spaceport', planetId: me.planetId });
                setSubMenu(null);
              }}
            >
              <Image source={TILE_IMAGES.spaceport} style={styles.tileIcon} />
              <Text style={styles.buttonText}>Build Spaceport</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {subMenu === 'trade' && (
        <View style={styles.subMenu}>
          <Text style={styles.subTitle}>Trade on {planetName}</Text>
          <View style={styles.buttonCol}>
            <TouchableOpacity
              style={styles.subButtonRow}
              onPress={() => {
                onAction({ type: 'trade_mine', planetId: me.planetId });
                setSubMenu(null);
              }}
            >
              <Image source={TILE_IMAGES.mine} style={styles.tileIcon} />
              <Text style={styles.buttonText}>Mine primary good</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.subButtonRow}
              onPress={() => {
                onAction({ type: 'trade_factory', planetId: me.planetId });
                setSubMenu(null);
              }}
            >
              <Image source={TILE_IMAGES.factory} style={styles.tileIcon} />
              <Text style={styles.buttonText}>Use Factory</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.subButtonRow}
              onPress={() => {
                onAction({ type: 'trade_spaceport', planetId: me.planetId, upgradeType: 'cargo' });
                setSubMenu(null);
              }}
            >
              <Image source={TILE_IMAGES.spaceport} style={styles.tileIcon} />
              <Text style={styles.buttonText}>Upgrade Ship</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <TouchableOpacity
        style={styles.endTurnButton}
        onPress={() => {
          onAction({ type: 'end_turn' });
          setSubMenu(null);
        }}
      >
        <Text style={styles.endTurnText}>End Turn</Text>
      </TouchableOpacity>

      {actionError && <Text style={styles.error}>{actionError}</Text>}
    </ScrollView>
  );
}

function energyColor(type: EnergyType): string {
  return { red: '#c0392b', yellow: '#d4ac0d', blue: '#2471a3' }[type];
}

function energyLabel(type: EnergyType): string {
  return { red: 'Move', yellow: 'Build', blue: 'Trade' }[type];
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1b2838',
    borderRadius: 10,
    padding: 12,
    maxHeight: 320,
    borderWidth: 1,
    borderColor: '#1e3a5f',
  },
  prompt: {
    color: '#8899aa',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  waitingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  waitingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  waiting: {
    color: '#5a7a9a',
    fontSize: 14,
  },
  finished: {
    color: '#f1c40f',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  finalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  rank: {
    color: '#5a7a9a',
    fontSize: 14,
    width: 30,
  },
  finalDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  finalName: {
    color: '#e0e0e0',
    fontSize: 16,
    flex: 1,
  },
  finalVP: {
    color: '#f1c40f',
    fontSize: 16,
    fontWeight: 'bold',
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
  activeBtn: {
    borderWidth: 2,
    borderColor: '#fff',
  },
  moveBtn: {
    backgroundColor: '#c0392b',
  },
  buildBtn: {
    backgroundColor: '#d4ac0d',
  },
  tradeBtn: {
    backgroundColor: '#2471a3',
  },
  energyButton: {
    backgroundColor: '#2c3e50',
  },
  actionTurnButton: {
    backgroundColor: '#e94560',
  },
  endTurnButton: {
    backgroundColor: '#34495e',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  endTurnText: {
    color: '#aaa',
    fontWeight: 'bold',
    fontSize: 13,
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
    color: 'rgba(255,255,255,0.6)',
    fontSize: 10,
    marginTop: 1,
  },
  subMenu: {
    backgroundColor: '#0d1b2a',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#1e3a5f',
  },
  subTitle: {
    color: '#8899aa',
    fontSize: 12,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  subButtonRow: {
    backgroundColor: '#1b2838',
    borderRadius: 6,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  subButtonInfo: {
    flex: 1,
  },
  tileIcon: {
    width: 32,
    height: 32,
    borderRadius: 4,
  },
  recipeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 3,
  },
  recipeIcon: {
    width: 20,
    height: 20,
    borderRadius: 3,
  },
  recipeArrow: {
    color: '#5a7a9a',
    fontSize: 12,
  },
  vpBadge: {
    color: '#f1c40f',
    fontWeight: 'bold',
    fontSize: 14,
  },
  confirmButton: {
    backgroundColor: '#2ecc71',
    borderRadius: 6,
    padding: 10,
    alignItems: 'center',
    marginBottom: 4,
  },
  hint: {
    color: '#5a7a9a',
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  error: {
    color: '#e74c3c',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
    backgroundColor: 'rgba(231,76,60,0.1)',
    padding: 6,
    borderRadius: 4,
  },
});
