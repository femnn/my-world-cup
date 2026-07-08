export const FIELD_WIDTH = 36;
export const FIELD_DEPTH = 54;
export const CELL_SIZE = 1;
export const PLAYER_RADIUS = 0.55;
export const BALL_RADIUS = 0.34;
export const GAME_VERSION = "0.6.3";
export const NORTH_GOAL_Z = -FIELD_DEPTH / 2 + 2.75;
export const SOUTH_GOAL_Z = FIELD_DEPTH / 2 - 2.75;
export const NORTH_KEEPER_Z = -FIELD_DEPTH / 2 + 4.35;
export const SOUTH_KEEPER_Z = FIELD_DEPTH / 2 - 4.35;

export const BALL_TYPES = [
  { id: "grass", label: "草球", paintKind: "grass", color: "#4fbf4a", seatColor: "#4ba83f" },
  { id: "flower", label: "花球", paintKind: "flower", color: "#ee5c8a", seatColor: "#e75a91" },
  { id: "line", label: "白线球", paintKind: "line", color: "#f7f3df", seatColor: "#f1ead4" }
];

export const STADIUM_THEMES = [
  { id: "atlanta", label: "Atlanta Stadium", city: "Atlanta, U.S.", roof: "halo", primary: "#d13f32", accent: "#1b1d22" },
  { id: "boston", label: "Boston Stadium", city: "Boston, U.S.", roof: "open", primary: "#243b73", accent: "#c7cfd8" },
  { id: "dallas", label: "Dallas Stadium", city: "Dallas, U.S.", roof: "wide", primary: "#8bb6d9", accent: "#23324a" },
  { id: "houston", label: "Houston Stadium", city: "Houston, U.S.", roof: "arch", primary: "#f05c2f", accent: "#242424" },
  { id: "kansas-city", label: "Kansas City Stadium", city: "Kansas City, U.S.", roof: "open", primary: "#d1202f", accent: "#f5d44c" },
  { id: "los-angeles", label: "Los Angeles Stadium", city: "Los Angeles, U.S.", roof: "wave", primary: "#f1d07a", accent: "#253f68" },
  { id: "miami", label: "Miami Stadium", city: "Miami, U.S.", roof: "open", primary: "#25b7ad", accent: "#f47b3f" },
  { id: "new-york-new-jersey", label: "New York New Jersey Stadium", city: "New York New Jersey, U.S.", roof: "bowl", primary: "#6f7d89", accent: "#1c2938" },
  { id: "philadelphia", label: "Philadelphia Stadium", city: "Philadelphia, U.S.", roof: "open", primary: "#265c5f", accent: "#d8d0bd" },
  { id: "san-francisco", label: "San Francisco Bay Area Stadium", city: "San Francisco Bay Area, U.S.", roof: "open", primary: "#b83a30", accent: "#d4b15f" },
  { id: "seattle", label: "Seattle Stadium", city: "Seattle, U.S.", roof: "canopy", primary: "#4ca246", accent: "#245b9e" },
  { id: "toronto", label: "Toronto Stadium", city: "Toronto, Canada", roof: "open", primary: "#d83a3a", accent: "#f1f1f1" },
  { id: "vancouver", label: "BC Place Vancouver", city: "Vancouver, Canada", roof: "dome", primary: "#e7eef5", accent: "#244c84" },
  { id: "mexico-city", label: "Mexico City Stadium", city: "Mexico City, Mexico", roof: "tiered", primary: "#2f8a4f", accent: "#c7332f" },
  { id: "guadalajara", label: "Guadalajara Stadium", city: "Guadalajara, Mexico", roof: "open", primary: "#d64b35", accent: "#315f44" },
  { id: "monterrey", label: "Monterrey Stadium", city: "Monterrey, Mexico", roof: "mountain", primary: "#2b5ca8", accent: "#d9d9d9" }
];

const PLAYER_WALK_SPEED = 4.2;
const PLAYER_SPRINT_SPEED = 6.6;
const BALL_FRICTION = 1.9;
const BALL_KICK_MIN_SPEED = 7.5;
const BALL_KICK_MAX_SPEED = 24;
const THROW_GRAVITY = 10.5;
const DRIBBLE_RANGE = 1.35;
const PAINT_RANGE = 0.04;
const BALL_CONTROL_TIME = 2.4;
const MAX_STAMINA = 100;
const STAMINA_DRAIN = 28;
const STAMINA_RECOVER = 9;
const KICK_STAMINA_COST = 8;
const THROW_STAMINA_COST = 10;
export const MATCH_DURATION_OPTIONS = [180, 300, 600];
export const DEFAULT_MATCH_DURATION = 180;
const MATCH_POWER_DURATION = 30;
const MATCH_PLAYER_RADIUS = 0.52;
const MATCH_CONTROL_RANGE = 1.05;
const MATCH_PAINT_RANGE = 0.035;
const MATCH_SHOT_MIN_SPEED = 10;
const MATCH_SHOT_MAX_SPEED = 27;
const MATCH_PASS_SPEED = 12;
const MATCH_STEAL_COOLDOWN = 0.42;
const SEAT_ROWS = 10;
const SEAT_FRONT_OFFSET = 2.15;
const SEAT_ROW_DEPTH = 0.82;
const SEAT_ROW_HEIGHT = 0.44;
const GOAL_HALF_WIDTH = 4.8;
const GOAL_FRONT_OFFSET = 2.75;
const KEEPER_SPEED = 6.1;
const KEEPER_REACH_X = 0.72;
const KEEPER_REACH_Z = 0.48;
const KEEPER_MIN_X = -4.15;
const KEEPER_MAX_X = 4.15;
const KEEPER_DIFFICULTIES = [
  { label: "入门", speed: 0.38, reachX: 0.42, reachZ: 0.34, reactDepth: 8.5, idle: 1.8 },
  { label: "新手", speed: 0.48, reachX: 0.48, reachZ: 0.36, reactDepth: 9.8, idle: 2.1 },
  { label: "职业", speed: 0.62, reachX: 0.55, reachZ: 0.4, reactDepth: 11.2, idle: 2.35 },
  { label: "洲际", speed: 0.78, reachX: 0.62, reachZ: 0.44, reactDepth: 12.8, idle: 2.6 },
  { label: "世界杯", speed: 0.92, reachX: 0.68, reachZ: 0.47, reactDepth: 14.2, idle: 2.85 },
  { label: "传奇", speed: 1.08, reachX: 0.74, reachZ: 0.5, reactDepth: 15.8, idle: 3.1 }
];

export function createGameState() {
  return {
    mode: "creative",
    time: 0,
    player: { x: 0, z: 8, yaw: Math.PI, moved: 0, stamina: MAX_STAMINA },
    ball: { x: 0, y: BALL_RADIUS, z: 5.8, vx: 0, vy: 0, vz: 0, spin: 0, typeIndex: 0, controlledUntil: 0, airborne: false, seatTarget: null },
    goalkeepers: [
      { x: 0, z: NORTH_KEEPER_Z, yaw: 0, side: "north", blocked: 0 },
      { x: 0, z: SOUTH_KEEPER_Z, yaw: Math.PI, side: "south", blocked: 0 }
    ],
    painted: new Map(),
    seats: [],
    stadiumIndex: 0,
    stats: { currentDribble: 0, bestDribble: 0, lastPainted: 0, thrownSeats: 0, goals: 0, lastGoalSide: null },
    matchDuration: DEFAULT_MATCH_DURATION,
    match: createMatchState(DEFAULT_MATCH_DURATION),
    kickCooldown: 0
  };
}

