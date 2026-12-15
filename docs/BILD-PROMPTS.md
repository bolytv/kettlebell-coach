# Übungsbilder mit ChatGPT erzeugen – Anleitung & fertige Prompts

Mit dieser Anleitung erzeugst du in ChatGPT (Bildgenerierung) einheitliche Illustrationen für alle
29 Übungen der App – insgesamt **62 Bilder**. Jede Übung braucht pro Position aus `poses` in
`data/exercises.js` genau ein Bild, in genau der Reihenfolge, in der sie hier aufgeführt sind.

---

## 1. So gehst du vor

1. **Neuen ChatGPT-Chat öffnen** (ein Modell mit Bildgenerierung).
2. **Zuerst einmal den Stil-/Charakter-Prompt senden** (Abschnitt 2, Variante A *oder* B).
   ChatGPT erzeugt daraufhin ein Referenzbild der Figur. Wenn dir die Figur gefällt, geht es weiter;
   sonst so lange nachbessern, bis sie passt – sie ist die Vorlage für alle weiteren Bilder.
3. **Übung für Übung die Prompts senden** (Abschnitt 3) – immer **ein Prompt pro Nachricht**,
   damit jedes Bild genau eine Position zeigt.
4. **Im selben Chat bleiben.** Nur so bleiben Figur, Kleidung, Farben und Zeichenstil gleich.
   Wird der Chat sehr lang oder driftet der Stil, einen neuen Chat öffnen, das schönste bisherige
   Bild hochladen und dazuschreiben: *„Use this image as the reference for character and style.“*
   und danach den Stil-Prompt erneut senden.
5. **Bei Abweichungen nachschieben:**
   *„Same character, same style as in the first image. Keep the pose, fix only the style.“*
   (Gleiche Figur, gleicher Stil wie im ersten Bild.)
6. **Bilder herunterladen und exakt nach Schema benennen:** `<id>-1.png`, `<id>-2.png`, …
   Der Ziel-Dateiname steht hier über jedem Prompt (z. B. `swing-1.png`). Kleinschreibung,
   Bindestriche und Nummerierung genau übernehmen.
7. **Die Bilder dem Entwickler (Claude) schicken** bzw. in den Chat hochladen. Claude konvertiert
   sie nach WebP, legt sie unter `img/exercises/` ab und trägt sie in `data/images.js` ein –
   danach erscheinen sie in der App statt der gezeichneten Platzhalter-Figur.
   Du kannst auch übungsweise liefern; eine Übung wird erst angezeigt, wenn alle ihre Bilder da sind.

**Hinweis zu einseitigen Übungen:** Die Figur blickt in der Seitenansicht nach rechts, also sieht
man ihre **rechte Körperseite**. Die Kettlebell ist deshalb in den Prompts immer in der
**rechten Hand (der Hand, die dem Betrachter am nächsten ist)** – so ist sie gut sichtbar.

---

## 2. Stil-/Charakter-Prompt (einmal am Anfang senden)

Der Prompt ist auf Englisch, weil Bildmodelle englische Beschreibungen zuverlässiger umsetzen.
Er legt fest: flache, saubere Vektor-Illustration; immer dieselbe sportliche Figur; schlichte
Sportkleidung; schwarze Kettlebell; Seitenansicht mit Blick nach rechts (Ausnahmen werden im
jeweiligen Übungs-Prompt genannt); ganzer Körper mit Rand; heller, einfarbiger Hintergrund;
quadratisches Format; kein Text, keine Logos, keine Marken, keine realen Personen; technisch
saubere Ausführung.

Wähle **eine** der beiden Varianten. Bei Variante B ersetzt du `[a woman / a man]` durch deine Wahl.

### Variante A – geschlechtsneutrale Figur

```text
We are going to create a consistent series of exercise illustrations for a kettlebell training app. Every image in this chat must use exactly the same character and the same style.

STYLE: clean flat vector illustration, simple shapes, smooth even outlines, soft flat shading, limited calm color palette. No photorealism, no 3D render, no gradients-heavy look.

CHARACTER: one gender-neutral, athletic adult with an average, healthy build, short dark hair, neutral friendly face. Clothing: plain fitted dark-grey t-shirt, black training shorts, simple grey flat-soled training shoes. No logos, no brands, not resembling any real person.

KETTLEBELL: one plain matte black cast-iron kettlebell with a smooth handle, no markings or numbers.

VIEW & FRAMING: strict side view (profile), character facing to the right, unless a prompt says otherwise. Full body always visible with comfortable margin on all sides, character centered, same scale in every image. Square 1:1 format.

BACKGROUND: plain solid light grey (#F2F2F2), no floor texture, at most a very subtle flat ground shadow.

TECHNIQUE: anatomically correct and technically clean form according to hardstyle kettlebell standards: neutral spine, braced core, packed shoulders, straight wrists, feet flat unless stated.

NEVER include text, letters, numbers, arrows, logos or watermarks.

First, create a reference image: the character standing upright and relaxed, facing right, holding the kettlebell by the handle in the right hand, arm hanging straight at the side.
```

### Variante B – Frau oder Mann (wählbar)

```text
We are going to create a consistent series of exercise illustrations for a kettlebell training app. Every image in this chat must use exactly the same character and the same style.

STYLE: clean flat vector illustration, simple shapes, smooth even outlines, soft flat shading, limited calm color palette. No photorealism, no 3D render.

CHARACTER: [a woman / a man] in their early thirties, athletic, average healthy build (fit, not a bodybuilder), short dark hair (or hair tied back tightly), neutral friendly face. Clothing: plain fitted dark-grey t-shirt, black training shorts, simple grey flat-soled training shoes. No logos, no brands, not resembling any real person.

KETTLEBELL: one plain matte black cast-iron kettlebell with a smooth handle, no markings or numbers.

VIEW & FRAMING: strict side view (profile), character facing to the right, unless a prompt says otherwise. Full body always visible with comfortable margin on all sides, character centered, same scale in every image. Square 1:1 format.

BACKGROUND: plain solid light grey (#F2F2F2), no floor texture, at most a very subtle flat ground shadow.

TECHNIQUE: anatomically correct and technically clean form according to hardstyle kettlebell standards: neutral spine, braced core, packed shoulders, straight wrists, feet flat unless stated.

NEVER include text, letters, numbers, arrows, logos or watermarks.

First, create a reference image: the character standing upright and relaxed, facing right, holding the kettlebell by the handle in the right hand, arm hanging straight at the side.
```

> **Transparenter Hintergrund?** Wenn du lieber freigestellte Bilder willst, ersetze die
> BACKGROUND-Zeile durch `BACKGROUND: transparent background (PNG with alpha), no ground shadow.`
> Dann aber für **alle** Bilder so machen.

