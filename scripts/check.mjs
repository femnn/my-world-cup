import assert from "node:assert/strict";
import {
  BALL_TYPES,
  FIELD_DEPTH,
  FIELD_WIDTH,
  GAME_VERSION,
  DEFAULT_MATCH_DURATION,
  MATCH_DURATION_OPTIONS,
  NORTH_GOAL_Z,
  NORTH_KEEPER_Z,
  SOUTH_GOAL_Z,
  STADIUM_THEMES,
  createGameState,
  currentKeeperDifficulty,
  currentBallType,
  cycleStadiumTheme,
  clearPaint,
  getStats,
  isGoalClearZone,
  paintAt,
  paintTeamAt,
  recallBall,
  seatPosition,
  setBallType,
  setGameMode,
  setMatchDuration,
  setMatchMultiplayer,
  updateGame,
  worldToCell
} from "../src/core.js";

const state = createGameState();
assert.equal(GAME_VERSION, "0.6.3");
assert.equal(DEFAULT_MATCH_DURATION, 180, "match mode should default to 3 minutes");
assert.deepEqual(MATCH_DURATION_OPTIONS, [180, 300, 600], "match mode should expose 3, 5, and 10 minute options");
assert.equal(currentBallType(state).id, "grass");
assert.equal(STADIUM_THEMES.length, 16, "2026 theme selector should expose 16 host venues");
assert.equal(cycleStadiumTheme(state).id, "boston");
assert.equal(cycleStadiumTheme(state, -1).id, "atlanta");
assert.equal(worldToCell(0, 0).key, "18:27");
assert.equal(currentKeeperDifficulty(state).label, "入门", "default stadium should start with the lowest goalkeeper difficulty");

const hardKeeperState = createGameState();
for (let i = 0; i < 15; i += 1) cycleStadiumTheme(hardKeeperState);
assert.equal(currentKeeperDifficulty(hardKeeperState).label, "传奇", "later stadiums should raise goalkeeper difficulty");
hardKeeperState.ball.x = 4;
hardKeeperState.ball.z = -FIELD_DEPTH / 2 + 8;
hardKeeperState.ball.vz = -5;
updateGame(hardKeeperState, { yaw: Math.PI }, 1 / 60);
const hardMove = hardKeeperState.goalkeepers[0].x;
const easyKeeperState = createGameState();
easyKeeperState.ball.x = 4;
easyKeeperState.ball.z = -FIELD_DEPTH / 2 + 8;
easyKeeperState.ball.vz = -5;
updateGame(easyKeeperState, { yaw: Math.PI }, 1 / 60);
assert.ok(hardMove > easyKeeperState.goalkeepers[0].x, "harder stadiums should make goalkeepers move faster");

const walkingOnly = createGameState();
walkingOnly.ball.x = 12;
walkingOnly.ball.z = -12;
for (let i = 0; i < 30; i += 1) {
  updateGame(walkingOnly, { yaw: Math.PI, forward: true }, 1 / 60);
}
assert.equal(walkingOnly.painted.size, 0, "walking without controlling the ball should not paint");

const sideCheck = createGameState();
updateGame(sideCheck, { yaw: Math.PI, right: true }, 1 / 60);
assert.ok(sideCheck.player.x > 0, "D/right should move right when facing north");
updateGame(sideCheck, { yaw: Math.PI, left: true }, 1 / 60);
assert.ok(Math.abs(sideCheck.player.x) < 0.02, "A/left should move back toward the left");

const staminaState = createGameState();
for (let i = 0; i < 90; i += 1) {
  updateGame(staminaState, { yaw: Math.PI, forward: true, sprint: true }, 1 / 60);
}
assert.ok(getStats(staminaState).stamina < 80, "sprinting while moving should drain stamina");
const drained = getStats(staminaState).stamina;
for (let i = 0; i < 90; i += 1) {
  updateGame(staminaState, { yaw: Math.PI }, 1 / 60);
}
assert.ok(getStats(staminaState).stamina > drained, "standing still should recover stamina");

for (let i = 0; i < 45; i += 1) {
  updateGame(state, { yaw: Math.PI, forward: true }, 1 / 60);
}
assert.ok(state.player.z < 8, "player should move forward");
assert.ok(state.painted.size > 0, "dribbling the ball should paint tiles");

