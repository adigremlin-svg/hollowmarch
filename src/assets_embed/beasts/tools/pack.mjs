// raw glb -> slim monster glb: picks and renames clips, turns the model to face +Z, simplifies, webp texture, meshopt
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { resample, prune, dedup, quantize, meshopt, textureCompress, weld, simplify } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'; import sharp from 'sharp'; import fs from 'fs';
const [cfgf, outdir, ...only] = process.argv.slice(2); const CFG = JSON.parse(fs.readFileSync(cfgf)); fs.mkdirSync(outdir, { recursive: true }); await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }); import("@gltf-transform/core");
let sum = 0;
for (const [k, c] of Object.entries(CFG)) { if (only.length && !only.includes(k)) continue;
  const d = await io.read(c.raw), r = d.getRoot(), buf = r.listBuffers()[0], src = {}; for (const a of r.listAnimations()) src[a.getName()] = a;
  const keep = new Set();
  for (const [name, def] of Object.entries(c.clips)) { const [sn, t0, t1, pp] = Array.isArray(def) ? def : [def]; const a = src[sn]; if (!a) { console.log('!! no clip', k, sn); continue; }
    const na = d.createAnimation(name); keep.add(na);
    for (const ch of a.listChannels()) { const s = ch.getSampler(), T = Array.from(s.getInput().getArray()), V = s.getOutput().getArray(), n = s.getOutput().getElementSize(); let ti = [], vi = [];
      if (t0 === undefined) { ti = T; vi = Array.from(V); if (ti[ti.length - 1] < 0.05) { ti = [0, 1]; vi = [...vi.slice(0, n), ...vi.slice(0, n)]; } }
      else { const at = t => { let i = 0; while (i < T.length - 2 && T[i + 1] <= t) i++; const u = T.length < 2 ? 0 : Math.min(1, Math.max(0, (t - T[i]) / (T[i + 1] - T[i]))), o = []; for (let j = 0; j < n; j++) o.push(V[i * n + j] * (1 - u) + (V[(i + 1) * n + j] ?? V[i * n + j]) * u); if (n === 4) { const l = Math.hypot(...o); return o.map(x => x / l); } return o; };
        const N = Math.max(2, Math.round((t1 - t0) * 15)); for (let i = 0; i <= N; i++) { ti.push((t1 - t0) * i / N); vi.push(...at(t0 + (t1 - t0) * i / N)); } }
      if (c.damp && /Attack|Slam/.test(name) && ch.getTargetPath() === 'translation' && c.damp.includes(ch.getTargetNode().getName())) { const f = vi.slice(0, 3); vi = vi.map((v, i) => f[i % 3] + (v - f[i % 3]) * 0.3); }
      if (c.pin && ch.getTargetPath() === 'translation' && c.pin[ch.getTargetNode().getName()]) { const f = c.pin[ch.getTargetNode().getName()]; vi = vi.map((v, i) => f[i % 3] + (v - f[i % 3]) * 0.12); } // keep a floating body in place
      if (pp || (c.pingpong || []).includes(name)) { const D = ti[ti.length - 1]; for (let i = ti.length - 2, L = i; i >= 0; i--) { ti.push(2 * D - ti[i]); vi.push(...vi.slice(i * n, i * n + n)); } }
      if ((c.loop || []).includes(name) && ti.length > 2) { const D = ti[ti.length - 1] / (ti.length - 1) ; ti.push(ti[ti.length - 1] + D * 2); vi.push(...vi.slice(0, n)); }
      const i = d.createAccessor().setType('SCALAR').setArray(new Float32Array(ti)).setBuffer(buf), o = d.createAccessor().setType(s.getOutput().getType()).setArray(new Float32Array(vi)).setBuffer(buf);
      const ns = d.createAnimationSampler().setInput(i).setOutput(o).setInterpolation('LINEAR'); na.addSampler(ns).addChannel(d.createAnimationChannel().setTargetNode(ch.getTargetNode()).setTargetPath(ch.getTargetPath()).setSampler(ns)); } }
  for (const a of Object.values(src)) if (!keep.has(a)) { a.listChannels().forEach(x => x.dispose()); a.listSamplers().forEach(x => x.dispose()); a.dispose(); }
  const scene = r.listScenes()[0], root = scene.listChildren()[0]; const q = c.rot || [0, 0, 0, 1], w = d.createNode('Turn').setRotation(q); scene.removeChild(root); w.addChild(root); scene.addChild(w);
  let tris = 0; r.listMeshes().forEach(m => m.listPrimitives().forEach(p => tris += p.getIndices().getCount() / 3)); const max = c.tris || 2800;
  const fx = [prune(), dedup(), weld()]; if (tris > max) fx.push(simplify({ simplifier: MeshoptSimplifier, ratio: max / tris, error: 0.02 }));
  fx.push(resample({ tolerance: 5e-4 }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [c.tex || 512, c.tex || 512], quality: 80 }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await d.transform(...fx); const o = `${outdir}/${k}.glb`; await io.write(o, d); let t2 = 0; r.listMeshes().forEach(m => m.listPrimitives().forEach(p => t2 += p.getIndices().getCount() / 3)); const sz = fs.statSync(o).size; sum += sz; console.log(k, Math.round(sz / 1024) + 'KB', tris + '->' + t2, r.listAnimations().map(a => a.getName()).join(' ')); }
console.log('TOTAL', Math.round(sum / 1024), 'KB');
