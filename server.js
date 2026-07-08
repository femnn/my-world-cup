import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { networkInterfaces } from "node:os";
import { fileURLToPath } from "node:url";
import {
  createGameState,
  setGameMode,
  setMatchDuration,
  setMatchMultiplayer,
  updateGame,
  MATCH_DURATION_OPTIONS,
  DEFAULT_MATCH_DURATION
} from "./src/core.js";

const root = fileURLToPath(new URL(".", import.meta.url));
const port = Number(process.env.PORT || 56230);
const rooms = new Map();
const TICK_SECONDS = 1 / 24;

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml; charset=utf-8"
};

function localLanUrl() {
  for (const list of Object.values(networkInterfaces())) {
    for (const item of list || []) {
      if (item.family === "IPv4" && !item.internal) return `http://${item.address}:${port}/`;
    }
  }
  return `http://127.0.0.1:${port}/`;
}

function resolvePath(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  const requested = cleanPath === "/" ? "/index.html" : cleanPath;
  const normalized = normalize(requested).replace(/^(\.\.[/\\])+/, "");
  return join(root, normalized);
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(data));
}

async function readJson(req) {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  if (!raw) return {};
  return JSON.parse(raw);
}

function roomUrl(roomId, team) {
  return `http://127.0.0.1:${port}/?room=${encodeURIComponent(roomId)}&team=${team}`;
}

function inviteRoomUrl(roomId) {
  return `http://127.0.0.1:${port}/?room=${encodeURIComponent(roomId)}`;
}

function localRoomUrl(roomId, team) {
  const base = localLanUrl().replace(/\/$/, "");
  return `${base}/?room=${encodeURIComponent(roomId)}&team=${team}`;
}

function localInviteRoomUrl(roomId) {
  const base = localLanUrl().replace(/\/$/, "");
  return `${base}/?room=${encodeURIComponent(roomId)}`;
}

function createRoom({ duration = DEFAULT_MATCH_DURATION, stadiumIndex = 0 } = {}) {
  const state = createGameState();
  state.stadiumIndex = Number.isFinite(Number(stadiumIndex)) ? Number(stadiumIndex) : 0;
  setMatchDuration(state, MATCH_DURATION_OPTIONS.includes(Number(duration)) ? Number(duration) : DEFAULT_MATCH_DURATION);
  setGameMode(state, "match");
  setMatchMultiplayer(state, true);
  state.match.training = false;
  const roomId = Math.random().toString(36).slice(2, 8).toUpperCase();
  const now = Date.now();
  const room = {
    id: roomId,
    state,
    createdAt: now,
    updatedAt: now,
    inputs: {
      red: { updatedAt: 0, input: { yaw: Math.PI } },
      blue: { updatedAt: 0, input: { yaw: 0 } }
    },
    paintRevision: 0,
    lastPaintSignature: paintSignature(state)
  };
  rooms.set(roomId, room);
  return room;
}

function paintSignature(state) {
  return `${state.painted.size}:${state.match?.area?.red || 0}:${state.match?.area?.blue || 0}`;
}

function snapshotState(state, room = null, includePainted = true) {
  return {
    mode: state.mode,
    time: state.time,
    player: state.player,
    ball: state.ball,
    goalkeepers: state.goalkeepers,
    painted: includePainted ? [...state.painted.values()] : null,
    paintRevision: room?.paintRevision || 0,
    seats: state.seats,
    stadiumIndex: state.stadiumIndex,
    stats: state.stats,
    matchDuration: state.matchDuration,
    match: state.match,
    kickCooldown: state.kickCooldown
  };
}

function safeInput(room, team) {
  const entry = room.inputs[team];
  if (!entry) return {};
  if (Date.now() - entry.updatedAt > 650) {
    return { yaw: entry.input.yaw };
  }
  return entry.input;
}

function tickRooms() {
  const now = Date.now();
  for (const room of rooms.values()) {
    if (now - room.updatedAt > 1000 * 60 * 60) {
      rooms.delete(room.id);
      continue;
    }
    updateGame(room.state, {
      players: {
        "red-player": safeInput(room, "red"),
        "blue-a": safeInput(room, "blue")
      },
      viewPlayerId: "red-player"
    }, TICK_SECONDS);
    const signature = paintSignature(room.state);
    if (signature !== room.lastPaintSignature) {
      room.lastPaintSignature = signature;
      room.paintRevision += 1;
    }
  }
}

setInterval(tickRooms, TICK_SECONDS * 1000).unref();

async function handleApi(req, res, url) {
  if (url.pathname === "/api/match-options") {
    sendJson(res, 200, { durations: MATCH_DURATION_OPTIONS, defaultDuration: DEFAULT_MATCH_DURATION });
    return true;
  }
  if (url.pathname === "/api/rooms" && req.method === "POST") {
    const body = await readJson(req);
    const room = createRoom(body);
    sendJson(res, 200, {
      roomId: room.id,
      inviteUrl: inviteRoomUrl(room.id),
      redUrl: roomUrl(room.id, "red"),
      blueUrl: roomUrl(room.id, "blue"),
      lanInviteUrl: localInviteRoomUrl(room.id),
      lanRedUrl: localRoomUrl(room.id, "red"),
      lanBlueUrl: localRoomUrl(room.id, "blue"),
      state: snapshotState(room.state, room, true)
    });
    return true;
  }
  const match = url.pathname.match(/^\/api\/rooms\/([^/]+)(?:\/(input))?$/);
  if (!match) return false;
  const room = rooms.get(decodeURIComponent(match[1]).toUpperCase());
  if (!room) {
    sendJson(res, 404, { error: "room_not_found" });
    return true;
  }
  room.updatedAt = Date.now();
  if (match[2] === "input" && req.method === "POST") {
    const body = await readJson(req);
    const team = body.team === "blue" ? "blue" : "red";
    room.inputs[team] = {
      updatedAt: Date.now(),
      input: body.input && typeof body.input === "object" ? body.input : {}
    };
    sendJson(res, 200, { ok: true });
    return true;
  }
  const clientPaintRevision = Number(url.searchParams.get("paintRevision"));
  const includePainted = !Number.isFinite(clientPaintRevision) || clientPaintRevision !== room.paintRevision;
  sendJson(res, 200, {
    roomId: room.id,
    inviteUrl: inviteRoomUrl(room.id),
    lanInviteUrl: localInviteRoomUrl(room.id),
    state: snapshotState(room.state, room, includePainted)
  });
  return true;
}

const httpServer = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    if (url.pathname.startsWith("/api/") && await handleApi(req, res, url)) return;
    const filePath = resolvePath(url.pathname);
    const body = await readFile(filePath);
    res.writeHead(200, {
      "Content-Type": types[extname(filePath)] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    res.end(req.method === "HEAD" ? undefined : body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
});

httpServer.listen(port, "0.0.0.0", () => {
  console.log(`我的世界杯 running at http://127.0.0.1:${port}/`);
  console.log(`LAN: ${localLanUrl()}`);
});