function createMatchState(duration = DEFAULT_MATCH_DURATION) {
  return {
    duration,
    timeLeft: duration,
    finished: false,
    winner: null,
    scores: { red: 0, blue: 0 },
    area: { red: 0, blue: 0 },
    powerTeam: null,
    powerUntil: 0,
    training: false,
    possessionLockedUntil: 0,
    lastTouchTeam: "red",
    lastTouchPlayerId: "red-player",
    possessionTeam: null,
    possessionPlayerId: null,
    players: [
      { id: "red-player", team: "red", controlledBy: "player", x: 0, z: 8, yaw: Math.PI, stamina: 100, cooldown: 0, aiBias: 0 },
      { id: "red-npc", team: "red", controlledBy: "npc", x: -5.2, z: 12, yaw: Math.PI, stamina: 100, cooldown: 0, aiBias: 1 },
      { id: "blue-a", team: "blue", controlledBy: "npc", x: 0, z: -10, yaw: 0, stamina: 100, cooldown: 0, aiBias: 2 },
      { id: "blue-b", team: "blue", controlledBy: "npc", x: 5.2, z: -14, yaw: 0, stamina: 100, cooldown: 0, aiBias: 3 }
    ],
    goalkeepers: [
      { x: 0, z: NORTH_KEEPER_Z, yaw: 0, side: "north", blocked: 0, dive: 0, diveX: 0, diveY: 0 },
      { x: 0, z: SOUTH_KEEPER_Z, yaw: Math.PI, side: "south", blocked: 0, dive: 0, diveX: 0, diveY: 0 }
    ]
  };
}

export function setMatchDuration(state, seconds = DEFAULT_MATCH_DURATION) {
  const requested = Number(seconds);
  const duration = MATCH_DURATION_OPTIONS.includes(requested) ? requested : DEFAULT_MATCH_DURATION;
  state.matchDuration = duration;
  if (state.mode === "match") {
    state.match.duration = duration;
    if (!state.match.finished) state.match.timeLeft = duration;
  }
  return duration;
}

export function setMatchMultiplayer(state, enabled = true) {
  state.match.multiplayer = Boolean(enabled);
  const blue = matchPlayer(state, "blue-a");
  const red = matchPlayer(state, "red-player");
  if (enabled) {
    state.match.players = [red, blue].filter(Boolean);
  }
  if (red) {
    red.controlledBy = "player";
    red.x = 0;
    red.z = 8;
    red.yaw = Math.PI;
  }
  if (blue) {
    blue.controlledBy = enabled ? "player2" : "npc";
    blue.x = 0;
    blue.z = -10;
    blue.yaw = 0;
  }
  if (enabled) {
    const activeIds = new Set(state.match.players.map((player) => player.id));
    if (!activeIds.has(state.match.possessionPlayerId)) {
      state.match.possessionPlayerId = null;
      state.match.possessionTeam = null;
    }
    if (!activeIds.has(state.match.lastTouchPlayerId)) {
      state.match.lastTouchPlayerId = "red-player";
      state.match.lastTouchTeam = "red";
    }
  }
  return state.match.multiplayer;
}

export function currentBallType(state) {
  return BALL_TYPES[state.ball.typeIndex] || BALL_TYPES[0];
}

export function cycleBallType(state, direction = 1) {
  const count = BALL_TYPES.length;
  state.ball.typeIndex = (state.ball.typeIndex + direction + count) % count;
  return currentBallType(state);
}

export function setBallType(state, idOrIndex) {
  if (typeof idOrIndex === "number") {
    state.ball.typeIndex = clamp(Math.round(idOrIndex), 0, BALL_TYPES.length - 1);
    return currentBallType(state);
  }
  const index = BALL_TYPES.findIndex((item) => item.id === idOrIndex);
  if (index >= 0) state.ball.typeIndex = index;
  return currentBallType(state);
}

export function currentStadiumTheme(state) {
  return STADIUM_THEMES[state.stadiumIndex] || STADIUM_THEMES[0];
}

export function currentKeeperDifficulty(state) {
  const index = clamp(Math.floor(state.stadiumIndex / 3), 0, KEEPER_DIFFICULTIES.length - 1);
  return { ...KEEPER_DIFFICULTIES[index], level: index + 1 };
}

export function cycleStadiumTheme(state, direction = 1) {
  const count = STADIUM_THEMES.length;
  state.stadiumIndex = (state.stadiumIndex + direction + count) % count;
  return currentStadiumTheme(state);
}

export function isGoalClearZone(x, z, margin = 0) {
  const goalWidth = GOAL_HALF_WIDTH + 2.1 + margin;
  const northSafe = z <= NORTH_KEEPER_Z + 2.2 + margin;
  const southSafe = z >= SOUTH_KEEPER_Z - 2.2 - margin;
  return Math.abs(x) <= goalWidth && (northSafe || southSafe);
}

export function setGameMode(state, mode = "creative") {
  state.mode = mode === "match" ? "match" : "creative";
  clearPaint(state);
  state.seats.length = 0;
  if (state.mode === "match") {
    resetMatchState(state);
  } else {
    resetCreativeState(state);
  }
  return state.mode;
}

export function resetMatchState(state) {
  state.match = createMatchState(state.matchDuration || DEFAULT_MATCH_DURATION);
  state.goalkeepers = state.match.goalkeepers;
  const player = matchPlayer(state, "red-player");
  state.player.x = player.x;
  state.player.z = player.z;
  state.player.yaw = player.yaw;
  state.player.stamina = player.stamina;
  resetBallToMatchPlayer(state, player);
  state.ball.airborne = false;
  state.ball.seatTarget = null;
  state.ball.typeIndex = 0;
  state.stats.currentDribble = 0;
  state.stats.lastGoalSide = null;
  return state;
}

function resetCreativeState(state) {
  state.goalkeepers = [
    { x: 0, z: NORTH_KEEPER_Z, yaw: 0, side: "north", blocked: 0 },
    { x: 0, z: SOUTH_KEEPER_Z, yaw: Math.PI, side: "south", blocked: 0 }
  ];
  recallBall(state);
}

export function clearPaint(state) {
  state.painted.clear();
  state.stats.lastPainted = 0;
}

export function recallBall(state) {
  const forward = yawVector(state.player.yaw);
  state.ball.x = state.player.x + forward.x * 1.35;
  state.ball.z = state.player.z + forward.z * 1.35;
  state.ball.y = BALL_RADIUS;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.vz = 0;
  state.ball.airborne = false;
  state.ball.seatTarget = null;
  state.ball.controlledUntil = state.time + BALL_CONTROL_TIME;
  clampBallToField(state.ball);
}

export function updateGame(state, input = {}, dt = 1 / 60) {
  const step = clamp(dt, 0, 0.05);
  state.time += step;
  state.kickCooldown = Math.max(0, state.kickCooldown - step);
  if (state.mode === "match") return updateMatchGame(state, input, step);
  if (Number.isFinite(input.yaw)) state.player.yaw = input.yaw;

  const move = movementVector(input, state.player.yaw);
  const moveLength = Math.hypot(move.x, move.z);
  const isMoving = moveLength > 0;
  const sprinting = Boolean(input.sprint && isMoving && state.player.stamina > 0);
  const speed = sprinting ? PLAYER_SPRINT_SPEED : PLAYER_WALK_SPEED;
  const playerDx = move.x * speed * step;
  const playerDz = move.z * speed * step;
  state.player.x = clamp(state.player.x + playerDx, -FIELD_WIDTH / 2 + 1, FIELD_WIDTH / 2 - 1);
  state.player.z = clamp(state.player.z + playerDz, -FIELD_DEPTH / 2 + 1, FIELD_DEPTH / 2 - 1);
  state.player.moved = Math.hypot(playerDx, playerDz);
  if (sprinting) {
    state.player.stamina = clamp(state.player.stamina - STAMINA_DRAIN * step, 0, MAX_STAMINA);
  } else {
    state.player.stamina = clamp(state.player.stamina + STAMINA_RECOVER * step, 0, MAX_STAMINA);
  }

  handlePlayerBallContact(state, move, moveLength, step);
  handleKick(state, input);
  handleThrow(state, input);
  updateGoalkeepers(state, step);
  integrateBall(state, step);
  if (shouldBallPaint(state)) {
    paintAt(state, state.ball.x, state.ball.z, "ball");
  }
  updateDribbleStats(state, moveLength);
  return state;
}

