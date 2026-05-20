import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { registerHandlers } from './handlers/socketHandlers';
import { cleanupOldRooms } from './services/RoomService';

const PORT = process.env.PORT || 3001;

// Support comma-separated origins, e.g. "https://sprint-tanks.vercel.app,http://localhost:5173"
// Set CLIENT_ORIGIN=* to allow all origins (useful for quick testing)
const rawOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const ALLOW_ALL = rawOrigin === '*';
const ALLOWED_ORIGINS = rawOrigin.split(',').map((s) => s.trim());

function originAllowed(origin: string | undefined): boolean {
  if (ALLOW_ALL) return true;
  if (!origin) return true; // same-origin / non-browser requests
  return ALLOWED_ORIGINS.some(
    (allowed) => origin === allowed || origin.endsWith('.vercel.app')
  );
}

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    if (originAllowed(origin)) callback(null, true);
    else callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  credentials: true,
};

const app = express();
app.use(cors(corsOptions));
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      if (originAllowed(origin)) callback(null, true);
      else callback(new Error(`Origin ${origin} not allowed`));
    },
    methods: ['GET', 'POST'],
    credentials: true,
  },
  pingInterval: 10000,
  pingTimeout: 5000,
  transports: ['websocket', 'polling'],
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

io.on('connection', (socket) => {
  console.log(`[Socket] +${socket.id} (${io.engine.clientsCount} total)`);
  registerHandlers(io, socket);
});

setInterval(cleanupOldRooms, 60_000);

httpServer.listen(PORT, () => {
  console.log(`\n🎮 Sprint Tanks: Production War — Server`);
  console.log(`   Port: ${PORT}`);
  console.log(`   Allowed origins: ${ALLOW_ALL ? '*' : ALLOWED_ORIGINS.join(', ')}\n`);
});
