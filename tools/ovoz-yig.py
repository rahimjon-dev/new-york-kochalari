# Yozilgan iboralardan eng aniqini tanlab, bitta gps.mp3 va ovoz.js ga yig'ish
# python ovoz-yig.py <wav papkasi> <whisper modeli> <chiqish papkasi>      kerak: faster-whisper, numpy, ffmpeg
import sys, json, glob, os, re, wave, subprocess, difflib
import numpy as np
from faster_whisper import WhisperModel
W, WM, OUT = sys.argv[1:4]; L = json.load(open(f'{W}/royxat.json')); C = f'{W}/eshitildi.json'; H = json.load(open(C)) if os.path.exists(C) else {}
m = WhisperModel(WM, device='cpu', compute_type='int8', cpu_threads=4); SR = 24000
def rd(f): w = wave.open(f); return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
def r16(f): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'], check=True, capture_output=True).stdout, np.float32)
def nz(s):
    for x, y in (('500', 'besh yuz'), ('300', 'uch yuz'), ('200', 'ikki yuz'), ('100', 'yuz')): s = s.replace(x, y)
    return re.sub(r'[^a-z0-9 ]', '', s.lower().replace("o'", 'o').replace("g'", 'g').replace('ʻ', '').replace('‘', '').replace('’', '')).strip()
def cut(a, one):  # boshi va oxiridagi jimlikni, bitta so'zdan keyingi yoki dumdagi begona tovushni kesish
    n = 240; e = np.array([np.sqrt(np.mean(a[i:i + n] ** 2)) for i in range(0, len(a) - n, n)]); k = np.where(e > max(.006, e.max() * .035))[0]; g = np.where(np.diff(k) > (22 if one else 32))[0]
    if len(g) and (one or k[-1] - k[g[-1] + 1] < 18): k = k[:g[0 if one else -1] + 1]
    a = a[max(0, k[0] * n - 480):min(len(a), k[-1] * n + 2160)].copy(); f = 240; a[:f] *= np.linspace(0, 1, f); a[-f * 3:] *= np.linspace(1, 0, f * 3); return a
out = []; K = {}; X = {}; at = 0
for q in L:
    best = None
    for f in sorted(glob.glob(f"{W}/{q['i']}_*.wav")):
        n = os.path.basename(f)
        if n not in H: s, _ = m.transcribe(r16(f), language='uz', beam_size=3, initial_prompt="O'zbekcha: chapga buriling, o'ngga buriling, metrdan keyin, manzil, ko'chasi."); H[n] = ' '.join(x.text for x in s).strip(); json.dump(H, open(C, 'w'), ensure_ascii=False)
        a = cut(rd(f), ' ' not in q['t']); sc = difflib.SequenceMatcher(None, nz(q['t']), nz(H[n])).ratio()
        if best is None or sc > best[0] + .04: best = (sc, a, n)
    sc, a, n = best; print(f"{sc:.2f} {n:9} {len(a) / SR:.2f}s  {q['t']}  <-  {H[n]}"); r = np.sqrt(np.mean(a[np.abs(a) > .01] ** 2)); a = np.clip(a * (.13 / r), -.97, .97)
    K[q['id']] = [round(at / SR, 3), round(len(a) / SR, 3)]; X[q['id']] = q['t']; out += [a, np.zeros(int(SR * .12), np.float32)]; at += len(a) + int(SR * .12)
json.dump(H, open(C, 'w'), ensure_ascii=False); a = np.concatenate(out); w = wave.open(f'{W}/gps.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{W}/gps.wav', '-c:a', 'libmp3lame', '-b:a', '40k', '-ac', '1', f'{OUT}/gps.mp3'], check=True)
open(f'{OUT}/ovoz.js', 'w').write("// GPS ovozi: gps.mp3 ichidagi iboralar o'rni [boshlanishi, uzunligi] (tools/ovoz.mjs, tools/ovoz-yig.py)\n// Ovoz: Gapiring by Gapi (gapi.uz), Kyutai Pocket TTS asosida, CC BY 4.0\nwindow.GPSOVOZ = " + json.dumps({'f': 'gps.mp3?2', 'k': K, 't': X}, ensure_ascii=False, separators=(',', ':')) + ';\n'); print(at / SR, os.path.getsize(f'{OUT}/gps.mp3'))