export function paintAt(state, x, z, source = "ball") {
  const cell = worldToCell(x, z);
  if (!cell) return null;
  const type = currentBallType(state);
  const existing = state.painted.get(cell.key);
  if (existing?.kind === type.paintKind && existing.source === source) return existing;
  const tile = {
    key: cell.key,
    gx: cell.gx,
    gz: cell.gz,
    x: cell.x,
    z: cell.z,
    kind: type.paintKind,
    ballId: type.id,
    source,
    seed: hashCell(cell.gx, cell.gz),
    age: state.time
  };
  state.painted.set(cell.key, tile);
  state.stats.lastPainted = state.time;
  return tile;
}

export function worldToCell(x, z) {
  if (x < -FIELD_WIDTH / 2 || x > FIELD_WIDTH / 2 || z < -FIELD_DEPTH / 2 || z > FIELD_DEPTH / 2) {
    return null;
  }
  const gx = Math.floor((x + FIELD_WIDTH / 2) / CELL_SIZE);
  const gz = Math.floor((z + FIELD_DEPTH / 2) / CELL_SIZE);
  return {
    gx,
    gz,
    key: `${gx}:${gz}`,
    x: -FIELD_WIDTH / 2 + gx * CELL_SIZE + CELL_SIZE / 2,
    z: -FIELD_DEPTH / 2 + gz * CELL_SIZE + CELL_SIZE / 2
  };
}

export function getStats(state) {
  const matchStats = state.mode === "match" ? {
    timeLeft: state.match.timeLeft,
    finished: state.match.finished,
    winner: state.match.winner,
    scores: { ...state.match.scores },
    area: { ...state.match.area },
    powerTeam: state.match.powerTeam,
    powerRemaining: Math.max(0, state.match.powerUntil - state.time),
    possessionTeam: state.match.possessionTeam,
    training: state.match.training,
    duration: state.match.duration,
    multiplayer: Boolean(state.match.multiplayer)
  } : null;
  return {
    mode: state.mode,
    ball: currentBallType(state),
    stadium: currentStadiumTheme(state),
    paintedCount: state.painted.size,
    seatCount: state.seats.length,
    currentDribble: state.stats.currentDribble,
    bestDribble: state.stats.bestDribble,
    stamina: state.player.stamina,
    goals: state.stats.goals,
    keeperDifficulty: currentKeeperDifficulty(state),
    match: matchStats,
    matchDuration: state.matchDuration
  };
}

function updateMatchGame(state, input, step) {
  if (!state.match.finished && !state.match.training) {
    state.match.timeLeft = Math.max(0, state.match.timeLeft - step);
    if (state.match.timeLeft <= 0) finishMatch(state);
  }
  if (state.match.finished) {
    updateMatchArea(state);
    return state;
  }
  if (state.match.powerTeam && state.time >= state.match.powerUntil) {
    state.match.powerTeam = null;
  }

  const activePlayers = matchActivePlayers(state);
  for (const player of activePlayers) {
    const playerInput = matchInputForPlayer(input, player);
    if (playerInput) {
      moveMatchPlayer(state, player, movementVector(playerInput, player.yaw), Boolean(playerInput.sprint), step);
      if (Number.isFinite(playerInput.yaw)) player.yaw = playerInput.yaw;
    } else if (player.controlledBy === "npc") {
      updateNpcPlayer(state, player, step);
    }
    player.cooldown = Math.max(0, player.cooldown - step);
  }
  resolveMatchPlayerCollisions(state, activePlayers);
  syncViewedMatchPlayer(state, input.viewPlayerId || "red-player");

  handleMatchPossession(state);
  for (const player of activePlayers) {
    const playerInput = matchInputForPlayer(input, player);
    if (!playerInput) continue;
    if (playerInput.kickReleased) shootMatchBall(state, player, playerInput.aimPoint, playerInput.kickPower ?? 0.45, false);
    if (playerInput.throwReleased || playerInput.shootReleased) {
      shootMatchBall(state, player, playerInput.aimPoint, playerInput.throwPower ?? playerInput.shootPower ?? 0.65, true);
    }
  }
  if (!state.match.training) updateNpcActions(state);
  updateGoalkeepers(state, step);
  integrateMatchBall(state, step);
  handleMatchPossession(state);
  if (state.match.possessionTeam || Math.hypot(state.ball.vx, state.ball.vz) > MATCH_PAINT_RANGE) {
    paintTeamAt(state, state.ball.x, state.ball.z, state.match.possessionTeam || state.match.lastTouchTeam);
  }
  updateMatchArea(state);
  return state;
}

function matchActivePlayers(state) {
  if (state.match.training) return state.match.players.filter((player) => player.controlledBy === "player");
  return state.match.players;
}

function matchInputForPlayer(input, player) {
  if (!player || player.controlledBy === "npc") return null;
  const byId = input.players?.[player.id];
  if (byId) return byId;
  if (player.id === "red-player" && !input.players) return input;
  return null;
}

function syncViewedMatchPlayer(state, id) {
  const player = matchPlayer(state, id) || matchPlayer(state, "red-player") || state.match.players[0];
  if (!player) return;
  state.player.x = player.x;
  state.player.z = player.z;
  state.player.yaw = player.yaw;
  state.player.stamina = player.stamina;
  state.player.moved = player.moved;
}

function moveMatchPlayer(state, player, move, sprint, step) {
  const isMoving = Math.hypot(move.x, move.z) > 0;
  const sprinting = Boolean(sprint && isMoving && player.stamina > 0);
  const speed = sprinting ? PLAYER_SPRINT_SPEED : PLAYER_WALK_SPEED;
  const dx = move.x * speed * step;
  const dz = move.z * speed * step;
  player.x = clamp(player.x + dx, -FIELD_WIDTH / 2 + 1, FIELD_WIDTH / 2 - 1);
  player.z = clamp(player.z + dz, -FIELD_DEPTH / 2 + 1, FIELD_DEPTH / 2 - 1);
  player.moved = Math.hypot(dx, dz);
  if (isMoving) player.yaw = Math.atan2(move.x, move.z);
  player.stamina = clamp(player.stamina + (sprinting ? -STAMINA_DRAIN : STAMINA_RECOVER) * step, 0, MAX_STAMINA);
}

