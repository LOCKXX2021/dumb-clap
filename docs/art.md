# dumb clap 美术素材

这一版用内置图像生成工具（ImageGen）制作了下列五张原创 PNG。人物、游戏标志使用透明背景。角色图和技能图按格子取用，原图保留在 assets 文件夹。

| 内容 | 项目路径 | 像素尺寸 | 画面用途 |
| --- | --- | --- | --- |
| 日光港 | [assets/arena.png](../assets/arena.png) | 1672 × 941 | 横版画面中，擂台从画面高度约 69% 处开始 |
| 蓝方 | [assets/blue.png](../assets/blue.png) | 1536 × 1024 | 从左往右出招 |
| 红方 | [assets/red.png](../assets/red.png) | 1536 × 1024 | 从右往左出招 |
| 标志 | [assets/logo.png](../assets/logo.png) | 1536 × 1024 | 主菜单标题和标签页图标 |
| 招式 | [assets/moves.png](../assets/moves.png) | 1254 × 1254 | 上排为蓄能和防御，下排为攻击和破防 |

两张人物图各有两排动作。上排是待机、拍掌、受击，下排是蓄能、防御、出拳。更换人物时，在 `src/arena.js` 开头的 `POSES` 里核对每个动作的边界、水平中心和脚底位置，再检查 `src/style.css` 中的头像裁切。红方防御的靴子与出拳的手在不同高度共用几列像素，绘制时单独处理了这处边缘。

## 最终生成提示词

以下是实际使用的五份英文提示词，便于继续迭代。

### 日光港场地 · arena.png

```text
Use case: stylized-concept. Create a spectacular 16:9 widescreen environmental background for an original Western futuristic hero shooter fighting game. A sun-drenched futuristic rooftop sports arena during a festival overlooking a vibrant bright blue Mediterranean bay city of tomorrow, with a sweeping curved white maglev bridge on soaring pylons in the distance, clusters of futuristic blue glass skyscrapers jutting out of terraced golden and ivory Mediterranean buildings, distant mountains going into blue haze. A tiny sleek white airship floats off to one side. Big painterly fluffy cream clouds, beautiful clear gradient azure sky in the center, bright southern European midday sunshine. Tall palm trees. At EXTREME left and right edges: bold blue banners at left and orange-red pennants right, powerful curved white stadium architecture with beveled dark metal structural elements, rows of stadium lights under the eaves, grandstands of tiny impressionistic flecks of cheering crowd color confetti relegated to very outer sides. Delightful vivid color balance between cool and warm. Dynamic Western animated feature quality 3D forms, highly polished stylized hand painted textures, clean graphic shapes, rich atmospheric perspective. Strong art direction, like a premium AAA hero shooter multiplayer map. Distinctly Western design, no Asian elements.
Composition FIXED straight-on SIDE VIEW arena stage plate. EMPTY FLOOR of the open circular sparring platform takes up the BOTTOM 35% from y=65% to the bottom of the canvas, an expanse of cool gray and blue futuristic matte metal playing surface with large panel seams, a wide off-white circle painted on the floor in perspective, vivid blue markings on the left half, some vibrant red-orange accents on the right, a small golden yellow center line, fine details. Sunlit center with darker shadows at bottom left and right. No steps, nothing blocking the stage or characters. EMPTY, clear open space from left to right for a 2D side view fight, unobstructed. Background city medium distance, aerial perspective and hazy blue. Central third of image is open and luminous for logo, clean blue sky. Wide cinematic 16:9. No foreground people, absolutely NO fighters, NO text, letters, numbers, logos, watermarks, HUD or UI. Not a boxing ring, no ropes or railings. No giant props, no stadium dome over sky.
```

### 蓝方动作 · blue.png