const paintedAfterMove = state.painted.size;
updateGame(state, { yaw: Math.PI, kickReleased: true, kickPower: 0.55, aimPoint: { x: 0, z: -24 } }, 1 / 60);
assert.ok(Math.hypot(state.ball.vx, state.ball.vz) > 5, "kick should launch nearby ball");

for (let i = 0; i < 60; i += 1) {
  updateGame(state, { yaw: Math.PI }, 1 / 60);
}
assert.ok(state.painted.size > paintedAfterMove, "moving ball should paint a trail");

setBallType(state, "flower");
updateGame(state, { yaw: Math.PI, back: true }, 1 / 60);
assert.ok([...state.painted.values()].some((tile) => tile.kind === "flower"), "flower ball should paint flower tiles");

setBallType(state, "line");
assert.equal(currentBallType(state).id, "line");
recallBall(state);
updateGame(state, { yaw: Math.PI, forward: true }, 1 / 60);
assert.ok([...state.painted.values()].some((tile) => tile.kind === "line"), "line ball should paint white line tiles");

const coverState = createGameState();
setBallType(coverState, "line");
paintAt(coverState, 0, 0, "ball");
assert.equal([...coverState.painted.values()][0].kind, "line");
setBallType(coverState, "grass");
paintAt(coverState, 0, 0, "ball");
assert.equal([...coverState.painted.values()][0].kind, "grass", "grass should be able to cover line tiles");

const throwState = createGameState();
setBallType(throwState, "grass");
recallBall(throwState);
const seatTarget = seatPosition(FIELD_WIDTH / 2 + 6, 8, 1, 7);
const staminaBeforeThrow = getStats(throwState).stamina;
for (let i = 0; i < 4; i += 1) {
  updateGame(throwState, { yaw: Math.PI, throwReleased: i === 0, throwPower: 1, throwTarget: seatTarget }, 1 / 60);
}
assert.ok(getStats(throwState).stamina < staminaBeforeThrow, "charged throw should consume stamina");
assert.equal(throwState.ball.airborne, true, "Q/throw should put the ball in the air");
let maxThrowHeight = throwState.ball.y;
for (let i = 0; i < 220; i += 1) {
  updateGame(throwState, { yaw: Math.PI }, 1 / 60);
  maxThrowHeight = Math.max(maxThrowHeight, throwState.ball.y);
}
assert.ok(maxThrowHeight > 3 && maxThrowHeight < 8, "aimed throw should use a controlled arc instead of a huge lob");
assert.equal(throwState.seats.length, 1, "thrown ball should become a seat after leaving the field");
assert.equal(throwState.seats[0].typeId, "grass");
assert.equal(throwState.seats[0].row, 7, "thrown seat should land on the aimed row");
assert.equal(throwState.seats[0].side, "east", "thrown seat should land on the aimed side");
assert.equal(throwState.seats[0].yaw, Math.PI / 2, "east stand seats should face back toward the field");
assert.ok(throwState.seats[0].y > 3, "thrown seat should render on a raised tier");
assert.equal(throwState.ball.airborne, false, "a replacement ball should be recalled after seat conversion");

assert.equal(seatPosition(0, -FIELD_DEPTH / 2 - 4, 1, 2).yaw, Math.PI, "north stand seats should face the field");
assert.equal(seatPosition(0, FIELD_DEPTH / 2 + 4, 1, 2).yaw, 0, "south stand seats should face the field");
assert.equal(seatPosition(-FIELD_WIDTH / 2 - 4, 0, 1, 2).yaw, -Math.PI / 2, "west stand seats should face the field");

const kickPowerState = createGameState();
recallBall(kickPowerState);
const staminaBeforeKick = getStats(kickPowerState).stamina;
updateGame(kickPowerState, { yaw: Math.PI, kickReleased: true, kickPower: 0.1, aimPoint: { x: 0, z: -20 } }, 1 / 60);
const lowKick = Math.hypot(kickPowerState.ball.vx, kickPowerState.ball.vz);
assert.ok(getStats(kickPowerState).stamina < staminaBeforeKick, "charged kick should consume stamina");
const highKickState = createGameState();
recallBall(highKickState);
updateGame(highKickState, { yaw: Math.PI, kickReleased: true, kickPower: 1, aimPoint: { x: 0, z: -20 } }, 1 / 60);
const highKick = Math.hypot(highKickState.ball.vx, highKickState.ball.vz);
assert.ok(highKick > lowKick + 8, "more kick charge should produce a faster kick");