function updateNpcPlayer(state, player, step) {
  const difficulty = currentAiDifficulty(state);
  const ownPossession = state.match.possessionPlayerId === player.id;
  const teamHasPossession = state.match.possessionTeam === player.team;
  const holder = state.match.possessionPlayerId ? matchPlayer(state, state.match.possessionPlayerId) : null;
  let target = { x: state.ball.x, z: state.ball.z };
  if (ownPossession) {
    target = paintTargetForPlayer(state, player);
  } else if (teamHasPossession && player.team === "red") {
    const leader = matchPlayer(state, "red-player");
    target = { x: clamp(leader.x - 3.6, -14, 14), z: clamp(leader.z - 4.5, -20, 20) };
  } else if (teamHasPossession && player.team === "blue") {
    const mate = state.match.players.find((item) => item.team === "blue" && item.id !== player.id);
    target = mate ? { x: clamp(-mate.x * 0.65, -14, 14), z: clamp(mate.z + 4, -20, 20) } : paintTargetForPlayer(state, player);
  } else if (holder && holder.team !== player.team) {
    target = pressureTarget(state, player, holder);
  }
  const dx = target.x - player.x;
  const dz = target.z - player.z;
  const length = Math.hypot(dx, dz);
  const move = length > 0.1 ? { x: dx / length, z: dz / length } : { x: 0, z: 0 };
  const shouldSprint = length > 5 || (holder && holder.team !== player.team && Math.hypot(holder.x - player.x, holder.z - player.z) < 9);
  moveMatchPlayer(state, player, move, shouldSprint, step * difficulty.move);
}

function updateNpcActions(state) {
  if (!state.match.possessionPlayerId) return;
  const player = matchPlayer(state, state.match.possessionPlayerId);
  if (!player || player.controlledBy !== "npc" || player.cooldown > 0) return;
  const difficulty = currentAiDifficulty(state);
  const target = paintTargetForPlayer(state, player);
  const progressDistance = Math.hypot(target.x - player.x, target.z - player.z);
  const teammate = bestTeammateForPass(state, player);
  if (teammate && shouldNpcPass(state, player, teammate, progressDistance, difficulty)) {
    shootMatchBall(state, player, { x: teammate.x, y: BALL_RADIUS, z: teammate.z }, 0.32 + difficulty.pass * 0.22, false);
    player.cooldown = 0.9 + (1 - difficulty.pass) * 0.7;
    return;
  }
  if (shouldNpcShoot(state, player, difficulty)) {
    const attackingNorth = player.team === "red";
    shootMatchBall(state, player, { x: 0, y: 1.5, z: attackingNorth ? NORTH_GOAL_Z - 0.8 : SOUTH_GOAL_Z + 0.8 }, 0.58 + difficulty.shot * 0.32, true);
    player.cooldown = 1.5 + (1 - difficulty.shot) * 0.9;
  }
}

function currentAiDifficulty(state) {
  const base = currentKeeperDifficulty(state);
  return {
    ...base,
    move: 0.72 + base.level * 0.09,
    reaction: 0.35 + base.level * 0.09,
    pass: 0.24 + base.level * 0.1,
    shot: 0.18 + base.level * 0.105
  };
}

function interceptTarget(state, player, holder) {
  const ballSpeed = Math.hypot(state.ball.vx, state.ball.vz);
  const lead = clamp(ballSpeed * 0.16, 0.4, 3.2);
  const pressure = Math.hypot(holder.x - player.x, holder.z - player.z) < 5 ? 0.8 : 1.25;
  const sideOffset = player.aiBias % 2 === 0 ? 1.8 : -1.8;
  return {
    x: clamp(state.ball.x + state.ball.vx * lead * pressure + sideOffset, -FIELD_WIDTH / 2 + 2, FIELD_WIDTH / 2 - 2),
    z: clamp(state.ball.z + state.ball.vz * lead * pressure, -FIELD_DEPTH / 2 + 4, FIELD_DEPTH / 2 - 4)
  };
}

function pressureTarget(state, player, holder) {
  const holderDistance = Math.hypot(holder.x - player.x, holder.z - player.z);
  if (holder.controlledBy === "player" || holderDistance < 9) {
    const ballDistance = Math.hypot(state.ball.x - player.x, state.ball.z - player.z);
    if (ballDistance < holderDistance + 1.8) return { x: state.ball.x, z: state.ball.z };
    return { x: holder.x, z: holder.z };
  }
  return interceptTarget(state, player, holder);
}

function nearbyOpponentCount(state, player) {
  let count = 0;
  for (const other of state.match.players) {
    if (other.team === player.team) continue;
    if (Math.hypot(other.x - player.x, other.z - player.z) < 4.5) count += 1;
  }
  return count;
}

function bestTeammateForPass(state, player) {
  let best = null;
  let bestScore = -Infinity;
  for (const teammate of state.match.players) {
    if (teammate.id === player.id || teammate.team !== player.team) continue;
    const score = passScore(state, player, teammate);
    if (score > bestScore) {
      bestScore = score;
      best = teammate;
    }
  }
  return bestScore > 0 ? best : null;
}

function passScore(state, player, teammate) {
  const distance = Math.hypot(teammate.x - player.x, teammate.z - player.z);
  if (distance < 4 || distance > 16) return -Infinity;
  const forwardGain = player.team === "red" ? player.z - teammate.z : teammate.z - player.z;
  const opponentPressure = nearbyOpponentCount(state, player) * 2.2;
  const receiverPressure = nearbyOpponentCount(state, teammate) * 2.8;
  const openPaint = paintTargetForPlayer(state, teammate);
  const paintValue = Math.hypot(openPaint.x - teammate.x, openPaint.z - teammate.z) > 2 ? 1.6 : 0;
  return forwardGain * 0.55 + opponentPressure + paintValue - receiverPressure - Math.abs(distance - 8) * 0.25;
}

function shouldNpcPass(state, player, teammate, progressDistance, difficulty) {
  if (!teammate) return false;
  if (progressDistance < 2.5 && nearbyOpponentCount(state, player) === 0) return false;
  const pressure = nearbyOpponentCount(state, player);
  const score = passScore(state, player, teammate);
  return score + pressure * 1.5 > 2.8 + (1 - difficulty.pass) * 2.4;
}

function shouldNpcShoot(state, player, difficulty) {
  const ownArea = state.match.area[player.team];
  const opponentArea = state.match.area[player.team === "red" ? "blue" : "red"];
  const attackingNorth = player.team === "red";
  const nearGoal = attackingNorth ? player.z < -16 : player.z > 16;
  const hasPower = state.match.powerTeam === player.team && state.time < state.match.powerUntil;
  if (!nearGoal) return false;
  if (ownArea < opponentArea - 12) return true;
  if (hasPower && nearbyOpponentCount(state, player) > 0) return true;
  return difficulty.shot > 0.62 && nearbyOpponentCount(state, player) >= 2;
}

function paintTargetForPlayer(state, player) {
  const empowered = state.match.powerTeam === player.team && state.time < state.match.powerUntil;
  const forwardBias = player.team === "red" ? -1 : 1;
  let best = null;
  let bestScore = Infinity;
  for (let ix = -5; ix <= 5; ix += 1) {
    for (let iz = -5; iz <= 5; iz += 1) {
      const x = clamp(player.x + ix * 1.8 + Math.sin((state.time + player.aiBias) * 0.7) * 1.4, -FIELD_WIDTH / 2 + 2, FIELD_WIDTH / 2 - 2);
      const z = clamp(player.z + iz * 1.8 + forwardBias * 3.8, -FIELD_DEPTH / 2 + 4, FIELD_DEPTH / 2 - 4);
      const cell = worldToCell(x, z);
      if (!cell) continue;
      const tile = state.painted.get(cell.key);
      if (tile?.team === player.team) continue;
      if (tile?.team && tile.team !== player.team && !empowered) continue;
      const distance = Math.hypot(x - player.x, z - player.z);
      const lane = Math.abs(x) * 0.04 + Math.abs(z) * 0.01;
      const score = distance + lane - (tile?.team ? 4 : 1.6) - hashCell(cell.gx + player.aiBias, cell.gz) * 1.2;
      if (score < bestScore) {
        bestScore = score;
        best = { x, z };
      }
    }
  }
  return best || {
    x: clamp(player.x + Math.sin(state.time * 0.8 + player.aiBias) * 7, -FIELD_WIDTH / 2 + 2, FIELD_WIDTH / 2 - 2),
    z: clamp(player.z + forwardBias * 5, -FIELD_DEPTH / 2 + 4, FIELD_DEPTH / 2 - 4)
  };
}

