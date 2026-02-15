import express from 'express';
import cors from 'cors';
import path from 'path';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { setupGameHandlers } from './socket/game-handler';
import * as lobby from './lobby/lobby-manager';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

// REST endpoints for lobby
app.post('/api/games', (req, res) => {
  try {
    const { name, playerId, playerName } = req.body;
    if (!name || !playerId || !playerName) {
      res.status(400).json({ error: 'name, playerId, and playerName are required' });
      return;
    }
    const game = lobby.createGame(name, playerId, playerName);
    res.json(game);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/games', (_req, res) => {
  res.json(lobby.listGames());
});

app.post('/api/games/:id/join', (req, res) => {
  try {
    const { playerId, playerName } = req.body;
    if (!playerId || !playerName) {
      res.status(400).json({ error: 'playerId and playerName are required' });
      return;
    }
    const game = lobby.joinGame(req.params.id, playerId, playerName);
    res.json(game);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/games/:id/start', (req, res) => {
  try {
    const state = lobby.startGame(req.params.id);
    res.json({ status: 'started', gameId: state.id });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Serve static frontend (Expo web export)
const frontendDist = path.join(__dirname, '..', '..', 'frontend', 'dist');
app.use(express.static(frontendDist));

// SPA fallback: serve index.html for any non-API route
app.get('*', (_req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'));
});

// Setup WebSocket handlers
setupGameHandlers(io);

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Duck Dealer server running on port ${PORT}`);
});
