# 螳螂战士与双镰

螳螂战士的造型取自欧洲奇幻世界的林地骑士。翅鞘收拢在背部，金边肩甲下垂着深青色战袍。两条镰臂合拢时聚起绿光，发动破防时挥出交叉的弧光。

三张素材均由内置图像生成工具 ImageGen 生成，尺寸为 1254 × 1254。背面动作以正面图为参考，供左下角的玩家使用。

| 文件 | 用途 |
| --- | --- |
| [mantis.png](../assets/mantis.png) | 选人立绘、头像和右上角对手的战斗动作 |
| [mantis-back.png](../assets/mantis-back.png) | 左下角的背面战斗动作 |
| [mantis-art.png](../assets/mantis-art.png) | 双镰特性与螳螂的破防按钮 |

两张动作图的上排分别是待机、合掌蓄能，下排是防御、攻击。[场景绘制](../src/arena.js)负责取帧、落脚位置与双镰弧光，[音效](../src/audio.js)同步合成两声挥击。可在[实战录像](https://xiangruim0925-gif.github.io/dumb-clap/docs/mantis.mp4)中查看。

## 生成提示词

### mantis.png

```text
Use case: stylized-concept. Asset type: a production animation atlas for a side-versus Western fantasy video game. SQUARE CANVAS. TWO ROWS AND TWO COLUMNS. Precisely FOUR complete, separated illustrations of the same original character. The body and all tips fit ENTIRELY in each square quadrant. Small clean transparent gap around each pose, no cropped limbs or overlaps between illustrations. Genuine transparent alpha background. No background color, no grid, no lines, no shadow or floor, no text. No particles outside of character.
Subject: The Emerald Mantis Knight, a legendary bipedal PRAYING MANTIS warrior from an enchanted medieval European forest court. An insect with a clearly readable, fierce triangular lime-green mantis face, glowing golden compound eyes on either side, dark green mandibles, two short swept backward antennae. Raised, proud and agile. A very distinctive strong V-shaped heroic silhouette. Exactly two powerful digitigrade segmented hind legs ending in sharp dark splayed insect feet, and two enormous curved blade-like green mantis forelimbs with ivory luminous edges and small natural serrations, folded like real praying mantis arms. These are its natural limbs. His sculptural emerald-green hard chitin carapace is complemented by dark gunmetal gothic fluted knight's armor with warm antique gold filigree, pointed pauldrons, polished breastplate with amber jewel, and a torn deep teal split cloth tabard. Layered closed leaf-like green wing covers close down the back, no spread wings. Noble, dangerous, exceptionally athletic. Non-human creature, no human hands. Not a robot. No separate weapons. European dark fantasy, no Asian influences.
Style: ultra polished 3D stylized Western high fantasy arena game's hero render, painterly textures, beautiful sculpted chunky planes, energetic exaggerated silhouette clear at small scale, dramatic ambient occlusion, sharp warm sunlight on the left and ice blue rim lighting on the right. Lustrous, richly saturated malachite and lime-green, deep blue green shadows, crisp gold details, very strong visual appeal.
All four poses: same creature design and color, same scale, FRONT three-quarter view, torso facing us and towards the LEFT of frame. Face and eyes aim to the lower LEFT, as the enemy on the upper right of the battlefield. No rear views. Full character in every quadrant.
TOP LEFT: Neutral idle hero pose. Both feet spread apart in a wide athletic stance, forelimbs held folded to either side of chest, visibly GRAND CURVED MANTIS BLADES, poised to strike, face completely visible.
TOP RIGHT: Gathering power, both raised forelimbs touching together in front of the torso around a small brilliant glowing emerald orb of energy, leaning forward slightly.
BOTTOM LEFT: Block. In defensive crouch, two long armored mantis forearms cross diagonally forming an X in front as a shield, protective braced stance.
BOTTOM RIGHT: Attack. Dramatic dynamic forward lunge toward the lower LEFT, one arched mantis forelimb extended forward in a sweeping slash, rear leg stretched back, edge of claw glinting. No separate slash effects or ground shadows.
FOUR isolated full-body illustrations evenly spaced 2 by 2. Transparent canvas.
```

### mantis-back.png

```text
Use case: precise-object-edit. Redraw the exact same fantasy game hero sprite sheet in the supplied image but CHANGE THE CAMERA ANGLE FOR ALL FOUR POSES to a REAR 3/4 view. This is the playable character in the LOWER LEFT foreground seen from BEHIND, looking towards an opponent at UPPER RIGHT. The Emerald Mantis Knight faces RIGHT AWAY from us in every pose. We see its back, a side silhouette and just a glimpse of its profile. Slightly raised camera 15 degrees, 50 degrees around from directly behind character, line of action toward upper right. NO front-facing drawings. Keep exactly the same character design, style, colors, ornament, lighting and rendering quality. Distinct green praying mantis head with antennae, one golden eye in profile, matching pointed blackened steel pauldrons with a gold trim, segmented shoulder armor, overlapping emerald green veined insect wings like a cape on its back, deep teal cloth under the armor, two large chartreuse-gold serrated praying mantis forelimbs, armored reverse-kneed legs with clawed toes. Detailed sharp handpainted western high fantasy game art. Each of the four poses MUST be isolated cutouts on a completely transparent alpha background. Square 2 rows 2 columns, four individual non-overlapping full body illustrations with transparent padding between. Maintain a clear empty gutter down the middle and across the middle. No text or shadows or grid lines. Top left neutral mantis poised wide stance, both sickle arms ready to attack. Top right clapping forelimbs around a small glowing emerald green orb in front of the chest to the right. Bottom left guarding raised crossed forearms braced low, crouching down. Bottom right dramatic forward lunging sweeping slash extending one curved mantis forearm towards RIGHT. All facing AWAY and RIGHT, no clipping of tips or feet. True transparent canvas.
```

### mantis-art.png

```text
Use case: stylized-concept. A square fantasy video game ability icon, western epic fantasy style. A single iconic luminous X made from two long, sharp curved EMERALD MANTIS forelimb slashes splitting a cracked DARK STEEL shield in two down the middle, a burst of sparks. Ivory white-green edges, streaks of brilliant electric lime-green energy, gold glints around the impact, dark emerald forest-green and teal edges and corners. One very bold and simple focal emblem filling the entire square. Beautifully stylized 3D illustrated highlights on angular planes, dramatic deep shadows, saturated, readable at 64 pixels, high contrast, crisp and painterly. Graphic chunky shapes. Perfectly square full bleed art, radiant center, no text, no UI, no creatures, no background scenery, no frames, no borders.
```