function resolveMatchPlayerCollisions(state, players = matchActivePlayers(state)) {
  const minDistance = MATCH_PLAYER_RADIUS * 2.05;
  for (let i = 0; i < players.length; i += 1) {
    for (let j = i + 1; j < players.length; j += 1) {
      const a = players[i];
      const b = players[j];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const distance = Math.max(0.001, Math.hypot(dx, dz));
      if (distance >= minDistance) continue;
      const push = (minDistance - distance) * 0.5;
      const nx = dx / distance;
      const nz = dz / distance;
      a.x = clamp(a.x - nx * push, -FIELD_WIDTH / 2 + 1, FIELD_WIDTH / 2 - 1);
      a.z = clamp(a.z - nz * push, -FIELD_DEPTH / 2 + 1, FIELD_DEPTH / 2 - 1);
      b.x = clamp(b.x + nx * push, -FIELD_WIDTH / 2 + 1, FIELD_WIDTH / 2 - 1);
      b.z = clamp(b.z + nz * push, -FIELD_DEPTH / 2 + 1, FIELD_DEPTH / 2 - 1);
    }
  }
}

function handleMatchPossession(state) {
  if (state.ball.y > 1.15) return;
  const current = state.match.possessionPlayerId ? matchPlayer(state, state.match.possessionPlayerId) : null;
  const currentDistance = current ? Math.hypot(state.ball.x - current.x, state.ball.z - current.z) : Infinity;
  if (current && currentDistance < MATCH_CONTROL_RANGE + 0.42 && state.time < state.match.possessionLockedUntil) {
    carryBallWithPlayer(state, current);
    return;
  }
  let best = null;
  let bestDistance = MATCH_CONTROL_RANGE;
  for (const player of matchActivePlayers(state)) {
    const distance = Math.hypot(state.ball.x - player.x, state.ball.z - player.z);
    if (distance < bestDistance) {
      best = player;
      bestDistance = distance;
    }
  }
  if (!best) return;
  if (current && current.id !== best.id) {
    if (current.team === best.team && currentDistance < MATCH_CONTROL_RANGE + 0.35) {
      carryBallWithPlayer(state, current);
      return;
    }
    const opponentCanSteal = current.team !== best.team && bestDistance < MATCH_CONTROL_RANGE * 0.88;
    if (state.time < state.match.possessionLockedUntil || (!opponentCanSteal && bestDistance > currentDistance - 0.24)) {
      carryBallWithPlayer(state, current);
      return;
    }
  }
  const previousTeam = state.match.possessionTeam || state.match.lastTouchTeam;
  if (state.match.powerTeam && best.team !== state.match.powerTeam && previousTeam === state.match.powerTeam) {
    state.match.powerTeam = null;
  }
  const changed = state.match.possessionPlayerId !== best.id;
  state.match.possessionTeam = best.team;
  state.match.possessionPlayerId = best.id;
  state.match.lastTouchTeam = best.team;
  state.match.lastTouchPlayerId = best.id;
  if (changed) state.match.possessionLockedUntil = state.time + MATCH_STEAL_COOLDOWN;
  carryBallWithPlayer(state, best);
}

function carryBallWithPlayer(state, player) {
  const forward = yawVector(player.yaw);
  state.ball.x = player.x + forward.x * (MATCH_PLAYER_RADIUS + BALL_RADIUS + 0.2);
  state.ball.z = player.z + forward.z * (MATCH_PLAYER_RADIUS + BALL_RADIUS + 0.2);
  state.ball.y = BALL_RADIUS;
  state.ball.airborne = false;
  state.ball.vx = forward.x * Math.max(0.35, player.moved * 8.5);
  state.ball.vz = forward.z * Math.max(0.35, player.moved * 8.5);
  state.ball.controlledUntil = state.time + BALL_CONTROL_TIME;
}

function shootMatchBall(state, player, aimPoint, charge = 0.5, high = false) {
  if (!player || player.cooldown > 0 || state.match.possessionPlayerId !== player.id) return false;
  const requestedPower = clamp(Number(charge), 0, 1);
  const direction = aimDirection(aimPoint, state.ball, player.yaw);
  const speed = high
    ? MATCH_SHOT_MIN_SPEED + (MATCH_SHOT_MAX_SPEED - MATCH_SHOT_MIN_SPEED) * requestedPower
    : MATCH_PASS_SPEED + requestedPower * 5;
  state.ball.x = player.x + direction.x * 0.9;
  state.ball.z = player.z + direction.z * 0.9;
  state.ball.y = high ? 0.72 : BALL_RADIUS;
  state.ball.vx = direction.x * speed;
  state.ball.vz = direction.z * speed;
  state.ball.vy = high ? 1.3 + requestedPower * 3.4 : 0.35 + requestedPower * 0.8;
  state.ball.airborne = high;
  state.ball.seatTarget = null;
  state.match.possessionTeam = null;
  state.match.possessionPlayerId = null;
  state.match.possessionLockedUntil = state.time + 0.25;
  state.match.lastTouchTeam = player.team;
  state.match.lastTouchPlayerId = player.id;
  player.stamina = clamp(player.stamina - (high ? THROW_STAMINA_COST : KICK_STAMINA_COST) * (0.35 + requestedPower * 0.65), 0, MAX_STAMINA);
  player.cooldown = high ? 0.65 : 0.38;
  return true;
}

function integrateMatchBall(state, step) {
  const prevX = state.ball.x;
  const prevZ = state.ball.z;
  state.ball.x += state.ball.vx * step;
  state.ball.y += state.ball.vy * step;
  state.ball.z += state.ball.vz * step;
  const speed = Math.hypot(state.ball.vx, state.ball.vz);
  state.ball.spin += speed * step * 3;
  if (state.ball.y > BALL_RADIUS || state.ball.airborne) state.ball.vy -= THROW_GRAVITY * 0.58 * step;
  if (state.ball.y <= BALL_RADIUS) {
    state.ball.y = BALL_RADIUS;
    state.ball.vy = 0;
    state.ball.airborne = false;
  }
  if (handleMatchGoalkeeperBlocks(state)) return;
  if (checkMatchGoal(state, prevX, prevZ)) return;
  if (handleMatchOutOfBounds(state)) return;
  const friction = state.ball.airborne ? 0.996 : Math.max(0, 1 - BALL_FRICTION * 0.72 * step);
  state.ball.vx *= friction;
  state.ball.vz *= friction;
  if (Math.hypot(state.ball.vx, state.ball.vz) < 0.02) {
    state.ball.vx = 0;
    state.ball.vz = 0;
  }
  clampBallToField(state.ball);
}

function handleMatchOutOfBounds(state) {
  if (Math.abs(state.ball.x) <= FIELD_WIDTH / 2 && Math.abs(state.ball.z) <= FIELD_DEPTH / 2) return false;
  const lastTeam = state.match.lastTouchTeam === "blue" ? "blue" : "red";
  const receivingTeam = lastTeam === "red" ? "blue" : "red";
  const receivers = state.match.players.filter((player) => player.team === receivingTeam);
  const seedA = Math.round(state.time * 60);
  const seedB = Math.round((state.ball.x + state.ball.z) * 10);
  const index = Math.floor(hashCell(seedA, seedB) * receivers.length) % receivers.length;
  resetBallToMatchPlayer(state, receivers[index] || receivers[0]);
  return true;
}