```text
Use case: stylized-concept. A complete professional animation sprite sheet, landscape 3:2 aspect, precisely THREE columns across and TWO rows down. SIX full-body action keyframes of ONE consistent original futuristic sports fighter for a videogame, transparent background. Each separate pose is centered within one of 6 equal square grid cells with clear margins ALL around. No cropping, no overlap of limbs, space between every figure. NO visible grid or lines, transparent alpha canvas, no floor, no shadow, no lettering or numbers. Clearly distinct poses.
Style is a highly polished 3D stylized character render from a contemporary Western hero shooter. Very appealing expressive determined face, exaggerated athletic anatomy, boldly designed silhouette, chunky bevels and colorful white hard surface sci-fi armor, beautiful texture and sculpted muscles, a mix of matte and glossy. Vivid color, graphic shapes, painterly gradients and realistic soft ambient occlusion, warm sunlight from above, ice blue rim light, crisp forms, iconic and extremely polished like AAA Western game splash art. No outlines, no anime. NO props, NO separate effect trails, no weapons.
Character: charming strong male young adult athlete hero, medium-brown skin, handsome broad face, textured short dark chunky dreadlocks in a high fade with a few electric turquoise tips, a shaved stripe through the brow, strong jaw. Wears open bright cobalt-blue sleeveless cropped futuristic varsity bomber vest with a large bright blue hood folded at the back and white panel accents, a fitted graphite athletic shirt underneath, muscular bare upper arms, chunky, iconic oversized COBALT-BLUE and ivory mechanical power gloves with segmented fingers and glowing cyan energy rings on gauntlets, black tapered techwear cargo joggers with athletic bright yellow belt straps and royal blue knee guards, chunky white blue and yellow high-top sneakers. Bold strong and unmistakably BLUE team silhouette, sports meets sci-fi.
Exactly SIX distinct poses of this character from head to toe, same appearance in every cell, identical size and camera distance. STRICT SIDE VIEW FACING RIGHT IN EVERY POSE. Natural athletic adult proportions with powerful legs. Leave transparent gutters.
TOP LEFT cell 1: normal fighting stance standing with feet planted wide apart knees slightly bent, one gauntlet up and slightly forward and one pulled back, ready to box. Unobstructed face. Cool confident expression.
TOP MIDDLE cell 2: CLAPPING both big hands together at chest height, upright, looking straight at opponent toward RIGHT.
TOP RIGHT cell 3: recoil stagger. Upper body leaning BACK from taking a hit to chest, head flinching, both hands thrown apart, still on feet.
BOTTOM LEFT cell 4: charging up. Crouched with hand gauntlets cupped around a small glowing aqua-blue energy ball at the waist with feet apart.
BOTTOM MIDDLE cell 5: guarding, blocking, braced in low defensive half crouch, both armored forearms raised close together in FRONT of the face as a protective wall.
BOTTOM RIGHT cell 6: punching. Very dynamic low wide forward lunge, fully extending ONE gauntlet in a strong horizontal STRAIGHT PUNCH out to the RIGHT.
This is a real game sprite sheet, 3 poses per row, 2 rows total, 6 clearly separated drawings with margin. No cropping of hands or feet, truly transparent background, no backdrop.
```

### 红方动作 · red.png

```text
Use case: stylized-concept. A complete professional animation sprite sheet, landscape 3:2 aspect, precisely THREE columns across and TWO rows down. SIX full-body action keyframes of ONE consistent original futuristic sports fighter for a videogame, transparent background. Each separate pose is centered within one of 6 equal square grid cells with clear margins ALL around. No cropping, no overlap of limbs, space between every figure. NO visible grid or lines, transparent alpha canvas, no floor, no shadow, no lettering or numbers. Clearly distinct poses.
Style is a highly polished 3D stylized character render from a contemporary Western hero shooter. Very appealing expressive determined face, exaggerated athletic anatomy, boldly designed silhouette, chunky bevels and colorful white hard surface sci-fi armor, beautiful texture and sculpted muscles, a mix of matte and glossy. Vivid color, graphic shapes, painterly gradients and realistic soft ambient occlusion, warm sunlight from above, ice blue rim light, crisp forms, iconic and extremely polished like AAA Western game splash art. No outlines, no anime. NO props, NO separate effect trails, no weapons.
Character: very charismatic female young adult roller athlete hero, warm lightly freckled skin, vivid copper RED voluminous hair swept up into a short bouncy spiky high ponytail, shaved at the side with a black band around the base of the ponytail, strong focused eyes, confident attractive angular face. She wears a glossy SCARLET RED and ivory cropped racing pilot jacket with short sleeves and a high standing collar, a graphite black fitted sports top underneath, chunky iconic oversized RED and graphite mechanical power gloves with segmented fingers, white details and glowing orange energy rings on the gauntlets, black athletic tech pants with red stripes and red knee armor, thick black belt, chunky white red and black high-top sneakers. Athletic build with powerful legs. Strong unmistakably RED team silhouette, sports meets sci-fi.
Exactly SIX distinct poses of this character from head to toe, same appearance in every cell, identical size and camera distance. STRICT SIDE VIEW FACING LEFT IN EVERY POSE. Natural athletic adult proportions with powerful legs. Leave transparent gutters.
TOP LEFT cell 1: normal fighting stance standing with feet planted wide apart knees slightly bent, one gauntlet up and slightly forward and one pulled back, ready to box. Unobstructed face. Cool confident expression.
TOP MIDDLE cell 2: CLAPPING both big hands together at chest height, upright, looking straight at opponent toward LEFT.
TOP RIGHT cell 3: recoil stagger. Upper body leaning BACK from taking a hit to chest, head flinching, both hands thrown apart, still on feet.
BOTTOM LEFT cell 4: charging up. Crouched with hand gauntlets cupped around a small glowing orange energy ball at the waist with feet apart.
BOTTOM MIDDLE cell 5: guarding, blocking, braced in low defensive half crouch, both armored forearms raised close together in FRONT of the face as a protective wall.
BOTTOM RIGHT cell 6: punching. Very dynamic low wide forward lunge, fully extending ONE gauntlet in a strong horizontal STRAIGHT PUNCH out to the LEFT.
This is a real game sprite sheet, 3 poses per row, 2 rows total, 6 clearly separated drawings with margin. No cropping of hands or feet, truly transparent background, no backdrop.
```

