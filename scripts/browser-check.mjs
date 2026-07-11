import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

const chromePath = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const port = Number(process.env.PORT || 56231);
const debugPort = Number(process.env.DEBUG_PORT || 56331);
const baseUrl = `http://127.0.0.1:${port}`;
const userDataDir = join(tmpdir(), `my-world-cup-chrome-${Date.now()}`);
const screenshotPath = new URL("../artifacts/browser-check.png", import.meta.url);
const firstPersonScreenshotPath = new URL("../artifacts/browser-check-first-person.png", import.meta.url);
const thirdPersonScreenshotPath = new URL("../artifacts/browser-check-third-person.png", import.meta.url);
const matchScreenshotPath = new URL("../artifacts/browser-check-match.png", import.meta.url);
const mobileScreenshotPath = new URL("../artifacts/browser-check-mobile.png", import.meta.url);

await mkdir(new URL("../artifacts/", import.meta.url), { recursive: true });
await mkdir(userDataDir, { recursive: true });

const server = spawn(process.execPath, ["server.js"], {
  cwd: new URL("../", import.meta.url),
  env: { ...process.env, PORT: String(port) },
  stdio: ["ignore", "pipe", "pipe"]
});

const chrome = spawn(chromePath, [
  "--headless=new",
  "--enable-unsafe-swiftshader",
  "--enable-webgl",
  "--ignore-gpu-blocklist",
  "--use-gl=swiftshader",
  "--no-first-run",
  "--no-default-browser-check",
  `--remote-debugging-port=${debugPort}`,
  `--user-data-dir=${userDataDir}`,
  "about:blank"
], { stdio: ["ignore", "pipe", "pipe"] });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForServer() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) return;
    } catch {
      await sleep(100);
    }
  }
  throw new Error("server did not become ready");
}

async function openPage(url) {
  const endpoint = `http://127.0.0.1:${debugPort}/json/new?${encodeURIComponent(url)}`;
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch(endpoint, { method: "PUT" });
      if (response.ok) {
        const page = await response.json();
        const socket = new WebSocket(page.webSocketDebuggerUrl);
        const pending = new Map();
        let nextId = 1;
        socket.addEventListener("message", (event) => {
          const data = JSON.parse(event.data);
          if (data.id && pending.has(data.id)) {
            const entry = pending.get(data.id);
            pending.delete(data.id);
            if (data.error) entry.reject(new Error(data.error.message));
            else entry.resolve(data.result);
          }
        });
        await once(socket, "open");
        const send = (method, params = {}) => {
          const id = nextId++;
          socket.send(JSON.stringify({ id, method, params }));
          return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
        };
        await send("Page.enable");
        await send("Runtime.enable");
        return { socket, send };
      }
    } catch {
      await sleep(100);
    }
  }
  throw new Error("Chrome DevTools endpoint did not become ready");
}

async function evaluate(page, expression, awaitPromise = false) {
  const result = await page.send("Runtime.evaluate", { expression, awaitPromise, returnByValue: true });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text || "browser evaluation failed");
  }
  return result.result.value;
}

async function press(page, code, key = code.replace(/^Key/, "")) {
  await page.send("Input.dispatchKeyEvent", { type: "keyDown", code, key });
  await sleep(80);
  await page.send("Input.dispatchKeyEvent", { type: "keyUp", code, key });
}

async function waitForTestApi(page) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const ready = await evaluate(page, `Boolean(window.__myWorldCupTest?.stats)`);
    if (ready) return;
    await sleep(100);
  }
  throw new Error("test API did not initialize");
}

