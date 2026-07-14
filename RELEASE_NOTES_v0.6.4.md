# v0.6.4 - 联机流畅版 / Multiplayer Smoothness Release

## 中文

- 发布完整 Three.js 体素足球游戏源码和可直接运行的 `dist/`。
- 包含自由创造、单人比赛和双人 1v1 联机模式。
- 联机玩家、足球和守门员采用平滑过渡，减少网络快照造成的位置跳动。
- 联机操作会保留到成功发送，避免踢球和射门事件丢失。
- 降低比赛模式渲染开销，并减少每帧 DOM、材质和相机重复更新。
- Release 附带 60 秒中英双语玩法宣传片。

## English

- Publishes the complete Three.js voxel football game source and ready-to-serve `dist/` build.
- Includes Creative, single-player Match, and online 1v1 modes.
- Smooths networked players, the ball, and goalkeepers between server snapshots.
- Queues kick and shot actions until they are sent, preventing lost input events.
- Reduces match rendering cost and avoids redundant per-frame DOM, material, and camera updates.
- Includes a 60-second bilingual gameplay trailer as a release asset.

## Verification / 验证

- `npm run check`
- `npm run build`
- `npm run browser-check`
- Two-client room stress test: 50 cycles, `p95 4.2ms`, median incremental snapshot about `2KB` on the local server.