### 游戏标志 · logo.png

```text
Use case: logo-brand. A crisp iconic game wordmark on an absolutely transparent background. Text (verbatim, lowercase) "dumb clap", all 8 lowercase letters spelled correctly, no punctuation. EXACTLY TWO compact tightly interlocked rows: the word "dumb" on the upper row over the word "clap" on the lower row, equal width, the right edge slightly higher. Wide-compressed punchy and confident retro-futuristic logo for a fun Western sports hero arena videogame. Handcrafted exaggerated bold lowercase italic blocky type, chunky soft corners and chiseled cuts, dynamic forward tilt, confident silhouette, high-impact. Top word pearly white with a tiny ice blue shaded bevel, bottom word brilliant lemon-yellow with warm orange bevel at the bottom. Both words have a unified thick very deep midnight navy blue keyline all around, narrow vivid cyan offset highlight shadow along lower left and small coral accent along right. Two or three small yellow angular comic impact ticks like the sound of a clap on both sides emerging from outline. Graphic minimal color shapes, extremely readable, exceptionally polished vector design, stylized animation studio game title. Centered, use almost all canvas with small transparent margin at all edges. Canvas landscape about 1.5:1. NO mascots, no hands, no extra words or symbols, no busy backdrop, no stars, no emblem shape, no grunge. No outside rectangle or backdrop, strictly TRANSPARENT canvas with real alpha.
```

### 技能图标 · moves.png

```text
Use case: stylized-concept. Square 2 by 2 game skill icon sheet for a colorful futuristic sports hero shooter. Exactly four different beautiful bold game ability symbols in four equal edge-to-edge square quadrants, perfectly aligned with NO margins or borders or gap, NO type. High-contrast cel shaded chunky Western video game action illustration, clean beveled highlights, punchy, saturated, sharp comic book vfx. Shaped to read at 60px. Each large central graphic takes up most of its square, a crisp iconic WHITE and light-colored object surrounded by dynamic diagonal energy trails on a darker rich color gradient background.
Top-left: A large fat angular white lightning bolt over a brilliant rotating electric energy swirl on a rich TEAL turquoise background.
Top-right: A large bright cobalt and white angular high-tech futuristic force shield with electric edges, on deep BLUE speed lines background.
Bottom-left: A single huge punchy robotic boxing glove fist in side view throwing a punch diagonally upper right with blazing speed lines, bright glowing fist, on ORANGE fiery background.
Bottom-right: A single high-tech energy shield violently cracking apart in two pieces with shards exploding from a sharp diagonal white impact, on radiant PURPLE and magenta background.
All 4 symbols bold, chunky, legible and extremely polished, share harmonious simplified shapes. No text at all. No gold trim, NO medieval fantasy, no borders between quadrants, no padding, no frame, 4 colors pure full bleed art.
```