const goalState = createGameState();
goalState.ball.x = 0;
goalState.ball.z = NORTH_GOAL_Z + 0.1;
goalState.ball.vz = -12;
updateGame(goalState, { yaw: Math.PI }, 1 / 60);
assert.equal(currentBallType(goalState).id, "flower", "entering the larger goal mouth should immediately switch to the next ball type");
assert.equal(getStats(goalState).goals, 1, "goal stat should increase after scoring");

const airborneGoalState = createGameState();
airborneGoalState.ball.x = 0;
airborneGoalState.ball.y = 1.4;
airborneGoalState.ball.z = NORTH_GOAL_Z + 0.1;
airborneGoalState.ball.vz = -12;
airborneGoalState.ball.airborne = true;
updateGame(airborneGoalState, { yaw: Math.PI }, 1 / 60);
assert.equal(getStats(airborneGoalState).goals, 1, "an airborne ball crossing the goal line should also count as a goal");
assert.equal(currentBallType(airborneGoalState).id, "flower", "airborne goals should switch the football type");

const sideGoalState = createGameState();
sideGoalState.ball.x = FIELD_WIDTH / 2 - 0.7;
sideGoalState.ball.z = NORTH_GOAL_Z - 0.2;
sideGoalState.ball.vx = -12;
sideGoalState.ball.vz = 0;
updateGame(sideGoalState, { yaw: Math.PI }, 1 / 60);
assert.equal(getStats(sideGoalState).goals, 0, "a ball entering from the side of the goal should not count");

const keeperBlockState = createGameState();
keeperBlockState.ball.x = 0;
keeperBlockState.ball.z = NORTH_KEEPER_Z + 0.08;
keeperBlockState.ball.vz = -11;
updateGame(keeperBlockState, { yaw: Math.PI }, 1 / 60);
assert.ok(keeperBlockState.ball.vz > 0, "goalkeeper should block a central shot and push it back into the field");
assert.equal(getStats(keeperBlockState).goals, 0, "a blocked central shot should not count as a goal");

const keeperCornerState = createGameState();
keeperCornerState.ball.x = 4.35;
keeperCornerState.ball.z = NORTH_GOAL_Z + 0.1;
keeperCornerState.ball.vz = -12;
updateGame(keeperCornerState, { yaw: Math.PI }, 1 / 60);
assert.equal(getStats(keeperCornerState).goals, 1, "a shot already inside the goal mouth should still switch ball immediately");

assert.equal(isGoalClearZone(0, NORTH_KEEPER_Z), true, "decorations should treat the goalkeeper channel as a no-build zone");
assert.equal(isGoalClearZone(10, 0), false, "wide midfield should remain available for stadium decoration");

const matchState = createGameState();
setGameMode(matchState, "match");
assert.equal(getStats(matchState).mode, "match");
assert.equal(matchState.match.players.length, 4, "match mode should create a 2v2 player set");
assert.equal(matchState.seats.length, 0, "match mode should start without creative generated seats");
assert.equal(matchState.match.possessionTeam, "red", "match should start with the player team in possession");
assert.equal(matchState.match.timeLeft, 180, "match mode should default to a 3 minute timer");
assert.equal(getStats(matchState).match.duration, 180);

const durationState = createGameState();
setMatchDuration(durationState, 300);
setGameMode(durationState, "match");
assert.equal(durationState.match.timeLeft, 300, "selected 5 minute matches should start with 5 minutes");
setMatchDuration(durationState, 600);
assert.equal(durationState.match.timeLeft, 600, "selected 10 minute matches should update the active timer before play");
setMatchDuration(durationState, 123);
assert.equal(durationState.match.timeLeft, 180, "unsupported match durations should fall back to 3 minutes");

const multiState = createGameState();
setMatchDuration(multiState, 180);
setGameMode(multiState, "match");
setMatchMultiplayer(multiState, true);
const multiRed = multiState.match.players.find((player) => player.id === "red-player");
const multiBlue = multiState.match.players.find((player) => player.id === "blue-a");
const redStart = { x: multiRed.x, z: multiRed.z };
const blueStart = { x: multiBlue.x, z: multiBlue.z };
updateGame(multiState, {
  players: {
    "red-player": { yaw: Math.PI, forward: true },
    "blue-a": { yaw: 0, forward: true }
  },
  viewPlayerId: "blue-a"
}, 1 / 30);
assert.ok(multiRed.z < redStart.z, "red multiplayer input should move the red player");
assert.ok(multiBlue.z > blueStart.z, "blue multiplayer input should move the blue player");
assert.equal(multiState.player.z, multiBlue.z, "viewPlayerId should mirror the local multiplayer player into the camera player state");

