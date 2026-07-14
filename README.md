# 我的世界杯 / My World Cup

[中文](#中文) | [English](#english) | [60 秒双语宣传片 / 60s bilingual trailer](https://github.com/femnn/my-world-cup/releases/download/v0.6.4/my-world-cup-gameplay-promo-60s.mp4)

![我的世界杯宣传片封面 / My World Cup trailer cover](media/my-world-cup-promo-cover.png)

## 中文

《我的世界杯》是一款使用 Three.js 制作的原创体素风足球游戏。它不只比较进球：玩家会用足球在泥地上绘制草、花、白线或队伍颜色，并在不同球场中进行自由创造、单人比赛和双人联机对战。

### 核心玩法

- **自由创造**：带球绘制草、花和白线；把球投向看台，在落点生成不同颜色的座椅。
- **比赛模式**：红蓝双方抢球涂地，比赛结束时先比较覆盖面积，面积相同才比较进球数。
- **强化足球**：进球后获得 30 秒强化状态，可以把对方区域覆盖为己方颜色；被对方抢走后立即失效。
- **双人联机**：创建房间并复制邀请链接，两台电脑或手机分别加入红队、蓝队进行 1v1 对战。
- **多球场与双语 UI**：可选择不同体素球场，并在游戏内切换中文和英文。

### 启动

需要 Node.js 18 或更高版本。

```bash
npm install
npm start
```

浏览器打开 `http://127.0.0.1:56230/`。手机联机时，让设备连接同一局域网，并打开启动日志显示的 LAN 地址。

> GitHub Pages 只能托管静态文件，不能运行联机房间服务器。双人联机需要保持 `node server.js` 或 `npm start` 运行，或把 Node 服务部署到支持常驻进程的平台。

### 操作

| 操作 | 键盘与鼠标 | 手机 |
| --- | --- | --- |
| 移动 | `WASD` | 左侧摇杆 |
| 视角与瞄准 | 鼠标 | 右半屏滑动 |
| 冲刺 | `Shift` | 冲刺按钮 |
| 短踢/传球 | `Space` 或鼠标左键 | 踢球按钮 |
| 蓄力射门/投球 | `Q` | 射门按钮 |
| 切换视角 | `V` | 视角按钮 |

### 验证

```bash
npm run check
npm run build
npm run browser-check
```

## English

**My World Cup** is an original voxel-style football game built with Three.js. Goals are only part of the match: the ball paints grass, flowers, field lines, or team colors across the mud pitch. Players can create freely, face computer opponents, or compete online from desktop and mobile devices.

### Game modes

- **Creative mode**: Dribble to draw grass, flowers, and white lines. Throw balls into the stands to create colored seats at their landing positions.
- **Match mode**: Red and blue compete to paint more of the pitch. Covered area decides the winner; goals are used only as a tiebreaker.
- **Power ball**: Scoring grants a 30-second powered ball that can repaint enemy territory. It returns to normal immediately if stolen.
- **Online 1v1**: Create a room, share one invite link, then join as the red or blue player from a computer or phone.
- **Stadiums and bilingual UI**: Choose from multiple voxel stadium themes and switch between Chinese and English in game.

### Run locally

Node.js 18 or newer is required.

```bash
npm install
npm start
```

Open `http://127.0.0.1:56230/`. For phone play, connect both devices to the same local network and open the LAN URL printed by the server.

> GitHub Pages cannot run the multiplayer room server. Online matches require `node server.js` or `npm start` to stay active, or the Node service must be deployed to a host that supports persistent server processes.

### Controls

| Action | Keyboard and mouse | Mobile |
| --- | --- | --- |
| Move | `WASD` | Left joystick |
| Look and aim | Mouse | Swipe the right side |
| Sprint | `Shift` | Sprint button |
| Short kick/pass | `Space` or left click | Kick button |
| Charged shot/throw | `Q` | Shoot button |
| Switch camera | `V` | Camera button |

### Validation

```bash
npm run check
npm run build
npm run browser-check
```

Current release details are recorded in [`VERSION.json`](VERSION.json).