function handleMatchGoalkeeperBlocks(state) {
  const difficulty = currentKeeperDifficulty(state);
  for (const keeper of state.goalkeepers) {
    const towardKeeper = keeper.side === "north" ? state.ball.vz < -0.25 : state.ball.vz > 0.25;
    if (!towardKeeper || state.ball.y > 3.15) continue;
    const reachX = difficulty.reachX + (state.ball.y > 1.3 ? 1.05 : 0);
    const reachZ = difficulty.reachZ + 0.16;
    if (Math.abs(state.ball.x - keeper.x) > reachX || Math.abs(state.ball.z - keeper.z) > reachZ) continue;
    const sideSign = keeper.side === "north" ? 1 : -1;
    const direction = state.ball.x >= keeper.x ? 1 : -1;
    keeper.dive = 0.42;
    keeper.diveX = direction * (0.55 + difficulty.level * 0.08);
    keeper.diveY = state.ball.y > 1.3 ? 0.38 : 0;
    keeper.blocked = 0.45;
    state.ball.x = keeper.x + direction * (reachX + BALL_RADIUS * 0.35);
    state.ball.z = keeper.z + sideSign * (reachZ + BALL_RADIUS);
    state.ball.vx = direction * Math.max(5, Math.abs(state.ball.vx) * 0.62 + 2.4);
    state.ball.vz = sideSign * Math.max(8, Math.abs(state.ball.vz) * 0.54);
    state.ball.vy = Math.max(0.7, state.ball.vy * 0.3);
    state.ball.airborne = state.ball.y > BALL_RADIUS + 0.05;
    return true;
  }
  return false;
}

function checkMatchGoal(state, prevX, prevZ) {
  if (Math.abs(state.ball.x) > GOAL_HALF_WIDTH || Math.abs(prevX) > GOAL_HALF_WIDTH + 0.6) return false;
  const northLine = -FIELD_DEPTH / 2 + GOAL_FRONT_OFFSET;
  const southLine = FIELD_DEPTH / 2 - GOAL_FRONT_OFFSET;
  const redGoal = prevZ > northLine && state.ball.z <= northLine && state.ball.vz < 0;
  const blueGoal = prevZ < southLine && state.ball.z >= southLine && state.ball.vz > 0;
  if (!redGoal && !blueGoal) return false;
  const scoringTeam = redGoal ? "red" : "blue";
  state.match.scores[scoringTeam] += 1;
  state.stats.goals += 1;
  state.stats.lastGoalSide = redGoal ? "north" : "south";
  state.match.powerTeam = scoringTeam;
  state.match.powerUntil = state.time + MATCH_POWER_DURATION;
  const scorer = resolveScoringPlayer(state, scoringTeam);
  resetBallToMatchPlayer(state, scorer);
  return true;
}

function resolveScoringPlayer(state, scoringTeam) {
  const lastTouch = matchPlayer(state, state.match.lastTouchPlayerId);
  if (lastTouch?.team === scoringTeam) return lastTouch;
  const holder = matchPlayer(state, state.match.possessionPlayerId);
  if (holder?.team === scoringTeam) return holder;
  let best = null;
  let bestDistance = Infinity;
  for (const player of state.match.players) {
    if (player.team !== scoringTeam) continue;
    const distance = Math.hypot(player.x - state.ball.x, player.z - state.ball.z);
    if (distance < bestDistance) {
      best = player;
      bestDistance = distance;
    }
  }
  return best || state.match.players.find((player) => player.team === scoringTeam);
}

export function paintTeamAt(state, x, z, team) {
  const cell = worldToCell(x, z);
  if (!cell || (team !== "red" && team !== "blue")) return null;
  const existing = state.painted.get(cell.key);
  const empowered = state.match.powerTeam === team && state.time < state.match.powerUntil;
  if (existing?.team === team) return existing;
  if (existing?.team && existing.team !== team && !empowered) return existing;
  const tile = {
    key: cell.key,
    gx: cell.gx,
    gz: cell.gz,
    x: cell.x,
    z: cell.z,
    kind: `team-${team}`,
    team,
    source: "match",
    seed: hashCell(cell.gx, cell.gz),
    age: state.time
  };
  state.painted.set(cell.key, tile);
  state.stats.lastPainted = state.time;
  return tile;
}

function updateMatchArea(state) {
  const area = { red: 0, blue: 0 };
  for (const tile of state.painted.values()) {
    if (tile.team === "red") area.red += 1;
    if (tile.team === "blue") area.blue += 1;
  }
  state.match.area = area;
  if (state.match.finished) {
    if (area.red !== area.blue) {
      state.match.winner = area.red > area.blue ? "red" : "blue";
    } else if (state.match.scores.red !== state.match.scores.blue) {
      state.match.winner = state.match.scores.red > state.match.scores.blue ? "red" : "blue";
    } else {
      state.match.winner = "draw";
    }
  }
}

function finishMatch(state) {
  state.match.finished = true;
  updateMatchArea(state);
}

function resetBallToMatchPlayer(state, player) {
  const safePlayer = player || state.match.players[0];
  const forward = yawVector(safePlayer.yaw);
  state.ball.x = safePlayer.x + forward.x * 0.95;
  state.ball.z = safePlayer.z + forward.z * 0.95;
  state.ball.y = BALL_RADIUS;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.vz = 0;
  state.ball.airborne = false;
  state.ball.seatTarget = null;
  state.match.possessionTeam = safePlayer.team;
  state.match.possessionPlayerId = safePlayer.id;
  state.match.possessionLockedUntil = state.time + MATCH_STEAL_COOLDOWN;
  state.match.lastTouchTeam = safePlayer.team;
  state.match.lastTouchPlayerId = safePlayer.id;
}

function matchPlayer(state, id) {
  return state.match.players.find((player) => player.id === id);
}

function handlePlayerBallContact(state, move, moveLength, step) {
  if (state.ball.airborne) return;
  const dx = state.ball.x - state.player.x;
  const dz = state.ball.z - state.player.z;
  const dist = Math.max(0.001, Math.hypot(dx, dz));
  const minDist = PLAYER_RADIUS + BALL_RADIUS + 0.1;
  if (dist > minDist) return;

  const fallback = yawVector(state.player.yaw);
  const push = moveLength > 0 ? move : { x: dx / dist || fallback.x, z: dz / dist || fallback.z };
  state.ball.x = state.player.x + push.x * minDist;
  state.ball.z = state.player.z + push.z * minDist;
  state.ball.vx += push.x * (moveLength > 0 ? 8 : 2.2) * step;
  state.ball.vz += push.z * (moveLength > 0 ? 8 : 2.2) * step;
  state.ball.controlledUntil = state.time + BALL_CONTROL_TIME;
}

function handleKick(state, input) {
  const kicked = input.kickReleased || input.kick;
  if (!kicked || state.kickCooldown > 0 || state.ball.airborne || distancePlayerToBall(state) > 1.75) return;
  const direction = aimDirection(input.aimPoint, state.ball, state.player.yaw);
  const requestedPower = clamp(Number(input.kickPower ?? (input.kickReleased ? 0.5 : 0.65)), 0, 1);
  const staminaScale = clamp(state.player.stamina / KICK_STAMINA_COST, 0.2, 1);
  const power = requestedPower * staminaScale;
  const speed = BALL_KICK_MIN_SPEED + (BALL_KICK_MAX_SPEED - BALL_KICK_MIN_SPEED) * power;
  state.ball.vx = direction.x * speed;
  state.ball.vz = direction.z * speed;
  state.ball.controlledUntil = state.time + BALL_CONTROL_TIME * 2;
  state.player.stamina = clamp(state.player.stamina - KICK_STAMINA_COST * (0.35 + requestedPower * 0.65), 0, MAX_STAMINA);
  state.kickCooldown = 0.35;
}

