# dumb clap

**[在线试玩](https://xiangruim0925-gif.github.io/dumb-clap/)** · [下载单文件版](https://github.com/xiangruim0925-gif/dumb-clap/raw/refs/heads/main/dumb%20clap.html) · [看 32 秒双人实战](docs/dumb-clap.mp4)

小时候拍两下手再出招的游戏，搬到了电脑上。前两拍选招，第三拍同时亮招。可以和电脑对战，也可以两个人共用一台电脑，暂不支持远程联机。

想离线玩，下载 `dumb clap.html` 后用 Chrome 或 Edge 打开即可。

![dumb clap 主菜单](docs/menu.png)

## 第一局怎么玩

按空格开始。先按 A 蓄能，等两次拍手提示过去，第三拍双方一起行动。下一轮试着按 D 攻击。每轮前两拍都能改主意，最后一次有效选择生效。出招动画期间可以提前选下一招。

| 蓝方 | 红方 | 招式 | 效果 |
| --- | --- | --- | --- |
| A | H | 蓄能 | 能量加 1，可以一直攒。被击中时也能攒到。 |
| S | J | 防御 | 挡住普通攻击，可连续使用。 |
| D | K | 攻击 | 消耗 1 点能量，打中对手扣 1 点生命。 |
| F | L | 破防 | 消耗 3 点能量，胜过防御和普通攻击，打中扣 1 点生命。 |

每人开局 3 点生命、0 点能量。双方同级攻击会抵消，能量照扣。没人按键时双方自动蓄能。血条下的数字是能量总数，三小格亮满表示可以破防。

按 Esc 或空格暂停，按 M 切换声音。点齿轮可切换拍手、钟声或仅画面，可调节拍速度、音量和画面晃动。选慢速时每拍 1.1 秒，标准每拍 0.85 秒，快速每拍 0.6 秒。

两名选手的招式和数值完全相同。电脑会根据已经公开的状态和之前的出招提前决定动作。双人模式建议使用键盘，避免鼠标移动暴露选择。

## 继续修改

[查看原型美术与生成提示词](docs/art.md)

日常试玩只需要单文件版。修改源文件后，先直接打开 [index.html](index.html) 检查效果。正式打包时，在项目目录里运行 `node scripts/build.cjs`，会重建单文件版。打包用到 Node.js，玩游戏无需安装。

- [src/duel.js](src/duel.js) 管理出招判定、生命、能量和电脑选择。
- [src/game.js](src/game.js) 管理节拍、输入、菜单和暂停。
- [src/arena.js](src/arena.js) 绘制 2D 角色分帧、粒子、护盾和冲击。
- [src/audio.js](src/audio.js) 合成拍手、钟声与战斗音效。
- [src/style.css](src/style.css) 与 [src/panels.css](src/panels.css) 控制界面、血条和不同屏幕的布局。

运行 `node --test tests/duel.test.js` 可验证 16 种招式组合、蓄能、连续防御和电脑选择。安装了 Playwright 和 Chrome 的开发环境，还可运行 `node tests/browser.cjs "dumb clap.html"` 验证离线版完整流程。
