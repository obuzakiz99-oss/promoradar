# Render one motion.html video to MP4 without the old laptop's tools: python scripts/render-motion.py <name> [extra.js] [out.mp4]
# Frames come from the page's own draw(t) in local Chrome (Playwright, channel="chrome"); sound is synthesised here:
# a quiet beat, a whoosh on every scene ('w') and a pop on every accent ('p') from init()'s fx list. No voice.
import sys, base64, pathlib, subprocess, wave
import numpy as np, imageio_ffmpeg
from playwright.sync_api import sync_playwright

name = sys.argv[1]
extra = sys.argv[2] if len(sys.argv) > 2 else None
out = pathlib.Path(sys.argv[3] if len(sys.argv) > 3 else f"{name}.mp4").resolve()
here = pathlib.Path(__file__).parent
html = (here / "motion.html").read_text(encoding="utf-8")
if extra:
    html = html.replace("let cur,EN=0;", (here / extra).read_text(encoding="utf-8") + "\nlet cur,EN=0;", 1)
page_file = here / f".render-{name}.html"
page_file.write_text(html, encoding="utf-8")
FPS, SR = 30, 44100
ff = imageio_ffmpeg.get_ffmpeg_exe()
video_tmp = out.with_suffix(".video.mp4")
audio_tmp = out.with_suffix(".wav")

with sync_playwright() as pw:
    b = pw.chromium.launch(channel="chrome")
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    pg.goto(page_file.as_uri())
    pg.wait_for_timeout(800)
    info = pg.evaluate(f"(()=>{{const r=init('{name}');return r}})()")
    total, fx = info["T"], info["fx"]
    n = int(total * FPS)
    enc = subprocess.Popen([ff, "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-i", "-",
                            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", str(video_tmp)], stdin=subprocess.PIPE)
    for i in range(n):
        d = pg.evaluate(f"(()=>{{draw({i / FPS});return c.toDataURL('image/jpeg',.93)}})()")
        enc.stdin.write(base64.b64decode(d.split(",", 1)[1]))
        if i % 60 == 0:
            print(f"frame {i}/{n}", flush=True)
    enc.stdin.close(); enc.wait()
    b.close()

# sound
L = int(total * SR) + SR
a = np.zeros(L)
t = np.arange(L) / SR
beat = 0.5
for k in np.arange(0, total, beat):          # soft kick + hat
    s = int(k * SR); m = min(L - s, int(.18 * SR)); tt = np.arange(m) / SR
    a[s:s + m] += .32 * np.sin(2 * np.pi * (55 + 90 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 18)
    h = int((k + beat / 2) * SR)
    if h < L:
        m2 = min(L - h, int(.05 * SR)); a[h:h + m2] += .05 * np.random.randn(m2) * np.exp(-np.arange(m2) / SR * 80)
for at, kind in fx:
    s = int(at * SR)
    if kind == "w":                            # whoosh: filtered noise sweep
        m = min(L - s, int(.35 * SR)); n_ = np.random.randn(m); env = np.sin(np.linspace(0, np.pi, m)) ** 2
        n_ = np.convolve(n_, np.ones(12) / 12, "same"); a[s:s + m] += .25 * n_ * env
    else:                                      # pop
        m = min(L - s, int(.12 * SR)); tt = np.arange(m) / SR
        a[s:s + m] += .35 * np.sin(2 * np.pi * (900 - 2500 * tt) * tt) * np.exp(-tt * 35)
a = a[: int(total * SR)]
a = (a / max(1e-9, np.abs(a).max()) * .8 * 32767).astype(np.int16)
with wave.open(str(audio_tmp), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes())

subprocess.run([ff, "-y", "-loglevel", "error", "-i", str(video_tmp), "-i", str(audio_tmp), "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
                "-shortest", "-movflags", "+faststart", str(out)], check=True)
video_tmp.unlink(); audio_tmp.unlink(); page_file.unlink()
print("done", out, f"{total:.1f}s")