const trainingState = createGameState();
setGameMode(trainingState, "match");
trainingState.match.training = true;
const trainingBlue = trainingState.match.players.find((player) => player.id === "blue-a");
const trainingBlueStart = { x: trainingBlue.x, z: trainingBlue.z };
for (let i = 0; i < 90; i += 1) updateGame(trainingState, { yaw: Math.PI, forward: true }, 1 / 60);
assert.equal(trainingState.match.timeLeft, 180, "match tutorial training should pause the selected match timer");
assert.deepEqual({ x: trainingBlue.x, z: trainingBlue.z }, trainingBlueStart, "match tutorial training should not move teammate or enemy NPCs");

paintTeamAt(matchState, 0, 0, "blue");
paintTeamAt(matchState, 0, 0, "red");
assert.equal(matchState.painted.get(worldToCell(0, 0).key).team, "blue", "normal match grass should not cover the opponent color");
matchState.match.powerTeam = "red";
matchState.match.powerUntil = matchState.time + 30;
paintTeamAt(matchState, 0, 0, "red");
assert.equal(matchState.painted.get(worldToCell(0, 0).key).team, "red", "empowered match grass should cover the opponent color");
paintTeamAt(matchState, 1, 0, "blue");
matchState.match.powerUntil = matchState.time + 0.01;
updateGame(matchState, { yaw: Math.PI }, 0.05);
paintTeamAt(matchState, 1, 0, "red");
assert.equal(matchState.painted.get(worldToCell(1, 0).key).team, "blue", "empowered coverage should expire after 30 seconds");

const stealState = createGameState();
setGameMode(stealState, "match");
const bluePlayer = stealState.match.players.find((player) => player.id === "blue-a");
stealState.match.powerTeam = "red";
stealState.match.powerUntil = stealState.time + 30;
stealState.match.possessionTeam = "red";
stealState.match.possessionPlayerId = "red-player";
stealState.match.lastTouchTeam = "red";
stealState.match.lastTouchPlayerId = "red-player";
stealState.match.possessionLockedUntil = 0;
stealState.ball.x = bluePlayer.x;
stealState.ball.z = bluePlayer.z;
stealState.ball.y = 0.34;
updateGame(stealState, { yaw: Math.PI }, 1 / 60);
assert.equal(stealState.match.possessionTeam, "blue", "the opponent should be able to steal the ball");
assert.equal(stealState.match.powerTeam, null, "stealing an empowered ball should immediately make it normal");

const lockedStealState = createGameState();
setGameMode(lockedStealState, "match");
const lockedBlue = lockedStealState.match.players.find((player) => player.id === "blue-a");
lockedBlue.x = lockedStealState.ball.x + 0.08;
lockedBlue.z = lockedStealState.ball.z + 0.08;
lockedStealState.match.possessionTeam = "red";
lockedStealState.match.possessionPlayerId = "red-player";
lockedStealState.match.possessionLockedUntil = lockedStealState.time + 1;
updateGame(lockedStealState, { yaw: Math.PI }, 1 / 60);
assert.equal(lockedStealState.match.possessionTeam, "red", "brief possession lock should prevent instant repeated steals");

const pressureStealState = createGameState();
setGameMode(pressureStealState, "match");
const pressureHuman = pressureStealState.match.players.find((player) => player.id === "red-player");
const pressureBlue = pressureStealState.match.players.find((player) => player.id === "blue-a");
pressureHuman.x = 0;
pressureHuman.z = 0;
pressureHuman.yaw = Math.PI;
pressureBlue.x = 0.8;
pressureBlue.z = -0.1;
pressureBlue.yaw = -Math.PI / 2;
pressureStealState.match.possessionTeam = "red";
pressureStealState.match.possessionPlayerId = "red-player";
pressureStealState.match.lastTouchTeam = "red";
pressureStealState.match.lastTouchPlayerId = "red-player";
pressureStealState.match.possessionLockedUntil = 0;
pressureStealState.ball.x = 0.35;
pressureStealState.ball.z = -0.1;
pressureStealState.ball.y = 0.34;
for (let i = 0; i < 8; i += 1) updateGame(pressureStealState, { yaw: Math.PI }, 1 / 60);
assert.equal(pressureStealState.match.possessionTeam, "blue", "enemy NPCs should actively pressure and steal the player's ball when close enough");

