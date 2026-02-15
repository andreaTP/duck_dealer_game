import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  FlatList, StyleSheet, Alert, Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LobbyGame } from '@duck-dealer/shared';
import { useGameStore } from '../store/game-store';
import { useGameSocket } from '../hooks/useGameSocket';

function getServerUrl(): string {
  if (process.env.EXPO_PUBLIC_SERVER_URL) return process.env.EXPO_PUBLIC_SERVER_URL;
  if (typeof window !== 'undefined' && window.location?.hostname !== 'localhost') {
    return window.location.origin;
  }
  return 'http://localhost:3001';
}

const SERVER_URL = getServerUrl();

function generateId() {
  return Math.random().toString(36).substring(2, 15);
}

export default function LobbyScreen() {
  const router = useRouter();
  const {
    playerId, playerName, setPlayerInfo,
    lobbyGames, setLobbyGames,
    currentLobby, gameState,
  } = useGameStore();
  const { joinGame, startGame } = useGameSocket();

  const [nameInput, setNameInput] = useState('');
  const [gameNameInput, setGameNameInput] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    if (!playerId) {
      setPlayerInfo(generateId(), '');
    }
  }, [playerId, setPlayerInfo]);

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const res = await fetch(`${SERVER_URL}/api/games`);
        const data = await res.json();
        setLobbyGames(data);
      } catch {
        // Server not available
      }
    };
    fetchGames();
    const interval = setInterval(fetchGames, 3000);
    return () => clearInterval(interval);
  }, [setLobbyGames]);

  useEffect(() => {
    if (gameState && gameState.phase === 'playing') {
      router.push(`/game/${gameState.id}`);
    }
  }, [gameState, router]);

  const handleRegister = () => {
    if (!nameInput.trim()) return;
    setPlayerInfo(playerId, nameInput.trim());
    setIsRegistered(true);
  };

  const handleCreateGame = async () => {
    if (!gameNameInput.trim()) return;
    try {
      const res = await fetch(`${SERVER_URL}/api/games`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: gameNameInput.trim(), playerId, playerName }),
      });
      const game = await res.json();
      setGameNameInput('');
      joinGame(game.id);
    } catch {
      Alert.alert('Error', 'Failed to create game');
    }
  };

  const handleJoinGame = async (gameId: string) => {
    try {
      await fetch(`${SERVER_URL}/api/games/${gameId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId, playerName }),
      });
      joinGame(gameId);
    } catch {
      Alert.alert('Error', 'Failed to join game');
    }
  };

  const handleStartGame = async (gameId: string) => {
    startGame(gameId);
  };

  if (!isRegistered) {
    return (
      <View style={styles.container}>
        <View style={styles.heroSection}>
          <Image
            source={require('../assets/images/good_rubber_ducks.png')}
            style={styles.heroImage}
          />
          <Text style={styles.title}>DUCK DEALER</Text>
          <Text style={styles.subtitle}>Intergalactic Space Trading</Text>
          <View style={styles.goodsPreview}>
            <Image source={require('../assets/images/good_satellites.png')} style={styles.previewIcon} />
            <Image source={require('../assets/images/good_solar_panels.png')} style={styles.previewIcon} />
            <Image source={require('../assets/images/good_invisible_ducks.png')} style={styles.previewIcon} />
            <Image source={require('../assets/images/good_modern_radio.png')} style={styles.previewIcon} />
            <Image source={require('../assets/images/good_economy.png')} style={styles.previewIcon} />
          </View>
        </View>
        <View style={styles.registerCard}>
          <Text style={styles.registerPrompt}>Enter your name to begin</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Captain name..."
              placeholderTextColor="#556"
              value={nameInput}
              onChangeText={setNameInput}
              onSubmitEditing={handleRegister}
            />
            <TouchableOpacity style={styles.playButton} onPress={handleRegister}>
              <Text style={styles.playButtonText}>Launch</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.welcomeBar}>
        <Image
          source={require('../assets/images/good_rubber_ducks.png')}
          style={styles.welcomeIcon}
        />
        <Text style={styles.welcome}>Captain {playerName}</Text>
      </View>

      {currentLobby ? (
        <View style={styles.lobbyCard}>
          <Text style={styles.lobbyTitle}>{currentLobby.name}</Text>
          <View style={styles.playerList}>
            {currentLobby.players.map((p, i) => (
              <View key={p.id} style={styles.playerChip}>
                <View style={[styles.playerDot, { backgroundColor: ['#E74C3C', '#3498DB', '#2ECC71', '#F39C12', '#9B59B6'][i] }]} />
                <Text style={styles.playerChipText}>{p.name}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.lobbyInfo}>
            {currentLobby.players.length}/{currentLobby.maxPlayers} players
          </Text>
          {currentLobby.players.length < 2 && (
            <Text style={styles.waitingText}>Waiting for more players...</Text>
          )}
          {currentLobby.players.length >= 2 && (
            <TouchableOpacity
              style={styles.startButton}
              onPress={() => handleStartGame(currentLobby.id)}
            >
              <Text style={styles.startButtonText}>Start Game</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <>
          <View style={styles.createCard}>
            <Text style={styles.sectionTitle}>Create a New Game</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder="Game name..."
                placeholderTextColor="#556"
                value={gameNameInput}
                onChangeText={setGameNameInput}
                onSubmitEditing={handleCreateGame}
              />
              <TouchableOpacity style={styles.createButton} onPress={handleCreateGame}>
                <Text style={styles.createButtonText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Open Games</Text>
          <FlatList
            data={lobbyGames.filter(g => g.status === 'waiting')}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.gameItem}
                onPress={() => handleJoinGame(item.id)}
              >
                <View>
                  <Text style={styles.gameName}>{item.name}</Text>
                  <Text style={styles.gamePlayers}>
                    {item.players.map(p => p.name).join(', ')}
                  </Text>
                </View>
                <View style={styles.joinBadge}>
                  <Text style={styles.joinBadgeText}>
                    {item.players.length}/{item.maxPlayers}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Image
                  source={require('../assets/images/good_rubber_ducks.png')}
                  style={[styles.previewIcon, { opacity: 0.3 }]}
                />
                <Text style={styles.emptyText}>No open games yet</Text>
                <Text style={styles.emptySubtext}>Create one above to get started</Text>
              </View>
            }
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#0d1b2a',
  },
  heroSection: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 30,
  },
  heroImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#f1c40f',
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#f1c40f',
    textAlign: 'center',
    letterSpacing: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#5a7a9a',
    textAlign: 'center',
    marginTop: 4,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  goodsPreview: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
    opacity: 0.7,
  },
  previewIcon: {
    width: 36,
    height: 36,
    borderRadius: 6,
  },
  registerCard: {
    backgroundColor: '#1b2838',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1e3a5f',
  },
  registerPrompt: {
    color: '#8899aa',
    fontSize: 14,
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#0d1b2a',
    color: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#1e3a5f',
  },
  playButton: {
    backgroundColor: '#f1c40f',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  playButtonText: {
    color: '#0d1b2a',
    fontWeight: 'bold',
    fontSize: 16,
  },
  welcomeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  welcomeIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#f1c40f',
  },
  welcome: {
    fontSize: 20,
    color: '#e0e0e0',
    fontWeight: 'bold',
  },
  createCard: {
    backgroundColor: '#1b2838',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1e3a5f',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8899aa',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  createButton: {
    backgroundColor: '#e94560',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  createButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  gameItem: {
    backgroundColor: '#1b2838',
    borderRadius: 10,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1e3a5f',
  },
  gameName: {
    color: '#e0e0e0',
    fontSize: 16,
    fontWeight: 'bold',
  },
  gamePlayers: {
    color: '#5a7a9a',
    fontSize: 12,
    marginTop: 2,
  },
  joinBadge: {
    backgroundColor: '#0f3460',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  joinBadgeText: {
    color: '#3498db',
    fontWeight: 'bold',
    fontSize: 13,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 30,
  },
  emptyText: {
    color: '#5a7a9a',
    fontSize: 14,
    marginTop: 8,
  },
  emptySubtext: {
    color: '#3a5a7a',
    fontSize: 12,
    marginTop: 2,
  },
  lobbyCard: {
    backgroundColor: '#1b2838',
    borderRadius: 12,
    padding: 24,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#1e3a5f',
  },
  lobbyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f1c40f',
    marginBottom: 12,
  },
  playerList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  playerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0d1b2a',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  playerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  playerChipText: {
    color: '#ccc',
    fontSize: 14,
  },
  lobbyInfo: {
    color: '#5a7a9a',
    fontSize: 14,
    marginBottom: 4,
  },
  waitingText: {
    color: '#f39c12',
    fontSize: 14,
    marginTop: 8,
    fontStyle: 'italic',
  },
  startButton: {
    marginTop: 16,
    backgroundColor: '#2ecc71',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
});
