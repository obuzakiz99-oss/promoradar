---
name: video
description: Makes a finished 15–40 s vertical clip with sound for one of the owner's social accounts, from script to checked MP4 plus post text. Use for "зроби відео про …" or /video <account> <topic>.
---

# Topic → finished clip

1. **Read** `accounts/<account>.md` and `accounts/journal.md`. Same topic or same visual style in the last 30 days → say so and offer a different angle.
2. **Script.** Write 10 first lines, pick one. Then a table: second · picture · words on screen · sound. Rules:
   - the first frame already shows the surprising thing: no logo, no title card, no fade from black;
   - one idea per clip; something changes every 2–3 seconds;
   - one task for the viewer ("pause it", "find it", "would you make it?");
   - the end leads back to the start, so the loop is not visible;
   - text at least 60 px high, away from the top 220 px, the bottom 400 px and the right 140 px, where the apps draw their buttons.
3. **Build** one HTML file in the scratchpad (canvas, SVG or WebGL) that sets `window.DURATION` and `window.draw(t)`. The picture depends only on `t`: no `Date.now()`, no `requestAnimationFrame`, random numbers from a fixed seed. Images and fonts to wait for go in `window.ready`.
   The older PromoRadar clips use `scripts/motion.html` + `scripts/render-motion.py`; those need Windows fonts and Chrome on the owner's computer.
4. **Sound.** Synthesise music and effects in Python or ffmpeg into one WAV, with accents on the cuts. Voice-over only through a service the owner has connected; without one, make the clip work with text and effects and say there is no voice. No music or footage with unclear rights.
5. **Render and check.**
   ```bash
   node .claude/skills/video/render.mjs scene.html clip.mp4 --audio=mix.wav
   .claude/skills/video/check.sh clip.mp4
   ```
   Make a 3–4 s draft first (a smaller `DURATION`) and look at it. A full 30 s clip takes about a minute or more, heavy WebGL longer.
   `check.sh` tests length, size, loudness and the first frame, and saves a contact sheet. **Open the sheet and look:** is the first frame clear without sound? Is all text readable and uncut? Fix every `FAIL`.
6. **Hand over** the MP4 with: post text, 3 alternative first lines, description, up to 3 hashtags. If the clip shows a result of a tool or a game, everything in it must be real or labelled as an illustration.
7. **Do not publish.** Ask for a yes to the exact text and file. After the clip is accepted add a row to `accounts/journal.md`; fill views and likes only from numbers the owner gives or that you can see yourself.
