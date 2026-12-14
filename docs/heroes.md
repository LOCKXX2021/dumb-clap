# 暮光城的英雄与场景

本版用内置图像生成工具（ImageGen）制作六张 PNG。蜂王和熊战士各有一张正面、一张背面动作图。战斗中左下角绘制背面，右上角绘制正面。选人时两边都展示正面。

| 文件 | 尺寸 | 用途 |
| --- | --- | --- |
| [assets/queen.png](../assets/queen.png) | 1254 × 1254 | 蜂王正面 |
| [assets/queen-back.png](../assets/queen-back.png) | 1254 × 1254 | 蜂王背面 |
| [assets/bear.png](../assets/bear.png) | 1254 × 1254 | 熊战士正面 |
| [assets/bear-back.png](../assets/bear-back.png) | 1254 × 1254 | 熊战士背面 |
| [assets/citadel.png](../assets/citadel.png) | 1672 × 941 | 暮光城场地 |
| [assets/glyphs.png](../assets/glyphs.png) | 1536 × 1024 | 四个通用动作、蜂刺和强攻的图标 |

角色图的上排是待机与合掌，下排是防御与攻击。裁切区域、落点与出招方向由 [arena.js](../src/arena.js) 控制。英雄头像从正面图的左上格读取。游戏标志沿用[首版设计](art.md)。

## 生成提示词

### queen.png

```text
Use case: stylized-concept. Asset type: a production 2D battle game character animation atlas. Use the attached character as a visual design reference, adapt into the following original western dark fantasy design. Square canvas with genuine transparent background, TWO ROWS and TWO COLUMNS, exactly FOUR individual full-body poses of the SAME creature. Each fits completely in its own quadrant with transparent padding between. No clipping. Each pose should be big, with all extremities visible. NO grid lines, NO panel borders, NO labels, NO text, no props or surroundings, no floor, no cast shadow, no haze. Clear cutout silhouette on transparent alpha.
Style: premium 3D stylized Western fantasy arena game's hero model, painterly surfaces and powerful exaggerated graphic silhouette, beautiful sculpted planes with dramatic rich dark shadows, chunky clean forms readable at small scale, sharp warm sunlight on edges and cool cyan rim light from the far side. Deliberate high-quality highlights. Same scale, identical design, consistent camera.
Subject: a regal menacing, majestic dark queen bee monster inspired by the spiky crown, almond eyes, ivory ruff and golden petal-shaped striped armored abdomen and two iridescent wings of the attached image. Turn this into a MORE GOTHIC WESTERN DARK FANTASY creature, striking bold silhouette and iconic gaming design. Obsidian black chitin with rich gilded sculptural sharp gold edges on the thorax and layered curved petal-like gold abdominal plates, tall sweeping spiked crown of royal gold and black with a central purple amethyst, an ivory fur ruff, a black insectoid mask with sharply angled brilliant glowing amethyst eyes, two small dark clawed forearms in ornate gold armor, TWO big beautiful translucent purple-violet and midnight-blue stained-glass insect wings with fine gold veins, strong separate alternating dark and honey yellow stripes on the lower abdomen ending in a prominent tapered golden stinger. FLYING NONHUMAN INSECT, no human face, no legs, no humanoid body. Proud aggressive focused, not cuddly. No additional small bees or helpers.
Camera: for all four poses see the character from a FRONT three quarter angle. Full body visible. It faces the VIEWER AND OFF TO THE LEFT of the frame, looking toward the lower LEFT. Looking diagonally forward-left. NOT flat side profiles. It is the distant opponent on the upper-right of a diagonal battle stage. No back views.
TOP LEFT: Primary confident neutral idle stance, hovering in the air, wings spread majestically, gold stinger clearly visible, beautiful clear view of face.
TOP RIGHT: hands CLAPPING together at chest, charging a small glowing amethyst purple orb held between palms, slightly hunched forward.
BOTTOM LEFT: defensive pose, arms crossed up, bracing for impact with pointed armored plates and wings drawn forward like a shield.
BOTTOM RIGHT: Dynamic attacking pose, tilting back, thrusting the striped abdomen and gold tail stinger forward directly towards the lower LEFT corner, wings swept back.
No particle effects beyond the hands. Four fully isolated complete characters only, perfectly arranged in a 2x2 square atlas. Transparent background.
```

### bear.png

