// node pack.mjs gear|wear OUT.glb SIZE QUALITY: one picture, one named mesh per weapon (metres, hand at the origin) or per worn piece (in the space of its bone)
import { createRequire } from 'module'; const req = createRequire((process.env.GT || '/tmp/gt') + '/x.js'); const imp = async n => import(req.resolve(n));
const { NodeIO, Document } = await imp('@gltf-transform/core'), { ALL_EXTENSIONS, EXTTextureWebP } = await imp('@gltf-transform/extensions'), F = await imp('@gltf-transform/functions'), { MeshoptEncoder } = await imp('meshoptimizer'), sharp = (await imp('sharp')).default, fs = await import('fs');
const [kind, out, size = '1024', q = '80'] = process.argv.slice(2), W = process.env.WORK || '/tmp/work', RAW = process.env.RAW || '/tmp/raw'; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const D = JSON.parse(fs.readFileSync(`${W}/${kind}.json`)), META = JSON.parse(fs.readFileSync(`${W}/${kind}_meta.json`)), d = new Document(), buf = d.createBuffer(), sc = d.createScene();
d.createExtension(EXTTextureWebP).setRequired(true);
const tex = async (f, s, k, ql) => d.createTexture(k).setMimeType('image/webp').setImage(await sharp(f).removeAlpha().resize(s, s).webp({ quality: ql, effort: 6 }).toBuffer());
const mat = d.createMaterial(kind).setRoughnessFactor(.8).setMetallicFactor(0).setBaseColorTexture(await tex(`${W}/${kind}_c.png`, +size, 'c', +q)).setEmissiveTexture(await tex(`${W}/${kind}_e.png`, +size / 2, 'e', 60)).setEmissiveFactor([1, 1, 1]);
const U = 20, roles = {};
async function role(r) { if (roles[r]) return roles[r]; const g = await io.read(`${RAW}/${r}.glb`), R = g.getRoot(), n = R.listNodes().find(n => n.getSkin() && n.getMesh()), a = n.getMesh().listPrimitives()[0].getAttribute('POSITION'), bb = JSON.parse(fs.readFileSync(`${W}/${r}.json`)).bb, lo = a.getMin([]), hi = a.getMax([]), sk = n.getSkin(), I = sk.getInverseBindMatrices();
  return roles[r] = { lo, L: bb[0], s: [0, 1, 2].map(i => (hi[i] - lo[i]) / (bb[1][i] - bb[0][i])), ibm: Object.fromEntries(sk.listJoints().map((j, i) => [j.getName().replace('mixamorig:', ''), I.getElement(i, [])])) }; }
for (let m = 0; m < META.length; m++) {
  const M = META[m], P = [], N = [], T = [], I = [], map = new Map(); let f;
  if (kind === 'gear') f = (p, n) => [[(p[0] * U - M.off[0] - M.gx) * M.s, (p[1] * U - M.g) * M.s, (p[2] * U + M.off[1]) * M.s], n];
  else if (M.id[0] === 'kit') f = (p, n) => [[(p[0] - M.off[0] / U) * 3.0, p[1] * 3.0, (p[2] + M.off[1] / U) * 3.0], n];
  else { const r = await role(M.id[0]), b = r.ibm[M.id[2]]; if (!b) throw Error(M.id.join()); const ap = (v, w) => [0, 1, 2].map(i => b[i] * v[0] + b[i + 4] * v[1] + b[i + 8] * v[2] + (w ? b[i + 12] : 0)); f = (p, n) => { const q = [p[0] - M.off[0] / U, p[1], p[2] + M.off[1] / U], w = q.map((v, i) => r.lo[i] + (v - r.L[i]) * r.s[i]), k = ap(n, 0), l = Math.hypot(...k); return [ap(w, 1), k.map(v => v / l)]; }; }
  for (let t = 0; t < D.pid.length; t++) if (D.pid[t] === m) for (let k = 0; k < 3; k++) { const i = D.I[t * 3 + k]; if (!map.has(i)) { map.set(i, P.length / 3); const [p, n] = f(D.P.slice(i * 3, i * 3 + 3), D.N.slice(i * 3, i * 3 + 3)); P.push(...p); N.push(...n); T.push(D.UV[i * 2], D.UV[i * 2 + 1]); } I.push(map.get(i)); }
  if (!I.length) { console.log('empty', M); continue; }
  const acc = (t, a) => d.createAccessor().setType(t).setArray(a).setBuffer(buf), pr = d.createPrimitive().setMaterial(mat).setAttribute('POSITION', acc('VEC3', new Float32Array(P))).setAttribute('NORMAL', acc('VEC3', new Float32Array(N))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(T))).setIndices(acc('SCALAR', new Uint16Array(I)));
  const name = kind === 'gear' ? M.n : M.id.join('_'); sc.addChild(d.createNode(name).setMesh(d.createMesh(name).addPrimitive(pr)));
}
await d.transform(F.quantize({ quantizePosition: 12, quantizeNormal: 8, quantizeTexcoord: 12 }), F.meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(out, d); console.log(out, fs.statSync(out).size, META.length);
