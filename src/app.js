import * as THREE from "/vendor/three.module.js";
import {
  BALL_RADIUS,
  BALL_TYPES,
  CELL_SIZE,
  FIELD_DEPTH,
  FIELD_WIDTH,
  GAME_VERSION,
  NORTH_GOAL_Z,
  NORTH_KEEPER_Z,
  SOUTH_GOAL_Z,
  SOUTH_KEEPER_Z,
  STADIUM_THEMES,
  DEFAULT_MATCH_DURATION,
  MATCH_DURATION_OPTIONS,
  createGameState,
  cycleStadiumTheme,
  clearPaint,
  currentBallType,
  getStats,
  isGoalClearZone,
  paintAt,
  recallBall,
  seatPosition,
  setBallType,
  setGameMode,
  setMatchDuration,
  setMatchMultiplayer,
  updateGame
} from "./core.js";

const gameRoot = document.querySelector("#gameRoot");
const canvas = document.querySelector("#gameCanvas");
const modeSelect = document.querySelector("#modeSelect");
const modeGoal = document.querySelector("#modeGoal");
const modeStadium = document.querySelector("#modeStadium");
const stadiumSelect = document.querySelector("#stadiumSelect");
const matchDurationSelect = document.querySelector("#matchDurationSelect");
const durationLabel = document.querySelector("#durationLabel");
const creativeModeButton = document.querySelector("#creativeModeButton");
const matchModeButton = document.querySelector("#matchModeButton");
const multiplayerModeButton = document.querySelector("#multiplayerModeButton");
const gameplayLink = document.querySelector("#gameplayLink");
const roomPanel = document.querySelector("#roomPanel");
const roomTitle = document.querySelector("#roomTitle");
const roomCode = document.querySelector("#roomCode");
const copyInviteLinkButton = document.querySelector("#copyInviteLinkButton");
const joinRedButton = document.querySelector("#joinRedButton");
const joinBlueButton = document.querySelector("#joinBlueButton");
const lockButton = document.querySelector("#lockButton");
const languageButton = document.querySelector("#languageButton");
const tutorialButton = document.querySelector("#tutorialButton");
const brandLabel = document.querySelector("#brandLabel");
const scoreTitle = document.querySelector("#scoreTitle");
const ballTitle = document.querySelector("#ballTitle");
const stadiumTitle = document.querySelector("#stadiumTitle");
const paintTitle = document.querySelector("#paintTitle");
const dribbleTitle = document.querySelector("#dribbleTitle");
const matchTimeTitle = document.querySelector("#matchTimeTitle");
const matchAreaTitle = document.querySelector("#matchAreaTitle");
const powerTitle = document.querySelector("#powerTitle");
const matchClock = document.querySelector("#matchClock");
const staminaTitle = document.querySelector("#staminaTitle");
const kickTitle = document.querySelector("#kickTitle");
const throwTitle = document.querySelector("#throwTitle");
const versionTitle = document.querySelector("#versionTitle");
const scoreLabel = document.querySelector("#scoreLabel");
const ballLabel = document.querySelector("#ballLabel");
const stadiumLabel = document.querySelector("#stadiumLabel");
const paintCount = document.querySelector("#paintCount");
const dribbleDistance = document.querySelector("#dribbleDistance");
const matchTimeLabel = document.querySelector("#matchTimeLabel");
const matchAreaLabel = document.querySelector("#matchAreaLabel");
const powerLabel = document.querySelector("#powerLabel");
const staminaValue = document.querySelector("#staminaValue");
const staminaFill = document.querySelector("#staminaFill");
const kickValue = document.querySelector("#kickValue");
const kickFill = document.querySelector("#kickFill");
const throwValue = document.querySelector("#throwValue");
const throwFill = document.querySelector("#throwFill");
const versionLabel = document.querySelector("#versionLabel");
const tutorialTitle = document.querySelector("#tutorialTitle");
const tutorialText = document.querySelector("#tutorialText");
const stadiumToast = document.querySelector("#stadiumToast");
const touchStick = document.querySelector("#touchStick");
const touchStickKnob = document.querySelector("#touchStick span");
const touchSprint = document.querySelector("#touchSprint");
const touchKick = document.querySelector("#touchKick");
const touchThrow = document.querySelector("#touchThrow");
const touchRecall = document.querySelector("#touchRecall");
const controlMove = document.querySelector("#controlMove");
const controlSprint = document.querySelector("#controlSprint");
const controlMouseKey = document.querySelector("#controlMouseKey");
const controlLook = document.querySelector("#controlLook");
const controlKick = document.querySelector("#controlKick");
const controlThrow = document.querySelector("#controlThrow");
const controlGoalKey = document.querySelector("#controlGoalKey");
const controlGoal = document.querySelector("#controlGoal");
const controlMusic = document.querySelector("#controlMusic");
const controlStadium = document.querySelector("#controlStadium");
const controlView = document.querySelector("#controlView");
const controlRecall = document.querySelector("#controlRecall");

const state = createGameState();
const keys = new Set();
const renderedTiles = new Map();
const throwTrailPoints = [];
const controls = { yaw: Math.PI, pitch: -0.3, cameraMode: "first" };
const LEGACY_TUTORIAL_STORAGE_KEY = `myWorldCupTutorialDone:${GAME_VERSION}`;
const TUTORIAL_STORAGE_PREFIX = `myWorldCupTutorialDone:${GAME_VERSION}`;
const textureCache = new Map();
const materialCache = new Map();
const raycaster = new THREE.Raycaster();
let aimTarget = { x: 0, y: BALL_RADIUS, z: -12, isSeat: false };
let queuedThrow = false;
let queuedKickPower = null;
let queuedThrowPower = null;
let kickCharge = 0;
let throwCharge = 0;
let tutorialStep = 0;
let lastTutorialStep = 0;
const progress = { moved: 0, painted: 0, kicked: 0, scored: 0, thrownSeat: 0, recalled: 0, stadiumChanged: 0 };
const progressPulse = { moved: 0 };
const audioState = { context: null, master: null, musicTimer: null, musicEnabled: true, note: 0 };
const particles = [];
const touchMove = { forward: false, back: false, left: false, right: false, sprint: false };
let language = readStorage("myWorldCupLanguage") || "zh";
let tutorialCompleted = readTutorialDone("creative");
let lookPointerId = null;
let stickPointerId = null;
let lastLookX = 0;
let lastLookY = 0;
let enteredStadium = false;
let playStarted = false;
let stadiumToastUntil = 0;
let selectedMatchDuration = Number(readStorage("myWorldCupMatchDuration")) || DEFAULT_MATCH_DURATION;
let paintDirty = true;
const NETWORK_SEND_INTERVAL = 75;
const NETWORK_POLL_INTERVAL = 100;
const HUD_UPDATE_INTERVAL = 100;
let networkMode = {
  enabled: false,
  roomId: null,
  team: "red",
  lastSend: 0,
  lastPoll: 0,
  sending: false,
  polling: false,
  error: null,
  paintRevision: -1
};
const networkVisual = {
  cameraInitialized: false,
  playerTarget: null,
  ballInitialized: false
};
const networkBallTarget = new THREE.Vector3();
let lastHudFrame = 0;
let lastRoomLinks = null;

const I18N = {
  zh: {
    htmlLang: "zh-CN",
    title: "我的世界杯",
    enter: "点击进入球场",
    resume: "继续进入球场",
    modes: { creative: "自由创造", match: "比赛模式" },
    modeGoal: "自由创造：用足球画草、花、白线并建看台。比赛模式：红蓝抢球涂地，时间结束覆盖面积更大的一方获胜。",
    duration: "比赛时长",
    minutes: "分钟",
    multiplayer: "双人联机",
    gameplay: "玩法说明",
    roomTitle: "联机房间",
    roomCode: "房间",
    roomHelp: "复制邀请链接发给另一名玩家；双方打开后各自选择红队或蓝队进入。",
    joinRed: "加入红队",
    joinBlue: "加入蓝队",
    copyInvite: "复制邀请链接",
    copied: "已复制链接",
    onlineTeam: "联机",
    languageButton: "EN",
    tutorialButton: "重新教学",
    stadiumChanged: "球场",
    labels: {
      brand: "我的世界杯",
      score: "比分",
      ball: "当前球",
      stadium: "球场",
      paint: "创作面积",
      dribble: "连续带球",
      matchTime: "比赛时间",
      matchArea: "覆盖面积",
      power: "强化球",
      stamina: "体力",
      kick: "踢球蓄力",
      throw: "投球蓄力",
      version: "版本"
    },
    controls: {
      move: "移动",
      sprint: "冲刺耗体力",
      mouseKey: "鼠标",
      look: "视角 / 左键踢 / 右键召回",
      matchLook: "视角 / 左键传球 / Q射门",
      kick: "蓄力踢球",
      throw: "蓄力投球",
      shoot: "蓄力射门",
      goalKey: "进球",
      goal: "切换皮球",
      music: "音乐开关",
      stadium: "换场清场",
      stadiumLocked: "本局锁定",
      objectiveKey: "目标",
      objective: "覆盖面积",
      view: "视角",
      recall: "召回"
    },
    touch: { sprint: "跑", kick: "踢", throw: "投", recall: "回", shoot: "射", view: "视" },
    camera: { first: "第一人称", third: "第三人称" },
    keeper: "守门",
    goalSwitch: "进球换球",
    dribbleUnit: "m",
    ballNames: { grass: "草球", flower: "花球", line: "白线球" },
    teams: { red: "红", blue: "蓝", draw: "平局", none: "无" },
    difficulties: { "入门": "入门", "新手": "新手", "职业": "职业", "洲际": "洲际", "世界杯": "世界杯", "传奇": "传奇" },
    tutorial: [
      { title: "教学 1/6", text: "WASD 移动到球旁，Shift 可以冲刺。" },
      { title: "教学 2/6", text: "带着球走一段，球经过的泥地会长出当前皮球的图案。" },
      { title: "教学 3/6", text: "按住 Space 蓄力，松开后按屏幕中心准星方向踢球。" },
      { title: "教学 4/6", text: "把球踢进任意球门，皮球会立刻切换形态。" },
      { title: "教学 5/6", text: "用准星瞄准看台，按 Q 投球生成座椅，再按 R 召回足球。" },
      { title: "教学 6/6", text: "按 T 更换体育场，场地和座椅会清空，玩家会回到初始位置。" },
      { title: "自由创造", text: "继续用不同皮球画草、花、白线，也可以把看台座椅一点点补满。" }
    ],
    matchTutorial: [
      { title: "比赛教学 1/3", text: "WASD 移动，Shift 冲刺。先找到足球并保护好位置。" },
      { title: "比赛教学 2/3", text: "带球经过泥地会涂成己方颜色。比赛目标是覆盖更大面积。" },
      { title: "比赛教学 3/3", text: "Space 短踢，Q 蓄力射门。把球踢向准星方向。" },
      { title: "比赛开始", text: "时间结束先比覆盖面积，面积相同才比较进球数。" }
    ]
  },
  en: {
    htmlLang: "en",
    title: "My World Cup",
    enter: "Enter Stadium",
    resume: "Resume Stadium",
    modes: { creative: "Creative", match: "Match" },
    modeGoal: "Creative: paint grass, flowers, lines, and build seats with the ball. Match: red and blue fight to cover more ground before time runs out.",
    duration: "Match Length",
    minutes: "min",
    multiplayer: "2P Online",
    gameplay: "How to Play",
    roomTitle: "Online Room",
    roomCode: "Room",
    roomHelp: "Copy one invite link. Both players open it and choose Red or Blue.",
    joinRed: "Join Red",
    joinBlue: "Join Blue",
    copyInvite: "Copy Invite Link",
    copied: "Link copied",
    onlineTeam: "Online",
    languageButton: "中",
    tutorialButton: "Restart Tutorial",
    stadiumChanged: "Stadium",
    labels: {
      brand: "My World Cup",
      score: "Score",
      ball: "Ball",
      stadium: "Stadium",
      paint: "Painted",
      dribble: "Dribble",
      matchTime: "Time",
      matchArea: "Area",
      power: "Power Ball",
      stamina: "Stamina",
      kick: "Kick Power",
      throw: "Throw Power",
      version: "Version"
    },
    controls: {
      move: "Move",
      sprint: "Sprint stamina",
      mouseKey: "Mouse",
      look: "Look / L kick / R recall",
      matchLook: "Look / L pass / Q shot",
      kick: "Charge kick",
      throw: "Charge throw",
      shoot: "Charge shot",
      goalKey: "Goal",
      goal: "Switch ball",
      music: "Music",
      stadium: "New stadium",
      stadiumLocked: "Locked",
      objectiveKey: "Goal",
      objective: "Cover area",
      view: "Camera",
      recall: "Recall"
    },
    touch: { sprint: "Run", kick: "Kick", throw: "Throw", recall: "Call", shoot: "Shot", view: "View" },
    camera: { first: "First person", third: "Third person" },
    keeper: "Keeper",
    goalSwitch: "Goal switches ball",
    dribbleUnit: "m",
    ballNames: { grass: "Grass Ball", flower: "Flower Ball", line: "Line Ball" },
    teams: { red: "Red", blue: "Blue", draw: "Draw", none: "None" },
    difficulties: { "入门": "Easy", "新手": "Rookie", "职业": "Pro", "洲际": "Continental", "世界杯": "World Cup", "传奇": "Legend" },
    tutorial: [
      { title: "Tutorial 1/6", text: "Move to the ball with WASD. Hold Shift to sprint." },
      { title: "Tutorial 2/6", text: "Dribble the ball. The ball paints grass, flowers, or white lines on the mud." },
      { title: "Tutorial 3/6", text: "Hold Space to charge, then release to kick toward the center reticle." },
      { title: "Tutorial 4/6", text: "Score in either goal. Each goal instantly changes the ball type." },
      { title: "Tutorial 5/6", text: "Aim at the stands, hold Q to throw and create seats, then press R to recall the ball." },
      { title: "Tutorial 6/6", text: "Press T to switch stadiums. The field, seats, player, and ball reset." },
      { title: "Free Play", text: "Keep painting grass, flowers, and field lines, or fill the stands with seats." }
    ],
    matchTutorial: [
      { title: "Match Tutorial 1/3", text: "Move with WASD and sprint with Shift. Reach the ball and hold your space." },
      { title: "Match Tutorial 2/3", text: "Dribble over mud to paint your team color. The match is about covering more area." },
      { title: "Match Tutorial 3/3", text: "Use Space for a short kick and Q for a charged shot toward the reticle." },
      { title: "Match On", text: "When time runs out, area decides the winner. Goals break ties only." }
    ]
  }
};

loadTutorialForMode("creative");

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  preserveDrawingBuffer: true
});
renderer.setPixelRatio(renderPixelRatio());
renderer.setClearColor(0x8ec7df);
renderer.shadowMap.enabled = false;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8ec7df);
scene.fog = new THREE.Fog(0x8ec7df, 34, 92);

const camera = new THREE.PerspectiveCamera(68, 1, 0.08, 160);
scene.add(camera);

const clock = new THREE.Clock();
const world = new THREE.Group();
const stadiumGroup = new THREE.Group();
const paintGroup = new THREE.Group();
const thrownSeatGroup = new THREE.Group();
const effectGroup = new THREE.Group();
const goalkeeperMeshes = [];
const matchPlayerMeshes = new Map();
const player = createPlayer();
const ball = createBall();
const throwArc = new THREE.Group();

scene.add(world, stadiumGroup, paintGroup, thrownSeatGroup, throwArc, effectGroup, player, ball);

buildScene();
bindEvents();
applyLanguage();
updateHud();
maybeJoinRoomFromUrl();
requestAnimationFrame(loop);

function buildScene() {
  const ambient = new THREE.AmbientLight(0xffffff, 0.72);
  scene.add(ambient);

  const hemi = new THREE.HemisphereLight(0xdfefff, 0x554937, 1.55);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4d2, 2.65);
  sun.position.set(-18, 30, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.camera.left = -42;
  sun.shadow.camera.right = 42;
  sun.shadow.camera.top = 48;
  sun.shadow.camera.bottom = -48;
  scene.add(sun);

  addVoxelMudField();
  addFieldBlocks();
  addBoundaryWall();
  createGoal(0, NORTH_GOAL_Z, Math.PI);
  createGoal(0, SOUTH_GOAL_Z, 0);
  goalkeeperMeshes.push(createGoalkeeper(0, NORTH_KEEPER_Z, 0));
  goalkeeperMeshes.push(createGoalkeeper(0, SOUTH_KEEPER_Z, Math.PI));
  applyStadiumTheme();
}