try {
  await waitForServer();
  const page = await openPage(baseUrl);
  await page.send("Emulation.setDeviceMetricsOverride", {
    width: 1360,
    height: 860,
    deviceScaleFactor: 1,
    mobile: false
  });
  await page.send("Page.navigate", { url: baseUrl });
  await waitForTestApi(page);
  await sleep(500);

  const initial = await evaluate(page, `({
    title: document.title,
    canvas: Boolean(document.querySelector("#gameCanvas")),
    modeSelectVisible: window.__myWorldCupTest.modeSelectVisible(),
    modeSelectText: document.querySelector("#modeSelect").innerText,
    hud: document.querySelector("#hud").innerText,
    controls: document.querySelector("#controls").innerText,
    stats: window.__myWorldCupTest.stats(),
    version: window.__myWorldCupTest.version(),
    stadiumOptions: document.querySelector("#stadiumSelect").options.length,
    stadiumValue: document.querySelector("#stadiumSelect").value,
    durationOptions: [...document.querySelector("#matchDurationSelect").options].map((option) => option.value),
    durationValue: document.querySelector("#matchDurationSelect").value,
    gameplayHref: document.querySelector("#gameplayLink").getAttribute("href"),
    roomPanelHidden: document.querySelector("#roomPanel").classList.contains("hidden"),
    inviteButtonText: document.querySelector("#copyInviteLinkButton").textContent,
    joinButtons: [document.querySelector("#joinRedButton").textContent, document.querySelector("#joinBlueButton").textContent],
    goalBackNetZs: window.__myWorldCupTest.goalBackNetZs(),
    goalBounds: window.__myWorldCupTest.goalBounds(),
    stadiumCount: window.__myWorldCupTest.stadiumCount(),
	    seats: window.__myWorldCupTest.seatCount(),
	    goalkeepers: window.__myWorldCupTest.goalkeeperCount(),
	    tutorial: window.__myWorldCupTest.tutorial(),
	    tutorialButton: document.querySelector("#tutorialButton").textContent,
    venueSignature: window.__myWorldCupTest.venueSignature(),
    shadowEnabled: window.__myWorldCupTest.shadowEnabled(),
    teamTileChildCount: window.__myWorldCupTest.teamTileChildCount(),
	    reticle: getComputedStyle(document.querySelector("#reticle")).position,
    layout: ["#hud", "#controls", "#tutorial"].map((selector) => {
      const rect = document.querySelector(selector).getBoundingClientRect();
      return { selector, left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
    }),
    pixel: window.__myWorldCupTest.sampleCanvasPixel(),
    groundPixel: window.__myWorldCupTest.sampleCanvasPixel(0.5, 0.25)
  })`);
  assert.equal(initial.title, "我的世界杯");
  assert.equal(initial.canvas, true);
  assert.equal(initial.modeSelectVisible, true, "mode selection should be visible before entering play");
  assert.match(initial.modeSelectText, /自由创造/);
  assert.match(initial.modeSelectText, /比赛模式/);
  assert.match(initial.modeSelectText, /覆盖面积/);
  assert.match(initial.modeSelectText, /双人联机/);
  assert.match(initial.hud, /当前球/);
  assert.match(initial.hud, /比分/);
  assert.match(initial.hud, /版本/);
  assert.match(initial.hud, /体力/);
  assert.match(initial.hud, /踢球蓄力/);
  assert.match(initial.hud, /投球蓄力/);
  assert.match(initial.controls, /进球/);
  assert.match(initial.controls, /换场清场/);
  assert.doesNotMatch(initial.controls, /清空/);
  assert.doesNotMatch(initial.controls, /E\s+换球/);
  assert.equal(initial.stats.ball.id, "grass");
  assert.equal(initial.stats.goals, 0);
  assert.equal(initial.version, "0.6.4");
  assert.equal(initial.stadiumOptions, 16, "stadium selection should be a full menu instead of previous/next buttons");
  assert.equal(initial.stadiumValue, "0");
  assert.deepEqual(initial.durationOptions, ["180", "300", "600"], "match duration selector should expose 3, 5, and 10 minute options");
  assert.equal(initial.durationValue, "180", "match duration should default to 3 minutes");
  assert.equal(initial.gameplayHref, "/gameplay.html", "mode screen should link to the pure HTML gameplay explainer");
  assert.equal(initial.roomPanelHidden, true, "online lobby should stay hidden until a room is created or opened from an invite");
  assert.equal(initial.inviteButtonText, "复制邀请链接", "online lobby should expose one invite-link copy action");
  assert.deepEqual(initial.joinButtons, ["加入红队", "加入蓝队"], "online lobby should let each player choose a team");
  assert.equal(initial.tutorialButton, "重新教学");
  assert.equal(initial.stats.keeperDifficulty.label, "入门");
  assert.ok(initial.goalBackNetZs[0] > -27 && initial.goalBackNetZs[1] < 27, "goal nets should stay inside the field");
  assert.ok(initial.goalBounds.every((box) => box.minZ >= -27 && box.maxZ <= 27), "the whole goal model should stay inside the field");
  assert.equal(initial.stadiumCount, 16);
  assert.equal(initial.seats, 0, "stadium should start with empty stands and no generated seats");
  assert.equal(initial.goalkeepers, 2, "each goal should have a goalkeeper NPC");
  assert.equal(initial.shadowEnabled, false, "runtime shadows should stay disabled for smoother multiplayer");
  assert.ok(initial.teamTileChildCount <= 5, "match paint tiles should stay low-mesh for multiplayer performance");
  assert.match(initial.tutorial.title, /教学/);
  assert.equal(initial.reticle, "absolute", "reticle should be a screen overlay, not a world object");
  for (const rect of initial.layout) {
    assert.ok(rect.left >= 0 && rect.top >= 0 && rect.right <= 1360 && rect.bottom <= 860, `${rect.selector} should fit inside the viewport`);
  }
  const blankClick = await evaluate(page, `(() => {
    document.querySelector("#gameCanvas").click();
    return window.__myWorldCupTest.playState();
  })()`);
  assert.equal(blankClick.playStarted, false, "clicking blank canvas on the mode screen should not start a default mode");
  assert.equal(blankClick.modeSelectVisible, true, "mode selection should remain visible after a blank canvas click");
  const selectedStadium = await evaluate(page, `(() => {
    const select = document.querySelector("#stadiumSelect");
    select.value = "5";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    const selected = { value: select.value, stadium: window.__myWorldCupTest.stats().stadium.id, label: window.__myWorldCupTest.menuStadiumText() };
    select.value = "0";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    return selected;
  })()`);
  assert.equal(selectedStadium.value, "5");
  assert.equal(selectedStadium.stadium, "los-angeles", "stadium menu selection should change the pre-match venue directly");
  assert.equal(await evaluate(page, `window.__myWorldCupTest.cameraMode()`), "first");
  const roomApi = await evaluate(page, `(async () => {
    const created = await fetch("/api/rooms", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ duration: 300, stadiumIndex: 2 })
    }).then((response) => response.json());
    const current = await fetch(\`/api/rooms/\${encodeURIComponent(created.roomId)}\`).then((response) => response.json());
    const repeated = await fetch(\`/api/rooms/\${encodeURIComponent(created.roomId)}?paintRevision=\${current.state.paintRevision}\`).then((response) => response.json());
    return {
      roomId: created.roomId,
      inviteUrl: created.lanInviteUrl,
      duration: created.state.match.duration,
      stadiumIndex: created.state.stadiumIndex,
      multiplayer: created.state.match.multiplayer,
      paintRevision: current.state.paintRevision,
      playerIds: created.state.match.players.map((player) => player.id).sort(),
      blueControl: created.state.match.players.find((player) => player.id === "blue-a").controlledBy,
      repeatedPainted: repeated.state.painted
    };
  })()`, true);
  assert.match(roomApi.roomId, /^[A-Z0-9]{6}$/);
  assert.match(roomApi.inviteUrl, /room=/);
  assert.doesNotMatch(roomApi.inviteUrl, /team=/, "invite links should let players choose their team in the room lobby");
  assert.equal(roomApi.duration, 300, "online rooms should use the selected match duration");
  assert.equal(roomApi.stadiumIndex, 2, "online rooms should keep the selected stadium");
  assert.equal(roomApi.multiplayer, true);
  assert.equal(roomApi.repeatedPainted, null, "online polling should skip full painted-map payloads when the paint revision is unchanged");
  assert.deepEqual(roomApi.playerIds, ["blue-a", "red-player"], "online rooms should be 1v1 without teammate NPCs");
  assert.equal(roomApi.blueControl, "player2", "online rooms should make the blue main player human-controlled");
  assert.ok(initial.pixel.some((value) => value > 0), "WebGL canvas should render nonblack pixels");
  assert.ok(initial.groundPixel.slice(0, 3).some((value) => value > 20), "mud field should not render as pure black");

  const creativeEntry = await evaluate(page, `(() => {
    const stats = window.__myWorldCupTest.startMode("creative");
    return { mode: stats.mode, modeSelectVisible: window.__myWorldCupTest.modeSelectVisible(), audio: window.__myWorldCupTest.audioStatus() };
  })()`);
  assert.equal(creativeEntry.mode, "creative");
  assert.equal(creativeEntry.modeSelectVisible, false, "entering creative mode should hide the mode selection");
  assert.equal(creativeEntry.audio.hasContext, true, "entering play should create a WebAudio context for sounds");
  assert.ok(creativeEntry.audio.gain >= 0.3, "game audio should use an audible master gain");

  const englishState = await evaluate(page, `window.__myWorldCupTest.setLanguage("en")`);
  assert.equal(englishState.language, "en");
  assert.match(englishState.hud, /Score/);
  assert.match(englishState.hud, /Kick Power/);
  assert.match(englishState.controls, /New stadium/);
  assert.match(englishState.controls, /L kick/);
  const chineseState = await evaluate(page, `window.__myWorldCupTest.setLanguage("zh")`);
  assert.equal(chineseState.language, "zh");
  assert.match(chineseState.hud, /比分/);
  assert.match(chineseState.controls, /左键踢/);

  const thirdAim = await evaluate(page, `window.__myWorldCupTest.setAimPose({ yaw: Math.PI, pitch: -0.18, mode: "third" })`);
  assert.ok(thirdAim.z < 4, "third-person aiming should target forward from the player instead of the camera center");
  await evaluate(page, `window.__myWorldCupTest.setCameraMode("first")`);

  await evaluate(page, `window.__myWorldCupTest.paintDemoTiles()`);
  await sleep(700);
  const demoState = await evaluate(page, `({
    kinds: window.__myWorldCupTest.paintedKinds(),
    rendered: window.__myWorldCupTest.renderedTileCount()
  })`);
  assert.deepEqual([...demoState.kinds].sort(), ["flower", "grass", "line"]);
  assert.ok(demoState.rendered >= 18, "demo should render visible grass, flower, and line trails");

  const stadiumAfterCycle = await evaluate(page, `window.__myWorldCupTest.cycleStadium().id`);
  assert.equal(stadiumAfterCycle, "boston");
  const stadiumVariants = await evaluate(page, `(() => {
    const result = [];
    for (let i = 0; i < 16; i += 1) {
      const theme = window.__myWorldCupTest.cycleStadium();
      result.push([theme.id, window.__myWorldCupTest.venueChildCount(), window.__myWorldCupTest.venueSignature()]);
    }
    return result;
  })()`);
  assert.ok(new Set(stadiumVariants.map((item) => item[1])).size >= 8, "stadium switching should change structural venue geometry, not just color");
  assert.ok(new Set(stadiumVariants.map((item) => item[2])).size >= 12, "stadium switching should replace perimeter trees, lamps, and block decorations");
  const hardDifficulty = await evaluate(page, `(() => {
    for (let i = 0; i < 14; i += 1) window.__myWorldCupTest.cycleStadium();
    return window.__myWorldCupTest.stats().keeperDifficulty.label;
  })()`);
  assert.equal(hardDifficulty, "传奇", "switching to later stadiums should raise goalkeeper difficulty");

  const aimRows = await evaluate(page, `(() => {
    const low = window.__myWorldCupTest.seatTargetFromRay(
      { x: 0, y: 1.78, z: 8 },
      { x: 0, y: 1.38 - 1.78, z: -29.97 - 8 }
    );
    const high = window.__myWorldCupTest.seatTargetFromRay(
      { x: 0, y: 1.78, z: 8 },
      { x: 0, y: 4.46 - 1.78, z: -35.71 - 8 }
    );
    return { low: low.row, high: high.row, lowSide: low.side, highSide: high.side };
  })()`);
  assert.ok(aimRows.low < aimRows.high, "reticle ray should be able to aim at lower and higher seating rows");
  assert.equal(aimRows.lowSide, "north");
  assert.equal(aimRows.highSide, "north");

  await evaluate(page, `window.__myWorldCupTest.throwOutDemo("north", 1, 8)`);
  await evaluate(page, `window.__myWorldCupTest.throwOutDemo("north", 4, -8)`);
  await evaluate(page, `window.__myWorldCupTest.throwOutDemo("east", 6)`);
  await sleep(300);
  const seatState = await evaluate(page, `({
    seats: window.__myWorldCupTest.seatCount(),
    rows: window.__myWorldCupTest.seats().map((seat) => seat.row),
    sides: window.__myWorldCupTest.seats().map((seat) => seat.side),
    yaws: window.__myWorldCupTest.seats().map((seat) => seat.yaw),
    stats: window.__myWorldCupTest.stats()
  })`);
  assert.equal(seatState.seats, 3, "aimed throws should create one generated seat each");
  assert.ok(seatState.rows.includes(6), "generated seats should be able to reach higher rows");
  assert.ok(seatState.sides.includes("east") && seatState.sides.includes("north"), "generated seats should land on different sides");
  assert.ok(seatState.yaws.includes(Math.PI / 2) && seatState.yaws.includes(Math.PI), "generated seats should face the field");

  const tutorialGate = await evaluate(page, `(() => {
    window.__myWorldCupTest.resetTutorialProgress();
    window.__myWorldCupTest.addTutorialProgress("moved", 2);
    const before = window.__myWorldCupTest.tutorial();
    window.__myWorldCupTest.addTutorialProgress("moved", 1);
    const after = window.__myWorldCupTest.tutorial();
    ["painted", "kicked", "scored", "thrownSeat", "recalled"].forEach((key) => window.__myWorldCupTest.addTutorialProgress(key, 3));
    const beforeStadium = window.__myWorldCupTest.tutorial();
    window.__myWorldCupTest.addTutorialProgress("stadiumChanged", 1);
    const afterStadium = window.__myWorldCupTest.tutorial();
    return { before, after, beforeStadium, afterStadium };
  })()`);
  assert.equal(tutorialGate.before.step, 0, "tutorial should not advance before three successful triggers");
  assert.equal(tutorialGate.after.step, 1, "tutorial should advance after the third successful trigger");
  assert.equal(tutorialGate.beforeStadium.step, 5, "stadium switching should be the final tutorial step");
  assert.equal(tutorialGate.afterStadium.step, 6, "the final stadium-switch tutorial should require one successful trigger");

  const effectState = await evaluate(page, `(() => {
    const confetti = window.__myWorldCupTest.forceConfetti();
    const fireworks = window.__myWorldCupTest.forceFireworks("north");
    return { particles: window.__myWorldCupTest.particleCount(), confetti, fireworks, player: window.__myWorldCupTest.state.player };
  })()`);
  assert.ok(effectState.particles > 0, "tutorial and goal celebrations should create visible voxel particles");
  const avgConfettiZ = effectState.confetti.reduce((sum, point) => sum + point.z, 0) / effectState.confetti.length;
  assert.ok(avgConfettiZ < effectState.player.z - 1, "tutorial confetti should appear in front of the first-person player");
  assert.ok(effectState.fireworks.every((point) => point.z < -32 && point.y > 7), "goal fireworks should appear in the sky behind the north goal");

  const firstShot = await page.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: true
  });
  await writeFile(firstPersonScreenshotPath, Buffer.from(firstShot.data, "base64"));

  const resetState = await evaluate(page, `(() => {
    window.__myWorldCupTest.state.player.x = 5;
    window.__myWorldCupTest.state.player.z = -6;
    window.__myWorldCupTest.paintDemoTiles();
    const before = { seats: window.__myWorldCupTest.seatCount(), painted: window.__myWorldCupTest.stats().paintedCount };
    const theme = window.__myWorldCupTest.cycleStadium();
    const after = {
      theme: theme.id,
      seats: window.__myWorldCupTest.seatCount(),
      painted: window.__myWorldCupTest.stats().paintedCount,
      player: { x: window.__myWorldCupTest.state.player.x, z: window.__myWorldCupTest.state.player.z },
      goals: window.__myWorldCupTest.stats().goals
    };
    return { before, after };
  })()`);
  assert.ok(resetState.before.seats > 0 && resetState.before.painted > 0, "reset check should start with seats and painted tiles");
  assert.equal(resetState.after.seats, 0, "changing stadium should clear generated seats");
  assert.equal(resetState.after.painted, 0, "changing stadium should clear field drawings");
  assert.deepEqual(resetState.after.player, { x: 0, z: 8 }, "changing stadium should reset the player spawn");

  const matchEntry = await evaluate(page, `(() => {
    const stats = window.__myWorldCupTest.startMode("match");
    return {
      mode: stats.mode,
      hud: document.querySelector("#hud").innerText,
      controls: document.querySelector("#controls").innerText,
      players: window.__myWorldCupTest.matchPlayers().length,
      match: window.__myWorldCupTest.matchStats(),
      visibility: window.__myWorldCupTest.matchMeshVisibility(),
      clock: document.querySelector("#matchClock").textContent,
      clockDisplay: getComputedStyle(document.querySelector("#matchClock")).display,
      keeperColors: window.__myWorldCupTest.goalkeeperUniformColors(),
      seats: window.__myWorldCupTest.seatCount(),
      clearViolations: window.__myWorldCupTest.goalClearViolations(),
      tutorial: window.__myWorldCupTest.tutorial()
    };
  })()`);
  assert.equal(matchEntry.mode, "match");
  assert.equal(matchEntry.players, 4, "match mode should expose a 2v2 roster");
  assert.equal(matchEntry.seats, 0, "match mode should not carry generated seats from creative mode");
  assert.match(matchEntry.hud, /比赛时间/);
  assert.match(matchEntry.hud, /覆盖面积/);
  assert.match(matchEntry.hud, /强化球/);
  assert.match(matchEntry.tutorial.title, /比赛教学/);
  assert.match(matchEntry.tutorial.title, /1\/3/);
  assert.match(matchEntry.controls, /射门/);
  assert.doesNotMatch(matchEntry.controls, /右键召回/);
  assert.doesNotMatch(matchEntry.controls, /\nR\s/);
  assert.equal(matchEntry.match.scores.red, 0);
  assert.equal(matchEntry.match.scores.blue, 0);
  assert.equal(matchEntry.match.training, true, "match tutorial should start as training before NPCs enter");
  assert.equal(matchEntry.clock, "3:00", "match clock should keep the selected remaining time ready");
  assert.equal(matchEntry.clockDisplay, "none", "match clock should wait until formal immersive match play to avoid tutorial HUD overlap");
  assert.deepEqual(matchEntry.keeperColors, ["#2d65bd", "#d83a3a"], "goalkeeper shirts should match their team colors");
  assert.ok(matchEntry.visibility.every((item) => item.id === "red-player" || item.visible === false), "match training should hide teammate and enemy NPC models");
  assert.equal(matchEntry.clearViolations.length, 0, "stadium theme decorations should avoid the goal and goalkeeper clear zone");
  const performanceSettings = await evaluate(page, `window.__myWorldCupTest.performanceSettings()`);
  assert.ok(performanceSettings.pixelRatio <= 1, "match rendering should cap pixel ratio to reduce GPU load");
  assert.ok(performanceSettings.networkPollInterval <= 100, "multiplayer snapshots should update often enough for smooth interpolation");
  assert.ok(performanceSettings.hudUpdateInterval >= 80, "HUD DOM writes should be throttled instead of running every frame");

  const powerVisual = await evaluate(page, `window.__myWorldCupTest.powerBallVisual()`);
  assert.ok(powerVisual.scale > 1.1, "power ball should be visibly larger than a normal match ball");
  assert.ok(powerVisual.aura >= 8, "power ball should show a voxel aura distinct from the normal ball");
  const matchGoalFeedback = await evaluate(page, `window.__myWorldCupTest.matchGoalFeedbackDemo()`);
  assert.equal(matchGoalFeedback.scoredGoals, 1, "match goal feedback demo should score exactly once");
  assert.ok(matchGoalFeedback.particles > 120, "match goals should spawn visible fireworks behind the goal");
  const formalClock = await evaluate(page, `(() => {
    window.__myWorldCupTest.completeTutorial();
    const rect = document.querySelector("#matchClock").getBoundingClientRect();
    return {
      text: document.querySelector("#matchClock").textContent,
      display: getComputedStyle(document.querySelector("#matchClock")).display,
      left: rect.left,
      right: rect.right,
      top: rect.top
    };
  })()`);
  assert.equal(formalClock.text, "3:00");
  assert.notEqual(formalClock.display, "none", "formal match play should show the remaining time at top center");
  assert.ok(formalClock.left > 560 && formalClock.right < 800 && formalClock.top < 40, "desktop match clock should be centered near the top");

  const matchShot = await evaluate(page, `window.__myWorldCupTest.matchShotDemo({ mode: "third", yaw: Math.PI, pitch: -0.18, power: 0.92 })`);
  assert.equal(matchShot.mode, "third");
  assert.ok(matchShot.target.z < 8, "third-person reticle should aim into the field from the player");
  assert.ok(matchShot.velocity.z < -8, "third-person charged shot should follow the center reticle direction");
  const matchShotImage = await page.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: true
  });
  await writeFile(matchScreenshotPath, Buffer.from(matchShotImage.data, "base64"));

  await evaluate(page, `window.__myWorldCupTest.startMode("match")`);
  await sleep(250);
  const firstPersonMesh = await evaluate(page, `(() => {
    window.__myWorldCupTest.setCameraMode("first");
    return window.__myWorldCupTest.matchMeshVisibility().find((item) => item.id === "red-player");
  })()`);
  assert.equal(firstPersonMesh.visible, false, "first-person match mode should hide the controlled player's own body mesh");
  const lockedStadium = await evaluate(page, `(() => {
    const before = window.__myWorldCupTest.stats().stadium.id;
    const theme = window.__myWorldCupTest.cycleStadium();
    return { before, after: window.__myWorldCupTest.stats().stadium.id, returned: theme.id };
  })()`);
  assert.equal(lockedStadium.after, lockedStadium.before, "match stadium should be locked after the match starts");

  const menuReturn = await evaluate(page, `(() => {
    const before = window.__myWorldCupTest.matchStats().timeLeft;
    const leave = window.__myWorldCupTest.leaveMenu();
    return { before, leave };
  })()`);
  assert.equal(menuReturn.leave.modeSelectVisible, true, "pausing should return to the mode selection surface");
  assert.equal(menuReturn.leave.playStarted, true, "pausing should preserve the active match session");
  await sleep(300);
  const resumeState = await evaluate(page, `(() => {
    const pausedTime = window.__myWorldCupTest.matchStats().timeLeft;
    const resumed = window.__myWorldCupTest.resume();
    return { pausedTime, resumedTime: window.__myWorldCupTest.matchStats().timeLeft, resumed };
  })()`);
  assert.ok(Math.abs(resumeState.pausedTime - menuReturn.before) < 0.08, "match timer should pause while the menu is open");
  assert.equal(resumeState.resumed.entered, true, "resuming should re-enter without resetting the match");
  await evaluate(page, `window.__myWorldCupTest.leaveMenu()`);

  await page.send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true
  });
  await sleep(250);
  const mobileBeforeEnter = await evaluate(page, `(() => {
    const lockRect = document.querySelector("#lockButton").getBoundingClientRect();
    const modeRect = document.querySelector("#modeSelect").getBoundingClientRect();
    return {
      modeSelectVisible: window.__myWorldCupTest.modeSelectVisible(),
      lockHidden: document.querySelector("#lockButton").classList.contains("hidden"),
      touchDisplay: getComputedStyle(document.querySelector("#touchControls")).display,
      lockRect: { left: lockRect.left, top: lockRect.top, right: lockRect.right, bottom: lockRect.bottom },
      modeRect: { left: modeRect.left, top: modeRect.top, right: modeRect.right, bottom: modeRect.bottom }
    };
  })()`);
  assert.equal(mobileBeforeEnter.modeSelectVisible, true, "paused active matches should expose mode selection on mobile");
  assert.equal(mobileBeforeEnter.lockHidden, false, "mobile should show the enter-stadium button before play starts");
  assert.equal(mobileBeforeEnter.touchDisplay, "none", "mobile touch controls should not cover the enter button before entering");
  assert.ok(mobileBeforeEnter.lockRect.left >= 0 && mobileBeforeEnter.lockRect.top >= 0 && mobileBeforeEnter.lockRect.right <= 390 && mobileBeforeEnter.lockRect.bottom <= 844, "mobile enter button should fit inside the viewport");
  const touchStickState = await evaluate(page, `(() => {
    window.__myWorldCupTest.startMode("match");
    const stick = document.querySelector("#touchStick");
    const rect = stick.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    stick.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 77, pointerType: "touch", clientX: centerX, clientY: centerY, bubbles: true }));
    stick.dispatchEvent(new PointerEvent("pointermove", { pointerId: 77, pointerType: "touch", clientX: centerX + rect.width * 0.3, clientY: centerY - rect.height * 0.3, bubbles: true }));
    const active = window.__myWorldCupTest.touchState();
    stick.dispatchEvent(new PointerEvent("pointerup", { pointerId: 77, pointerType: "touch", clientX: centerX, clientY: centerY, bubbles: true }));
    const reset = window.__myWorldCupTest.touchState();
    return { active, reset };
  })()`);
  assert.equal(touchStickState.active.forward, true, "dragging the mobile joystick upward should move forward");
  assert.equal(touchStickState.active.right, true, "dragging the mobile joystick right should move right");
  assert.equal(touchStickState.reset.forward, false, "releasing the mobile joystick should reset forward movement");
  assert.equal(touchStickState.reset.right, false, "releasing the mobile joystick should reset right movement");
  const mobileLook = await evaluate(page, `(() => {
    const canvas = document.querySelector("#gameCanvas");
    const before = window.__myWorldCupTest.controlState();
    canvas.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 91, pointerType: "touch", clientX: 320, clientY: 420, bubbles: true }));
    canvas.dispatchEvent(new PointerEvent("pointermove", { pointerId: 91, pointerType: "touch", clientX: 260, clientY: 390, bubbles: true }));
    canvas.dispatchEvent(new PointerEvent("pointerup", { pointerId: 91, pointerType: "touch", clientX: 260, clientY: 390, bubbles: true }));
    const after = window.__myWorldCupTest.controlState();
    return { before, after };
  })()`);
  assert.notEqual(mobileLook.before.yaw, mobileLook.after.yaw, "dragging the right half of the mobile screen should turn the camera");
  const mobileShoot = await evaluate(page, `(() => {
    window.__myWorldCupTest.startMode("match");
    const button = document.querySelector("#touchThrow");
    button.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 92, pointerType: "touch", clientX: 330, clientY: 704, bubbles: true }));
    button.dispatchEvent(new PointerEvent("pointerup", { pointerId: 92, pointerType: "touch", clientX: 330, clientY: 704, bubbles: true }));
    return true;
  })()`);
  assert.equal(mobileShoot, true);
  await sleep(350);
  const mobileBallSpeed = await evaluate(page, `Math.hypot(window.__myWorldCupTest.state.ball.vx, window.__myWorldCupTest.state.ball.vz)`);
  assert.ok(mobileBallSpeed > 1, "mobile shoot button should launch the ball in match mode");
  const mobileState = await evaluate(page, `(() => {
    window.__myWorldCupTest.startMode("match");
    window.__myWorldCupTest.completeTutorial();
    const selectors = ["#hud", "#touchControls", "#reticle", "#matchClock"];
    const rects = selectors.map((selector) => {
      const rect = document.querySelector(selector).getBoundingClientRect();
      return { selector, left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
    });
    return {
      immersive: window.__myWorldCupTest.isImmersive(),
      hud: document.querySelector("#hud").innerText,
      tutorialDisplay: getComputedStyle(document.querySelector("#tutorial")).display,
      controlsDisplay: getComputedStyle(document.querySelector("#controls")).display,
      touchDisplay: getComputedStyle(document.querySelector("#touchControls")).display,
      rects
    };
  })()`);
  assert.equal(mobileState.immersive, true, "completed match tutorial should enter the same immersive HUD as creative mode");
  assert.doesNotMatch(mobileState.hud, /比赛时间|Time|覆盖面积|Area/);
  assert.match(mobileState.hud, /体力|Stamina/);
  assert.equal(mobileState.tutorialDisplay, "none");
  assert.equal(mobileState.controlsDisplay, "none");
  assert.equal(mobileState.touchDisplay, "flex");
  for (const rect of mobileState.rects) {
    assert.ok(rect.left >= 0 && rect.top >= 0 && rect.right <= 390 && rect.bottom <= 844, `${rect.selector} should fit inside the mobile viewport`);
  }
  const mobileHud = mobileState.rects.find((rect) => rect.selector === "#hud");
  const mobileClock = mobileState.rects.find((rect) => rect.selector === "#matchClock");
  const overlaps = !(mobileHud.right <= mobileClock.left || mobileClock.right <= mobileHud.left || mobileHud.bottom <= mobileClock.top || mobileClock.bottom <= mobileHud.top);
  assert.equal(overlaps, false, "mobile match clock should not overlap the compact HUD");
  const mobileShot = await page.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: true
  });
  await writeFile(mobileScreenshotPath, Buffer.from(mobileShot.data, "base64"));

  await page.send("Emulation.setDeviceMetricsOverride", {
    width: 1360,
    height: 860,
    deviceScaleFactor: 1,
    mobile: false
  });
  await sleep(250);
  await evaluate(page, `window.__myWorldCupTest.startMode("creative")`);

  await page.send("Input.dispatchKeyEvent", { type: "keyDown", code: "KeyW", key: "w" });
  await sleep(700);
  await page.send("Input.dispatchKeyEvent", { type: "keyUp", code: "KeyW", key: "w" });
  await evaluate(page, `window.__myWorldCupTest.setCameraMode("third")`);
  const scoredBall = await evaluate(page, `window.__myWorldCupTest.scoreGoalDemo().id`);
  await page.send("Input.dispatchKeyEvent", { type: "keyDown", code: "Space", key: " " });
  await sleep(450);
  await page.send("Input.dispatchKeyEvent", { type: "keyUp", code: "Space", key: " " });
  await sleep(600);

  const afterInput = await evaluate(page, `({
    stats: window.__myWorldCupTest.stats(),
    rendered: window.__myWorldCupTest.renderedTileCount(),
    cameraMode: window.__myWorldCupTest.cameraMode(),
    playerZ: window.__myWorldCupTest.state.player.z,
    ballSpeed: Math.hypot(window.__myWorldCupTest.state.ball.vx, window.__myWorldCupTest.state.ball.vz)
  })`);
  assert.equal(scoredBall, "flower");
  assert.equal(afterInput.stats.ball.id, "flower");
  assert.equal(afterInput.cameraMode, "third");
  assert.ok(afterInput.stats.paintedCount > 0, "controlled ball should paint the field");
  assert.ok(afterInput.rendered > 0, "painted tiles should render");
  assert.ok(afterInput.playerZ < 8, "W key should move player");
  assert.ok(afterInput.ballSpeed >= 0);

  const screenshot = await page.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: true
  });
  await writeFile(screenshotPath, Buffer.from(screenshot.data, "base64"));
  await writeFile(thirdPersonScreenshotPath, Buffer.from(screenshot.data, "base64"));
  page.socket.close();

  console.log("browser check passed: page, WebGL render, HUD, movement, goal ball switch, aimed seats, painting");
  console.log(`screenshot: ${screenshotPath.pathname}`);
  console.log(`first-person screenshot: ${firstPersonScreenshotPath.pathname}`);
  console.log(`third-person screenshot: ${thirdPersonScreenshotPath.pathname}`);
  console.log(`match screenshot: ${matchScreenshotPath.pathname}`);
  console.log(`mobile screenshot: ${mobileScreenshotPath.pathname}`);
} finally {
  chrome.kill("SIGTERM");
  server.kill("SIGTERM");
  await sleep(600);
  await rm(userDataDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 }).catch(() => {});
}