```text
Use case: stylized-concept. Asset type: a production 2D battle game character animation atlas. Use the attached character as a visual design reference, adapt into the following original western dark fantasy design. Square canvas with genuine transparent background, TWO ROWS and TWO COLUMNS, exactly FOUR individual full-body poses of the SAME creature. Each fits completely in its own quadrant with transparent padding between. No clipping. Each pose should be big, with all extremities visible. NO grid lines, NO panel borders, NO labels, NO text, no props or surroundings, no floor, no cast shadow, no haze. Clear cutout silhouette on transparent alpha.
Style: premium 3D stylized Western fantasy arena game's hero model, painterly surfaces and powerful exaggerated graphic silhouette, beautiful sculpted planes with dramatic rich dark shadows, chunky clean forms readable at small scale, sharp warm sunlight on edges and cool cyan rim light from the far side. Deliberate high-quality highlights. Same scale, identical design, consistent camera.
Subject: massive intimidating bipedal polar BEAR WARRIOR, inspired by the attached image. Bright ivory white fur with distinctive thick layered fiery red-orange mane and two round white bear ears. Expressive snarling ice bear head with hot amber eyes, heavy black nose, massive muscular broad-shouldered upper body, huge blackened iron pauldrons with angular orange glowing square gems, dark bronze belts and battered armor plates, leather warrior skirt and dark trimmed greaves, big clawed white bear feet. Huge bare clawed paws with dark metal cuffs. No weapons, no horns. Strong iconic, unmistakably polar bear silhouette, brutal yet heroic.
Camera: for all four poses see the character from a FRONT three quarter angle. Full body visible. It faces the VIEWER AND OFF TO THE LEFT of the frame, looking toward the lower LEFT. Looking diagonally forward-left. NOT flat side profiles. It is the distant opponent on the upper-right of a diagonal battle stage. No back views.
TOP LEFT: Primary confident neutral idle stance, both feet planted apart, flexing, paws held apart, mouth open in a powerful roar, beautiful clear view of face.
TOP RIGHT: hands CLAPPING together at chest, charging a small glowing ember orange orb held between palms, slightly hunched forward.
BOTTOM LEFT: defensive pose, arms crossed up, bracing for impact behind both huge crossed armored forearms, crouching low.
BOTTOM RIGHT: Dynamic attacking pose, lunging and striking forward with one enormous clawed paw reaching down toward the lower LEFT, hind leg back.
No particle effects beyond the hands. Four fully isolated complete characters only, perfectly arranged in a 2x2 square atlas. Transparent background.
```

### citadel.png

```text
Use case: stylized-concept. Asset type: one full-bleed 16:9 widescreen VIDEO GAME ENVIRONMENT backplate for a magical western fantasy monster battle. Use attached image ONLY for camera angle and perspective of the empty circular arena. REPLACE all other content, do not depict characters or UI.
Setting: a dramatic open-air circular stone-dueling courtyard atop a huge gothic fantasy citadel above clouds at magic hour. Cinematic polished stylized 3D fantasy action game world. Elegant, epic, playable. A striking illuminated ivory gothic castle with needle spires and sprawling arched bridges in the far distance, rising above misty cool blue mountains, cumulus clouds, orange peach late afternoon sunlight mixing with dramatic cobalt, indigo and violet dusk sky. Atmospheric depth. Side framing with soaring elegant old stone arcades, fluttering deep-blue pennants and thin gold trim on the left, vermilion and gold on right, majestic griffin statues if suitable and golden fire braziers at far edges. Wide short marble stairs behind the arena, lit blue atmospheric haze. The center stays open. Deliberate iconic color shapes, vibrant skin of painterly textures and matte stone with golden edges, breathtaking AAA Western fantasy hero battle arena quality. No Asian elements.
CRUCIAL composition: see the EMPTY wide arena from a raised player perspective, similar to reference. Facing diagonally across the round platform, NOT a side scroller. The ENTIRE LOWER TWO THIRDS of screen is open uninterrupted cool blue-grey stone tile floor. The distant ground line and TOP edge of the fighting floor is only ONE THIRD FROM THE TOP, at 34% image height. A HUGE broad golden concentric circular inlay on the ground engraved with understated celestial markings, in perspective appears as a broad ellipse filling this frame with its far edge at 39% height, bottom edge cropped past bottom of frame. Indented stone compass star medallion in center. Clear landing space to place a foreground character at 25% width 80% height and a distant character at 74% width 52% height. Streak of warm golden sunlight from upper left across the floor. Strong grounded depth, brushed slate blue foreground shadows, smooth medium value floor, avoid noise. No other circles. No clutter.
No monsters, no players, absolutely NO figures, no people, NO words, logos, text, graphic overlays, or HUD. Fully painted environment only, evocative lighting. Full landscape 16:9.
```

### queen-back.png