function addVoxelMudField() {
  const tileGeo = new THREE.BoxGeometry(0.98, 0.26, 0.98);
  const tileMat = new THREE.MeshLambertMaterial({
    map: pixelTexture("mud"),
    color: 0xd8c0a2
  });
  const columns = FIELD_WIDTH;
  const rows = FIELD_DEPTH;
  const tiles = new THREE.InstancedMesh(tileGeo, tileMat, columns * rows);
  const matrix = new THREE.Matrix4();
  let index = 0;

  for (let gx = 0; gx < columns; gx += 1) {
    for (let gz = 0; gz < rows; gz += 1) {
      const x = -FIELD_WIDTH / 2 + gx + 0.5;
      const z = -FIELD_DEPTH / 2 + gz + 0.5;
      const seed = hash(gx, gz);
      matrix.makeTranslation(x, -0.13 + seed * 0.018, z);
      tiles.setMatrixAt(index, matrix);
      index += 1;
    }
  }
  tiles.instanceMatrix.needsUpdate = true;
  tiles.receiveShadow = true;
  tiles.castShadow = false;
  world.add(tiles);
}

function addFieldBlocks() {
  const lineMat = voxelMaterial("chalk");
  addSlab(0, -FIELD_DEPTH / 2 + 7, FIELD_WIDTH - 8, 0.08, lineMat);
  addSlab(0, FIELD_DEPTH / 2 - 7, FIELD_WIDTH - 8, 0.08, lineMat);
  addSlab(0, 0, FIELD_WIDTH - 8, 0.08, lineMat);
  addSlab(-FIELD_WIDTH / 2 + 4, 0, 0.08, FIELD_DEPTH - 12, lineMat);
  addSlab(FIELD_WIDTH / 2 - 4, 0, 0.08, FIELD_DEPTH - 12, lineMat);
}

function addSlab(x, z, w, d, mat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.055, d), mat);
  mesh.position.set(x, 0.05, z);
  mesh.receiveShadow = true;
  world.add(mesh);
}

function addBoundaryWall() {
  const blockGeo = new THREE.BoxGeometry(1, 1, 1);
  const darkMud = voxelMaterial("wallDirt");
  const stone = voxelMaterial("stone");

  for (let x = -FIELD_WIDTH / 2 - 1; x <= FIELD_WIDTH / 2 + 1; x += 1) {
    addWallBlock(blockGeo, x, -FIELD_DEPTH / 2 - 1.1, darkMud, stone);
    addWallBlock(blockGeo, x, FIELD_DEPTH / 2 + 1.1, darkMud, stone);
  }
  for (let z = -FIELD_DEPTH / 2; z <= FIELD_DEPTH / 2; z += 1) {
    addWallBlock(blockGeo, -FIELD_WIDTH / 2 - 1.1, z, darkMud, stone);
    addWallBlock(blockGeo, FIELD_WIDTH / 2 + 1.1, z, darkMud, stone);
  }
}

function addWallBlock(geo, x, z, matA, matB) {
  const mesh = new THREE.Mesh(geo, hash(Math.round(x * 3), Math.round(z * 3)) > 0.72 ? matB : matA);
  mesh.position.set(x, 0.38, z);
  mesh.scale.y = 0.55 + hash(Math.round(x), Math.round(z)) * 0.38;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  world.add(mesh);
}

function createGoal(x, z, yaw) {
  const group = new THREE.Group();
  group.userData.kind = "goal";
  const postMat = voxelMaterial("chalk");
  const netMat = new THREE.MeshLambertMaterial({ color: 0xd9eef2, transparent: true, opacity: 0.56 });
  const shadowMat = new THREE.MeshLambertMaterial({ color: 0x8fa1a5, transparent: true, opacity: 0.26 });
  const postGeo = new THREE.BoxGeometry(0.34, 3.45, 0.34);
  const barGeo = new THREE.BoxGeometry(9.6, 0.34, 0.34);
  const backPostGeo = new THREE.BoxGeometry(0.24, 2.85, 0.24);
  const backBarGeo = new THREE.BoxGeometry(9.6, 0.24, 0.24);
  const depthGeo = new THREE.BoxGeometry(0.24, 0.24, 2.7);
  const sideNetGeo = new THREE.BoxGeometry(0.06, 2.32, 2.48);
  const backNetGeo = new THREE.BoxGeometry(9.25, 2.52, 0.06);
  const thinVerticalGeo = new THREE.BoxGeometry(0.045, 2.55, 0.045);
  const thinHorizontalGeo = new THREE.BoxGeometry(9.2, 0.045, 0.045);
  const thinDepthGeo = new THREE.BoxGeometry(0.045, 0.045, 2.38);

  const left = new THREE.Mesh(postGeo, postMat);
  left.position.set(-4.8, 1.72, 0);
  const right = new THREE.Mesh(postGeo, postMat);
  right.position.set(4.8, 1.72, 0);
  const bar = new THREE.Mesh(barGeo, postMat);
  bar.position.set(0, 3.42, 0);
  const backLeft = new THREE.Mesh(backPostGeo, postMat);
  backLeft.position.set(-4.8, 1.42, 2.58);
  const backRight = new THREE.Mesh(backPostGeo, postMat);
  backRight.position.set(4.8, 1.42, 2.58);
  const backBar = new THREE.Mesh(backBarGeo, postMat);
  backBar.position.set(0, 2.9, 2.58);
  const leftTopDepth = new THREE.Mesh(depthGeo, postMat);
  leftTopDepth.position.set(-4.8, 3.28, 1.3);
  const rightTopDepth = new THREE.Mesh(depthGeo, postMat);
  rightTopDepth.position.set(4.8, 3.28, 1.3);
  const leftBottomDepth = new THREE.Mesh(depthGeo, postMat);
  leftBottomDepth.position.set(-4.8, 0.18, 1.3);
  const rightBottomDepth = new THREE.Mesh(depthGeo, postMat);
  rightBottomDepth.position.set(4.8, 0.18, 1.3);
  const backNet = new THREE.Mesh(backNetGeo, shadowMat);
  backNet.position.set(0, 1.48, 2.62);
  backNet.userData.role = "goalBackNet";
  const leftNet = new THREE.Mesh(sideNetGeo, shadowMat);
  leftNet.position.set(-4.82, 1.42, 1.34);
  const rightNet = new THREE.Mesh(sideNetGeo, shadowMat);
  rightNet.position.set(4.82, 1.42, 1.34);
  group.add(left, right, bar, backLeft, backRight, backBar, leftTopDepth, rightTopDepth, leftBottomDepth, rightBottomDepth, backNet, leftNet, rightNet);

  for (let i = -4; i <= 4; i += 1) {
    const line = new THREE.Mesh(thinVerticalGeo, netMat);
    line.position.set(i * 1.05, 1.52, 2.66);
    group.add(line);
  }
  for (let i = 1; i <= 4; i += 1) {
    const line = new THREE.Mesh(thinHorizontalGeo, netMat);
    line.position.set(0, 0.52 + i * 0.52, 2.7);
    group.add(line);
  }
  [-4.8, 4.8].forEach((sideX) => {
    for (let i = 1; i <= 4; i += 1) {
      const line = new THREE.Mesh(thinDepthGeo, netMat);
      line.position.set(sideX, 0.48 + i * 0.52, 1.36);
      group.add(line);
    }
  });
  group.position.set(x, 0, z);
  group.rotation.y = yaw;
  group.traverse((item) => {
    if (item.isMesh) {
      item.castShadow = true;
      item.receiveShadow = true;
    }
  });
  scene.add(group);
  return group;
}

function createGoalkeeper(x, z, yaw) {
  const group = new THREE.Group();
  group.userData.kind = "goalkeeper";
  const shirt = voxelMaterial("keeper");
  const skin = voxelMaterial("skin");
  const dark = voxelMaterial("dark");
  const glove = voxelMaterial("chalk");
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.2, 0.48), shirt);
  body.userData.uniform = "primary";
  body.position.y = 1.1;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), skin);
  head.position.y = 2;
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.15, 0.28), shirt);
  armL.userData.uniform = "primary";
  armL.position.set(-0.72, 1.18, 0);
  armL.rotation.z = -0.35;
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.15, 0.28), shirt);
  armR.userData.uniform = "primary";
  armR.position.set(0.72, 1.18, 0);
  armR.rotation.z = 0.35;
  const gloveL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), glove);
  gloveL.position.set(-0.88, 0.58, 0);
  const gloveR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), glove);
  gloveR.position.set(0.88, 0.58, 0);
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.72, 0.32), dark);
  legL.userData.uniform = "secondary";
  legL.position.set(-0.24, 0.4, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.72, 0.32), dark);
  legR.userData.uniform = "secondary";
  legR.position.set(0.24, 0.4, 0);
  group.add(body, head, armL, armR, gloveL, gloveR, legL, legR);
  group.position.set(x, 0, z);
  group.rotation.y = yaw;
  group.traverse((item) => {
    if (item.isMesh) {
      item.castShadow = true;
      item.receiveShadow = true;
    }
  });
  scene.add(group);
  return group;
}

function addThemePerimeterDecor(theme) {
  const index = Math.max(0, STADIUM_THEMES.findIndex((item) => item.id === theme.id));
  const primary = new THREE.MeshLambertMaterial({ color: theme.primary, map: pixelTexture("seatA") });
  const accent = new THREE.MeshLambertMaterial({ color: theme.accent, map: pixelTexture("seatB") });
  const pale = new THREE.MeshLambertMaterial({ color: 0xf1ead4, map: pixelTexture("chalk") });
  const gold = voxelMaterial("gold");
  const red = voxelMaterial("red");
  const blue = voxelMaterial("blue");
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const blockMats = index % 3 === 0 ? [primary, accent, pale] : index % 3 === 1 ? [accent, gold, red] : [primary, blue, pale];

  addCloud(-13 + (index % 5), 10.6 + (index % 3) * 0.35, -9 - (index % 4), 3 + (index % 4), index % 2 ? accent : pale);
  addCloud(7 - (index % 6), 11.4 + (index % 4) * 0.28, 5 + (index % 5), 4 + (index % 3), index % 2 ? pale : primary);

  const lampPairs = [
    [-FIELD_WIDTH / 2 + 4 + (index % 4), -FIELD_DEPTH / 2 + 5 + (index % 3)],
    [FIELD_WIDTH / 2 - 4 - (index % 5), -FIELD_DEPTH / 2 + 6 + (index % 4)],
    [-FIELD_WIDTH / 2 + 5 + (index % 3), FIELD_DEPTH / 2 - 6 - (index % 5)],
    [FIELD_WIDTH / 2 - 5 - (index % 4), FIELD_DEPTH / 2 - 5 - (index % 3)]
  ];
  lampPairs.forEach(([x, z], i) => {
    if (!isGoalClearZone(x, z, 0.7)) addLamp(x, z, i % 2 ? accent : primary, pale, 3 + ((index + i) % 3));
  });

  const stripZ = index % 2 ? FIELD_DEPTH / 2 - 4.2 : -FIELD_DEPTH / 2 + 4.2;
  const stripX = -FIELD_WIDTH / 2 + 4 + (index % 5);
  for (let i = 0; i < 5 + (index % 5); i += 1) {
    const cube = new THREE.Mesh(geo, blockMats[i % blockMats.length]);
    cube.position.set(stripX + i * (1.15 + (index % 3) * 0.12), 0.42, stripZ + (i % 2) * 0.35);
    cube.scale.set(0.85 + (index % 3) * 0.12, 0.72 + ((i + index) % 3) * 0.26, 0.85);
    cube.castShadow = true;
    cube.receiveShadow = true;
    if (!isGoalClearZone(cube.position.x, cube.position.z, 0.7)) stadiumGroup.add(cube);
  }

  const treeLayout = index % 4;
  const trees = treeLayout === 0
    ? [[-15, 17], [15, -16]]
    : treeLayout === 1
      ? [[-14, -15], [12, -17], [16, 15]]
      : treeLayout === 2
        ? [[-16, 13], [-15, -13], [15, 0]]
        : [[14, 16], [-13, 16], [13, -12], [-16, -17]];
  trees.forEach(([x, z], i) => {
    if (!isGoalClearZone(x, z, 1.2)) addThemeTree(x, z, 2 + ((index + i) % 3), i % 2 ? primary : accent);
  });
}

function addThemeTree(x, z, height, leafMat) {
  const trunk = voxelMaterial("wood");
  const geo = new THREE.BoxGeometry(1, 1, 1);
  for (let y = 0; y < height; y += 1) {
    const block = new THREE.Mesh(geo, trunk);
    block.position.set(x, 0.5 + y, z);
    block.castShadow = true;
    block.receiveShadow = true;
    stadiumGroup.add(block);
  }
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const leaf = new THREE.Mesh(geo, leafMat);
      leaf.position.set(x + dx, height + 0.35 + hash(dx + x, dz + z) * 0.55, z + dz);
      leaf.castShadow = true;
      stadiumGroup.add(leaf);
    }
  }
}

function addCloud(x, y, z, length, mat = new THREE.MeshLambertMaterial({ color: 0xf2f5f7 })) {
  const geo = new THREE.BoxGeometry(1, 0.35, 0.8);
  for (let i = 0; i < length; i += 1) {
    const block = new THREE.Mesh(geo, mat);
    block.position.set(x + i * 0.9, y + (i % 2) * 0.18, z + (i % 3) * 0.24);
    block.castShadow = false;
    stadiumGroup.add(block);
  }
}

function addLamp(x, z, postMat = voxelMaterial("wood"), glowMat = new THREE.MeshBasicMaterial({ color: 0xffd67a }), height = 3) {
  const geo = new THREE.BoxGeometry(0.34, 1, 0.34);
  for (let i = 0; i < height; i += 1) {
    const post = new THREE.Mesh(geo, postMat);
    post.position.set(x, 0.5 + i, z);
    post.castShadow = true;
    stadiumGroup.add(post);
  }
  const cube = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.72), glowMat);
  cube.position.set(x, height + 0.25, z);
  stadiumGroup.add(cube);
  const light = new THREE.PointLight(0xffd67a, 0.75, 7);
  light.position.set(x, height + 0.25, z);
  stadiumGroup.add(light);
}

function createPlayer() {
  const group = new THREE.Group();
  const shirt = voxelMaterial("blue");
  const skin = voxelMaterial("skin");
  const shorts = voxelMaterial("dark");
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.08, 0.46), shirt);
  body.position.y = 1.05;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 0.58), skin);
  head.position.y = 1.9;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.68, 0.3), shorts);
  legL.position.set(-0.22, 0.38, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.68, 0.3), shorts);
  legR.position.set(0.22, 0.38, 0);
  group.add(body, head, legL, legR);
  group.traverse((item) => {
    if (item.isMesh) item.castShadow = true;
  });
  return group;
}

function createTeamPlayer(team, controlledBy) {
  const group = new THREE.Group();
  group.userData.kind = "matchPlayer";
  const shirt = new THREE.MeshLambertMaterial({ color: team === "red" ? 0xd83a3a : 0x2d65bd, map: pixelTexture(team === "red" ? "red" : "blue") });
  const skin = voxelMaterial("skin");
  const shorts = voxelMaterial("dark");
  const marker = new THREE.MeshLambertMaterial({ color: controlledBy === "npc" ? 0xf7f3df : 0xf5d54a, map: pixelTexture("chalk") });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.08, 0.46), shirt);
  body.position.y = 1.05;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 0.58), skin);
  head.position.y = 1.9;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.68, 0.3), shorts);
  legL.position.set(-0.22, 0.38, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.68, 0.3), shorts);
  legR.position.set(0.22, 0.38, 0);
  const arrow = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.18), marker);
  arrow.position.set(0, 2.35, -0.22);
  group.add(body, head, legL, legR, arrow);
  group.traverse((item) => {
    if (item.isMesh) item.castShadow = true;
  });
  scene.add(group);
  return group;
}

function createBall() {
  const group = new THREE.Group();
  const ballGeo = new THREE.IcosahedronGeometry(BALL_RADIUS, 2);
  const shell = new THREE.Mesh(ballGeo, new THREE.MeshLambertMaterial({ color: 0x4fbf4a, flatShading: true, map: pixelTexture("ball") }));
  shell.castShadow = true;
  group.add(shell);
  const panelGeo = new THREE.BoxGeometry(0.14, 0.05, 0.14);
  for (let i = 0; i < 8; i += 1) {
    const panel = new THREE.Mesh(panelGeo, voxelMaterial("chalk"));
    const angle = (i / 8) * Math.PI * 2;
    panel.position.set(Math.sin(angle) * BALL_RADIUS * 0.72, 0.03, Math.cos(angle) * BALL_RADIUS * 0.72);
    panel.rotation.y = angle;
    panel.castShadow = true;
    group.add(panel);
  }
  const auraGeo = new THREE.BoxGeometry(0.13, 0.13, 0.13);
  const auraMat = new THREE.MeshLambertMaterial({ color: 0xf7d84b, emissive: 0x6f4b00, flatShading: true });
  for (let i = 0; i < 10; i += 1) {
    const aura = new THREE.Mesh(auraGeo, auraMat);
    const angle = (i / 10) * Math.PI * 2;
    aura.position.set(Math.sin(angle) * BALL_RADIUS * 1.45, 0.12 + (i % 2) * 0.18, Math.cos(angle) * BALL_RADIUS * 1.45);
    aura.userData.powerAura = true;
    aura.visible = false;
    group.add(aura);
  }
  return group;
}