---

## 3. Prompts pro Übung

Jeder Prompt beginnt mit „Same character and style.“ – das hält die Serie einheitlich.
Wenn ChatGPT trotzdem abweicht, siehe Schritt 5 oben.
Bei den sechs neuen Übungen (ab Hüftbrücke) steht über dem Prompt direkt der Zieldateiname als WebP
(`img/exercises/<id>-<n>.webp`, 800 × 800 px, Hintergrund #F0F0F0, Details in `AGENTS.md`).

---

### Kreuzheben – `deadlift`

**Technik:** Hüftbeuge, keine Kniebeuge: Hüfte geht nach hinten, Schienbeine fast senkrecht,
Rücken neutral. Oben aufrecht mit festem Gesäß, **kein** Zurücklehnen.

`deadlift-1.png`
```text
Same character and style. Side view, facing right. Kettlebell deadlift, top (lockout) position: standing tall, feet hip-width apart, knees straight but not locked, hips fully extended with glutes squeezed, ribs down, no backward lean. Both arms straight and relaxed, both hands holding the kettlebell handle in front of the hips, kettlebell hanging just in front of the thighs at upper-thigh height. Shoulders packed down, neck neutral, eyes looking straight ahead. Weight evenly over mid-foot.
```

`deadlift-2.png`
```text
Same character and style. Side view, facing right. Kettlebell deadlift, bottom position: deep hip hinge, hips pushed far back, knees softly bent, shins almost vertical. Back flat and neutral from head to tailbone, torso inclined about 45 degrees, chest proud. Both arms straight, both hands gripping the kettlebell handle; the kettlebell sits on the floor between the feet, directly under the shoulders. Shoulders packed away from the ears, lats engaged. Neck in line with the spine, eyes looking at the floor about 1–2 meters ahead. Weight on mid-foot and heels.
```

---

### Goblet Squat – `goblet-squat`

**Technik:** Kettlebell an den Hörnern dicht vor der Brust, Ellbogen zeigen nach unten.
Unten Oberkörper aufrecht, Fersen am Boden, Knie über den Fußspitzen.

`goblet-squat-1.png`
```text
Same character and style. Side view, facing right. Goblet squat, standing start position: standing tall, feet slightly wider than hip-width, toes turned out slightly. The kettlebell is held upright (bottom of the bell pointing down) in the classic goblet grip: both hands holding the handle by its two sides (the horns), kettlebell body resting against the chest at sternum height, close to the body. Elbows point down and stay close to the ribs. Neutral spine, braced core, glutes engaged, eyes looking straight ahead.
```

`goblet-squat-2.png`
```text
Same character and style. Side view, facing right. Goblet squat, bottom position: deep squat with hips below knee height, sitting down between the heels. Torso upright and long, back neutral, chest up. Knees pushed forward and slightly out over the toes, heels flat on the floor. Kettlebell held by the horns against the chest, close to the body; elbows point down and touch the inside of the knees. Eyes looking straight ahead. Weight evenly over the whole foot.
```

---

### Kettlebell Swing (beidarmig) – `swing`

**Technik:** Hüftdominant. Im Hike Hüfte weit hinten, Schienbeine fast senkrecht, Unterarme an den
Oberschenkel-Innenseiten, Kettlebell hoch zwischen/hinter den Beinen. Oben „Brett“: Hüfte voll
gestreckt, Arme gerade, Kettlebell schwebt auf Brusthöhe.

`swing-1.png`
```text
Same character and style. Side view, facing right. Two-hand kettlebell swing, back-swing ("hike") position: hips pushed far back in a deep hip hinge, knees softly bent, shins nearly vertical. Back flat and neutral, torso about 45 degrees to the floor. Both arms straight, both hands on the handle, forearms pressed against the inner thighs. The kettlebell is high between and behind the legs, above knee height, bottom of the bell pointing backwards. Neck neutral, eyes looking at the floor a few meters ahead. Weight on heels and mid-foot.
```

`swing-2.png`
```text
Same character and style. Side view, facing right. Two-hand kettlebell swing, top position: standing tall like a plank, hips fully extended, glutes and abs tight, knees straight, no backward lean. Both arms straight, extended forward from the shoulders, both hands on the handle. The kettlebell floats at chest height in front of the body, arms roughly parallel to the floor, bell body in line with the forearms, bottom of the bell pointing forward. Shoulders packed down, eyes looking straight ahead. Feet flat, slightly wider than hip-width.
```

---

### Einarmiger Swing – `one-arm-swing`

**Technik:** Wie der beidarmige Swing, aber eine Hand. Schulter bleibt gepackt, Oberkörper frontal
(nicht zur Kettlebell verdrehen); der freie Arm schwingt locker mit.

`one-arm-swing-1.png`
```text
Same character and style. Side view, facing right. One-arm kettlebell swing, back-swing ("hike") position: deep hip hinge, hips far back, knees softly bent, shins nearly vertical, back flat and neutral at about 45 degrees. Right arm straight, right hand gripping the handle, right forearm pressed against the inner thigh, kettlebell high between and behind the legs, above knee height. Left arm also swings back alongside, relaxed, without touching the bell. Shoulders square, no torso rotation. Neck neutral, eyes on the floor ahead.
```

`one-arm-swing-2.png`
```text
Same character and style. Side view, facing right. One-arm kettlebell swing, top position: standing tall, hips fully extended, glutes and abs tight, no backward lean. Right arm straight, extended forward at chest height, right hand gripping the handle, kettlebell floating at chest height with the bottom of the bell pointing forward. Right shoulder packed down, not pulled forward. Left arm relaxed, slightly forward at the side. Torso square to the front, no rotation. Eyes straight ahead, feet flat.
```

---

### Clean (Umsetzen) – `clean`

**Technik:** Start im Hike. Ziel ist die **Rack-Position**: Kettlebell liegt auf der Außenseite des
Unterarms, zwischen Unterarm und Brust, Ellbogen am Rumpf, Handgelenk gerade.

`clean-1.png`
```text
Same character and style. Side view, facing right. One-arm kettlebell clean, starting back-swing ("hike") position: deep hip hinge, hips far back, knees softly bent, shins nearly vertical, back flat at about 45 degrees. Right arm straight, right hand gripping the handle, forearm against the inner thigh, kettlebell high between and behind the legs. Left arm relaxed and slightly back. Neck neutral, eyes looking at the floor ahead, weight on heels and mid-foot.
```

`clean-2.png`
```text
Same character and style. Side view, facing right. Kettlebell clean, finish in the rack position: standing tall, hips fully extended, glutes tight. Right hand grips the handle at chest height in front of the right shoulder, wrist straight and neutral, knuckles pointing up. The kettlebell body rests on the outside (back) of the right forearm, nestled between forearm, upper arm and chest. Right elbow tucked tightly against the ribs, forearm vertical. Left arm relaxed at the side. Eyes straight ahead, feet flat hip-width apart.
```

---

### Überkopfdrücken – `press`

**Technik:** Aus der Rack-Position; Unterarm bleibt beim Drücken senkrecht. Oben **Lockout**:
Arm senkrecht, Bizeps am Ohr, Kettlebell liegt auf der Unterarm-Rückseite, kein Hohlkreuz.

`press-1.png`
```text
Same character and style. Side view, facing right. Kettlebell overhead press, start in the rack position: standing tall, feet hip-width, glutes and abs braced, left hand in a tight fist at the side. Right hand grips the handle in front of the right shoulder, wrist straight, kettlebell resting on the outside of the right forearm between forearm and chest. Right elbow tucked against the ribs, forearm vertical. Neutral spine, no backward lean, eyes straight ahead.
```

`press-2.png`
```text
Same character and style. Side view, facing right. Kettlebell overhead press, lockout position: standing tall, glutes and abs tight, ribs down, no arched lower back. Right arm fully straight and vertical directly above the shoulder, biceps next to the ear. Right hand grips the handle, wrist straight, the kettlebell rests on the back of the forearm, positioned over the shoulder and mid-foot. Shoulder packed down. Left arm relaxed at the side. Head neutral, eyes straight ahead.
```

---

### Push Press – `push-press`

**Technik:** Rack-Position → kurzer, senkrechter Dip (nur Knie, Oberkörper bleibt aufrecht,
Fersen am Boden) → Beine strecken explosiv und treiben die Kettlebell in den Lockout.

`push-press-1.png`
```text
Same character and style. Side view, facing right. Kettlebell push press, start in the rack position: standing tall, feet hip-width, core braced. Right hand grips the handle in front of the right shoulder, wrist straight, kettlebell resting on the outside of the right forearm between forearm and chest, right elbow tucked against the ribs. Left arm relaxed at the side, slightly out for balance. Neutral spine, eyes straight ahead.
```

`push-press-2.png`
```text
Same character and style. Side view, facing right. Kettlebell push press, dip position: a short, shallow quarter dip – knees bent only about 20–30 degrees, hips barely move back. Torso stays perfectly vertical, back neutral. Heels flat on the floor. Kettlebell still in the right-hand rack position: wrist straight, bell on the outside of the forearm, elbow tucked against the ribs. Left arm relaxed at the side. Eyes straight ahead.
```

`push-press-3.png`
```text
Same character and style. Side view, facing right. Kettlebell push press, overhead lockout: legs fully straight, standing tall, glutes and abs tight, ribs down, no arched back. Right arm straight and vertical above the shoulder, biceps next to the ear, wrist straight, kettlebell resting on the back of the forearm over the shoulder. Left arm relaxed at the side. Head neutral, eyes straight ahead, feet flat.
```

---

### Front Squat (Rack) – `front-squat`

**Technik:** Kettlebell einarmig in der Rack-Position; aufrecht nach unten setzen, Rumpf nicht zur
Kettlebell-Seite kippen, Ellbogen bleibt am Körper.

`front-squat-1.png`
```text
Same character and style. Side view, facing right. Single kettlebell front squat, standing start: feet slightly wider than hip-width, toes slightly out, standing tall. Right hand holds the kettlebell in the rack position: wrist straight, bell resting on the outside of the right forearm between forearm and chest, elbow tucked against the ribs. Left arm extended slightly forward for balance. Neutral spine, braced core, eyes straight ahead.
```

`front-squat-2.png`
```text
Same character and style. Side view, facing right. Single kettlebell front squat, bottom position: deep squat with hips below knee height, torso upright and long, back neutral, no lean to the side. Knees forward and out over the toes, heels flat. Kettlebell stays in the right-hand rack position: wrist straight, bell on the outside of the forearm against the chest, elbow tucked down close to the body. Left arm extended forward for balance. Eyes straight ahead.
```

---

### Einarmiges Rudern – `row`

**Technik:** Schrittstellung, freie Hand stützt auf dem vorderen Oberschenkel. Rücken flach „wie ein
Tisch“, Ellbogen Richtung Hüfte ziehen, nicht aufdrehen.

`row-1.png`
```text
Same character and style. Side view, facing right. Single-arm kettlebell bent-over row, start position: staggered stance, left foot forward, right foot back, both knees slightly bent. Hip hinge with flat, neutral back, torso about 30–45 degrees above horizontal. Left hand rests on the left (front) thigh for support. Right arm hangs straight down, hand gripping the handle, kettlebell hanging directly under the right shoulder just above the floor. Shoulders square to the floor, no rotation. Neck neutral, eyes on the floor ahead.
```

`row-2.png`
```text
Same character and style. Side view, facing right. Single-arm kettlebell bent-over row, top position: same staggered stance and flat-back hip hinge as before, left hand supporting on the front thigh. Right elbow pulled back and up toward the hip, upper arm close to the body, shoulder blade drawn back and down. Kettlebell pulled up to the lower ribs/hip, forearm vertical, wrist straight. Torso stays still and square, no twisting. Neck neutral, eyes on the floor ahead.
```

---

### Turkish Get-up – `getup`

**Technik:** Nach dem beidhändigen Hochdrücken bleibt der Arm mit der Kettlebell beim Aufstehen und Zurücklegen senkrecht und gestreckt,
Handgelenk gerade, Schulter gepackt, Blick zur Kettlebell, bis man steht. Das erste Bild zeigt die Vorbereitung, danach folgen vier Bewegungsphasen.
Für die Bodenphasen ist eine leicht erhöhte Seitenansicht erlaubt, damit man den Körper gut sieht.

`getup-1.png`
```text
Same character and style. Side view from slightly above, head on the left, body extended to the right. Turkish get-up setup: character lies on their back and holds the kettlebell with BOTH hands on the handle, pulled in close to the right side of the chest, both elbows bent and tucked near the body, kettlebell resting on the right forearm. Right knee bent, right foot flat on the floor. Left leg straight on the floor at about 45 degrees out. Back flat on the floor, eyes looking at the kettlebell. Same scale, camera position and floor line as the existing getup images.
```

`getup-2.png`
```text
Same character and style. Side view from slightly above, head on the left, body extended to the right. Turkish get-up, phase 1 – lying: character lies on their back. Right arm fully straight and vertical, pointing at the ceiling, hand gripping the handle, wrist straight, kettlebell resting on the back of the forearm above the right shoulder. Right knee bent, right foot flat on the floor. Left leg straight on the floor at about 45 degrees out; left arm straight on the floor at about 45 degrees from the body, palm down. Eyes looking at the kettlebell.
```

`getup-3.png`
```text
Same character and style. Side view, facing right. Turkish get-up, phase 2 – seated on the hand: torso raised to about 60 degrees, supported on the straight left arm, left palm flat on the floor behind and to the side of the hips. Right knee bent with right foot flat, left leg straight on the floor. Right arm remains fully straight and vertical, kettlebell overhead above the right shoulder, wrist straight. Chest open, shoulders packed. Eyes looking up at the kettlebell.
```

`getup-4.png`
```text
Same character and style. Side view, facing right. Turkish get-up, phase 3 – half-kneeling with arm overhead: left knee on the floor, right foot flat in front, right knee at 90 degrees above the ankle. Torso fully upright, hips extended, back neutral. Right arm straight and vertical above the right shoulder, biceps next to the ear, wrist straight, kettlebell resting on the back of the forearm. Left arm relaxed at the side. Eyes looking straight ahead.
```

`getup-5.png`
```text
Same character and style. Side view, facing right. Turkish get-up, phase 4 – standing finish: standing tall, feet hip-width apart, hips fully extended, glutes and abs tight, no arched back. Right arm straight and vertical directly over the shoulder, biceps next to the ear, wrist straight, kettlebell resting on the back of the forearm. Left arm relaxed at the side. Head neutral, eyes straight ahead.
```

---

### Snatch (Reißen) – `snatch`

**Technik:** Hike → explosive Hüftstreckung → Kettlebell nah am Körper nach oben, oben „durchstoßen“,
sodass sie weich auf dem Unterarm landet. Ziel ist derselbe Lockout wie beim Press.

`snatch-1.png`
```text
Same character and style. Side view, facing right. One-arm kettlebell snatch, starting back-swing ("hike") position: deep hip hinge, hips far back, knees softly bent, shins nearly vertical, back flat at about 45 degrees. Right arm straight, right hand on the handle, forearm against the inner thigh, kettlebell high between and behind the legs. Left arm relaxed and slightly back. Neck neutral, eyes on the floor a few meters ahead.
```

`snatch-2.png`
```text
Same character and style. Side view, facing right. Kettlebell snatch, overhead lockout: standing tall, hips fully extended, glutes and abs tight, no arched back. Right arm straight and vertical above the shoulder, biceps next to the ear, hand fully inserted into the handle, wrist straight, kettlebell resting softly on the back of the forearm. Left arm relaxed at the side. Head neutral, eyes straight ahead, feet flat hip-width apart.
```

---

### Halo – `halo`

**Technik:** Kettlebell umgedreht (Boden nach oben) an den Hörnern, enger Kreis um den Kopf,
Bauch fest, Rippen unten. Ansicht leicht schräg von vorne, damit man den Kreis um den Kopf sieht.

`halo-1.png`
```text
Same character and style. Three-quarter front view (character turned about 30 degrees toward the viewer, body facing right). Kettlebell halo, start position: standing tall, feet hip-width, abs braced, ribs down. Both hands hold the kettlebell by the horns, upside down with the bottom of the bell pointing up, in front of the chest/chin, elbows bent and pointing down. Neutral spine, head still, eyes straight ahead.
```

`halo-2.png`
```text
Same character and style. Three-quarter front view (character turned about 30 degrees toward the viewer, body facing right). Kettlebell halo, mid-circle: the kettlebell, still upside down and held by the horns with both hands, is passing close behind the head at neck height. Elbows bent and pointing up and forward, close to the head. Torso upright, abs braced, ribs down, no arched back, head stays neutral and does not dodge forward. Eyes straight ahead, feet hip-width apart.
```

---

### Koffertragen – `suitcase-carry`

**Technik:** Kettlebell wie ein Koffer seitlich, Arm gestreckt. Aufrecht, Schultern waagerecht,
**nicht** zur Kettlebell kippen; kleine, ruhige Schritte.

`suitcase-carry-1.png`
```text
Same character and style. Side view, facing right. Suitcase carry, standing: standing tall, feet hip-width, as if pulled up by a string on the head. Right arm hangs straight at the side, right hand grips the handle, kettlebell hanging beside the right thigh like a suitcase. Shoulders level and packed, torso perfectly vertical, no lean toward the weight. Core braced, left arm relaxed at the side. Eyes straight ahead.
```

`suitcase-carry-2.png`
```text
Same character and style. Side view, facing right. Suitcase carry, walking: mid-step with a short, calm stride – left foot forward, right foot behind pushing off, heel-to-toe. Kettlebell held in the right hand beside the right thigh, arm straight, kettlebell steady and not swinging. Torso tall and vertical, shoulders level, no lean toward the weight. Left arm swings naturally slightly forward. Eyes straight ahead.
```

---

### Ausfallschritt rückwärts (Goblet) – `reverse-lunge`

**Technik:** Goblet-Griff. Großer Schritt nach hinten, hinteres Knie sinkt Richtung Boden, vorderes
Knie über dem Fuß, Oberkörper aufrecht, Gewicht auf dem vorderen Fuß.

`reverse-lunge-1.png`
```text
Same character and style. Side view, facing right. Goblet reverse lunge, standing start: standing tall, feet hip-width apart. Kettlebell held in goblet grip: both hands on the horns, bell body against the chest at sternum height, elbows pointing down and close to the ribs. Neutral spine, braced core, glutes engaged, eyes straight ahead.
```

`reverse-lunge-2.png`
```text
Same character and style. Side view, facing right. Goblet reverse lunge, bottom position: right foot in front, flat, right knee bent 90 degrees and stacked over the ankle. Left leg stepped far back, left knee bent about 90 degrees and hovering just above the floor, on the ball of the left foot. Torso upright, back neutral, pelvis level. Kettlebell held in goblet grip against the chest, elbows down. Weight mostly on the front foot. Eyes straight ahead.
```

---

### Einbeiniges Kreuzheben – `single-leg-deadlift`

**Technik:** Hüftbeuge auf einem Bein, freies Bein streckt sich nach hinten, Kopf bis Ferse eine
Linie, Hüfte waagerecht (nicht aufdrehen). Kettlebell in der Hand gegenüber dem Standbein.

`single-leg-deadlift-1.png`
```text
Same character and style. Side view, facing right. Single-leg kettlebell deadlift, standing start: standing tall on both feet, hip-width apart, weight shifting onto the left leg. Right arm hangs straight at the side, right hand gripping the kettlebell handle, kettlebell beside the right thigh. Shoulders level and packed, neutral spine, core braced, left arm relaxed. Eyes straight ahead.
```

`single-leg-deadlift-2.png`
```text
Same character and style. Side view, facing right. Single-leg kettlebell deadlift, bottom position: balancing on the left leg with a slight knee bend. Hip hinge until the torso is nearly parallel to the floor; the right leg extends straight back in line with the torso, forming one straight line from head to right heel, right foot flexed. Hips square to the floor, no opening or rotation. Right arm hangs straight down under the shoulder, kettlebell just above the floor in front of the standing foot. Left arm slightly out for balance. Neck neutral, eyes on the floor.
```

---

### Bodendrücken – `floor-press`

**Technik:** Rückenlage, Knie aufgestellt. Oberarm ca. 45° vom Körper am Boden, Unterarm senkrecht,
Handgelenk gerade. Oben Arm gestreckt, Kettlebell über der Schulter.

`floor-press-1.png`
```text
Same character and style. Side view from slightly above, head on the left, body extended to the right. Kettlebell floor press, bottom position: lying on the back, both knees bent, feet flat on the floor. Right upper arm resting on the floor at about 45 degrees from the torso, elbow touching the floor, forearm vertical. Right hand grips the handle, wrist straight, kettlebell resting on the outside of the forearm above the chest. Left arm on the floor at the side. Head resting on the floor, eyes on the kettlebell.
```

`floor-press-2.png`
```text
Same character and style. Side view from slightly above, head on the left, body extended to the right. Kettlebell floor press, top position: lying on the back, both knees bent, feet flat. Right arm fully straight and vertical, pointing at the ceiling directly above the shoulder, wrist straight, kettlebell resting on the back of the forearm. Shoulder packed into the floor. Left arm on the floor at the side. Head resting on the floor, eyes on the kettlebell.
```

---

### Windmühle – `windmill`

**Technik:** Kettlebell über Kopf, Füße ~45° von der Kettlebell weggedreht, Hüfte zur Kettlebell-Seite
schieben, Arm bleibt senkrecht, Blick zur Kettlebell. Ansicht leicht schräg von vorne, damit die
Seitneigung erkennbar ist.

`windmill-1.png`
```text
Same character and style. Three-quarter front view (character turned about 45 degrees toward the viewer). Kettlebell windmill, start position: feet slightly wider than hip-width, both feet turned about 45 degrees away from the kettlebell side (toes pointing to the character's left). Right arm straight and vertical overhead, biceps next to the ear, wrist straight, kettlebell resting on the back of the forearm. Left arm relaxed at the side. Torso tall, neutral spine. Eyes looking up at the kettlebell.
```

`windmill-2.png`
```text
Same character and style. Three-quarter front view (character turned about 45 degrees toward the viewer). Kettlebell windmill, bottom position: hips pushed out to the right (kettlebell side), right leg straight, left knee slightly bent. Torso hinged and side-bent down to the left with a long neutral spine, chest turned toward the viewer. Left hand slides down the inside of the left leg to the floor near the left foot. Right arm stays straight and vertical, kettlebell directly overhead pointing at the ceiling, wrist straight. Eyes looking up at the kettlebell.
```

---

### High Pull – `high-pull`

**Technik:** Start wie beim einarmigen Swing. Am oberen Punkt den Ellbogen nach hinten-oben ziehen
(wie beim Bogenspannen), Kettlebell auf Brusthöhe nah am Körper; Hüfte zuerst, dann ziehen.

`high-pull-1.png`
```text
Same character and style. Side view, facing right. Kettlebell high pull, starting back-swing ("hike") position: deep hip hinge, hips far back, knees softly bent, shins nearly vertical, back flat at about 45 degrees. Right arm straight, right hand on the handle, forearm against the inner thigh, kettlebell high between and behind the legs. Left arm relaxed and slightly back. Neck neutral, eyes on the floor ahead.
```

`high-pull-2.png`
```text
Same character and style. Side view, facing right. Kettlebell high pull, top position: standing tall, hips fully extended, glutes and abs tight. Right elbow pulled back and up behind the torso to shoulder height, like drawing a bow; right hand grips the handle close to the chest, wrist straight, kettlebell at chest height close to the body. Shoulder packed down, not shrugged. Left arm relaxed, slightly forward. Torso square, eyes straight ahead.
```

---

### Thruster – `thruster`

**Technik:** Tiefe Kniebeuge mit Kettlebell im Rack → aus den Beinen hochdrücken und den Schwung direkt
in den Overhead-Lockout übertragen.

`thruster-1.png`
```text
Same character and style. Side view, facing right. Single kettlebell thruster, bottom position: deep squat with hips below knee height, torso upright, back neutral, knees forward and out over the toes, heels flat. Kettlebell in the right-hand rack position: wrist straight, bell resting on the outside of the forearm against the chest, elbow tucked down close to the body. Left arm extended forward for balance. Eyes straight ahead.
```

`thruster-2.png`
```text
Same character and style. Side view, facing right. Single kettlebell thruster, finish: legs fully straight, standing tall, hips extended, glutes and abs tight, ribs down, no arched back. Right arm straight and vertical above the shoulder, biceps next to the ear, wrist straight, kettlebell resting on the back of the forearm. Left arm relaxed at the side. Head neutral, eyes straight ahead, feet flat.
```

---

### Arm Bar – `armbar`

**Technik:** Rückenlage mit senkrechtem Arm → aufs Bein der Gegenseite rollen; Arm bleibt
senkrecht, Schulter gepackt, Blick zur Kettlebell. Leichte Kettlebell, viel Kontrolle.

`armbar-1.png`
```text
Same character and style. Side view from slightly above, head on the left, body extended to the right. Kettlebell arm bar, start: lying on the back, legs straight. Right arm fully straight and vertical, pointing at the ceiling above the right shoulder, hand gripping the handle, wrist straight, kettlebell resting on the back of the forearm. Left arm extended on the floor overhead or at the side. Shoulder packed. Eyes looking at the kettlebell.
```

`armbar-2.png`
```text
Same character and style. Side view from slightly above, head on the left, body extended to the right. Kettlebell arm bar, rolled position: the character has rolled onto the left side and partly onto the stomach; the right knee is bent and crossed over, resting on the floor in front of the straight left leg. Left arm extended along the floor above the head, head resting on it. Right arm stays fully straight and vertical, kettlebell pointing at the ceiling, wrist straight, shoulder packed. Eyes looking up at the kettlebell.
```

---

### Katze-Kuh – `cat-cow`

**Technik:** Vierfüßlerstand, Hände unter den Schultern, Knie unter der Hüfte. Langsam,
Wirbel für Wirbel. **Ohne Kettlebell.**

`cat-cow-1.png`
```text
Same character and style. Side view, facing right. No kettlebell in this image. Cat-cow mobility, "cat" position: on all fours, hands flat directly under the shoulders with straight arms, knees directly under the hips, tops of the feet on the floor. The whole spine rounded up toward the ceiling like an arch, pelvis tucked under, head dropped with the chin toward the chest, eyes looking at the knees.
```

`cat-cow-2.png`
```text
Same character and style. Side view, facing right. No kettlebell in this image. Cat-cow mobility, "cow" position: on all fours, hands flat directly under the shoulders with straight arms, knees directly under the hips, tops of the feet on the floor. The spine gently sagging toward the floor in a smooth curve, tailbone and chest lifted, shoulders away from the ears, head lifted with eyes looking forward and slightly up.
```

---

### World’s Greatest Stretch – `worlds-greatest-stretch`

**Technik:** Großer Ausfallschritt, beide Hände innen neben dem vorderen Fuß, hinteres Bein lang.
Dann den Arm auf der Seite des vorderen Beins zur Decke aufdrehen, Blick folgt der Hand.
**Ohne Kettlebell.**

`worlds-greatest-stretch-1.png`
```text
Same character and style. Side view, facing right. No kettlebell in this image. World's greatest stretch, down position: deep forward lunge with the right foot forward, flat, right knee bent about 90 degrees over the ankle. Left leg extended straight back, left knee off the floor, on the ball of the left foot. Hips sink low. Both hands flat on the floor on the inside of the right foot, arms straight. Back long and flat, eyes on the floor ahead.
```

`worlds-greatest-stretch-2.png`
```text
Same character and style. Three-quarter front view (character turned about 30 degrees toward the viewer). No kettlebell in this image. World's greatest stretch, rotation: deep forward lunge with the right foot forward, left leg extended straight back on the ball of the foot, hips low. Left hand stays flat on the floor inside the right foot. The torso rotates open toward the right and the right arm reaches straight up toward the ceiling, both arms forming one vertical line. Head turned, eyes following the raised right hand.
```

---

### Hüftbeuger-Dehnung – `hip-flexor-stretch`

**Technik:** Halbkniestand, vorderes Knie über dem Fuß. Gesäß anspannen, Becken aufrichten
(kein Hohlkreuz), Hüfte sanft nach vorne. Optional Arm der Knieseite nach oben.
**Ohne Kettlebell.**

`hip-flexor-stretch-1.png`
```text
Same character and style. Side view, facing right. No kettlebell in this image. Half-kneeling hip flexor stretch: left knee on the floor (optionally on a thin flat mat), top of the left foot on the floor behind. Right foot flat in front, right knee bent about 90 degrees, stacked over the ankle. Glutes squeezed, pelvis tucked under (posterior tilt), hips shifted gently forward. Torso upright, no arched lower back. Hands resting on the hips. Eyes straight ahead.
```

`hip-flexor-stretch-2.png`
```text
Same character and style. Side view, facing right. No kettlebell in this image. Half-kneeling hip flexor stretch with overhead reach: left knee on the floor, top of the left foot on the floor behind, right foot flat in front with the knee at 90 degrees over the ankle. Glutes squeezed, pelvis tucked, hips shifted gently forward. Left arm (kneeling-leg side) reaches straight up overhead, biceps by the ear; right hand rests on the right hip. Torso tall, ribs down, no arched lower back. Eyes straight ahead.
```

---

### Hüftbrücke – `glute-bridge`

**Technik:** Rückenlage, Knie aufgestellt, Füße flach. Kettlebell mit beiden Händen auf der Hüfte.
Oben bilden Knie, Hüfte und Schultern eine Linie, Gesäß fest, **kein** Hohlkreuz. Bodenübung,
deshalb leicht von oben wie beim Bodendrücken.

`glute-bridge-1.webp`
```text
Same character and style. Side view from slightly above, head on the left, body extended to the right. Kettlebell glute bridge, bottom position: lying on the back, head and shoulders resting on the floor. Both knees bent about 90 degrees, feet flat on the floor hip-width apart, heels about a forearm's length from the buttocks. The kettlebell lies upright on the hip crease (bottom of the bell on the hips), both hands holding the handle by its two sides to keep it steady, elbows bent and resting on the floor beside the torso. Buttocks just above the floor. Neutral spine, ribs down, eyes looking at the ceiling.
```

`glute-bridge-2.webp`
```text
Same character and style. Side view from slightly above, head on the left, body extended to the right. Kettlebell glute bridge, top position: upper back and shoulders on the floor, hips lifted until knees, hips and shoulders form one straight diagonal line. Knees bent about 90 degrees, shins vertical, feet flat hip-width apart, pressing through the heels. Glutes squeezed, ribs down, no arched lower back. The kettlebell rests upright on the hip crease, both hands holding the handle by its two sides, elbows bent. Head resting on the floor, eyes looking at the ceiling.
```

---

### Seitlicher Ausfallschritt – `lateral-lunge`

**Technik:** Goblet-Griff. Großer Schritt zur Seite, Fußspitzen nach vorne, Hüfte nach hinten auf das
Schrittbein setzen, das andere Bein bleibt gestreckt, beide Fersen am Boden. Ansicht **von vorne**:
In der Seitenansicht ginge der Schritt auf die Kamera zu und wäre nicht zu erkennen.

`lateral-lunge-1.webp`
```text
Same character and style. Front view (character facing the viewer), an exception to the side view. Kettlebell lateral lunge, standing start: standing tall, feet hip-width apart, toes pointing forward. Kettlebell held in goblet grip: both hands on the horns, bell upright with its body against the chest at sternum height, elbows pointing down and close to the ribs. Neutral spine, braced core, shoulders level, eyes straight ahead.
```

`lateral-lunge-2.webp`
```text
Same character and style. Front view (character facing the viewer), same camera position and scale as the previous image. Kettlebell lateral lunge, bottom position: the left leg has stepped wide out to the character's left side (right side of the image); left knee bent about 90 degrees and tracking over the left toes, left foot flat, hips pushed back and down over the left foot. The right leg stays fully straight, right foot flat on the floor, toes of both feet pointing forward. Torso leaning slightly forward from the hips with a long, neutral back, chest proud. Kettlebell in goblet grip against the chest, elbows down. Eyes straight ahead.
```

---

### Russian Twist – `russian-twist`

**Technik:** Sitzend, Knie gebeugt, **Füße am Boden** (Einsteigervariante). Oberkörper mit geradem
Rücken ca. 45° zurückgelehnt, Kettlebell an den Hörnern vor der Brust, Drehung aus dem Oberkörper.
Ansicht **leicht schräg von vorne**, weil die Drehung zur Seite in der reinen Seitenansicht auf die
Kamera zu ginge und nicht zu erkennen wäre.

`russian-twist-1.webp`
```text
Same character and style. Three-quarter front view (character turned about 30 degrees toward the viewer, body facing right). Kettlebell Russian twist, center position: sitting on the floor, knees bent about 90 degrees, both feet flat on the floor hip-width apart. Torso leaning back about 45 degrees with a long, straight back, chest open, core braced. Both hands hold the kettlebell by the horns, bell upright in front of the chest at sternum height, elbows bent and close to the body. Eyes looking forward over the kettlebell.
```

`russian-twist-2.webp`
```text
Same character and style. Three-quarter front view (character turned about 30 degrees toward the viewer, body facing right), same camera position and scale as the previous image. Kettlebell Russian twist, rotated position: sitting on the floor, knees bent about 90 degrees, both feet flat on the floor and not moving. Torso still leaning back about 45 degrees with a straight back, now rotated to the character's right; shoulders and chest turned toward the right. Both hands hold the kettlebell by the horns beside the right hip, the bell just above the floor and not touching it. Knees stay pointing up, hips stay square. Eyes following the kettlebell.
```

---

### Dead Bug – `dead-bug`

**Technik:** Rückenlage, Kettlebell mit beiden Händen über der Brust, Arme senkrecht gestreckt.
Knie über der Hüfte im rechten Winkel. Ein Bein gestreckt absenken, der untere Rücken bleibt am
Boden. Bodenübung, deshalb leicht von oben.

`dead-bug-1.webp`
```text
Same character and style. Side view from slightly above, head on the left, body extended to the right. Kettlebell dead bug, start position: lying on the back, lower back pressed gently into the floor. Both arms straight and vertical above the chest, both hands holding the kettlebell by the horns, bell upside down (bottom of the bell pointing at the ceiling), wrists straight. Both legs lifted in tabletop position: hips bent 90 degrees with the knees directly above the hips, knees bent 90 degrees, shins parallel to the floor. Head resting on the floor, eyes on the kettlebell.
```

`dead-bug-2.webp`
```text
Same character and style. Side view from slightly above, head on the left, body extended to the right. Kettlebell dead bug, leg extended: lying on the back, lower back stays pressed into the floor, no arch. Both arms straight and vertical above the chest, both hands holding the kettlebell by the horns, bell upside down, wrists straight. The left leg stays in tabletop position (knee above the hip, knee bent 90 degrees). The right leg (nearest to the viewer) is extended long and straight, heel hovering a hand's width above the floor. Head resting on the floor, eyes on the kettlebell.
```

---

### Halbkniender Press – `half-kneeling-press`

**Technik:** Halbkniestand, das Knie auf der Seite der Kettlebell (rechts) liegt am Boden direkt unter
der Hüfte, der linke Fuß steht vorne, Knie 90°. Gesäß des knienden Beins fest, Rippen unten.
Rack → Lockout: Arm senkrecht, Bizeps am Ohr.

`half-kneeling-press-1.webp`
```text
Same character and style. Side view, facing right. Half-kneeling kettlebell press, rack position: right knee on the floor directly under the right hip, top of the right foot on the floor behind. Left foot flat in front, left knee bent 90 degrees and stacked over the ankle. Torso tall and vertical, glutes squeezed, ribs down, no arched back. Kettlebell in the right-hand rack position: hand through the handle, wrist straight, bell resting on the outside of the forearm against the chest, elbow tucked down close to the ribs. Left hand resting on the hip or relaxed at the side. Eyes straight ahead.
```

`half-kneeling-press-2.webp`
```text
Same character and style. Side view, facing right. Half-kneeling kettlebell press, overhead lockout: right knee on the floor directly under the right hip, top of the right foot on the floor behind; left foot flat in front, left knee bent 90 degrees over the ankle. Torso tall and vertical, glutes squeezed, ribs down, no backward lean. Right arm straight and vertical above the shoulder, biceps next to the ear, wrist straight, kettlebell resting on the back of the forearm. Left hand resting on the hip or relaxed at the side. Eyes straight ahead. Kettlebell fully visible, not cut off at the top.
```

---

### Around the World – `around-the-world`

**Technik:** Aufrecht stehen, Hüfte bleibt still. Die Kettlebell wird um die Hüfte von Hand zu Hand
gereicht: vorne und hinter dem Rücken übergeben. Ansicht **leicht schräg von vorne**, damit Vorder-
und Rückseite der Hüfte und die Übergabe zu erkennen sind.

`around-the-world-1.webp`
```text
Same character and style. Three-quarter front view (character turned about 30 degrees toward the viewer, body facing right). Kettlebell around the world, front handover: standing tall, feet hip-width apart, knees soft, hips square and still, core braced. Both arms nearly straight and low; the right hand passes the kettlebell handle to the left hand directly in front of the hips at upper-thigh height, both hands briefly on the handle, bell hanging down. Shoulders down and relaxed, eyes straight ahead.
```

`around-the-world-2.webp`
```text
Same character and style. Three-quarter front view (character turned about 30 degrees toward the viewer, body facing right), same camera position and scale as the previous image. Kettlebell around the world, back handover: standing tall, feet hip-width apart, hips square and still, no leaning. Both arms reach behind the body; the hands meet behind the lower back at hip height and pass the kettlebell handle from the left hand to the right hand. The kettlebell is partly visible behind the right hip. Chest up, shoulders down, eyes straight ahead.
```

---

## 4. Checkliste aller Dateien

Status: ✅ = in der App eingebaut, ☐ = fehlt noch.

| Übung | Dateien | Status |
|---|---|---|
| Kreuzheben (`deadlift`) | `deadlift-1.png`, `deadlift-2.png` | ✅ |
| Goblet Squat (`goblet-squat`) | `goblet-squat-1.png`, `goblet-squat-2.png` | ✅ |
| Kettlebell Swing (`swing`) | `swing-1.png`, `swing-2.png` | ✅ |
| Einarmiger Swing (`one-arm-swing`) | `one-arm-swing-1.png`, `one-arm-swing-2.png` | ✅ |
| Clean (`clean`) | `clean-1.png`, `clean-2.png` | ✅ (`clean-1` vorläufig als Kopie von `one-arm-swing-1` – eigenes `clean-1.png` optional) |
| Überkopfdrücken (`press`) | `press-1.png`, `press-2.png` | ✅ |
| Push Press (`push-press`) | `push-press-1.png`, `push-press-2.png`, `push-press-3.png` | ✅ |
| Front Squat (`front-squat`) | `front-squat-1.png`, `front-squat-2.png` | ✅ |
| Einarmiges Rudern (`row`) | `row-1.png`, `row-2.png` | ✅ |
| Turkish Get-up (`getup`) | `getup-1.png`, `getup-2.png`, `getup-3.png`, `getup-4.png`, `getup-5.png` | ✅ |
| Snatch (`snatch`) | `snatch-1.png`, `snatch-2.png` | ✅ |
| Halo (`halo`) | `halo-1.png`, `halo-2.png` | ✅ |
| Koffertragen (`suitcase-carry`) | `suitcase-carry-1.png`, `suitcase-carry-2.png` | ✅ |
| Ausfallschritt rückwärts (`reverse-lunge`) | `reverse-lunge-1.png`, `reverse-lunge-2.png` | ✅ |
| Einbeiniges Kreuzheben (`single-leg-deadlift`) | `single-leg-deadlift-1.png`, `single-leg-deadlift-2.png` | ✅ |
| Bodendrücken (`floor-press`) | `floor-press-1.png`, `floor-press-2.png` | ✅ |
| Windmühle (`windmill`) | `windmill-1.png`, `windmill-2.png` | ✅ |
| High Pull (`high-pull`) | `high-pull-1.png`, `high-pull-2.png` | ✅ |
| Thruster (`thruster`) | `thruster-1.png`, `thruster-2.png` | ✅ |
| Arm Bar (`armbar`) | `armbar-1.png`, `armbar-2.png` | ✅ |
| Katze-Kuh (`cat-cow`) | `cat-cow-1.png`, `cat-cow-2.png` | ✅ |
| World’s Greatest Stretch (`worlds-greatest-stretch`) | `worlds-greatest-stretch-1.png`, `worlds-greatest-stretch-2.png` | ✅ |
| Hüftbeuger-Dehnung (`hip-flexor-stretch`) | `hip-flexor-stretch-1.png`, `hip-flexor-stretch-2.png` | ✅ |
| Hüftbrücke (`glute-bridge`) | `glute-bridge-1.webp`, `glute-bridge-2.webp` | ✅ |
| Seitlicher Ausfallschritt (`lateral-lunge`) | `lateral-lunge-1.webp`, `lateral-lunge-2.webp` | ✅ |
| Russian Twist (`russian-twist`) | `russian-twist-1.webp`, `russian-twist-2.webp` | ✅ |
| Dead Bug (`dead-bug`) | `dead-bug-1.webp`, `dead-bug-2.webp` | ✅ |
| Halbkniender Press (`half-kneeling-press`) | `half-kneeling-press-1.webp`, `half-kneeling-press-2.webp` | ✅ |
| Around the World (`around-the-world`) | `around-the-world-1.webp`, `around-the-world-2.webp` | ✅ |
| **Gesamt: 29 Übungen** | **62 Bilder** | **62 von 62 erledigt** |

---

## 5. Tipps

### Reihenfolge priorisieren

Am meisten bringen zuerst die Übungen, die im **Grundlagen-Plan** und im Aufwärmen bzw. Cool-down
vorkommen – die sieht man in den ersten Wochen ständig:

1. **Grundlagen-Plan:** `deadlift`, `goblet-squat`, `swing`, `getup`, `row`, `floor-press`, `suitcase-carry`
2. **Aufwärmen / Cool-down:** `cat-cow`, `worlds-greatest-stretch`, `halo`, `hip-flexor-stretch`
3. Danach der Rest (Kraft- und Fortgeschrittenen-Übungen): `one-arm-swing`, `clean`, `press`,
   `push-press`, `front-squat`, `snatch`, `reverse-lunge`, `single-leg-deadlift`, `windmill`,
   `high-pull`, `thruster`, `armbar`.

Das sind zuerst 11 Übungen mit 24 Bildern – damit ist die App für Einsteiger schon komplett bebildert.

### Qualitätscheck vor dem Speichern

Jedes Bild kurz prüfen, bevor du es herunterlädst:

- **Rücken gerade?** Bei Hüftbeuge-Übungen (Deadlift, Swing, Row, Single-Leg Deadlift) neutraler,
  flacher Rücken – kein Katzenbuckel, kein Hohlkreuz. Oben im Stand kein Zurücklehnen.
- **Kettlebell richtig gehalten?** Rack: Kettlebell außen auf dem Unterarm, Ellbogen am Rumpf,
  Handgelenk gerade. Overhead: Arm senkrecht, Bizeps am Ohr, Kettlebell auf der Unterarm-Rückseite.
  Goblet: an den Hörnern vor der Brust. Halo: umgedreht, Boden nach oben.
- **Richtige Hand / Seite?** Bei einseitigen Übungen Kettlebell in der rechten Hand (zum Betrachter).
- **Hände & Finger ok?** Fünf Finger, Hand umschließt den Griff wirklich, keine verschmolzenen
  oder doppelten Hände/Kettlebells.
- **Füße & Knie:** Fersen am Boden, wo verlangt; Knie zeigen in Richtung Fußspitzen.
- **Einheitlichkeit:** gleiche Figur, Kleidung, Farben, Größe im Bild, Blick nach rechts,
  gleicher Hintergrund, kein Text, kein Logo, kein Wasserzeichen.
- **Format:** quadratisch, ganzer Körper mit Rand sichtbar (Kopf, Hände, Füße, Kettlebell nicht abgeschnitten).

### Fehler gezielt korrigieren lassen

Nicht den ganzen Prompt neu schicken, sondern nur die Abweichung benennen – dann bleibt der Rest gleich:

- *„Keep everything identical, but make the back completely flat and neutral.“*
- *„Keep everything identical, but the kettlebell must rest on the outside of the forearm, wrist straight.“*
- *„Keep everything identical, but the arm must be perfectly vertical with the biceps next to the ear.“*
- *„Keep everything identical, but fix the right hand: five fingers wrapped around the handle.“*
- *„Keep everything identical, but show the full body with more margin – nothing cut off.“*
- *„Keep everything identical, but remove all text and the ground texture; plain #F2F2F2 background.“*
- *„Same character, same style as in the first image.“* – wenn Figur oder Zeichenstil abdriften.

Wenn ein Bild nach zwei, drei Korrekturen immer noch nicht stimmt: den Prompt einfach noch einmal
neu senden – ein frischer Versuch ist oft schneller als weiteres Nachbessern.