const matchGoalState = createGameState();
setGameMode(matchGoalState, "match");
const redScorer = matchGoalState.match.players.find((player) => player.id === "red-player");
matchGoalState.match.possessionTeam = null;
matchGoalState.match.possessionPlayerId = null;
matchGoalState.match.lastTouchTeam = "red";
matchGoalState.match.lastTouchPlayerId = "red-player";
matchGoalState.ball.x = 0;
matchGoalState.ball.y = 0.34;
matchGoalState.ball.z = NORTH_GOAL_Z + 0.1;
matchGoalState.ball.vx = 0;
matchGoalState.ball.vz = -14;
updateGame(matchGoalState, { yaw: Math.PI }, 1 / 60);
assert.equal(matchGoalState.match.scores.red, 1, "scoring in match mode should increment the team score");
assert.equal(matchGoalState.match.powerTeam, "red", "the scoring team should receive an empowered ball");
assert.equal(matchGoalState.match.possessionPlayerId, "red-player", "the ball should refresh to the scorer after a goal");
assert.ok(Math.hypot(matchGoalState.ball.x - redScorer.x, matchGoalState.ball.z - redScorer.z) < 1.2, "the refreshed ball should be at the scorer's feet");

const ownGoalRefreshState = createGameState();
setGameMode(ownGoalRefreshState, "match");
ownGoalRefreshState.match.possessionTeam = null;
ownGoalRefreshState.match.possessionPlayerId = null;
ownGoalRefreshState.match.lastTouchTeam = "blue";
ownGoalRefreshState.match.lastTouchPlayerId = "blue-a";
ownGoalRefreshState.ball.x = 0;
ownGoalRefreshState.ball.y = 0.34;
ownGoalRefreshState.ball.z = NORTH_GOAL_Z + 0.1;
ownGoalRefreshState.ball.vz = -14;
updateGame(ownGoalRefreshState, { yaw: Math.PI }, 1 / 60);
assert.equal(ownGoalRefreshState.match.scores.red, 1, "a ball crossing into the north goal should still score for red");
assert.equal(ownGoalRefreshState.match.possessionTeam, "red", "after any goal the scoring team should receive the refreshed ball");

const outState = createGameState();
setGameMode(outState, "match");
outState.match.possessionTeam = null;
outState.match.possessionPlayerId = null;
outState.match.lastTouchTeam = "red";
outState.match.lastTouchPlayerId = "red-player";
outState.ball.x = FIELD_WIDTH / 2 - 0.05;
outState.ball.z = 0;
outState.ball.y = 0.34;
outState.ball.vx = 20;
outState.ball.vz = 0;
updateGame(outState, { yaw: Math.PI }, 1 / 60);
assert.equal(outState.match.scores.red + outState.match.scores.blue, 0, "a side-line out-of-bounds ball should not count as a goal");
assert.equal(outState.match.possessionTeam, "blue", "a ball kicked out across the white boundary should refresh to the opposite team");
assert.ok(Math.abs(outState.ball.x) <= FIELD_WIDTH / 2 && Math.abs(outState.ball.z) <= FIELD_DEPTH / 2, "out-of-bounds reset should place the ball back on the field");

const finishState = createGameState();
setGameMode(finishState, "match");
paintTeamAt(finishState, -2, 0, "red");
paintTeamAt(finishState, -1, 0, "red");
paintTeamAt(finishState, 2, 0, "blue");
finishState.match.timeLeft = 0.01;
updateGame(finishState, { yaw: Math.PI }, 0.05);
assert.equal(finishState.match.finished, true, "match mode should finish when the selected timer ends");
assert.equal(finishState.match.winner, "red", "the larger covered area should decide the winner after time expires");

const tieBreakState = createGameState();
setGameMode(tieBreakState, "match");
paintTeamAt(tieBreakState, -2, 0, "red");
paintTeamAt(tieBreakState, 2, 0, "blue");
tieBreakState.match.scores.blue = 1;
tieBreakState.match.timeLeft = 0.01;
updateGame(tieBreakState, { yaw: Math.PI }, 0.05);
assert.equal(tieBreakState.match.winner, "blue", "goals should only break ties when covered area is equal");