function bindEvents() {
  window.addEventListener("resize", resize);
  window.addEventListener("pointerdown", unlockAudio, { passive: true });
  window.addEventListener("keydown", (event) => {
    unlockAudio();
    const wasDown = keys.has(event.code);
    keys.add(event.code);
    if (event.code === "Escape" && !wasDown) leaveStadiumMenu();
    if (event.code === "Space" && !wasDown) kickCharge = 0.05;
    if (event.code === "KeyQ" && !wasDown) throwCharge = 0.05;
    if (event.code === "KeyM" && !wasDown) toggleMusic();
    if (event.code === "KeyT" && !wasDown) changeStadium();
    if (event.code === "KeyV") toggleCameraMode();
    if (event.code === "KeyR" && !wasDown && state.mode !== "match") recallFootball();
    const preventCodes = ["Escape", "Space", "KeyQ", "KeyM", "KeyW", "KeyA", "KeyS", "KeyD", "KeyT", "KeyV", "ShiftLeft", "ShiftRight"];
    if (state.mode !== "match") preventCodes.push("KeyR");
    if (preventCodes.includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener("keyup", (event) => {
    if (event.code === "Space") {
      queuedKickPower = Math.max(kickCharge, 0.08);
      kickCharge = 0;
    }
    if (event.code === "KeyQ") {
      queuedThrow = true;
      queuedThrowPower = Math.max(throwCharge, 0.08);
      throwCharge = 0;
    }
    keys.delete(event.code);
  });
  window.addEventListener("mouseup", (event) => {
    if (event.button === 0 && kickCharge > 0) {
      queuedKickPower = Math.max(kickCharge, 0.08);
      kickCharge = 0;
    }
  });
  stadiumSelect.addEventListener("change", () => {
    selectStadiumFromMenu(Number(stadiumSelect.value));
  });
  matchDurationSelect.addEventListener("change", () => {
    selectedMatchDuration = Number(matchDurationSelect.value) || DEFAULT_MATCH_DURATION;
    writeStorage("myWorldCupMatchDuration", String(selectedMatchDuration));
    setMatchDuration(state, selectedMatchDuration);
    updateHud();
  });
  creativeModeButton.addEventListener("click", () => startGameMode("creative"));
  matchModeButton.addEventListener("click", () => startGameMode("match"));
  multiplayerModeButton.addEventListener("click", () => createMultiplayerRoom());
  joinRedButton.addEventListener("click", () => joinRoomFromInput("red"));
  joinBlueButton.addEventListener("click", () => joinRoomFromInput("blue"));
  copyInviteLinkButton.addEventListener("click", () => copyRoomLink());
  languageButton.addEventListener("click", () => {
    language = language === "zh" ? "en" : "zh";
    writeStorage("myWorldCupLanguage", language);
    applyLanguage();
    updateHud();
  });
  tutorialButton.addEventListener("click", () => {
    resetTutorial();
    updateHud();
  });
  lockButton.addEventListener("click", () => {
    if (playStarted) resumeGame();
  });
  canvas.addEventListener("click", () => {
    if (!enteredStadium && playStarted) resumeGame();
  });
  canvas.addEventListener("mousedown", (event) => {
    if (document.pointerLockElement !== canvas) return;
    if (event.button === 0) {
      kickCharge = Math.max(kickCharge, 0.05);
      event.preventDefault();
    } else if (event.button === 2 && state.mode !== "match") {
      recallFootball();
      event.preventDefault();
    }
  });
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  document.addEventListener("pointerlockchange", () => {
    updateHud();
  });
  document.addEventListener("mousemove", (event) => {
    if (document.pointerLockElement !== canvas && !event.buttons) return;
    controls.yaw -= event.movementX * 0.003;
    controls.pitch = clamp(controls.pitch - event.movementY * 0.0016, -0.92, 0.58);
  });
  bindTouchControls();
  resize();
}

function bindTouchControls() {
  touchStick.addEventListener("pointerdown", (event) => {
    stickPointerId = event.pointerId;
    try {
      touchStick.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic pointer events used by browser checks do not always own capture.
    }
    updateTouchStick(event);
  });
  touchStick.addEventListener("pointermove", (event) => {
    if (event.pointerId === stickPointerId) updateTouchStick(event);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((type) => {
    touchStick.addEventListener(type, (event) => {
      if (event.pointerId === stickPointerId || type === "lostpointercapture") resetTouchStick();
    });
  });
  bindHoldButton(touchSprint, () => {
    touchMove.sprint = true;
  }, () => {
    touchMove.sprint = false;
  });
  bindHoldButton(touchKick, () => {
    keys.add("Space");
    kickCharge = Math.max(kickCharge, 0.05);
  }, () => {
    queuedKickPower = Math.max(kickCharge, 0.08);
    kickCharge = 0;
    keys.delete("Space");
  });
  bindHoldButton(touchThrow, () => {
    keys.add("KeyQ");
    throwCharge = Math.max(throwCharge, 0.05);
  }, () => {
    queuedThrow = true;
    queuedThrowPower = Math.max(throwCharge, 0.08);
    throwCharge = 0;
    keys.delete("KeyQ");
  });
  touchRecall.addEventListener("click", (event) => {
    event.preventDefault();
    if (state.mode === "match") toggleCameraMode();
    else recallFootball();
  });
  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch") return;
    if (event.clientX < window.innerWidth * 0.42) return;
    lookPointerId = event.pointerId;
    lastLookX = event.clientX;
    lastLookY = event.clientY;
  });
  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "touch" || event.pointerId !== lookPointerId) return;
    controls.yaw -= (event.clientX - lastLookX) * 0.006;
    controls.pitch = clamp(controls.pitch - (event.clientY - lastLookY) * 0.004, -0.92, 0.58);
    lastLookX = event.clientX;
    lastLookY = event.clientY;
  });
  ["pointerup", "pointercancel"].forEach((type) => {
    canvas.addEventListener(type, (event) => {
      if (event.pointerId === lookPointerId) lookPointerId = null;
    });
  });
}

function bindHoldButton(button, onDown, onUp) {
  let active = false;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (active) return;
    active = true;
    try {
      button.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic pointer events used by browser checks do not always own capture.
    }
    onDown();
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((type) => {
    button.addEventListener(type, (event) => {
      event.preventDefault();
      if (!active) return;
      active = false;
      onUp();
    });
  });
}

function updateTouchStick(event) {
  event.preventDefault();
  const rect = touchStick.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const max = rect.width * 0.32;
  const dx = clamp(event.clientX - centerX, -max, max);
  const dy = clamp(event.clientY - centerY, -max, max);
  touchStickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  touchMove.forward = dy < -max * 0.28;
  touchMove.back = dy > max * 0.28;
  touchMove.left = dx < -max * 0.28;
  touchMove.right = dx > max * 0.28;
}

function resetTouchStick() {
  stickPointerId = null;
  touchStickKnob.style.transform = "translate(0, 0)";
  touchMove.forward = false;
  touchMove.back = false;
  touchMove.left = false;
  touchMove.right = false;
}

function t() {
  return I18N[language] || I18N.zh;
}

function isMobileLayout() {
  return window.innerWidth <= 760 || (window.matchMedia?.("(pointer: coarse)")?.matches ?? false);
}

function applyLanguage() {
  const text = t();
  document.documentElement.lang = text.htmlLang;
  document.title = text.title;
  canvas.setAttribute("aria-label", `${text.title} three.js`);
  populateStadiumSelect();
  populateMatchDurationSelect();
  modeGoal.textContent = text.modeGoal;
  modeStadium.textContent = stadiumMenuText();
  creativeModeButton.textContent = text.modes.creative;
  matchModeButton.textContent = text.modes.match;
  multiplayerModeButton.textContent = text.multiplayer;
  gameplayLink.textContent = text.gameplay;
  durationLabel.textContent = text.duration;
  roomTitle.textContent = text.roomTitle;
  roomCode.textContent = lastRoomLinks ? `${text.roomCode}: ${lastRoomLinks.roomId}` : text.roomHelp;
  copyInviteLinkButton.textContent = text.copyInvite;
  joinRedButton.textContent = text.joinRed;
  joinBlueButton.textContent = text.joinBlue;
  brandLabel.textContent = text.labels.brand;
  scoreTitle.textContent = text.labels.score;
  ballTitle.textContent = text.labels.ball;
  stadiumTitle.textContent = text.labels.stadium;
  paintTitle.textContent = text.labels.paint;
  dribbleTitle.textContent = text.labels.dribble;
  matchTimeTitle.textContent = text.labels.matchTime;
  matchAreaTitle.textContent = text.labels.matchArea;
  powerTitle.textContent = text.labels.power;
  staminaTitle.textContent = text.labels.stamina;
  kickTitle.textContent = text.labels.kick;
  throwTitle.textContent = text.labels.throw;
  versionTitle.textContent = text.labels.version;
  languageButton.textContent = text.languageButton;
  tutorialButton.textContent = text.tutorialButton;
  lockButton.textContent = playStarted ? text.resume : text.enter;
  controlMove.textContent = text.controls.move;
  controlSprint.textContent = text.controls.sprint;
  controlMouseKey.textContent = text.controls.mouseKey;
  controlLook.textContent = text.controls.look;
  controlKick.textContent = text.controls.kick;
  controlThrow.textContent = text.controls.throw;
  controlGoalKey.textContent = text.controls.goalKey;
  controlGoal.textContent = text.controls.goal;
  controlMusic.textContent = text.controls.music;
  controlStadium.textContent = text.controls.stadium;
  controlView.textContent = text.controls.view;
  controlRecall.textContent = text.controls.recall;
  touchSprint.textContent = text.touch.sprint;
  touchKick.textContent = text.touch.kick;
  touchThrow.textContent = text.touch.throw;
  touchRecall.textContent = text.touch.recall;
}

function startGameMode(mode) {
  unlockAudio();
  networkMode.enabled = false;
  resetNetworkVisuals();
  lastRoomLinks = null;
  roomPanel.classList.add("hidden");
  if (mode === "match") setMatchDuration(state, selectedMatchDuration);
  setGameMode(state, mode);
  if (state.mode === "match") setMatchMultiplayer(state, false);
  loadTutorialForMode(state.mode);
  if (state.mode === "match") state.match.training = !tutorialCompleted;
  clearRenderedTiles();
  thrownSeatGroup.clear();
  throwTrailPoints.length = 0;
  throwArc.clear();
  enteredStadium = true;
  playStarted = true;
  modeSelect.classList.add("hidden");
  if (!isMobileLayout()) canvas.requestPointerLock?.();
  controls.yaw = Math.PI;
  controls.pitch = -0.3;
  kickCharge = 0;
  throwCharge = 0;
  queuedKickPower = null;
  queuedThrowPower = null;
  queuedThrow = false;
  resize();
  updateHud();
}

function resumeGame() {
  unlockAudio();
  enteredStadium = true;
  modeSelect.classList.add("hidden");
  if (!isMobileLayout()) canvas.requestPointerLock?.();
  updateHud();
}

function leaveStadiumMenu() {
  enteredStadium = false;
  document.exitPointerLock?.();
  keys.clear();
  kickCharge = 0;
  throwCharge = 0;
  queuedKickPower = null;
  queuedThrowPower = null;
  queuedThrow = false;
  updateHud();
}

async function createMultiplayerRoom() {
  unlockAudio();
  try {
    const response = await fetch("/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        duration: selectedMatchDuration,
        stadiumIndex: state.stadiumIndex
      })
    });
    if (!response.ok) throw new Error(`room ${response.status}`);
    const data = await response.json();
    showRoomLinks(data);
    stadiumToast.textContent = language === "zh" ? "房间已创建。复制邀请链接给另一名玩家，然后双方选择队伍进入。" : "Room created. Copy the invite link, then both players choose a team.";
    stadiumToast.classList.add("visible");
    stadiumToastUntil = performance.now() + 4200;
  } catch (error) {
    networkMode.error = error.message;
    stadiumToast.textContent = language === "zh" ? "无法创建联机房间，请确认本地服务正在运行。" : "Could not create an online room. Check the local server.";
    stadiumToast.classList.add("visible");
    stadiumToastUntil = performance.now() + 3200;
  }
}

async function maybeJoinRoomFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const roomId = params.get("room");
  if (!roomId) return;
  try {
    const response = await fetch(`/api/rooms/${encodeURIComponent(roomId)}`);
    if (!response.ok) throw new Error(`room ${response.status}`);
    const data = await response.json();
    showRoomLinks(data);
    playStarted = false;
    enteredStadium = false;
    modeSelect.classList.remove("hidden");
    const team = params.get("team");
    if (team) enterNetworkRoom(data.roomId, team === "blue" ? "blue" : "red", data.state);
  } catch (error) {
    networkMode.error = error.message;
    stadiumToast.textContent = language === "zh" ? "联机房间不存在或已结束。" : "The online room is missing or closed.";
    stadiumToast.classList.add("visible");
    stadiumToastUntil = performance.now() + 3200;
  }
}

function showRoomLinks(data) {
  const inviteUrl = data.lanInviteUrl || data.inviteUrl || "#";
  lastRoomLinks = { roomId: data.roomId, inviteUrl };
  roomCode.textContent = `${t().roomCode}: ${data.roomId}`;
  copyInviteLinkButton.textContent = t().copyInvite;
  roomPanel.classList.remove("hidden");
}

async function joinRoomFromInput(team) {
  const roomId = lastRoomLinks?.roomId;
  if (!roomId) {
    stadiumToast.textContent = t().roomHelp;
    stadiumToast.classList.add("visible");
    stadiumToastUntil = performance.now() + 2200;
    return;
  }
  unlockAudio();
  try {
    const response = await fetch(`/api/rooms/${encodeURIComponent(roomId)}`);
    if (!response.ok) throw new Error(`room ${response.status}`);
    const data = await response.json();
    const params = new URLSearchParams({ room: data.roomId, team });
    window.history.replaceState(null, "", `/?${params.toString()}`);
    enterNetworkRoom(data.roomId, team, data.state);
  } catch (error) {
    networkMode.error = error.message;
    stadiumToast.textContent = language === "zh" ? "联机房间不存在或已结束。" : "The online room is missing or closed.";
    stadiumToast.classList.add("visible");
    stadiumToastUntil = performance.now() + 3200;
  }
}

async function copyRoomLink() {
  const link = lastRoomLinks?.inviteUrl;
  if (!link || link.endsWith("#")) return;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(link);
    } else {
      throw new Error("clipboard unavailable");
    }
  } catch {
    const input = document.createElement("input");
    input.value = link;
    document.body.append(input);
    input.select();
    document.execCommand("copy");
    input.remove();
  }
  stadiumToast.textContent = t().copied;
  stadiumToast.classList.add("visible");
  stadiumToastUntil = performance.now() + 1800;
}

function enterNetworkRoom(roomId, team, snapshot) {
  networkMode = {
    enabled: true,
    roomId,
    team: team === "blue" ? "blue" : "red",
    lastSend: 0,
    lastPoll: 0,
    sending: false,
    polling: false,
    error: null,
    paintRevision: -1
  };
  resetNetworkVisuals();
  applyNetworkSnapshot(snapshot);
  state.mode = "match";
  state.match.training = false;
  tutorialCompleted = true;
  playStarted = true;
  enteredStadium = true;
  modeSelect.classList.add("hidden");
  controls.yaw = networkMode.team === "blue" ? 0 : Math.PI;
  controls.pitch = -0.3;
  clearRenderedTiles();
  thrownSeatGroup.clear();
  applyStadiumTheme();
  focusNetworkPlayer();
  resize();
  if (!isMobileLayout()) canvas.requestPointerLock?.();
  updateHud();
}

