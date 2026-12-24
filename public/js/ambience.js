// A quiet tanpura-like drone, synthesised in the browser. Off until the visitor asks for it.
let ctx, out, timer, step = 0;
const NOTES = [98, 130.81, 130.81, 65.41];
function pluck(freq, when) {
  const env = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(freq * 9, when); lp.frequency.exponentialRampToValueAtTime(freq * 2.5, when + 4);
  env.gain.setValueAtTime(0, when); env.gain.linearRampToValueAtTime(0.16, when + 0.04); env.gain.exponentialRampToValueAtTime(0.0008, when + 5.5);
  for (const [m, g, d] of [[1, 1, 0], [2, 0.5, 2], [3, 0.36, -3], [4, 0.22, 4], [5, 0.14, -2]]) { const o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.value = freq * m; o.detune.value = d; v.gain.value = g; o.connect(v).connect(env); o.start(when); o.stop(when + 5.6); }
  env.connect(lp).connect(out);
}
export function toggleAmbience(on) {
  if (on) {
    if (!ctx) { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0; const d = ctx.createDelay(1), f = ctx.createGain(); d.delayTime.value = 0.33; f.gain.value = 0.38; out.connect(ctx.destination); out.connect(d); d.connect(f).connect(d); f.connect(ctx.destination); }
    ctx.resume(); out.gain.setTargetAtTime(0.55, ctx.currentTime, 0.8);
    const tick = () => pluck(NOTES[step++ % 4], ctx.currentTime + 0.05); tick(); clearInterval(timer); timer = setInterval(tick, 1350);
  } else { clearInterval(timer); if (ctx) { out.gain.setTargetAtTime(0, ctx.currentTime, 0.4); setTimeout(() => { if (out.gain.value < 0.05) ctx.suspend(); }, 2500); } }
}
