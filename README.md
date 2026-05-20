# 🎮 Sprint Tanks: Production War

Office multiplayer top-down tank battle game.  
Pick your team. Choose your character. Destroy production.

## Quick Start

```bash
# Install all dependencies (one-time)
npm install

# Start both frontend and backend
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3001

Open two browser tabs, create a room in one, join with the code in the other.

---

## Controls

| Action | Keys |
|--------|------|
| Move | WASD or Arrow Keys |
| Aim | Mouse |
| Shoot | Left Click or Space |
| Special Ability | E |

---

## Teams & Characters

### 📋 Product Team
| Character | Role | Special |
|-----------|------|---------|
| Rohit | Chaos Product Head | Requirement Change — reverses enemy controls |
| Mahima | Rookie Biker Scout | Wrong Turn Boost — speed + dodge frames |
| Vanshika | WFH Remote Drone | WFH Mode — untargetable for 2.5s |
| Violina | Cheerful Operator | Calm The Chaos — heal & remove ally debuffs |

### 📊 Data Science Team
| Character | Role | Special |
|-----------|------|---------|
| Adit | Friendly Genius Lead | Smart Bakchodi — team speed & damage boost |
| Parul | Vibe Radar Specialist | Vibe Check — reveals & marks enemies |
| Adjay | Frustrated Late Night Fixer | Late Night Fix — 30% HP heal for self & allies |
| Sajal | Gym Bro Disciple | CXO Shield — immune to all damage for 3s |
| Srijan | Silent Guitar Observer | Silent Observation — invisible + enemy reveal |

### ⚙️ Engineering Team
| Character | Role | Special |
|-----------|------|---------|
| Ajit | Appreciation Commander | Leave Approved — shields one ally |
| Ashish | Frontend Rage Designer | Codex Prompt Attack — massive laser beam |
| Satyendra | Confused IITian | IIT Logic Burst — clears all nearby bullets |
| Sparsh | Silent Backend Listener | Hidden Listener — see enemies through walls |
| Uddeshya | Backend Rulemaker | My Rule My Kingdom — slows all nearby enemies |
| Priyanshu | AI Reel Tank | Cursed Reel Drop — stun field (20% CORS Error chance!) |
| Nitish | Notice Period Legend | I Don't Care Mode — immune to all debuffs for 5s |

---

## Power-ups

Power-ups spawn randomly around the map:

| Power-up | Effect |
|----------|--------|
| ☕ Coffee Boost | Speed ×1.5 for 5s |
| 🛡 Chai Shield | 50% damage reduction for 5s |
| 💣 Jira Bomb | Next bullet explodes on impact |
| ⚡ AI Shortcut | Reset special ability cooldown |
| + Leave Token | Restore 30% HP |
| 🔧 CORS Patch | Priyanshu's next special ignores CORS Error |

---

## Project Structure

```
sprint-tanks/
├── shared/          # Shared TypeScript types & data
│   └── src/
│       ├── types.ts         # Room, Player, GameState types
│       ├── characters.ts    # All 16 character definitions
│       ├── teams.ts         # Team definitions
│       ├── constants.ts     # Game constants & map data
│       └── events.ts        # Socket event types
│
├── server/          # Node.js + Express + Socket.IO
│   └── src/
│       ├── index.ts                    # Server entry
│       ├── services/RoomService.ts     # Room management
│       ├── services/GameService.ts     # Game loop & physics
│       └── handlers/socketHandlers.ts  # Socket event handlers
│
└── client/          # React + Vite + Phaser 3
    └── src/
        ├── App.tsx                        # Root component + socket listeners
        ├── socket.ts                      # Socket.IO client
        ├── store/gameStore.ts             # Zustand global state
        ├── pages/                         # Screen components
        ├── components/                    # UI components
        └── game/                          # Phaser 3 game
            ├── scenes/GameScene.ts        # Main game scene
            ├── objects/TankSprite.ts      # Tank rendering
            └── utils/                     # Graphics utilities
```

---

## Tech Stack

- **Frontend**: React 18 + Vite + TypeScript + Phaser 3 + Tailwind CSS + Zustand
- **Backend**: Node.js + Express + Socket.IO + TypeScript
- **Realtime**: Socket.IO (server authoritative, 20 Hz tick rate)
- **Graphics**: Phaser 3 Graphics API (all graphics generated in code, no external assets)

---

## Architecture Notes

- **Server-authoritative**: All physics and collision happens on the server at 20 Hz
- **Client sends**: input state (WASD, turret angle, shoot, special) at ~60 Hz
- **Server sends**: full game snapshot at 20 Hz (positions, health, bullets, powerups)
- **Client interpolates**: smooth rendering at 60 fps from 20 Hz snapshots
- **No database**: all state is in-memory for MVP