function applyNetworkSnapshot(snapshot) {
  if (!snapshot) return;
  const previousStadium = state.stadiumIndex;
  const visualPlayer = networkVisual.cameraInitialized
    ? { x: state.player.x, z: state.player.z, yaw: state.player.yaw }
    : null;
  state.mode = snapshot.mode || "match";
  state.time = snapshot.time || 0;
  state.player = { ...snapshot.player };
  if (visualPlayer) Object.assign(state.player, visualPlayer);
  state.ball = { ...snapshot.ball };
  state.goalkeepers = (snapshot.goalkeepers || []).map((keeper) => ({ ...keeper }));
  if (Array.isArray(snapshot.painted)) {
    state.painted = new Map(snapshot.painted.map((tile) => [tile.key, { ...tile }]));
    networkMode.paintRevision = Number(snapshot.paintRevision ?? networkMode.paintRevision);
    paintDirty = true;
  }
  state.seats = (snapshot.seats || []).map((seat) => ({ ...seat }));
  state.stadiumIndex = snapshot.stadiumIndex || 0;
  state.stats = { ...state.stats, ...snapshot.stats };
  state.matchDuration = snapshot.matchDuration || snapshot.match?.duration || selectedMatchDuration;
  state.match = {
    ...snapshot.match,
    players: (snapshot.match?.players || []).map((playerData) => ({ ...playerData })),
    goalkeepers: (snapshot.match?.goalkeepers || snapshot.goalkeepers || []).map((keeper) => ({ ...keeper }))
  };
  state.goalkeepers = state.match.goalkeepers;
  state.kickCooldown = snapshot.kickCooldown || 0;
  if (previousStadium !== state.stadiumIndex) applyStadiumTheme();
  focusNetworkPlayer();
}

function focusNetworkPlayer(immediate = false) {
  if (!networkMode.enabled || !state.match?.players) return;
  const playerId = networkMode.team === "blue" ? "blue-a" : "red-player";
  const data = state.match.players.find((item) => item.id === playerId);
  if (!data) return;
  networkVisual.playerTarget = data;
  if (immediate || !networkVisual.cameraInitialized) {
    state.player.x = data.x;
    state.player.z = data.z;
    state.player.yaw = data.yaw;
    networkVisual.cameraInitialized = true;
  }
  state.player.stamina = data.stamina;
  state.player.moved = data.moved || 0;
}

function smoothNetworkPlayer(dt) {
  const target = networkVisual.playerTarget;
  if (!networkMode.enabled || !target) return;
  const alpha = 1 - Math.exp(-Math.max(dt, 0) * 14);
  state.player.x = THREE.MathUtils.lerp(state.player.x, target.x, alpha);
  state.player.z = THREE.MathUtils.lerp(state.player.z, target.z, alpha);
  state.player.yaw = lerpAngle(state.player.yaw, target.yaw, alpha);
}

function resetNetworkVisuals() {
  networkVisual.cameraInitialized = false;
  networkVisual.playerTarget = null;
  networkVisual.ballInitialized = false;
  for (const mesh of goalkeeperMeshes) mesh.userData.networkPositionInitialized = false;
  for (const mesh of matchPlayerMeshes.values()) mesh.userData.networkPositionInitialized = false;
}

function networkPlayerInput({
  movingForward,
  movingBack,
  movingLeft,
  movingRight
}) {
  return {
    yaw: controls.yaw,
    forward: movingForward,
    back: movingBack,
    left: movingLeft,
    right: movingRight,
    sprint: keys.has("ShiftLeft") || keys.has("ShiftRight") || touchMove.sprint,
    kickReleased: queuedKickPower !== null,
    kickPower: queuedKickPower ?? kickCharge,
    throwReleased: queuedThrow,
    throwPower: queuedThrowPower ?? throwCharge,
    shootReleased: queuedThrow,
    shootPower: queuedThrowPower ?? throwCharge,
    aimPoint: aimTarget
  };
}

function updateNetworkRoom(input) {
  const now = performance.now();
  if (!networkMode.enabled || !networkMode.roomId) return false;
  let sentInput = false;
  if (!networkMode.sending && now - networkMode.lastSend > NETWORK_SEND_INTERVAL) {
    sentInput = true;
    networkMode.sending = true;
    networkMode.lastSend = now;
    fetch(`/api/rooms/${encodeURIComponent(networkMode.roomId)}/input`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ team: networkMode.team, input })
    }).catch((error) => {
      networkMode.error = error.message;
    }).finally(() => {
      networkMode.sending = false;
    });
  }
  if (!networkMode.polling && now - networkMode.lastPoll > NETWORK_POLL_INTERVAL) {
    const scoresBefore = (state.match?.scores?.red || 0) + (state.match?.scores?.blue || 0);
    networkMode.polling = true;
    networkMode.lastPoll = now;
    const query = new URLSearchParams({ paintRevision: String(networkMode.paintRevision) });
    fetch(`/api/rooms/${encodeURIComponent(networkMode.roomId)}?${query.toString()}`)
      .then((response) => {
        if (!response.ok) throw new Error(`room ${response.status}`);
        return response.json();
      })
      .then((data) => {
        applyNetworkSnapshot(data.state);
        const scoresAfter = (state.match?.scores?.red || 0) + (state.match?.scores?.blue || 0);
        if (scoresAfter > scoresBefore) {
          playSound("goal");
          playSound("firework");
          spawnFireworks(state.stats.lastGoalSide);
        }
      })
      .catch((error) => {
        networkMode.error = error.message;
      })
      .finally(() => {
        networkMode.polling = false;
      });
  }
  return sentInput;
}

function toggleCameraMode() {
  controls.cameraMode = controls.cameraMode === "first" ? "third" : "first";
}

function recallFootball(countProgress = true) {
  recallBall(state);
  if (countProgress) addProgress("recalled");
}

function changeStadium(countProgress = true) {
  if (state.mode === "match" && playStarted && !state.match.finished) {
    showStadiumInfo(getStats(state).stadium);
    playSound("stadium");
    return getStats(state).stadium;
  }
  const theme = cycleStadiumTheme(state);
  resetFieldForStadium();
  applyStadiumTheme();
  showStadiumInfo(theme);
  if (countProgress) {
    addProgress("stadiumChanged", 1);
    playSound("stadium");
  }
  return theme;
}

function changeStadiumFromMenu(direction) {
  if (playStarted && state.mode === "match" && !state.match.finished) return getStats(state).stadium;
  const theme = cycleStadiumTheme(state, direction);
  if (!playStarted) {
    applyStadiumTheme();
    showStadiumInfo(theme);
    modeStadium.textContent = stadiumMenuText();
    playSound("stadium");
    return theme;
  }
  resetFieldForStadium();
  applyStadiumTheme();
  showStadiumInfo(theme);
  modeStadium.textContent = stadiumMenuText();
  playSound("stadium");
  return theme;
}

function selectStadiumFromMenu(index) {
  if (playStarted && state.mode === "match" && !state.match.finished) {
    stadiumSelect.value = String(state.stadiumIndex);
    return getStats(state).stadium;
  }
  if (!Number.isFinite(index)) return getStats(state).stadium;
  const count = STADIUM_THEMES.length;
  state.stadiumIndex = ((Math.round(index) % count) + count) % count;
  const theme = getStats(state).stadium;
  if (playStarted) resetFieldForStadium();
  applyStadiumTheme();
  showStadiumInfo(theme);
  modeStadium.textContent = stadiumMenuText();
  stadiumSelect.value = String(state.stadiumIndex);
  playSound("stadium");
  return theme;
}

