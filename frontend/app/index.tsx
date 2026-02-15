import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  FlatList, StyleSheet, Alert,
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

  // Generate player ID on mount
  useEffect(() => {
    if (!playerId) {
      setPlayerInfo(generateId(), '');
    }
  }, [playerId, setPlayerInfo]);

  // Poll for games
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

  // Navigate to game when it starts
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
        <Text style={styles.title}>Duck Dealer</Text>
        <Text style={styles.subtitle}>Space Trading Board Game</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Enter your name..."
            placeholderTextColor="#666"
            value={nameInput}
            onChangeText={setNameInput}
            onSubmitEditing={handleRegister}
          />
          <TouchableOpacity style={styles.button} onPress={handleRegister}>
            <Text style={styles.buttonText}>Play</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>Welcome, {playerName}!</Text>

      {currentLobby ? (
        <View style={styles.lobbyCard}>
          <Text style={styles.lobbyTitle}>{currentLobby.name}</Text>
          <Text style={styles.lobbyInfo}>
            Players: {currentLobby.players.map(p => p.name).join(', ')}
          </Text>
          <Text style={styles.lobbyInfo}>
            {currentLobby.players.length}/{currentLobby.maxPlayers} players
          </Text>
          {currentLobby.players.length >= 2 && (
            <TouchableOpacity
              style={[styles.button, styles.startButton]}
              onPress={() => handleStartGame(currentLobby.id)}
            >
              <Text style={styles.buttonText}>Start Game</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <>
          <View style={styles.createSection}>
            <Text style={styles.sectionTitle}>Create Game</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder="Game name..."
                placeholderTextColor="#666"
                value={gameNameInput}
                onChangeText={setGameNameInput}
              />
              <TouchableOpacity style={styles.button} onPress={handleCreateGame}>
                <Text style={styles.buttonText}>Create</Text>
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
                <Text style={styles.gameName}>{item.name}</Text>
                <Text style={styles.gameInfo}>
                  {item.players.length}/{item.maxPlayers} players
                </Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No open games. Create one!</Text>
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
    backgroundColor: '#16213e',
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#e0e0e0',
    textAlign: 'center',
    marginTop: 60,
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 40,
  },
  welcome: {
    fontSize: 20,
    color: '#e0e0e0',
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  input: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    color: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  button: {
    backgroundColor: '#e94560',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  startButton: {
    marginTop: 10,
    alignSelf: 'center',
    backgroundColor: '#2ecc71',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  createSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e0e0e0',
    marginBottom: 10,
  },
  gameItem: {
    backgroundColor: '#1a1a2e',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gameName: {
    color: '#e0e0e0',
    fontSize: 16,
    fontWeight: 'bold',
  },
  gameInfo: {
    color: '#888',
    fontSize: 14,
  },
  emptyText: {
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
  },
  lobbyCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 20,
    marginTop: 10,
  },
  lobbyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#e0e0e0',
    marginBottom: 10,
  },
  lobbyInfo: {
    color: '#aaa',
    fontSize: 15,
    marginBottom: 4,
  },
});
