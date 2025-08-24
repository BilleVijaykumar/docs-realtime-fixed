# Real-time Collaboration Platform (fixed build)

**Stack:** MERN, Socket.IO, Redis Pub/Sub, MongoDB, Docker.

## Quick start
```bash
unzip merndocs-realtime-fixed.zip && cd merndocs-realtime-fixed
cp backend/.env.example backend/.env
docker compose up -d --build
docker compose exec backend node scripts/seed.js

# Frontend: http://localhost:5174
# Backend health: http://localhost:7000/api/health
# Logins: admin@example.com / password  or  alice@example.com / password
```

### Troubleshooting
- If frontend shows CORS or 404, confirm `.env` and `VITE_API`/`VITE_WS` match `http://localhost:7000`.
- If websocket fails, open DevTools → Network → WS tab; ensure it connects to `ws://localhost:7000/socket.io`.
- Mongo already mapped on 27018; local mongo client can connect via `mongodb://localhost:27018/merndocs`.