```text
Use case: precise-object-edit. Redraw the exact same fantasy game hero sprite sheet seen in the supplied image but CHANGE THE CAMERA ANGLE FOR ALL FOUR POSES to a REAR 3/4 view. This is for the playable character in the LOWER LEFT FOREGROUND seen from BEHIND, looking TOWARDS AN OPPONENT IN THE UPPER RIGHT OF SCREEN. The character faces RIGHT, AWAY from us in every pose. We see its BACK, a little of its side silhouette and a little of the right side of the face in profile. Camera slightly elevated, looking down 15 degrees, angle about 55 degrees around from directly behind the character, so its line of action points diagonally UP-RIGHT. There should be NO front facing drawings. Keep exactly the same character design, shapes, colors, lighting quality, detailed rendering, personality, and style.
MUST be isolated on a completely transparent alpha background. Square canvas, TWO ROWS and TWO COLUMNS, four individual non-overlapping FULL BODY illustrations with margin around each one. NO grid lines, no shadows, no labels or text, no ground, no scene. All 4 poses facing AWAY AND RIGHT.
The beautiful fierce queen bee, a black and gold flying insect seen from the BACK with its majestic white neck ruff, elaborate golden spiky crown, tapering segmented black and yellow striped abdomen with a sharp golden stinger. Beautiful wide open violet translucent wings with gold veins, raised apart in a V behind the shoulders so we see the striped abdomen. No human legs or face. Only this character.
Top Left: Neutral flying battle stance, looking right, wings spread, rear three quarter angle.
Top Right: Bringing both little clawed hands together in front, around a small glowing purple orb, the translucent wings raised up, seen from behind.
Bottom Left: defense, folded wings wrapped protectively around its hunched body like a shield, rear view.
Bottom Right: Dramatic attacking thrust. Hovering queen leans back so her curved abdomen is extended to RIGHT with the stinger pointing out to the right. Wings flared back. This thrust should give a strong sense of sideways movement to the right.
One whole pose centered within each quadrant, gutters of transparent space between. Keep all wing and stinger tips inside each cell. Transparent alpha.
```

### bear-back.png

```text
Use case: precise-object-edit. Redraw the exact same fantasy game hero sprite sheet seen in the supplied image but CHANGE THE CAMERA ANGLE FOR ALL FOUR POSES to a REAR 3/4 view. This is for the playable character in the LOWER LEFT FOREGROUND seen from BEHIND, looking TOWARDS AN OPPONENT IN THE UPPER RIGHT OF SCREEN. The character faces RIGHT, AWAY from us in every pose. We see its BACK, a little of its side silhouette and a little of the right side of the face in profile. Camera slightly elevated, looking down 15 degrees, angle about 55 degrees around from directly behind the character, so its line of action points diagonally UP-RIGHT. There should be NO front facing drawings. Keep exactly the same character design, shapes, colors, lighting quality, detailed rendering, personality, and style.
MUST be isolated on a completely transparent alpha background. Square canvas, TWO ROWS and TWO COLUMNS, four individual non-overlapping FULL BODY illustrations with margin around each one. NO grid lines, no shadows, no labels or text, no ground, no scene. All 4 poses facing AWAY AND RIGHT.
The giant roaring bipedal polar BEAR WARRIOR. Seen from BEHIND, we should see his massive muscular ivory fur back, crimson and ivory swept spiky mane down the spine, the rear side of the blackened steel pauldrons, dark leather straps, strong bear legs and claws. Same intense orange fire gem on each dark pauldron. NO weapons. Faces away and RIGHT.
Top Left: Neutral confident ready stance, legs braced wide, massive clawed hands held to sides, REAR three quarter angle.
Top Right: both paws clapping together in front to charge a small bright ember-orange orb. Seen from rear right-facing.
Bottom Left: arms raised up defensively in front of his face, braced slightly crouching, hunched shoulders, seen from the back.
Bottom Right: Strong lunging forward strike with the biggest clawed paw extended towards the RIGHT, rear leg planted behind and mane flying, rear three quarter camera.
Each pose head to toe centered within its own square, margin of transparent space between. Do not crop any limbs. Transparent alpha.
```

### glyphs.png

```text
Use case: stylized-concept. Asset type: exact 3x2 rectangular atlas of SIX individual gorgeous, readable fantasy video game skill icons. Wide canvas aspect 3:2. THREE icons across, TWO down, exactly six equal square tiles, no borders, no gutters or gaps whatsoever. Each icon fills its own square to the edge. Each vividly distinct, very high contrast, one large simple symbol in its own square, beautifully stylized graphic hand painted 3D highlights with magical glow, like a western fantasy hero game's spell icons. Saturated jewel tones with a bright lit center and strong dark corners. Simple expressive silhouettes readable even very small. No text, no UI, no numbers, no metallic frames.
TOP ROW LEFT: a concentrated sphere of radiant aqua magic with a bright WHITE lightning bolt inside surrounded by turbulent spinning teal energy streams on dark turquoise.
TOP ROW CENTER: a royal sapphire blue glowing magic shield with a bright silver and gold raised rim on deep blue.
TOP ROW RIGHT: a huge clenched gauntlet fist in golden armor punching diagonally towards upper right through blazing orange fire on red orange.
BOTTOM ROW LEFT: a steel shield cracking in two in a burst of brilliant white lightning, on bright crimson magenta energy rays.
BOTTOM ROW CENTER: a single huge long tapered GOLD and OBSIDIAN striped queen bee tail STINGER pointing towards the lower-left, surrounded by vibrant violet venom and brilliant yellow motion streaks on a dark purple background, one glistening drop of violet venom at the sharp tip.
BOTTOM ROW RIGHT: a ferocious snarling white polar bear face roaring showing massive fangs, crimson mane and three brilliant claw slashes behind the face on dark burnt orange.
Exactly six fully distinct icons, accurately 3 columns by 2 rows. No words, no frame, square cells touching edge to edge.
```