const multiplayerState = createGameState();
setGameMode(multiplayerState, "match");
setMatchMultiplayer(multiplayerState, true);
assert.equal(multiplayerState.match.players.length, 2, "multiplayer should run as a 1v1 room without NPC teammates");
assert.deepEqual(multiplayerState.match.players.map((player) => player.id).sort(), ["blue-a", "red-player"]);
assert.equal(multiplayerState.match.players.find((player) => player.id === "blue-a").controlledBy, "player2", "blue main player should be controlled by the second human");
assert.equal(multiplayerState.match.players.some((player) => player.id === "red-npc" || player.id === "blue-b"), false, "multiplayer should remove extra NPC players");

const collisionState = createGameState();
setGameMode(collisionState, "match");
const humanCollision = collisionState.match.players.find((player) => player.id === "red-player");
const npcCollision = collisionState.match.players.find((player) => player.id === "blue-a");
humanCollision.x = 0;
humanCollision.z = 0;
npcCollision.x = 0.12;
npcCollision.z = 0;
updateGame(collisionState, { yaw: Math.PI }, 1 / 60);
assert.ok(Math.hypot(humanCollision.x - npcCollision.x, humanCollision.z - npcCollision.z) > 0.85, "match players should be solid enough to push each other apart");

const teammatePaintState = createGameState();
setGameMode(teammatePaintState, "match");
const redNpc = teammatePaintState.match.players.find((player) => player.id === "red-npc");
redNpc.x = 0;
redNpc.z = NORTH_GOAL_Z + 1.5;
redNpc.yaw = Math.PI;
teammatePaintState.match.possessionTeam = "red";
teammatePaintState.match.possessionPlayerId = "red-npc";
teammatePaintState.match.lastTouchTeam = "red";
teammatePaintState.match.lastTouchPlayerId = "red-npc";
teammatePaintState.ball.x = redNpc.x;
teammatePaintState.ball.z = redNpc.z - 0.8;
for (let i = 0; i < 60; i += 1) updateGame(teammatePaintState, { yaw: Math.PI }, 1 / 60);
assert.equal(teammatePaintState.match.lastTouchPlayerId, "red-npc", "NPC teammate should keep carrying for area painting instead of repeatedly shooting");
assert.ok(teammatePaintState.match.area.red > 0, "NPC teammate possession should paint red area");

const easyNpcState = createGameState();
setGameMode(easyNpcState, "match");
easyNpcState.ball.x = 0;
easyNpcState.ball.z = 0;
const easyBlue = easyNpcState.match.players.find((player) => player.id === "blue-a");
const easyStartZ = easyBlue.z;
for (let i = 0; i < 60; i += 1) updateGame(easyNpcState, { yaw: Math.PI }, 1 / 60);
const easyAdvance = easyBlue.z - easyStartZ;
const hardNpcState = createGameState();
for (let i = 0; i < 15; i += 1) cycleStadiumTheme(hardNpcState);
setGameMode(hardNpcState, "match");
hardNpcState.ball.x = 0;
hardNpcState.ball.z = 0;
const hardBlue = hardNpcState.match.players.find((player) => player.id === "blue-a");
const hardStartZ = hardBlue.z;
for (let i = 0; i < 60; i += 1) updateGame(hardNpcState, { yaw: Math.PI }, 1 / 60);
assert.ok(hardBlue.z - hardStartZ > easyAdvance + 0.2, "later stadium difficulty should make NPC opponents more aggressive");

const keeperDiveState = createGameState();
setGameMode(keeperDiveState, "match");
keeperDiveState.ball.x = 0.8;
keeperDiveState.ball.y = 1.65;
keeperDiveState.ball.z = NORTH_KEEPER_Z + 0.08;
keeperDiveState.ball.vz = -13;
keeperDiveState.ball.airborne = true;
updateGame(keeperDiveState, { yaw: Math.PI }, 1 / 60);
assert.ok(keeperDiveState.goalkeepers[0].dive > 0 || keeperDiveState.ball.vz > 0, "match goalkeepers should dive or deflect a high shot");

const stats = getStats(state);
assert.equal(stats.ball.id, "line");
assert.ok(stats.paintedCount > 0);
assert.ok(stats.currentDribble >= 0);
assert.equal(BALL_TYPES.length, 3);

clearPaint(state);
assert.equal(state.painted.size, 0, "clear should remove all painted tiles");

console.log("check passed: creative controls plus v0.6.3 match duration, multiplayer input, training, out-of-bounds reset, active NPC stealing, collision, winner tiebreak, power ball, NPC difficulty, and clear zones");
