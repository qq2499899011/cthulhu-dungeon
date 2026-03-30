# 深渊之下 (Beneath The Abyss)

一款基于 Web 技术的克苏鲁题材第一人称回合制地牢探索游戏，灵感来源于魔法门系列 (Might & Magic I-V)。

## 游戏截图

> *（待补充）*

---

## 玩法说明

### 核心玩法

你是一名调查员，深入一座被遗忘的地下城。在黑暗的走廊中探索，与克苏鲁神话中的恐怖生物战斗，并努力保持自己的理智。你的目标是找到通往更深层的阶梯。

### 操作方式

| 按键 | 功能 |
|------|------|
| `W` / `↑` | 向前移动一格 |
| `S` / `↓` | 向后移动一格 |
| `A` / `←` | 左转 90° |
| `D` / `→` | 右转 90° |
| `Q` | 向左平移一格 |
| `E` | 向右平移一格 |

### 核心系统

- **HP (生命值)**: 在战斗中受到伤害会降低，归零则死亡
- **SAN (理智值)**: 遭遇怪物或触发神秘事件时降低。归零后角色陷入疯狂，游戏结束
- **回合制战斗**: 遭遇敌人后进入战斗，可选择 攻击 / 防御 / 逃跑
- **等级系统**: 击败敌人获取经验值，升级后属性全面提升
- **迷雾探索**: 小地图仅显示已探索区域，需要逐步揭开地牢全貌

### 敌人一览

| 敌人 | 特点 |
|------|------|
| 深潜者 (Deep One) | 基础近战敌人，较常见 |
| 夜魇 (Nightgaunt) | 攻击力高但防御低 |
| 星之眷族 (Star Spawn) | 强力敌人，大幅降低 SAN |
| 修格斯 (Shoggoth) | Boss 级敌人，高攻高防 |

### 胜利 / 失败条件

- **通关**: 在地牢中找到发光的阶梯标记并踏上
- **死亡**: HP 降至 0
- **疯狂**: SAN 降至 0

---

## 快速开始

### 环境要求

- 现代浏览器 (Chrome 89+ / Edge 89+ / Firefox 108+ / Safari 16.4+)
- 本地 HTTP 服务器 (ES Modules 不支持 `file://` 协议)

### 运行步骤

```bash
# 克隆仓库
git clone https://github.com/qq2499899011/cthulhu-dungeon.git
cd cthulhu-dungeon

# 方式 1: npx serve (需要 Node.js)
npx serve . -p 3000

# 方式 2: Python 内置服务器
python -m http.server 3000

# 方式 3: VS Code Live Server 插件
# 右键 index.html -> Open with Live Server
```

然后在浏览器中打开 `http://localhost:3000`。

---

## 项目架构

### 技术栈

| 类别 | 技术 |
|------|------|
| 3D 渲染 | Three.js r160 (低多边形风格) |
| 语言 | 原生 JavaScript (ES Modules) |
| UI | HTML/CSS 覆盖层叠加在 Canvas 上 |
| 构建 | 无需构建工具，浏览器直接加载 |

### 目录结构

```
cthulhu-dungeon/
├── index.html                  # 入口页面，包含所有 UI 骨架
├── css/
│   └── style.css               # 全局样式 (HUD / 战斗面板 / 标题屏 / 特效)
├── js/
│   ├── main.js                 # 入口：Game 类，游戏主循环，状态协调
│   ├── lib/
│   │   └── three.module.js     # Three.js 本地副本 (避免 CDN 依赖)
│   ├── core/
│   │   ├── game.js             # 游戏状态枚举 + 全局常量 (CELL_SIZE 等)
│   │   └── input.js            # 键盘输入管理器 (按下/按住检测)
│   ├── world/
│   │   ├── dungeon.js          # 地牢地图: 20×20 二维数组 + 瓦片类型定义
│   │   ├── renderer.js         # Three.js 场景/相机/光照/雾效管理
│   │   └── dungeonBuilder.js   # 将 2D 地图数据转为 3D 几何体 (墙/地/顶/门/标记)
│   ├── entities/
│   │   ├── player.js           # 玩家实体: 属性 / 位置 / 朝向 / 方向向量表
│   │   ├── enemy.js            # 敌人数据定义 + 程序化 3D 模型工厂
│   │   └── npc.js              # NPC 同伴 (预留接口)
│   ├── systems/
│   │   ├── movement.js         # 网格移动系统: 碰撞检测 + 平滑插值动画
│   │   ├── encounter.js        # 随机遭遇判定 (步数累积概率)
│   │   └── combat.js           # 回合制战斗引擎: 伤害/防御/逃跑/升级
│   └── ui/
│       ├── hud.js              # 探索 HUD: HP/SAN 条 + 小地图 + SAN 视觉特效
│       ├── combatUI.js         # 战斗界面: 操作按钮 + 敌人信息 + 战斗日志
│       └── messageLog.js       # 消息日志面板
└── README.md
```

### 核心架构

```
main.js (Game 类)
  ├── 状态机: TITLE → EXPLORE → COMBAT → GAMEOVER/VICTORY
  ├── 游戏主循环: requestAnimationFrame
  │     ├── 输入处理 (InputManager)
  │     ├── 状态更新 (探索移动 / 战斗回合)
  │     ├── 相机更新 (Renderer.updateCamera)
  │     └── 渲染 (Renderer.render)
  │
  ├── 探索流程:
  │     InputManager → MovementSystem.tryMove()
  │       → 碰撞检测 (Dungeon.isWalkable)
  │       → 平滑动画 (lerp + smoothstep)
  │       → 步完成回调:
  │           ├── 检查阶梯 → 胜利
  │           ├── 检查事件 → SAN 损失
  │           └── 遭遇判定 → 进入战斗
  │
  └── 战斗流程:
        CombatUI.onAction → CombatSystem.playerAction()
          → 伤害计算 (baseDamage + STR/3 - defense ± random)
          → 敌人回合 (setTimeout 600ms)
          → 结果判定: 胜利(经验) / 死亡 / 继续
```

### 关键设计决策

| 决策 | 说明 |
|------|------|
| 网格移动 | 玩家严格对齐到格子中心，每次移动一格，配合 smoothstep 插值动画 |
| 坐标系 | `map[z][x]` 映射，CELL_SIZE=3 单位/格，摄像机高度 1.5 |
| 方向系统 | 0=北(-Z) 1=东(+X) 2=南(+Z) 3=西(-X)，累积角度避免绕卷问题 |
| 光照 | 暖色点光(火把) + 冷色辅助光 + 低环境光，FogExp2 限制视距 |
| 战斗敌人 | 程序化几何体生成，无需外部模型资源 |
| UI 分层 | HTML/CSS 叠加在 Three.js Canvas 上，z-index 分层管理 |

### 扩展方向

- [ ] 程序化地牢生成 (BSP / 随机房间连接)
- [ ] NPC 同伴招募系统
- [ ] 物品与装备系统
- [ ] 法术系统 (INT 属性关联)
- [ ] 多层地牢 + 存档系统
- [ ] 音效与背景音乐
- [ ] 更多敌人类型与 Boss 战

---

## 许可证

MIT
