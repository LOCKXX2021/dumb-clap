# dumb clap

**[在线试玩](https://xiangruim0925-gif.github.io/dumb-clap/)** · [下载单文件版](https://github.com/xiangruim0925-gif/dumb-clap/raw/refs/heads/main/dumb%20clap.html) · [观看 22 秒英雄对战](https://xiangruim0925-gif.github.io/dumb-clap/docs/heroes.mp4)

把小时候拍两下手再出招的游戏搬到了电脑上。前两拍选招，第三拍同时亮招。可以和电脑对战，也可以两个人共用一台电脑。暂不支持远程联机。

![蜂王向熊战士发射蜂刺](docs/duel.png)

## 选择英雄

主菜单左右两边都有「换英雄」按钮。可以换自己的英雄，也可以指定电脑的英雄。开局每人 3 点生命，能量为 0。

**蜂王**每局额外获得两次蜂刺，开局就能用。每次消耗一枚蜂刺，不扣能量。蜂刺与普通攻击同级。如果两次蜂刺都被对方用防御挡住，蜂王会中毒身亡。中间穿插其他招式不重置格挡记录。蜂刺与攻击对消、输给强攻或被破防压制都不算被挡。

**熊战士**在同级攻击对撞时发动强攻，扣对手 1 点生命。普攻对蜂刺、普攻对普攻、破防对破防都能触发。强攻无法让普攻击败破防。两只熊的同级攻击互相抵消。

## 怎么玩

按空格开始。前两拍可以改选，最后一次有效选择生效。未选招时自动蓄能。出招动画期间可以提前选下一招。

| 蓝方 | 红方 | 招式 | 效果 |
| --- | --- | --- | --- |
| A | H | 蓄能 | 能量加 1，可无限积攒。被击中也能蓄能。 |
| S | J | 防御 | 挡住普攻和蜂刺，可连续使用。 |
| D | K | 攻击 | 消耗 1 点能量，命中扣 1 点生命。 |
| F | L | 破防 | 消耗 3 点能量，压过防御、攻击和蜂刺，命中扣 1 点生命。 |
| Q | U | 蜂刺 | 仅蜂王可用，每局两次，威力与普攻相同。 |

同级攻击通常会互相抵消，能量和蜂刺次数照扣。血条下的数字是能量总数，三小格亮满表示可以破防。电脑会在第一拍前根据公开状态和历史招式做出选择。

按 Esc 或空格暂停，按 M 切换声音。齿轮菜单可以切换拍手、钟声或仅画面，也可以调速度、音量和画面晃动。想离线玩，下载 `dumb clap.html` 后用 Chrome 或 Edge 打开即可。

![选人画面](docs/heroes.png)

## 继续修改

- [src/duel.js](src/duel.js) 管理两位英雄、技能、胜负判定和电脑策略。
- [src/game.js](src/game.js) 管理选人、节拍、输入、暂停和结算。
- [src/arena.js](src/arena.js) 绘制正背面动作、粒子、护盾、蜂刺和反噬。
- [src/audio.js](src/audio.js) 合成拍手、钟声与战斗音效。
- [src/style.css](src/style.css) 和 [src/panels.css](src/panels.css) 控制界面与不同屏幕的布局。
- [美术素材与提示词](docs/heroes.md) 记录场地、角色和技能图标的制作方式。

修改源文件后直接打开 [index.html](index.html) 检查效果。运行 `node scripts/build.cjs` 重建单文件版。打包用到 Node.js，玩游戏无需安装。

运行 `node --test tests/duel.test.js tests/heroes.test.js` 检查对战规则。装有 Playwright 和 Chrome 时，可运行 `node tests/browser.cjs "dumb clap.html"` 检查离线版完整流程。

[下载最初的无英雄版本](https://github.com/xiangruim0925-gif/dumb-clap/raw/11407de1b41583740aa793c4e6abff7c2b1826c2/dumb%20clap.html)