function handleThrow(state, input) {
  const throwing = input.throwReleased || input.throwBall;
  if (!throwing || state.kickCooldown > 0 || state.ball.airborne || distancePlayerToBall(state) > 1.85) return;
  const forward = yawVector(state.player.yaw);
  const start = {
    x: state.player.x + forward.x * 0.85,
    y: 1.35,
    z: state.player.z + forward.z * 0.85
  };
  const target = throwTarget(input.throwTarget || input.aimPoint, state.player.yaw, start);
  const requestedPower = clamp(Number(input.throwPower ?? 0.65), 0, 1);
  const staminaScale = clamp(state.player.stamina / THROW_STAMINA_COST, 0.25, 1);
  const velocity = ballisticVelocity(start, target, requestedPower * staminaScale);
  state.ball.x = start.x;
  state.ball.z = start.z;
  state.ball.y = start.y;
  state.ball.vx = velocity.x;
  state.ball.vz = velocity.z;
  state.ball.vy = velocity.y;
  state.ball.airborne = true;
  state.ball.seatTarget = target.isSeat ? target : null;
  state.ball.controlledUntil = state.time + BALL_CONTROL_TIME * 3;
  state.player.stamina = clamp(state.player.stamina - THROW_STAMINA_COST * (0.35 + requestedPower * 0.65), 0, MAX_STAMINA);
  state.kickCooldown = 0.45;
}

function integrateBall(state, step) {
  const prevX = state.ball.x;
  const prevZ = state.ball.z;
  state.ball.x += state.ball.vx * step;
  state.ball.y += state.ball.vy * step;
  state.ball.z += state.ball.vz * step;
  const speed = Math.hypot(state.ball.vx, state.ball.vz);
  state.ball.spin += speed * step * 3;
  if (state.ball.airborne) state.ball.vy -= THROW_GRAVITY * step;
  if (state.ball.airborne && shouldConvertToSeat(state.ball, prevX, prevZ)) {
    convertBallToSeat(state, state.ball.seatTarget);
    return;
  }
  if (state.ball.airborne && state.ball.y <= BALL_RADIUS) {
    const outsideField = Math.abs(state.ball.x) > FIELD_WIDTH / 2 || Math.abs(state.ball.z) > FIELD_DEPTH / 2;
    if (state.ball.seatTarget && outsideField) {
      convertBallToSeat(state, state.ball.seatTarget);
      return;
    }
    state.ball.y = BALL_RADIUS;
    state.ball.vy = 0;
    state.ball.airborne = false;
    state.ball.seatTarget = null;
  }
  if (handleGoalkeeperBlocks(state)) return;
  if (checkGoal(state, prevX, prevZ)) return;
  const friction = state.ball.airborne ? 1 : Math.max(0, 1 - BALL_FRICTION * step);
  state.ball.vx *= friction;
  state.ball.vz *= friction;
  if (Math.hypot(state.ball.vx, state.ball.vz) < 0.02) {
    state.ball.vx = 0;
    state.ball.vz = 0;
  }
  if (!state.ball.airborne) clampBallToField(state.ball);
}

function updateGoalkeepers(state, step) {
  const difficulty = currentKeeperDifficulty(state);
  for (const keeper of state.goalkeepers) {
    const defendingNorth = keeper.side === "north";
    const ballThreatening = defendingNorth
      ? state.ball.z < -FIELD_DEPTH / 2 + difficulty.reactDepth && state.ball.vz < 1
      : state.ball.z > FIELD_DEPTH / 2 - difficulty.reactDepth && state.ball.vz > -1;
    const idle = Math.sin(state.time * 1.35 + (defendingNorth ? 0 : Math.PI)) * difficulty.idle;
    const targetX = ballThreatening ? clamp(state.ball.x, KEEPER_MIN_X, KEEPER_MAX_X) : idle;
    const delta = clamp(targetX - keeper.x, -KEEPER_SPEED * difficulty.speed * step, KEEPER_SPEED * difficulty.speed * step);
    keeper.x = clamp(keeper.x + delta, KEEPER_MIN_X, KEEPER_MAX_X);
    keeper.blocked = Math.max(0, keeper.blocked - step);
    keeper.dive = Math.max(0, (keeper.dive || 0) - step);
    if (!keeper.dive) {
      keeper.diveX = 0;
      keeper.diveY = 0;
    }
  }
}

function handleGoalkeeperBlocks(state) {
  const difficulty = currentKeeperDifficulty(state);
  for (const keeper of state.goalkeepers) {
    if (state.ball.y > 2.25 || state.ball.airborne) continue;
    const towardKeeper = keeper.side === "north" ? state.ball.vz < -0.25 : state.ball.vz > 0.25;
    if (!towardKeeper) continue;
    if (Math.abs(state.ball.x - keeper.x) > difficulty.reachX || Math.abs(state.ball.z - keeper.z) > difficulty.reachZ) continue;
    const sideSign = keeper.side === "north" ? 1 : -1;
    const direction = state.ball.x >= keeper.x ? 1 : -1;
    state.ball.x = keeper.x + direction * (difficulty.reachX + BALL_RADIUS * 0.35);
    state.ball.z = keeper.z + sideSign * (difficulty.reachZ + BALL_RADIUS);
    state.ball.vx = direction * Math.max(4.5, Math.abs(state.ball.vx) * 0.7 + 2.5);
    state.ball.vz = sideSign * Math.max(7.5, Math.abs(state.ball.vz) * 0.58);
    state.ball.controlledUntil = state.time + BALL_CONTROL_TIME;
    keeper.blocked = 0.35;
    return true;
  }
  return false;
}

function convertBallToSeat(state, target = null) {
  const type = currentBallType(state);
  const clamped = target?.isSeat ? target : seatPosition(state.ball.x, state.ball.z, state.ball.y);
  state.seats.push({
    id: `${type.id}-${state.stats.thrownSeats}`,
    x: clamped.x,
    y: clamped.y,
    z: clamped.z,
    yaw: clamped.yaw,
    row: clamped.row,
    side: clamped.side,
    slot: clamped.slot,
    typeId: type.id,
    color: type.seatColor,
    createdAt: state.time
  });
  state.stats.thrownSeats += 1;
  recallBall(state);
}

function shouldConvertToSeat(ball, prevX, prevZ) {
  if (!ball.seatTarget) return false;
  const target = ball.seatTarget;
  const horizontal = Math.hypot(ball.x - target.x, ball.z - target.z);
  if (ball.vy <= 0 && horizontal < 1.2 && ball.y <= target.y + 0.75) return true;
  const crossed = (
    (target.side === "east" && prevX < target.x && ball.x >= target.x) ||
    (target.side === "west" && prevX > target.x && ball.x <= target.x) ||
    (target.side === "north" && prevZ > target.z && ball.z <= target.z) ||
    (target.side === "south" && prevZ < target.z && ball.z >= target.z)
  );
  const lateral = target.side === "east" || target.side === "west"
    ? Math.abs(ball.z - target.z)
    : Math.abs(ball.x - target.x);
  return crossed && lateral < 1.65 && ball.y <= target.y + 1.8;
}