function populateStadiumSelect() {
  const previous = stadiumSelect.value;
  stadiumSelect.innerHTML = "";
  STADIUM_THEMES.forEach((theme, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${theme.label} / ${theme.city}`;
    stadiumSelect.append(option);
  });
  stadiumSelect.value = previous || String(state.stadiumIndex);
}

function populateMatchDurationSelect() {
  const previous = String(selectedMatchDuration);
  matchDurationSelect.innerHTML = "";
  MATCH_DURATION_OPTIONS.forEach((seconds) => {
    const option = document.createElement("option");
    option.value = String(seconds);
    option.textContent = `${Math.round(seconds / 60)} ${t().minutes}`;
    matchDurationSelect.append(option);
  });
  selectedMatchDuration = MATCH_DURATION_OPTIONS.includes(Number(previous)) ? Number(previous) : DEFAULT_MATCH_DURATION;
  matchDurationSelect.value = String(selectedMatchDuration);
}

function stadiumMenuText() {
  const stats = getStats(state);
  const text = t();
  const difficultyName = text.difficulties[stats.keeperDifficulty.label] || stats.keeperDifficulty.label;
  return `${stats.stadium.label} / ${text.keeper} ${difficultyName}`;
}

function showStadiumInfo(theme = getStats(state).stadium) {
  const stats = getStats(state);
  const text = t();
  const difficultyName = text.difficulties[stats.keeperDifficulty.label] || stats.keeperDifficulty.label;
  stadiumToast.textContent = `${text.stadiumChanged}: ${theme.label} / ${text.keeper} ${difficultyName}`;
  modeStadium.textContent = stadiumMenuText();
  stadiumSelect.value = String(state.stadiumIndex);
  stadiumToast.classList.add("visible");
  stadiumToastUntil = performance.now() + 2600;
}

function resetFieldForStadium() {
  clearPaint(state);
  clearRenderedTiles();
  state.seats.length = 0;
  thrownSeatGroup.clear();
  throwTrailPoints.length = 0;
  throwArc.clear();
  if (state.mode === "match") {
    setGameMode(state, "match");
    controls.yaw = Math.PI;
    controls.pitch = -0.3;
    kickCharge = 0;
    throwCharge = 0;
    queuedKickPower = null;
    queuedThrowPower = null;
    queuedThrow = false;
    return;
  }
  state.player.x = 0;
  state.player.z = 8;
  state.player.yaw = Math.PI;
  state.player.moved = 0;
  state.player.stamina = 100;
  state.ball.x = 0;
  state.ball.y = BALL_RADIUS;
  state.ball.z = 5.8;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.vz = 0;
  state.ball.airborne = false;
  state.ball.seatTarget = null;
  state.ball.controlledUntil = state.time + 0.3;
  state.stats.currentDribble = 0;
  state.stats.lastPainted = 0;
  state.goalkeepers[0].x = 0;
  state.goalkeepers[0].z = NORTH_KEEPER_Z;
  state.goalkeepers[0].blocked = 0;
  state.goalkeepers[1].x = 0;
  state.goalkeepers[1].z = SOUTH_KEEPER_Z;
  state.goalkeepers[1].blocked = 0;
  controls.yaw = Math.PI;
  controls.pitch = -0.3;
  kickCharge = 0;
  throwCharge = 0;
  queuedKickPower = null;
  queuedThrowPower = null;
  queuedThrow = false;
}

function loop() {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (playStarted && !enteredStadium) {
    updateCamera();
    aimTarget = computeAimTarget();
    syncScene(dt);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
    return;
  }
  if (keys.has("Space")) kickCharge = clamp(kickCharge + dt * 0.72, 0.05, 1);
  if (keys.has("KeyQ")) throwCharge = clamp(throwCharge + dt * 0.58, 0.05, 1);
  smoothNetworkPlayer(dt);
  updateCamera();
  aimTarget = computeAimTarget();
  const movingForward = keys.has("KeyW") || keys.has("ArrowUp") || touchMove.forward;
  const movingBack = keys.has("KeyS") || keys.has("ArrowDown") || touchMove.back;
  const movingLeft = keys.has("KeyA") || keys.has("ArrowLeft") || touchMove.left;
  const movingRight = keys.has("KeyD") || keys.has("ArrowRight") || touchMove.right;
  const wasMoving = movingForward || movingBack || movingLeft || movingRight;
  if (networkMode.enabled) {
    const input = networkPlayerInput({ movingForward, movingBack, movingLeft, movingRight });
    const sentInput = updateNetworkRoom(input);
    if (wasMoving) addProgress("moved");
    if (sentInput) {
      if (queuedKickPower !== null) playSound("kick", queuedKickPower);
      if (queuedThrow) playSound("kick", queuedThrowPower ?? 0.5);
      queuedKickPower = null;
      queuedThrowPower = null;
      queuedThrow = false;
    }
    focusNetworkPlayer();
    handleFinishedMatchMenu();
    syncScene(dt);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
    return;
  }
  const kickToPlay = queuedKickPower;
  const throwToPlay = queuedThrowPower;
  const threw = queuedThrow;
  const goalsBefore = state.stats.goals;
  const matchScoreBefore = state.mode === "match" ? state.match.scores.red + state.match.scores.blue : 0;
  const seatsBefore = state.seats.length;
  const paintedBefore = state.painted.size;
  updateGame(state, {
    yaw: controls.yaw,
    forward: movingForward,
    back: movingBack,
    left: movingLeft,
    right: movingRight,
    sprint: keys.has("ShiftLeft") || keys.has("ShiftRight") || touchMove.sprint,
    kickReleased: queuedKickPower !== null,
    kickPower: queuedKickPower ?? kickCharge,
    throwReleased: queuedThrow,
    throwPower: queuedThrowPower ?? throwCharge,
    throwTarget: aimTarget,
    aimPoint: aimTarget
  }, dt);
  if (wasMoving) {
    progressPulse.moved += dt;
    while (progressPulse.moved >= 0.45) {
      addProgress("moved");
      progressPulse.moved -= 0.45;
    }
  } else {
    progressPulse.moved = 0;
  }
  if (state.painted.size > paintedBefore) addProgress("painted", state.painted.size - paintedBefore);
  if (kickToPlay !== null) {
    addProgress("kicked");
    playSound("kick", kickToPlay);
  }
  if (threw) playSound("throw", throwToPlay ?? 0.5);
  const matchScoreAfter = state.mode === "match" ? state.match.scores.red + state.match.scores.blue : 0;
  const scoredGoals = Math.max(state.stats.goals - goalsBefore, matchScoreAfter - matchScoreBefore);
  if (scoredGoals > 0) {
    addProgress("scored", scoredGoals);
    playSound("goal");
    playSound("firework");
    spawnFireworks(state.stats.lastGoalSide);
  }
  if (state.seats.length > seatsBefore) {
    addProgress("thrownSeat", state.seats.length - seatsBefore);
    playSound("seat");
  }
  queuedKickPower = null;
  queuedThrowPower = null;
  queuedThrow = false;
  handleFinishedMatchMenu();
  syncScene(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

function handleFinishedMatchMenu() {
  if (!playStarted || state.mode !== "match" || !state.match?.finished) return;
  const winner = state.match.winner;
  const teamText = t().teams[winner] || t().teams.draw;
  stadiumToast.textContent = language === "zh" ? `比赛结束：${teamText}` : `Match over: ${teamText}`;
  stadiumToast.classList.add("visible");
  stadiumToastUntil = performance.now() + 3600;
  networkMode.enabled = false;
  enteredStadium = false;
  playStarted = false;
  document.exitPointerLock?.();
  keys.clear();
  modeSelect.classList.remove("hidden");
}

function syncScene(dt = 0) {
  player.position.set(state.player.x, 0, state.player.z);
  player.rotation.y = state.player.yaw;
  player.visible = state.mode !== "match" && controls.cameraMode === "third";
  syncMatchPlayers();

  networkBallTarget.set(state.ball.x, state.ball.y ?? BALL_RADIUS, state.ball.z);
  if (networkMode.enabled && networkVisual.ballInitialized) {
    ball.position.lerp(networkBallTarget, 1 - Math.exp(-Math.max(dt, 0) * 15));
  } else {
    ball.position.copy(networkBallTarget);
    networkVisual.ballInitialized = networkMode.enabled;
  }
  ball.rotation.x = state.ball.spin;
  ball.rotation.z = -state.ball.spin * 0.55;
  updateBallMaterials();

  if (!networkMode.enabled || paintDirty) {
    for (const [key, tile] of state.painted) {
      const rendered = renderedTiles.get(key);
      if (!rendered || rendered.userData.kind !== tile.kind) {
        if (rendered) paintGroup.remove(rendered);
        renderedTiles.set(key, createTileMesh(tile));
      }
    }
    paintDirty = false;
  }
  syncThrownSeats();
  syncGoalkeepers();
  updateParticles(dt);
  updateThrowArc();
  updateStadiumToast();
  const now = performance.now();
  if (now - lastHudFrame >= HUD_UPDATE_INTERVAL) {
    lastHudFrame = now;
    updateHud();
  }
}

function updateStadiumToast() {
  if (stadiumToast.classList.contains("visible") && performance.now() > stadiumToastUntil) {
    stadiumToast.classList.remove("visible");
  }
}

function syncGoalkeepers() {
  const theme = getStats(state).stadium;
  for (let i = 0; i < goalkeeperMeshes.length; i += 1) {
    const data = state.goalkeepers[i];
    const mesh = goalkeeperMeshes[i];
    if (!data || !mesh) continue;
    const primaryHex = state.mode === "match" ? (data.side === "north" ? 0x2d65bd : 0xd83a3a) : theme.primary;
    const accentHex = state.mode === "match" ? (data.side === "north" ? 0x17396f : 0x8f2d25) : theme.accent;
    const visualKey = `${state.mode}:${theme.id}:${data.side}`;
    if (mesh.userData.uniformVisualKey !== visualKey) {
      const teamPrimary = new THREE.Color(primaryHex);
      const teamAccent = new THREE.Color(accentHex);
      mesh.traverse((item) => {
        if (!item.isMesh || !item.userData.uniform) return;
        item.material.color.copy(item.userData.uniform === "primary" ? teamPrimary : teamAccent);
      });
      mesh.userData.uniformVisualKey = visualKey;
    }
    const targetX = data.x + (data.diveX || 0) * ((data.dive || 0) > 0 ? 1 : 0);
    const targetY = (data.diveY || 0) * ((data.dive || 0) > 0 ? 1 : 0);
    if (networkMode.enabled && mesh.userData.networkPositionInitialized) {
      mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, targetX, 0.28);
      mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, targetY, 0.28);
      mesh.position.z = THREE.MathUtils.lerp(mesh.position.z, data.z, 0.28);
    } else {
      mesh.position.set(targetX, targetY, data.z);
      mesh.userData.networkPositionInitialized = networkMode.enabled;
    }
    mesh.rotation.y = data.yaw;
    const pulse = data.blocked > 0 ? 1.12 : 1;
    mesh.scale.set(pulse, 1 + (data.diveY || 0) * 0.3, 1);
  }
}

function syncMatchPlayers() {
  const active = state.mode === "match";
  if (!active) {
    for (const mesh of matchPlayerMeshes.values()) mesh.visible = false;
    return;
  }
  const localPlayerId = networkMode.enabled && networkMode.team === "blue" ? "blue-a" : "red-player";
  for (const data of state.match.players) {
    let mesh = matchPlayerMeshes.get(data.id);
    if (!mesh) {
      mesh = createTeamPlayer(data.team, data.controlledBy);
      matchPlayerMeshes.set(data.id, mesh);
    }
    const visibleInTraining = !state.match.training || data.controlledBy === "player";
    mesh.visible = visibleInTraining && !(data.id === localPlayerId && controls.cameraMode === "first");
    if (networkMode.enabled && mesh.userData.networkPositionInitialized) {
      mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, data.x, 0.3);
      mesh.position.z = THREE.MathUtils.lerp(mesh.position.z, data.z, 0.3);
      mesh.rotation.y = lerpAngle(mesh.rotation.y, data.yaw, 0.3);
    } else {
      mesh.position.set(data.x, 0, data.z);
      mesh.rotation.y = data.yaw;
      mesh.userData.networkPositionInitialized = networkMode.enabled;
    }
    const hasBall = state.match.possessionPlayerId === data.id;
    mesh.scale.setScalar(hasBall ? 1.08 : 1);
  }
}

function updateBallMaterials() {
  if (state.mode === "match") {
    const team = state.match.possessionTeam || state.match.lastTouchTeam;
    const empowered = state.match.powerTeam && state.time < state.match.powerUntil;
    ball.scale.setScalar(empowered ? 1.18 + Math.sin(state.time * 12) * 0.035 : 1);
    const visualKey = `match:${team}:${Boolean(empowered)}`;
    if (ball.userData.visualKey !== visualKey) {
      ball.children[0].material.color.set(team === "blue" ? 0x2d65bd : 0xd83a3a);
      for (let i = 1; i < ball.children.length; i += 1) {
        if (ball.children[i].userData.powerAura) {
          ball.children[i].visible = Boolean(empowered);
        } else {
          ball.children[i].material.color.set(empowered ? 0xf5d54a : 0xf7f3df);
        }
      }
      ball.userData.visualKey = visualKey;
    }
    for (let i = 1; i < ball.children.length; i += 1) {
      if (ball.children[i].userData.powerAura) {
        if (empowered) ball.children[i].rotation.y = state.time * 3 + i;
      }
    }
    return;
  }
  ball.scale.setScalar(1);
  const type = currentBallType(state);
  const visualKey = `creative:${type.id}`;
  if (ball.userData.visualKey === visualKey) return;
  ball.children[0].material.color.set(type.color);
  const panelColors = {
    grass: [0x174f24, 0xe7ffe0],
    flower: [0xffd447, 0xffffff],
    line: [0x222222, 0xf7f3df]
  }[type.id];
  for (let i = 1; i < ball.children.length; i += 1) {
    if (ball.children[i].userData.powerAura) {
      ball.children[i].visible = false;
      continue;
    }
    ball.children[i].material.color.set(panelColors[i % panelColors.length]);
  }
  ball.userData.visualKey = visualKey;
}

function createTileMesh(tile) {
  const group = new THREE.Group();
  group.position.set(tile.x, 0.05, tile.z);
  if (tile.kind === "team-red" || tile.kind === "team-blue") {
    addTeamGrassBlades(group, tile, tile.team === "red" ? 0xd83a3a : 0x2d65bd, tile.team === "red" ? 0x8f2d25 : 0x1f4e9d);
  } else if (tile.kind === "line") {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(CELL_SIZE * 0.94, 0.09, CELL_SIZE * 0.94),
      voxelMaterial("chalk")
    );
    mesh.receiveShadow = true;
    group.add(mesh);
  } else if (tile.kind === "flower") {
    addGrassBlades(group, tile, 7);
    const stem = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.44, 0.07),
      voxelMaterial("grassDark")
    );
    stem.position.y = 0.26;
    stem.castShadow = true;
    group.add(stem);
    addFlowerHead(group, tile.seed, (tile.seed - 0.5) * 0.26, 0.58, (0.5 - tile.seed) * 0.28);
  } else {
    addGrassBlades(group, tile, 20);
  }
  group.userData.kind = tile.kind;
  paintGroup.add(group);
  return group;
}

function addTeamGrassBlades(group, tile, colorA, colorB) {
  const textureKind = tile.team === "red" ? "red" : "blue";
  const matA = cachedPaintMaterial(`team-${tile.team}`, colorA, textureKind);
  const matB = cachedPaintMaterial(`team-${tile.team}-dark`, colorB, "grassDark");
  const patch = new THREE.Mesh(new THREE.BoxGeometry(CELL_SIZE * 0.88, 0.06, CELL_SIZE * 0.88), matA);
  patch.position.y = 0.025;
  patch.receiveShadow = false;
  group.add(patch);
  for (let i = 0; i < 4; i += 1) {
    const seed = hash(tile.gx + i * 3, tile.gz - i * 9);
    const height = 0.12 + seed * 0.22;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.055, height, 0.07 + seed * 0.04), i % 2 ? matA : matB);
    blade.position.set((hash(tile.gx, i) - 0.5) * 0.82, height / 2, (hash(tile.gz, i) - 0.5) * 0.82);
    blade.rotation.y = seed * Math.PI;
    blade.castShadow = false;
    group.add(blade);
  }
}

function addGrassBlades(group, tile, count) {
  const matA = voxelMaterial("grassDark");
  const matB = voxelMaterial("grass");
  for (let i = 0; i < count; i += 1) {
    const seed = hash(tile.gx + i * 5, tile.gz - i * 7);
    const height = 0.22 + seed * 0.48;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, height, 0.052 + seed * 0.038),
      i % 2 ? matA : matB
    );
    blade.position.set((hash(tile.gx, i) - 0.5) * 0.82, height / 2, (hash(tile.gz, i) - 0.5) * 0.82);
    blade.rotation.y = seed * Math.PI;
    blade.castShadow = true;
    group.add(blade);
  }
}

function addFlowerHead(group, seed, x, y, z) {
  const petalMat = new THREE.MeshLambertMaterial({ color: flowerColor(seed), map: pixelTexture("flower") });
  const centerMat = new THREE.MeshLambertMaterial({ color: 0xffd447, map: pixelTexture("gold") });
  const petalGeo = new THREE.BoxGeometry(0.16, 0.12, 0.16);
  const center = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), centerMat);
  center.position.set(x, y, z);
  center.castShadow = true;
  group.add(center);
  [
    [0.14, 0],
    [-0.14, 0],
    [0, 0.14],
    [0, -0.14]
  ].forEach(([dx, dz]) => {
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.position.set(x + dx, y, z + dz);
    petal.castShadow = true;
    group.add(petal);
  });
}

function flowerColor(seed) {
  const colors = [0xff4f7d, 0xffd447, 0xffffff, 0x8f6bff, 0xff8d3d];
  return colors[Math.floor(seed * colors.length) % colors.length];
}

function clearRenderedTiles() {
  for (const mesh of renderedTiles.values()) paintGroup.remove(mesh);
  renderedTiles.clear();
  paintDirty = true;
}

function applyStadiumTheme() {
  stadiumGroup.clear();
  const theme = getStats(state).stadium;
  addEmptyStadiumStands(theme);
  addThemeRoof(theme);
  addVenueIdentity(theme);
  addInteriorVenueDecor(theme);
  addThemePerimeterDecor(theme);
}

function addEmptyStadiumStands(theme) {
  const primary = new THREE.Color(theme.primary);
  const accent = new THREE.Color(theme.accent);
  const mats = [
    new THREE.MeshLambertMaterial({ color: 0x77736b, map: pixelTexture("stone") }),
    new THREE.MeshLambertMaterial({ color: primary.lerp(new THREE.Color(0x77736b), 0.58), map: pixelTexture("stone") }),
    new THREE.MeshLambertMaterial({ color: accent.lerp(new THREE.Color(0x77736b), 0.62), map: pixelTexture("stone") })
  ];
  const rows = theme.roof === "dome" || theme.roof === "wide" ? 11 : 10;
  for (let row = 0; row < rows; row += 1) {
    const y = 0.12 + row * 0.44;
    const offset = 2.1 + row * 0.82;
    const mat = mats[row % mats.length];
    addTerraceBlock(0, y, -FIELD_DEPTH / 2 - offset, FIELD_WIDTH + 5.5 + row * 0.55, 0.38, 0.86, mat);
    addTerraceBlock(0, y, FIELD_DEPTH / 2 + offset, FIELD_WIDTH + 5.5 + row * 0.55, 0.38, 0.86, mat);
    addTerraceBlock(-FIELD_WIDTH / 2 - offset, y, 0, 0.86, 0.38, FIELD_DEPTH + 5.5 + row * 0.55, mat);
    addTerraceBlock(FIELD_WIDTH / 2 + offset, y, 0, 0.86, 0.38, FIELD_DEPTH + 5.5 + row * 0.55, mat);
  }
  addCornerTerrace(-1, -1, rows, mats[0]);
  addCornerTerrace(1, -1, rows, mats[1]);
  addCornerTerrace(-1, 1, rows, mats[1]);
  addCornerTerrace(1, 1, rows, mats[2]);
}

function addTerraceBlock(x, y, z, w, h, d, mat) {
  const block = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  block.position.set(x, y, z);
  block.castShadow = true;
  block.receiveShadow = true;
  stadiumGroup.add(block);
}

function addCornerTerrace(xSign, zSign, rows, mat) {
  for (let row = 0; row < rows; row += 1) {
    const offset = 2.1 + row * 0.82;
    const block = new THREE.Mesh(new THREE.BoxGeometry(4.2 + row * 0.46, 0.38, 4.2 + row * 0.46), mat);
    block.position.set(xSign * (FIELD_WIDTH / 2 + offset), 0.1 + row * 0.44, zSign * (FIELD_DEPTH / 2 + offset));
    block.castShadow = true;
    block.receiveShadow = true;
    stadiumGroup.add(block);
  }
}

function addThemeRoof(theme) {
  const roofMat = new THREE.MeshLambertMaterial({
    color: theme.roof === "dome" ? 0xe7eef5 : theme.accent,
    transparent: true,
    opacity: theme.roof === "open" ? 0.28 : 0.48
  });
  if (theme.roof === "open") return;
  const geo = new THREE.BoxGeometry(FIELD_WIDTH + 10, 0.22, theme.roof === "wide" ? 8 : 4);
  const north = new THREE.Mesh(geo, roofMat);
  north.position.set(0, 5.6, -FIELD_DEPTH / 2 - 5.4);
  const south = new THREE.Mesh(geo, roofMat);
  south.position.set(0, 5.6, FIELD_DEPTH / 2 + 5.4);
  stadiumGroup.add(north, south);
  if (["dome", "halo", "wave"].includes(theme.roof)) {
    const sideGeo = new THREE.BoxGeometry(4, 0.2, FIELD_DEPTH + 8);
    const east = new THREE.Mesh(sideGeo, roofMat);
    east.position.set(FIELD_WIDTH / 2 + 5.4, 5.8, 0);
    const west = new THREE.Mesh(sideGeo, roofMat);
    west.position.set(-FIELD_WIDTH / 2 - 5.4, 5.8, 0);
    stadiumGroup.add(east, west);
  }
}

function addVenueIdentity(theme) {
  const primary = new THREE.MeshLambertMaterial({ color: theme.primary, map: pixelTexture("seatA") });
  const accent = new THREE.MeshLambertMaterial({ color: theme.accent, map: pixelTexture("seatB") });
  const pale = new THREE.MeshLambertMaterial({ color: 0xd8d0bd, map: pixelTexture("chalk") });
  const glass = new THREE.MeshLambertMaterial({ color: 0x9fd2e8, transparent: true, opacity: 0.36 });
  switch (theme.id) {
    case "atlanta":
      addHaloRoof(primary, accent);
      break;
    case "boston":
      addLighthouse(-FIELD_WIDTH / 2 - 8, -FIELD_DEPTH / 2 - 8, pale, primary);
      addBridge(FIELD_WIDTH / 2 + 5, -FIELD_DEPTH / 2 - 7, accent);
      break;
    case "dallas":
      addMegaScreen(0, 7.2, 0, accent);
      addRoofRibs("x", primary, 5);
      break;
    case "houston":
      addRoofRibs("z", accent, 6);
      addTallCornerTowers(primary);
      break;
    case "kansas-city":
      addArrowheadEnds(primary, accent);
      break;
    case "los-angeles":
      addWaveCanopy(glass, primary);
      break;
    case "miami":
      addPalmCanopies(primary, accent);
      break;
    case "new-york-new-jersey":
      addMetalBowl(primary, accent);
      break;
    case "philadelphia":
      addWingPanels(primary, pale);
      break;
    case "san-francisco":
      addBayTowers(primary, accent);
      break;
    case "seattle":
      addTwinCanopies(primary, accent);
      break;
    case "toronto":
      addMapleTower(primary, pale);
      break;
    case "vancouver":
      addDomeRibs(pale, accent);
      break;
    case "mexico-city":
      addAztecaRings(primary, accent, pale);
      break;
    case "guadalajara":
      addVolcanicBowl(primary, accent);
      break;
    case "monterrey":
      addMountainBackdrop(primary, accent);
      break;
    default:
      addTallCornerTowers(primary);
  }
  addVenueSilhouette(theme, primary, accent, pale, glass);
}

function addVenueSilhouette(theme, primary, accent, pale, glass) {
  const index = STADIUM_THEMES.findIndex((item) => item.id === theme.id);
  const variant = index % 8;
  const height = 4.6 + (index % 5) * 0.8;
  if (variant === 0) {
    addPixelArch(0, -FIELD_DEPTH / 2 - 10, FIELD_WIDTH + 15, height, primary);
    addPixelArch(0, FIELD_DEPTH / 2 + 10, FIELD_WIDTH + 10, height * 0.72, accent);
  } else if (variant === 1) {
    addStackedTowers(-FIELD_WIDTH / 2 - 10, -FIELD_DEPTH / 2 - 8, height, primary, accent);
    addStackedTowers(FIELD_WIDTH / 2 + 10, FIELD_DEPTH / 2 + 8, height * 0.82, accent, pale);
  } else if (variant === 2) {
    addFloatingScreens(primary, accent, 3 + (index % 3));
  } else if (variant === 3) {
    addSteppedCornerWalls(primary, accent, height);
  } else if (variant === 4) {
    addCrossCanopy(primary, glass, height);
  } else if (variant === 5) {
    addGatewayTunnels(primary, accent, pale);
  } else if (variant === 6) {
    addCrownBlocks(primary, accent, height);
  } else {
    addAsymmetricSkyline(primary, accent, pale, height);
  }
}

function addInteriorVenueDecor(theme) {
  const index = STADIUM_THEMES.findIndex((item) => item.id === theme.id);
  const primary = new THREE.MeshLambertMaterial({ color: theme.primary, map: pixelTexture("seatA") });
  const accent = new THREE.MeshLambertMaterial({ color: theme.accent, map: pixelTexture("seatB") });
  const pale = new THREE.MeshLambertMaterial({ color: 0xf1ead4, map: pixelTexture("chalk") });
  const pattern = index % 6;
  addSidelineMarkers(pattern, primary, accent, pale);
  if (pattern === 0) addInteriorArches(primary, accent);
  else if (pattern === 1) addPitchCornerFlags(primary, accent, 7);
  else if (pattern === 2) addLowRibbonBoards(primary, accent, pale);
  else if (pattern === 3) addVoxelBenches(primary, accent);
  else if (pattern === 4) addTunnelMouths(primary, accent, pale);
  else addCornerLightStacks(primary, accent);
}

function addSidelineMarkers(pattern, primary, accent, pale) {
  const mats = [primary, accent, pale];
  for (let i = -7; i <= 7; i += 1) {
    const north = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.32 + (Math.abs(i + pattern) % 3) * 0.18, 0.28), mats[Math.abs(i + pattern) % 3]);
    north.position.set(i * 2.25, 0.22, -FIELD_DEPTH / 2 + 0.55);
    const south = north.clone();
    south.position.z = FIELD_DEPTH / 2 - 0.55;
    if (!isGoalClearZone(north.position.x, north.position.z, 0.5)) stadiumGroup.add(north);
    if (!isGoalClearZone(south.position.x, south.position.z, 0.5)) stadiumGroup.add(south);
  }
}

function addInteriorArches(primary, accent) {
  [-1, 1].forEach((side) => {
    for (let i = -2; i <= 2; i += 1) {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.9, 0.32), i % 2 ? primary : accent);
      arch.position.set(i * 3.2, 1.05, side * (FIELD_DEPTH / 2 - 1.15));
      if (!isGoalClearZone(arch.position.x, arch.position.z, 0.35)) stadiumGroup.add(arch);
    }
  });
}

function addPitchCornerFlags(primary, accent, height) {
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], i) => {
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.16, height * 0.32, 0.16), primary);
    pole.position.set(sx * (FIELD_WIDTH / 2 - 1.2), 0.72, sz * (FIELD_DEPTH / 2 - 1.2));
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.48, 0.12), i % 2 ? primary : accent);
    flag.position.set(sx * (FIELD_WIDTH / 2 - 0.78), 1.45, sz * (FIELD_DEPTH / 2 - 1.2));
    stadiumGroup.add(pole, flag);
  });
}

function addLowRibbonBoards(primary, accent, pale) {
  for (let i = -5; i <= 5; i += 1) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 0.18), [primary, accent, pale][Math.abs(i) % 3]);
    board.position.set(-FIELD_WIDTH / 2 + 0.65, 0.48, i * 4.1);
    board.rotation.y = Math.PI / 2;
    const other = board.clone();
    other.position.x = FIELD_WIDTH / 2 - 0.65;
    stadiumGroup.add(board, other);
  }
}

function addVoxelBenches(primary, accent) {
  [-1, 1].forEach((side) => {
    for (let i = -3; i <= 3; i += 1) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.35, 0.55), i % 2 ? primary : accent);
      seat.position.set(i * 2.35, 0.36, side * (FIELD_DEPTH / 2 - 1.35));
      if (!isGoalClearZone(seat.position.x, seat.position.z, 0.35)) stadiumGroup.add(seat);
    }
  });
}

function addTunnelMouths(primary, accent, pale) {
  [-1, 1].forEach((side) => {
    const tunnel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.45, 0.44), primary);
    tunnel.position.set(side * 8, 0.9, -FIELD_DEPTH / 2 + 0.85);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.28, 0.52), accent);
    cap.position.set(side * 8, 1.72, -FIELD_DEPTH / 2 + 0.85);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.95, 0.56), pale);
    mouth.position.set(side * 8, 0.68, -FIELD_DEPTH / 2 + 0.78);
    stadiumGroup.add(tunnel, cap, mouth);
  });
}

function addCornerLightStacks(primary, accent) {
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], index) => {
    for (let i = 0; i < 4; i += 1) {
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), (i + index) % 2 ? primary : accent);
      block.position.set(sx * (FIELD_WIDTH / 2 - 1.35), 0.55 + i * 0.58, sz * (FIELD_DEPTH / 2 - 1.35));
      stadiumGroup.add(block);
    }
  });
}

function addPixelArch(x, z, width, height, mat) {
  const top = new THREE.Mesh(new THREE.BoxGeometry(width, 0.42, 0.8), mat);
  top.position.set(x, height, z);
  stadiumGroup.add(top);
  [-1, 1].forEach((side) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(1.1, height, 0.8), mat);
    leg.position.set(x + side * width / 2, height / 2, z);
    stadiumGroup.add(leg);
  });
}

function addStackedTowers(x, z, height, matA, matB) {
  for (let i = 0; i < 5; i += 1) {
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.8 + i * 0.35, height - i * 0.42, 1.4), i % 2 ? matA : matB);
    block.position.set(x + i * 1.8, (height - i * 0.42) / 2, z);
    stadiumGroup.add(block);
  }
}

function addFloatingScreens(matA, matB, count) {
  for (let i = 0; i < count; i += 1) {
    const screen = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.4, 0.5), i % 2 ? matA : matB);
    const side = i % 2 ? 1 : -1;
    screen.position.set(side * (FIELD_WIDTH / 2 + 9), 6.2 + i * 0.45, -FIELD_DEPTH / 2 + 8 + i * 7);
    screen.rotation.y = side * Math.PI / 2;
    stadiumGroup.add(screen);
  }
}

function addSteppedCornerWalls(matA, matB, height) {
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], corner) => {
    for (let i = 0; i < 4; i += 1) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(5 + i * 1.4, 0.45, 1.2), (corner + i) % 2 ? matA : matB);
      wall.position.set(sx * (FIELD_WIDTH / 2 + 8 + i * 0.6), height + i * 0.42, sz * (FIELD_DEPTH / 2 + 8 + i * 0.6));
      wall.rotation.y = sx * sz * 0.32;
      stadiumGroup.add(wall);
    }
  });
}

function addCrossCanopy(matA, matB, height) {
  const a = new THREE.Mesh(new THREE.BoxGeometry(FIELD_WIDTH + 18, 0.3, 1.2), matA);
  a.position.set(0, height + 1.4, 0);
  a.rotation.y = 0.33;
  const b = new THREE.Mesh(new THREE.BoxGeometry(FIELD_WIDTH + 18, 0.3, 1.2), matB);
  b.position.set(0, height + 1.9, 0);
  b.rotation.y = -0.33;
  stadiumGroup.add(a, b);
}

function addGatewayTunnels(matA, matB, matC) {
  for (let i = -2; i <= 2; i += 1) {
    addPixelArch(i * 5.2, FIELD_DEPTH / 2 + 10.5, 3.4, 3.6 + Math.abs(i) * 0.42, i % 2 ? matA : matB);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 1.3), matC);
    cap.position.set(i * 5.2, 5.2 + Math.abs(i) * 0.42, FIELD_DEPTH / 2 + 10.5);
    stadiumGroup.add(cap);
  }
}

function addCrownBlocks(matA, matB, height) {
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    const block = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4 + (i % 3) * 0.5, 0.9), i % 2 ? matA : matB);
    block.position.set(Math.sin(angle) * (FIELD_WIDTH / 2 + 8), height + (i % 3) * 0.5, Math.cos(angle) * (FIELD_DEPTH / 2 + 6));
    block.rotation.y = angle;
    stadiumGroup.add(block);
  }
}

function addAsymmetricSkyline(matA, matB, matC, height) {
  for (let i = 0; i < 9; i += 1) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.2 + (i % 3) * 0.45, height + (i % 4) * 0.9, 1.2), [matA, matB, matC][i % 3]);
    tower.position.set(-FIELD_WIDTH / 2 - 9, (height + (i % 4) * 0.9) / 2, -FIELD_DEPTH / 2 + 5 + i * 5.4);
    stadiumGroup.add(tower);
  }
}

function addHaloRoof(primary, accent) {
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.28, 1.1), i % 2 ? primary : accent);
    mesh.position.set(Math.sin(angle) * 11, 7.15, Math.cos(angle) * 11);
    mesh.rotation.y = angle;
    stadiumGroup.add(mesh);
  }
}

function addLighthouse(x, z, pale, capMat) {
  for (let y = 0; y < 7; y += 1) {
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 1.1), y % 2 ? pale : capMat);
    block.position.set(x, 1.2 + y * 0.72, z);
    stadiumGroup.add(block);
  }
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 1.8), capMat);
  lamp.position.set(x, 6.6, z);
  stadiumGroup.add(lamp);
}

function addBridge(x, z, mat) {
  for (let i = 0; i < 5; i += 1) {
    const arch = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 5.6 - i * 0.72), mat);
    arch.position.set(x + i * 1.1, 3.8 + i * 0.3, z);
    stadiumGroup.add(arch);
  }
}

function addMegaScreen(x, y, z, mat) {
  const screen = new THREE.Mesh(new THREE.BoxGeometry(8.8, 2.1, 0.45), mat);
  screen.position.set(x, y, z);
  screen.rotation.y = Math.PI / 2;
  stadiumGroup.add(screen);
}

function addRoofRibs(axis, mat, count) {
  for (let i = -count; i <= count; i += 1) {
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(axis === "x" ? 0.38 : FIELD_WIDTH + 16, 0.34, axis === "x" ? FIELD_DEPTH + 16 : 0.38),
      mat
    );
    rib.position.set(axis === "x" ? i * 3.2 : 0, 6.7 + Math.abs(i) * 0.05, axis === "x" ? 0 : i * 3.2);
    stadiumGroup.add(rib);
  }
}

function addTallCornerTowers(mat) {
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6.5, 1.2), mat);
    tower.position.set(sx * (FIELD_WIDTH / 2 + 8), 4.2, sz * (FIELD_DEPTH / 2 + 8));
    stadiumGroup.add(tower);
  });
}

function addArrowheadEnds(primary, accent) {
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 5; i += 1) {
      const block = new THREE.Mesh(new THREE.BoxGeometry(2 + i * 1.5, 0.46, 1.1), i % 2 ? primary : accent);
      block.position.set(0, 4.4 + i * 0.36, side * (FIELD_DEPTH / 2 + 8 + i * 0.46));
      stadiumGroup.add(block);
    }
  });
}

function addWaveCanopy(glass, accent) {
  for (let i = 0; i < 9; i += 1) {
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(FIELD_WIDTH + 13, 0.22, 1.2), i % 2 ? glass : accent);
    canopy.position.set(0, 6 + Math.sin(i * 0.7) * 0.65, -FIELD_DEPTH / 2 - 7 + i * 1.25);
    canopy.rotation.z = Math.sin(i * 0.5) * 0.05;
    stadiumGroup.add(canopy);
  }
}

function addPalmCanopies(primary, accent) {
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    addLighthouse(sx * (FIELD_WIDTH / 2 + 6.5), sz * (FIELD_DEPTH / 2 + 6.5), primary, accent);
  });
}

function addMetalBowl(primary, accent) {
  for (let row = 0; row < 4; row += 1) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(FIELD_WIDTH + 21 + row * 2, 0.7, 0.5), row % 2 ? primary : accent);
    wall.position.set(0, 5.2 + row * 0.5, -FIELD_DEPTH / 2 - 11 - row * 0.5);
    stadiumGroup.add(wall, wall.clone());
    stadiumGroup.children[stadiumGroup.children.length - 1].position.z *= -1;
  }
}

function addWingPanels(primary, pale) {
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 4; i += 1) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.25, 1.3), i % 2 ? primary : pale);
      wing.position.set(side * (FIELD_WIDTH / 2 + 6 + i * 0.8), 5.4 + i * 0.25, -8 + i * 4);
      wing.rotation.y = side * 0.55;
      stadiumGroup.add(wing);
    }
  });
}

function addBayTowers(primary, accent) {
  for (let i = 0; i < 5; i += 1) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.8 + i * 0.7, 0.9), i % 2 ? primary : accent);
    tower.position.set(FIELD_WIDTH / 2 + 8, 2.2 + i * 0.35, -16 + i * 8);
    stadiumGroup.add(tower);
  }
}

function addTwinCanopies(primary, accent) {
  [-1, 1].forEach((side) => {
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(FIELD_WIDTH + 12, 0.34, 3.2), side > 0 ? primary : accent);
    canopy.position.set(0, 6.2, side * (FIELD_DEPTH / 2 + 7.6));
    canopy.rotation.x = side * 0.12;
    stadiumGroup.add(canopy);
  });
}

function addMapleTower(primary, pale) {
  const tower = new THREE.Mesh(new THREE.BoxGeometry(1.2, 8.2, 1.2), pale);
  tower.position.set(-FIELD_WIDTH / 2 - 8, 5.2, FIELD_DEPTH / 2 + 5);
  stadiumGroup.add(tower);
  for (let i = 0; i < 5; i += 1) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.9), primary);
    leaf.position.set(-FIELD_WIDTH / 2 - 8 + (i - 2) * 0.65, 9.5 - Math.abs(i - 2) * 0.28, FIELD_DEPTH / 2 + 5);
    stadiumGroup.add(leaf);
  }
}

function addDomeRibs(pale, accent) {
  for (let i = -5; i <= 5; i += 1) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, FIELD_DEPTH + 18), Math.abs(i) % 2 ? pale : accent);
    rib.position.set(i * 3.2, 7.1 - Math.abs(i) * 0.18, 0);
    rib.rotation.z = i * 0.035;
    stadiumGroup.add(rib);
  }
}

function addAztecaRings(primary, accent, pale) {
  [primary, pale, accent].forEach((mat, i) => {
    const north = new THREE.Mesh(new THREE.BoxGeometry(FIELD_WIDTH + 12 + i * 5, 0.35, 0.7), mat);
    north.position.set(0, 4.8 + i * 0.55, -FIELD_DEPTH / 2 - 8.8 - i * 0.8);
    const south = north.clone();
    south.position.z *= -1;
    stadiumGroup.add(north, south);
  });
}

function addVolcanicBowl(primary, accent) {
  for (let i = 0; i < 7; i += 1) {
    const mound = new THREE.Mesh(new THREE.BoxGeometry(2.2 + i * 0.55, 0.5, 1.2), i % 2 ? primary : accent);
    mound.position.set(-FIELD_WIDTH / 2 - 8 - i * 0.35, 1 + i * 0.45, -FIELD_DEPTH / 2 + 4 + i * 4);
    mound.rotation.z = -0.18;
    stadiumGroup.add(mound);
  }
}

function addMountainBackdrop(primary, accent) {
  for (let i = 0; i < 9; i += 1) {
    const peak = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.2 + (i % 4) * 0.9, 1.2), i % 2 ? primary : accent);
    peak.position.set(-FIELD_WIDTH / 2 + i * 4.5, 3.4 + (i % 4) * 0.45, FIELD_DEPTH / 2 + 12);
    peak.rotation.z = (i % 2 ? 1 : -1) * 0.18;
    stadiumGroup.add(peak);
  }
}

function syncThrownSeats() {
  while (thrownSeatGroup.children.length < state.seats.length) {
    const seat = state.seats[thrownSeatGroup.children.length];
    thrownSeatGroup.add(createThrownSeat(seat));
  }
}

function createThrownSeat(seat) {
  const group = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: seat.color, map: pixelTexture("seatThrown") });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.28, 0.72), mat);
  base.position.y = 0.16;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.72, 0.2), mat);
  back.position.set(0, 0.56, 0.34);
  group.add(base, back);
  group.position.set(seat.x, seat.y || 0.32, seat.z);
  group.rotation.y = seat.yaw;
  group.userData.seatId = seat.id;
  group.traverse((item) => {
    if (item.isMesh) {
      item.castShadow = true;
      item.receiveShadow = true;
    }
  });
  return group;
}

function updateThrowArc() {
  if (state.ball.airborne) {
    throwTrailPoints.push({
      x: state.ball.x,
      y: state.ball.y,
      z: state.ball.z,
      age: 0
    });
  }
  for (const point of throwTrailPoints) point.age += 1;
  while (throwTrailPoints.length > 48 || throwTrailPoints[0]?.age > 120) throwTrailPoints.shift();

  throwArc.clear();
  if (!state.ball.airborne && throwTrailPoints.length === 0) return;
  const dotMat = new THREE.MeshLambertMaterial({ color: 0xf1ead4, map: pixelTexture("chalk") });
  const dotGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  for (let i = 0; i < throwTrailPoints.length; i += 1) {
    const point = throwTrailPoints[i];
    const dot = new THREE.Mesh(dotGeo, dotMat);
    const fadeScale = Math.max(0.35, 1 - point.age / 150);
    dot.scale.setScalar(fadeScale);
    dot.position.set(point.x, point.y, point.z);
    throwArc.add(dot);
  }
}

function computeAimTarget() {
  const ray = aimRay();
  let hit = null;
  if (Math.abs(ray.direction.y) > 0.025) {
    const t = (0.03 - ray.origin.y) / ray.direction.y;
    if (t > 0) hit = ray.origin.clone().add(ray.direction.clone().multiplyScalar(t));
  }
  if (!hit) {
    const flat = new THREE.Vector3(ray.direction.x, 0, ray.direction.z).normalize();
    hit = new THREE.Vector3(state.player.x + flat.x * 32, 0.03, state.player.z + flat.z * 32);
  }
  if (Math.abs(hit.x) <= FIELD_WIDTH / 2 && Math.abs(hit.z) <= FIELD_DEPTH / 2) {
    return { x: hit.x, y: BALL_RADIUS, z: hit.z, isSeat: false };
  }
  return nearestSeatTarget(ray);
}

function aimRay() {
  camera.updateMatrixWorld();
  raycaster.setFromCamera({ x: 0, y: 0 }, camera);
  return raycaster.ray;
}

function aimDirectionVector() {
  const horizontal = Math.cos(controls.pitch);
  return new THREE.Vector3(
    Math.sin(controls.yaw) * horizontal,
    Math.sin(controls.pitch),
    Math.cos(controls.yaw) * horizontal
  );
}

function nearestSeatTarget(ray) {
  let best = null;
  let bestScore = Infinity;
  const candidates = [];
  for (let row = 0; row < 10; row += 1) {
    for (let x = -FIELD_WIDTH / 2 + 3; x <= FIELD_WIDTH / 2 - 3; x += 1.4) {
      candidates.push(seatPosition(x, -FIELD_DEPTH / 2 - 3, 1, row));
      candidates.push(seatPosition(x, FIELD_DEPTH / 2 + 3, 1, row));
    }
    for (let z = -FIELD_DEPTH / 2 + 4; z <= FIELD_DEPTH / 2 - 4; z += 1.4) {
      candidates.push(seatPosition(-FIELD_WIDTH / 2 - 3, z, 1, row));
      candidates.push(seatPosition(FIELD_WIDTH / 2 + 3, z, 1, row));
    }
  }
  for (const candidate of candidates) {
    const point = new THREE.Vector3(candidate.x, candidate.y + 0.62, candidate.z);
    const toPoint = point.clone().sub(ray.origin);
    const t = toPoint.dot(ray.direction);
    if (t <= 0) continue;
    const closest = ray.origin.clone().add(ray.direction.clone().multiplyScalar(t));
    const distance = closest.distanceTo(point);
    const score = distance + t * 0.004;
    if (score < bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return best || seatPosition(state.player.x + Math.sin(state.player.yaw) * 34, state.player.z + Math.cos(state.player.yaw) * 34, 1.5, 3);
}

function updateCamera() {
  const forward = new THREE.Vector3(Math.sin(controls.yaw), 0, Math.cos(controls.yaw));
  const eye = new THREE.Vector3(state.player.x, 1.78, state.player.z);
  const pitchOffset = new THREE.Vector3(0, Math.sin(controls.pitch) * 8, 0);
  if (controls.cameraMode === "first") {
    camera.position.lerp(eye, 0.42);
    camera.lookAt(eye.clone().add(forward.clone().multiplyScalar(9)).add(pitchOffset));
    return;
  }

  const distance = 7.6;
  const target = new THREE.Vector3(state.player.x, 1.35, state.player.z);
  const behind = forward.clone().multiplyScalar(-distance);
  const thirdEye = new THREE.Vector3(state.player.x, 1.68, state.player.z);
  const focus = thirdEye.clone().add(aimDirectionVector().normalize().multiplyScalar(18));
  camera.position.lerp(target.clone().add(behind).add(new THREE.Vector3(0, 4.3, 0)), 0.16);
  camera.lookAt(focus);
}

function updateHud() {
  const stats = getStats(state);
  const text = t();
  const ballName = text.ballNames[stats.ball.id] || stats.ball.label;
  const cameraName = controls.cameraMode === "first" ? text.camera.first : text.camera.third;
  const difficultyName = text.difficulties[stats.keeperDifficulty.label] || stats.keeperDifficulty.label;
  const mobileLayout = isMobileLayout();
  const activePlay = document.pointerLockElement === canvas || enteredStadium;
  const match = stats.mode === "match";
  const immersive = tutorialCompleted && activePlay;
  gameRoot.classList.toggle("immersive", immersive);
  gameRoot.classList.toggle("entered", activePlay);
  gameRoot.classList.toggle("match-mode", match);
  gameRoot.classList.toggle("tutorial-active", !tutorialCompleted);
  lockButton.classList.toggle("hidden", activePlay || !playStarted);
  lockButton.textContent = playStarted ? text.resume : text.enter;
  modeSelect.classList.toggle("hidden", enteredStadium);
  scoreLabel.textContent = match ? `${stats.match.scores.red} - ${stats.match.scores.blue}` : `${stats.goals}`;
  ballLabel.textContent = match
    ? `${networkMode.enabled ? `${text.onlineTeam} ${text.teams[networkMode.team]} / ` : ""}${text.teams[stats.match.possessionTeam || stats.match.powerTeam || "none"]} / ${stats.match.powerTeam ? text.labels.power : cameraName}`
    : `${ballName} / ${text.goalSwitch} / ${cameraName}`;
  stadiumLabel.textContent = `${stats.stadium.label} / ${text.keeper} ${difficultyName}`;
  paintCount.textContent = String(stats.paintedCount);
  dribbleDistance.textContent = `${stats.currentDribble.toFixed(1)}${text.dribbleUnit}`;
  matchTimeLabel.textContent = formatTime(stats.match?.timeLeft ?? 0);
  matchClock.textContent = formatTime(stats.match?.timeLeft ?? 0);
  matchAreaLabel.textContent = `${text.teams.red} ${stats.match?.area.red ?? 0} / ${text.teams.blue} ${stats.match?.area.blue ?? 0}`;
  powerLabel.textContent = stats.match?.powerTeam
    ? `${text.teams[stats.match.powerTeam]} ${Math.ceil(stats.match.powerRemaining)}s`
    : text.teams.none;
  staminaValue.textContent = `${Math.round(stats.stamina)}%`;
  staminaFill.style.width = `${stats.stamina}%`;
  kickValue.textContent = `${Math.round(kickCharge * 100)}%`;
  kickFill.style.width = `${kickCharge * 100}%`;
  throwValue.textContent = `${Math.round(throwCharge * 100)}%`;
  throwFill.style.width = `${throwCharge * 100}%`;
  throwTitle.textContent = match ? text.controls.shoot : text.labels.throw;
  controlLook.textContent = match ? text.controls.matchLook : text.controls.look;
  controlThrow.textContent = match ? text.controls.shoot : text.controls.throw;
  controlGoalKey.textContent = match ? text.controls.objectiveKey : text.controls.goalKey;
  controlGoal.textContent = match ? text.controls.objective : text.controls.goal;
  controlStadium.textContent = match ? text.controls.stadiumLocked : text.controls.stadium;
  controlRecall.textContent = match ? text.controls.view : text.controls.recall;
  setControlRowVisible(controlRecall, !match);
  touchThrow.textContent = match ? text.touch.shoot : text.touch.throw;
  touchRecall.textContent = match ? text.touch.view : text.touch.recall;
  versionLabel.textContent = `v${GAME_VERSION}`;
  updateTutorial();
}

function setControlRowVisible(valueElement, visible) {
  const labelElement = valueElement.previousElementSibling;
  valueElement.style.display = visible ? "" : "none";
  if (labelElement) labelElement.style.display = visible ? "" : "none";
}

function formatTime(seconds) {
  const safe = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

function addProgress(kind, amount = 1) {
  if (!(kind in progress)) return;
  progress[kind] = clamp(progress[kind] + amount, 0, 3);
}

function updateTutorial() {
  const steps = tutorialStepsForMode(state.mode);
  while (tutorialStep < steps.length - 1 && tutorialStepDone(steps[tutorialStep])) tutorialStep += 1;
  if (tutorialStep > lastTutorialStep) {
    spawnConfetti();
    lastTutorialStep = tutorialStep;
  }
  if (tutorialStep >= steps.length - 1 && !tutorialCompleted) {
    tutorialCompleted = true;
    writeStorage(tutorialStorageKey(state.mode), "1");
    if (state.mode === "match") state.match.training = false;
  }
  const step = steps[tutorialStep];
  const required = step.required ?? 3;
  const count = tutorialStepCount(step);
  tutorialTitle.textContent = step.key || step.keys ? `${step.title} (${count}/${required})` : step.title;
  tutorialText.textContent = steps[tutorialStep].text;
}

function tutorialStepsForMode(mode) {
  if (mode === "match") {
    const items = t().matchTutorial;
    return [
      {
        title: items[0].title,
        text: items[0].text,
        key: "moved"
      },
      {
        title: items[1].title,
        text: items[1].text,
        key: "painted"
      },
      {
        title: items[2].title,
        text: items[2].text,
        key: "kicked"
      },
      {
        title: items[3].title,
        text: items[3].text,
        done: () => false
      }
    ];
  }
  const tutorialTextItems = t().tutorial;
  return [
    {
      title: tutorialTextItems[0].title,
      text: tutorialTextItems[0].text,
      key: "moved"
    },
    {
      title: tutorialTextItems[1].title,
      text: tutorialTextItems[1].text,
      key: "painted"
    },
    {
      title: tutorialTextItems[2].title,
      text: tutorialTextItems[2].text,
      key: "kicked"
    },
    {
      title: tutorialTextItems[3].title,
      text: tutorialTextItems[3].text,
      key: "scored"
    },
    {
      title: tutorialTextItems[4].title,
      text: tutorialTextItems[4].text,
      keys: ["thrownSeat", "recalled"]
    },
    {
      title: tutorialTextItems[5].title,
      text: tutorialTextItems[5].text,
      key: "stadiumChanged",
      required: 1
    },
    {
      title: tutorialTextItems[6].title,
      text: tutorialTextItems[6].text,
      done: () => false
    }
  ];
}

function tutorialStepDone(step) {
  if (!step.key && !step.keys) return false;
  return tutorialStepCount(step) >= (step.required ?? 3);
}

function tutorialStepCount(step) {
  if (step.keys) return Math.min(...step.keys.map((key) => progress[key] ?? 0));
  if (step.key) return Math.min(step.required ?? 3, progress[step.key] ?? 0);
  return 0;
}

function resetTutorial() {
  Object.keys(progress).forEach((key) => {
    progress[key] = 0;
  });
  tutorialStep = 0;
  lastTutorialStep = 0;
  tutorialCompleted = false;
  writeStorage(tutorialStorageKey(state.mode), "0");
  if (state.mode === "match") state.match.training = true;
}

function tutorialStorageKey(mode) {
  return `${TUTORIAL_STORAGE_PREFIX}:${mode === "match" ? "match" : "creative"}`;
}

function readTutorialDone(mode) {
  const current = readStorage(tutorialStorageKey(mode)) === "1";
  const legacyCreative = mode !== "match" && readStorage(LEGACY_TUTORIAL_STORAGE_KEY) === "1";
  return current || legacyCreative;
}

function loadTutorialForMode(mode) {
  Object.keys(progress).forEach((key) => {
    progress[key] = 0;
  });
  tutorialCompleted = readTutorialDone(mode);
  const finalStep = tutorialStepsForMode(mode).length - 1;
  if (tutorialCompleted) {
    Object.keys(progress).forEach((key) => {
      progress[key] = 10;
    });
    tutorialStep = finalStep;
    lastTutorialStep = finalStep;
  } else {
    tutorialStep = 0;
    lastTutorialStep = 0;
  }
  if (state.mode === "match") state.match.training = !tutorialCompleted;
}

function spawnConfetti() {
  const colors = [0xff4f7d, 0xffd447, 0x5fd6ff, 0xffffff, 0x57d56b];
  const forward = { x: Math.sin(controls.yaw), z: Math.cos(controls.yaw) };
  const baseX = state.player.x + forward.x * 2.4;
  const baseZ = state.player.z + forward.z * 2.4;
  for (let i = 0; i < 34; i += 1) {
    const angle = hash(i, state.time) * Math.PI * 2;
    const speed = 1.4 + hash(i + 8, state.time) * 2.2;
    addParticle({
      x: baseX + (hash(i, 4) - 0.5) * 1.5,
      y: 1.55 + hash(i, 7) * 0.95,
      z: baseZ + (hash(i, 11) - 0.5) * 1.5,
      vx: Math.cos(angle) * speed,
      vy: 2.1 + hash(i, 17) * 2.0,
      vz: Math.sin(angle) * speed,
      life: 0.8 + hash(i, 23) * 0.65,
      size: 0.08 + hash(i, 31) * 0.08,
      color: colors[i % colors.length]
    });
  }
}

function spawnFireworks(side = "north") {
  const z = side === "south" ? FIELD_DEPTH / 2 + 9.5 : -FIELD_DEPTH / 2 - 9.5;
  const baseY = 8.6;
  const centers = [-4.3, -1.4, 1.4, 4.3, 0];
  centers.forEach((x, burst) => {
    for (let i = 0; i < 42; i += 1) {
      const angle = (i / 42) * Math.PI * 2;
      const up = -0.25 + hash(i, burst) * 1.15;
      const speed = 2.8 + hash(i + 3, burst + 5) * 3.0;
      addParticle({
        x,
        y: baseY + burst * 0.75,
        z,
        vx: Math.cos(angle) * speed,
        vy: up + speed * 0.44,
        vz: Math.sin(angle) * speed * 0.62,
        life: 1.35 + hash(i + 7, burst) * 0.85,
        size: 0.13 + hash(i + 11, burst) * 0.11,
        color: [0xffd447, 0xff4f7d, 0x5fd6ff, 0xffffff][(i + burst) % 4]
      });
    }
  });
}

function addParticle(data) {
  const material = new THREE.MeshBasicMaterial({ color: data.color });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(data.size, data.size, data.size), material);
  mesh.position.set(data.x, data.y, data.z);
  mesh.userData.velocity = new THREE.Vector3(data.vx, data.vy, data.vz);
  mesh.userData.life = data.life;
  mesh.userData.maxLife = data.life;
  mesh.castShadow = false;
  effectGroup.add(mesh);
  particles.push(mesh);
}

function updateParticles(dt) {
  if (!dt) return;
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const mesh = particles[i];
    mesh.userData.life -= dt;
    if (mesh.userData.life <= 0) {
      effectGroup.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
      particles.splice(i, 1);
      continue;
    }
    mesh.userData.velocity.y -= 5.8 * dt;
    mesh.position.addScaledVector(mesh.userData.velocity, dt);
    const scale = clamp(mesh.userData.life / mesh.userData.maxLife, 0, 1);
    mesh.scale.setScalar(0.35 + scale * 0.65);
  }
}

function unlockAudio() {
  if (!audioState.context) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioState.context = new AudioContextClass();
    audioState.master = audioState.context.createGain();
    audioState.master.gain.value = 0.32;
    audioState.master.connect(audioState.context.destination);
  }
  audioState.context.resume?.();
  if (audioState.musicEnabled && !audioState.musicTimer) startMusic();
}

function toggleMusic() {
  unlockAudio();
  audioState.musicEnabled = !audioState.musicEnabled;
  if (audioState.musicEnabled) {
    startMusic();
  } else {
    stopMusic();
  }
}

function startMusic() {
  if (!audioState.context || audioState.musicTimer) return;
  const notes = [196, 247, 294, 247, 220, 262, 330, 262];
  const tick = () => {
    if (!audioState.musicEnabled) return;
    playTone(notes[audioState.note % notes.length], 0.16, "triangle", 0.045);
    if (audioState.note % 4 === 0) playTone(98, 0.2, "square", 0.025);
    audioState.note += 1;
  };
  tick();
  audioState.musicTimer = window.setInterval(tick, 420);
}

function stopMusic() {
  if (audioState.musicTimer) window.clearInterval(audioState.musicTimer);
  audioState.musicTimer = null;
}

function playSound(kind, amount = 0.5) {
  unlockAudio();
  if (!audioState.context || !audioState.master) return;
  if (kind === "kick") {
    playTone(120 + amount * 90, 0.1, "square", 0.12);
    playNoise(0.08, 0.055);
  } else if (kind === "throw") {
    playTone(420, 0.08, "sine", 0.07);
    playTone(620, 0.12, "triangle", 0.04, 0.05);
  } else if (kind === "goal") {
    [392, 523, 659, 784].forEach((freq, index) => playTone(freq, 0.18, "triangle", 0.09, index * 0.08));
  } else if (kind === "firework") {
    [220, 330, 494, 740].forEach((freq, index) => playTone(freq, 0.22, "sawtooth", 0.045, index * 0.07));
    playNoise(0.42, 0.09);
  } else if (kind === "seat") {
    playTone(260, 0.07, "square", 0.06);
    playTone(180, 0.08, "square", 0.04, 0.06);
  } else if (kind === "stadium") {
    playTone(180, 0.11, "square", 0.06);
    playTone(240, 0.11, "square", 0.05, 0.08);
  }
}

function playTone(freq, duration, type = "sine", gainValue = 0.06, delay = 0) {
  const ctx = audioState.context;
  if (!ctx || !audioState.master) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(audioState.master);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

function playNoise(duration, gainValue) {
  const ctx = audioState.context;
  if (!ctx || !audioState.master) return;
  const samples = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, samples, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < samples; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  source.buffer = buffer;
  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  source.connect(gain).connect(audioState.master);
  source.start(now);
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setPixelRatio(renderPixelRatio());
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function renderPixelRatio() {
  const qualityCap = networkMode.enabled || state.mode === "match"
    ? 1
    : (isMobileLayout() ? 1.15 : 1.35);
  return Math.min(window.devicePixelRatio || 1, qualityCap);
}

function lerpAngle(current, target, alpha) {
  const delta = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + delta * alpha;
}

function voxelMaterial(kind) {
  const colors = {
    chalk: 0xf1ead4,
    wallDirt: 0x665442,
    stone: 0x8b887c,
    gold: 0xd9b642,
    red: 0xb5392c,
    blue: 0x2d65bd,
    wood: 0x6a4a2f,
    leaves: 0x4f7f3f,
    skin: 0xe3b37b,
    dark: 0x202632,
    keeper: 0xf0b92a,
    grass: 0x67b84c,
    grassDark: 0x347b35
  };
  return new THREE.MeshLambertMaterial({
    color: colors[kind] || 0xffffff,
    map: pixelTexture(kind)
  });
}

function cachedPaintMaterial(key, color, textureKind = key) {
  const cacheKey = `${key}:${color}:${textureKind}`;
  if (!materialCache.has(cacheKey)) {
    materialCache.set(cacheKey, new THREE.MeshLambertMaterial({
      color,
      map: pixelTexture(textureKind)
    }));
  }
  return materialCache.get(cacheKey);
}

function pixelTexture(kind) {
  if (textureCache.has(kind)) return textureCache.get(kind);
  const canvasTexture = document.createElement("canvas");
  canvasTexture.width = 16;
  canvasTexture.height = 16;
  const ctx = canvasTexture.getContext("2d");
  const palettes = {
    mud: ["#6f6253", "#776b5d", "#5b5147", "#897b68", "#4f473f"],
    chalk: ["#efe8d4", "#fff9e7", "#d8d0bd"],
    wallDirt: ["#62513f", "#4c3f32", "#78634c"],
    stone: ["#858277", "#9a978b", "#6f6d66"],
    wood: ["#6b4b30", "#7a5739", "#513821"],
    leaves: ["#47763b", "#5f9147", "#2f5e34"],
    grass: ["#68b84d", "#75c95a", "#4e9c3e"],
    grassDark: ["#347b35", "#408d3c", "#2b672d"],
    skin: ["#e3b37b", "#f0c58e", "#c99563"],
    blue: ["#2d65bd", "#3e76d0", "#1f4e9d"],
    dark: ["#202632", "#2e3543", "#121820"],
    keeper: ["#f0b92a", "#ffd35c", "#c58a17"],
    red: ["#b5392c", "#ce4939", "#8f2d25"],
    gold: ["#d9b642", "#f0cc59", "#a9872d"],
    flower: ["#ffffff", "#ffd447", "#ff6f9e"],
    ball: ["#ffffff", "#e7e2d4", "#d0cbbb"],
    seatA: ["#b13d33", "#d8b543", "#2d65bd"],
    seatB: ["#253040", "#707d89", "#f0ead4"],
    seatThrown: ["#ffffff", "#dddddd", "#bbbbbb"]
  };
  const palette = palettes[kind] || ["#ffffff", "#dddddd", "#bbbbbb"];
  for (let y = 0; y < 16; y += 1) {
    for (let x = 0; x < 16; x += 1) {
      const index = Math.floor(hash(x + kind.length * 3, y - kind.length * 5) * palette.length);
      ctx.fillStyle = palette[index];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  if (kind === "mud") {
    ctx.fillStyle = "rgba(30, 28, 25, 0.35)";
    for (let i = 0; i < 10; i += 1) {
      ctx.fillRect(Math.floor(hash(i, 4) * 16), Math.floor(hash(9, i) * 16), 1, 1);
    }
  }
  const texture = new THREE.CanvasTexture(canvasTexture);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  textureCache.set(kind, texture);
  return texture;
}

function hash(a, b) {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return value - Math.floor(value);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Local storage can be unavailable in private or embedded browsers.
  }
}

window.__myWorldCupTest = {
  state,
  BALL_TYPES,
  cycleBall: () => currentBallType(state),
  setBall: (id) => setBallType(state, id),
  paintDemoTiles: () => {
    clearPaint(state);
    clearRenderedTiles();
    const forward = { x: Math.sin(state.player.yaw), z: Math.cos(state.player.yaw) };
    const right = { x: -Math.cos(state.player.yaw), z: Math.sin(state.player.yaw) };
    [
      ["grass", -1.65],
      ["line", 0],
      ["flower", 1.65]
    ].forEach(([id, x]) => {
      setBallType(state, id);
      for (let i = 0; i < 6; i += 1) {
        const distance = 2.2 + i * 1.25;
        paintAt(
          state,
          state.player.x + right.x * x + forward.x * distance,
          state.player.z + right.z * x + forward.z * distance,
          "ball"
        );
      }
    });
    setBallType(state, "grass");
  },
  throwOutDemo: (side = "east", row = 3, slot = 0) => {
    const clampedRow = Math.max(0, Math.min(9, Number(row) || 0));
    let target;
    if (side === "north" || side === "south") {
      target = seatPosition(Number(slot) || 0, side === "north" ? -FIELD_DEPTH / 2 - 3 : FIELD_DEPTH / 2 + 3, 1, clampedRow);
    } else {
      target = seatPosition(side === "west" ? -FIELD_WIDTH / 2 - 3 : FIELD_WIDTH / 2 + 3, Number(slot) || 0, 1, clampedRow);
    }
    recallBall(state);
    updateGame(state, { yaw: state.player.yaw, throwReleased: true, throwPower: 1, throwTarget: target }, 1 / 60);
    for (let i = 0; i < 260 && state.ball.airborne; i += 1) {
      updateGame(state, { yaw: state.player.yaw }, 1 / 60);
    }
    syncThrownSeats();
    return state.seats[state.seats.length - 1];
  },
  scoreGoalDemo: () => {
    state.ball.x = 0;
    state.ball.z = NORTH_GOAL_Z + 0.1;
    state.ball.y = BALL_RADIUS;
    state.ball.vx = 0;
    state.ball.vz = -12;
    state.ball.airborne = false;
    updateGame(state, { yaw: state.player.yaw }, 1 / 60);
    return currentBallType(state);
  },
  cycleStadium: () => {
    return changeStadium();
  },
  clear: () => {
    clearPaint(state);
    clearRenderedTiles();
  },
  recall: () => recallFootball(),
  startMode: (mode = "creative") => {
    startGameMode(mode);
    return getStats(state);
  },
  leaveMenu: () => {
    leaveStadiumMenu();
    return { modeSelectVisible: !modeSelect.classList.contains("hidden"), entered: enteredStadium, playStarted };
  },
  resume: () => {
    resumeGame();
    return { modeSelectVisible: !modeSelect.classList.contains("hidden"), entered: enteredStadium, playStarted, stats: getStats(state) };
  },
  playState: () => ({ entered: enteredStadium, playStarted, modeSelectVisible: !modeSelect.classList.contains("hidden") }),
  modeSelectVisible: () => !modeSelect.classList.contains("hidden"),
  menuStadiumText: () => modeStadium.textContent,
  mode: () => state.mode,
  matchPlayers: () => state.match.players.map((playerData) => ({ ...playerData })),
  matchMeshVisibility: () => [...matchPlayerMeshes.entries()].map(([id, mesh]) => ({ id, visible: mesh.visible })),
  matchStats: () => getStats(state).match,
  powerBallVisual: () => {
    state.mode = "match";
    state.match.powerTeam = state.match.possessionTeam || "red";
    state.match.powerUntil = state.time + 10;
    updateBallMaterials();
    return {
      scale: ball.scale.x,
      aura: ball.children.filter((item) => item.userData.powerAura && item.visible).length
    };
  },
  audioStatus: () => {
    unlockAudio();
    return {
      hasContext: Boolean(audioState.context),
      state: audioState.context?.state || "none",
      musicEnabled: audioState.musicEnabled,
      musicTimer: Boolean(audioState.musicTimer),
      gain: audioState.master?.gain.value ?? 0
    };
  },
  matchShotDemo: ({ yaw = Math.PI, pitch = -0.18, mode = "third", power = 0.9 } = {}) => {
    startGameMode("match");
    controls.yaw = yaw;
    controls.pitch = pitch;
    controls.cameraMode = mode === "third" ? "third" : "first";
    updateCamera();
    aimTarget = computeAimTarget();
    updateGame(state, {
      yaw: controls.yaw,
      throwReleased: true,
      throwPower: power,
      aimPoint: aimTarget
    }, 1 / 60);
    return {
      mode: controls.cameraMode,
      target: aimTarget,
      velocity: { x: state.ball.vx, y: state.ball.vy, z: state.ball.vz },
      possession: state.match.possessionTeam
    };
  },
  stats: () => getStats(state),
  version: () => GAME_VERSION,
  cameraMode: () => controls.cameraMode,
  controlState: () => ({ yaw: controls.yaw, pitch: controls.pitch, cameraMode: controls.cameraMode }),
  toggleCamera: toggleCameraMode,
  renderedTileCount: () => renderedTiles.size,
  shadowEnabled: () => renderer.shadowMap.enabled,
  performanceSettings: () => ({
    pixelRatio: renderer.getPixelRatio(),
    networkSendInterval: NETWORK_SEND_INTERVAL,
    networkPollInterval: NETWORK_POLL_INTERVAL,
    hudUpdateInterval: HUD_UPDATE_INTERVAL
  }),
  teamTileChildCount: () => {
    const tile = { key: "perf", gx: 0, gz: 0, x: 0, z: 0, kind: "team-red", team: "red", seed: 0.4 };
    const mesh = createTileMesh(tile);
    const count = mesh.children.length;
    paintGroup.remove(mesh);
    return count;
  },
  paintedKinds: () => [...new Set([...state.painted.values()].map((tile) => tile.kind))],
  seatCount: () => state.seats.length,
  seats: () => state.seats,
  stadiumCount: () => STADIUM_THEMES.length,
  aimTarget: () => aimTarget,
  goalkeeperCount: () => scene.children.filter((item) => item.userData?.kind === "goalkeeper").length,
  goalkeeperPositions: () => state.goalkeepers.map((keeper) => ({ x: keeper.x, z: keeper.z, blocked: keeper.blocked })),
  goalkeeperUniformColors: () => {
    syncGoalkeepers();
    return goalkeeperMeshes.map((mesh) => {
      let color = null;
      mesh.traverse((item) => {
        if (!color && item.isMesh && item.userData.uniform === "primary") color = `#${item.material.color.getHexString()}`;
      });
      return color;
    });
  },
  particleCount: () => particles.length,
  forceConfetti: () => {
    const before = particles.length;
    spawnConfetti();
    return particles.slice(before).map((mesh) => ({ x: mesh.position.x, y: mesh.position.y, z: mesh.position.z }));
  },
  forceFireworks: (side = "north") => {
    const before = particles.length;
    spawnFireworks(side);
    return particles.slice(before).map((mesh) => ({ x: mesh.position.x, y: mesh.position.y, z: mesh.position.z }));
  },
  matchGoalFeedbackDemo: () => {
    startGameMode("match");
    Object.keys(progress).forEach((key) => {
      progress[key] = 10;
    });
    tutorialCompleted = true;
    state.match.training = false;
    const beforeParticles = particles.length;
    const beforeScore = state.match.scores.red + state.match.scores.blue;
    state.match.possessionTeam = null;
    state.match.possessionPlayerId = null;
    state.match.lastTouchTeam = "red";
    state.match.lastTouchPlayerId = "red-player";
    state.ball.x = 0;
    state.ball.y = BALL_RADIUS;
    state.ball.z = NORTH_GOAL_Z + 0.1;
    state.ball.vx = 0;
    state.ball.vz = -14;
    updateGame(state, { yaw: controls.yaw }, 1 / 60);
    const scoredGoals = state.match.scores.red + state.match.scores.blue - beforeScore;
    if (scoredGoals > 0) {
      playSound("goal");
      playSound("firework");
      spawnFireworks(state.stats.lastGoalSide);
    }
    return {
      scoredGoals,
      particles: particles.length - beforeParticles,
      lastGoalSide: state.stats.lastGoalSide,
      score: { ...state.match.scores }
    };
  },
  tutorial: () => ({ title: tutorialTitle.textContent, text: tutorialText.textContent, step: tutorialStep, progress: { ...progress } }),
  addTutorialProgress: (kind, amount = 1) => {
    addProgress(kind, amount);
    updateTutorial();
    return { title: tutorialTitle.textContent, step: tutorialStep, progress: { ...progress } };
  },
  resetTutorialProgress: () => {
    resetTutorial();
    updateTutorial();
    return { title: tutorialTitle.textContent, step: tutorialStep, progress: { ...progress } };
  },
  completeTutorial: () => {
    Object.keys(progress).forEach((key) => {
      progress[key] = 10;
    });
    const finalStep = tutorialStepsForMode(state.mode).length - 1;
    tutorialStep = finalStep;
    lastTutorialStep = finalStep;
    tutorialCompleted = true;
    writeStorage(tutorialStorageKey(state.mode), "1");
    if (state.mode === "match") state.match.training = false;
    updateHud();
    return { title: tutorialTitle.textContent, step: tutorialStep, progress: { ...progress }, immersive: gameRoot.classList.contains("immersive") };
  },
  language: () => language,
  setLanguage: (value) => {
    language = value === "en" ? "en" : "zh";
    writeStorage("myWorldCupLanguage", language);
    applyLanguage();
    updateHud();
    return { language, hud: document.querySelector("#hud").innerText, controls: document.querySelector("#controls").innerText, tutorial: tutorialTitle.textContent };
  },
  isImmersive: () => gameRoot.classList.contains("immersive"),
  touchState: () => ({ ...touchMove }),
  enterStadium: () => {
    startGameMode(state.mode || "creative");
    return { immersive: gameRoot.classList.contains("immersive") };
  },
  goalBackNetZs: () => {
    const zValues = [];
    scene.traverse((item) => {
      if (item.userData?.role === "goalBackNet") {
        const world = new THREE.Vector3();
        item.getWorldPosition(world);
        zValues.push(world.z);
      }
    });
    return zValues.sort((a, b) => a - b);
  },
  seatTargetFromRay: (origin, direction) => nearestSeatTarget({
    origin: new THREE.Vector3(origin.x, origin.y, origin.z),
    direction: new THREE.Vector3(direction.x, direction.y, direction.z).normalize()
  }),
  venueChildCount: () => stadiumGroup.children.length,
  venueSignature: () => stadiumGroup.children.slice(-44).map((item) => [
    Math.round(item.position.x * 10) / 10,
    Math.round(item.position.y * 10) / 10,
    Math.round(item.position.z * 10) / 10,
    item.type
  ]).join("|"),
  goalClearViolations: () => {
    const violations = [];
    stadiumGroup.traverse((item) => {
      if (!item.isMesh) return;
      const worldPosition = new THREE.Vector3();
      item.getWorldPosition(worldPosition);
      if (Math.abs(worldPosition.x) > FIELD_WIDTH / 2 || Math.abs(worldPosition.z) > FIELD_DEPTH / 2) return;
      if (worldPosition.y > 4.8) return;
      if (isGoalClearZone(worldPosition.x, worldPosition.z, 0.2)) {
        violations.push({
          x: Math.round(worldPosition.x * 10) / 10,
          z: Math.round(worldPosition.z * 10) / 10
        });
      }
    });
    return violations;
  },
  goalBounds: () => {
    const bounds = [];
    scene.traverse((item) => {
      if (!item.isMesh || item.parent?.userData?.kind !== "goal") return;
      item.geometry.computeBoundingBox();
      const box = item.geometry.boundingBox.clone().applyMatrix4(item.matrixWorld);
      bounds.push({ minX: box.min.x, maxX: box.max.x, minZ: box.min.z, maxZ: box.max.z });
    });
    return bounds;
  },
  setCameraMode: (mode) => {
    controls.cameraMode = mode === "third" ? "third" : "first";
    syncScene(0);
  },
  setAimPose: ({ yaw = Math.PI, pitch = -0.25, mode = "first" } = {}) => {
    controls.yaw = yaw;
    controls.pitch = pitch;
    controls.cameraMode = mode === "third" ? "third" : "first";
    updateCamera();
    aimTarget = computeAimTarget();
    return aimTarget;
  },
  computeAimTargetNow: () => {
    updateCamera();
    aimTarget = computeAimTarget();
    return aimTarget;
  },
  sampleCanvasPixel: (xRatio = 0.5, yRatio = 0.5) => {
    const gl = renderer.getContext();
    const pixel = new Uint8Array(4);
    gl.readPixels(Math.floor(canvas.width * xRatio), Math.floor(canvas.height * yRatio), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    return Array.from(pixel);
  }
};