export function seatPosition(x, z, y = 0, preferredRow = null) {
  const sideX = Math.abs(x) - FIELD_WIDTH / 2;
  const sideZ = Math.abs(z) - FIELD_DEPTH / 2;
  const rowFromInput = Number.isFinite(preferredRow) ? clamp(Math.round(preferredRow), 0, SEAT_ROWS - 1) : null;
  if (sideX > sideZ) {
    const row = rowFromInput ?? Math.max(tierRow(z, FIELD_DEPTH), heightRow(y), depthRow(sideX));
    const sx = x > 0 ? FIELD_WIDTH / 2 + SEAT_FRONT_OFFSET + row * SEAT_ROW_DEPTH : -FIELD_WIDTH / 2 - SEAT_FRONT_OFFSET - row * SEAT_ROW_DEPTH;
    const sz = clamp(z, -FIELD_DEPTH / 2 + 2.5, FIELD_DEPTH / 2 - 2.5);
    return {
      x: sx,
      y: 0.32 + row * SEAT_ROW_HEIGHT,
      z: sz,
      yaw: x > 0 ? Math.PI / 2 : -Math.PI / 2,
      row,
      side: x > 0 ? "east" : "west",
      slot: Math.round(sz * 2),
      isSeat: true
    };
  }
  const row = rowFromInput ?? Math.max(tierRow(x, FIELD_WIDTH), heightRow(y), depthRow(sideZ));
  const sx = clamp(x, -FIELD_WIDTH / 2 + 2.5, FIELD_WIDTH / 2 - 2.5);
  const sz = z > 0 ? FIELD_DEPTH / 2 + SEAT_FRONT_OFFSET + row * SEAT_ROW_DEPTH : -FIELD_DEPTH / 2 - SEAT_FRONT_OFFSET - row * SEAT_ROW_DEPTH;
  return {
    x: sx,
    y: 0.32 + row * SEAT_ROW_HEIGHT,
    z: sz,
    yaw: z > 0 ? 0 : Math.PI,
    row,
    side: z > 0 ? "south" : "north",
    slot: Math.round(sx * 2),
    isSeat: true
  };
}

function tierRow(axisValue, span) {
  const normalized = Math.abs(axisValue) / (span / 2);
  return clamp(Math.floor(normalized * SEAT_ROWS), 0, SEAT_ROWS - 1);
}

function heightRow(y) {
  return clamp(Math.floor((y - 1) / 0.72), 0, SEAT_ROWS - 1);
}

function depthRow(outsideDistance) {
  return clamp(Math.floor(Math.max(0, outsideDistance) / SEAT_ROW_DEPTH), 0, SEAT_ROWS - 1);
}

function throwTarget(target, yaw, start) {
  if (target && Number.isFinite(target.x) && Number.isFinite(target.z)) {
    if (target.forceSeat || Math.abs(target.x) > FIELD_WIDTH / 2 || Math.abs(target.z) > FIELD_DEPTH / 2) {
      return seatPosition(target.x, target.z, Number(target.y) || 0, target.row);
    }
    return { x: target.x, y: Number.isFinite(target.y) ? target.y : BALL_RADIUS, z: target.z, isSeat: false };
  }
  const forward = yawVector(yaw);
  return seatPosition(start.x + forward.x * 34, start.z + forward.z * 34, 1.5, 3);
}

function ballisticVelocity(start, target, power = 0.65) {
  const reach = clamp(0.35 + power * 0.65, 0.35, 1);
  const dx = (target.x - start.x) * reach;
  const dz = (target.z - start.z) * reach;
  const endY = start.y + ((Number.isFinite(target.y) ? target.y : BALL_RADIUS) - start.y) * reach;
  const distance = Math.hypot(dx, dz);
  const arcBoost = 0.7 + power * 0.7;
  const apex = clamp(Math.max(start.y, endY) + (1.15 + distance * 0.025) * arcBoost, 2.2, 7.2);
  const upTime = Math.sqrt((2 * Math.max(0.1, apex - start.y)) / THROW_GRAVITY);
  const downTime = Math.sqrt((2 * Math.max(0.1, apex - endY)) / THROW_GRAVITY);
  const total = Math.max(0.35, upTime + downTime);
  return {
    x: dx / total,
    y: Math.sqrt(2 * THROW_GRAVITY * Math.max(0.1, apex - start.y)),
    z: dz / total
  };
}

function aimDirection(aimPoint, ball, yaw) {
  if (aimPoint && Number.isFinite(aimPoint.x) && Number.isFinite(aimPoint.z)) {
    const dx = aimPoint.x - ball.x;
    const dz = aimPoint.z - ball.z;
    const length = Math.hypot(dx, dz);
    if (length > 0.2) return { x: dx / length, z: dz / length };
  }
  return yawVector(yaw);
}

function checkGoal(state, prevX, prevZ) {
  if (Math.abs(state.ball.x) > GOAL_HALF_WIDTH) return false;
  if (Math.abs(prevX) > GOAL_HALF_WIDTH + 0.6) return false;
  const northLine = -FIELD_DEPTH / 2 + GOAL_FRONT_OFFSET;
  const southLine = FIELD_DEPTH / 2 - GOAL_FRONT_OFFSET;
  const northGoal = prevZ > northLine && state.ball.z <= northLine && state.ball.vz < 0;
  const southGoal = prevZ < southLine && state.ball.z >= southLine && state.ball.vz > 0;
  if (!northGoal && !southGoal) return false;
  state.stats.lastGoalSide = northGoal ? "north" : "south";
  cycleBallType(state);
  state.stats.goals += 1;
  recallBall(state);
  state.kickCooldown = 0.55;
  return true;
}

function clampBallToField(ball) {
  const minX = -FIELD_WIDTH / 2 + BALL_RADIUS;
  const maxX = FIELD_WIDTH / 2 - BALL_RADIUS;
  const minZ = -FIELD_DEPTH / 2 + BALL_RADIUS;
  const maxZ = FIELD_DEPTH / 2 - BALL_RADIUS;
  if (ball.x < minX || ball.x > maxX) {
    ball.x = clamp(ball.x, minX, maxX);
    ball.vx *= -0.45;
  }
  if (ball.z < minZ || ball.z > maxZ) {
    ball.z = clamp(ball.z, minZ, maxZ);
    ball.vz *= -0.45;
  }
}

function updateDribbleStats(state, moveLength) {
  if (distancePlayerToBall(state) <= DRIBBLE_RANGE && moveLength > 0) {
    state.stats.currentDribble += state.player.moved;
    state.stats.bestDribble = Math.max(state.stats.bestDribble, state.stats.currentDribble);
  } else if (distancePlayerToBall(state) > DRIBBLE_RANGE * 1.7) {
    state.stats.currentDribble = 0;
  }
}

function shouldBallPaint(state) {
  if (state.ball.airborne) return false;
  if (state.time > state.ball.controlledUntil) return false;
  const speed = Math.hypot(state.ball.vx, state.ball.vz);
  return speed > PAINT_RANGE || distancePlayerToBall(state) < DRIBBLE_RANGE;
}

function movementVector(input, yaw) {
  const forward = yawVector(yaw);
  const right = { x: -Math.cos(yaw), z: Math.sin(yaw) };
  let x = 0;
  let z = 0;
  if (input.forward) {
    x += forward.x;
    z += forward.z;
  }
  if (input.back) {
    x -= forward.x;
    z -= forward.z;
  }
  if (input.right) {
    x += right.x;
    z += right.z;
  }
  if (input.left) {
    x -= right.x;
    z -= right.z;
  }
  const length = Math.hypot(x, z);
  return length > 0 ? { x: x / length, z: z / length } : { x: 0, z: 0 };
}

function yawVector(yaw) {
  return { x: Math.sin(yaw), z: Math.cos(yaw) };
}

function distancePlayerToBall(state) {
  return Math.hypot(state.ball.x - state.player.x, state.ball.z - state.player.z);
}

function hashCell(gx, gz) {
  const value = Math.sin(gx * 127.1 + gz * 311.7) * 43758.5453123;
  return value - Math.floor(value);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
