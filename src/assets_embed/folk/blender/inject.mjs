// node inject.mjs RAW.glb WORK/NAME OUT.glb [colour size] [quality]: puts the new mesh and pictures into the raw model; its skeleton and clips stay
import { createRequire } from 'module'; const req = createRequire((process.env.GT || '/tmp/gt') + '/x.js'); const imp = async n => import(req.resolve(n));
const { NodeIO } = await imp('@gltf-transform/core'), { ALL_EXTENSIONS, EXTTextureWebP } = await imp('@gltf-transform/extensions'), F = await imp('@gltf-transform/functions'), { MeshoptEncoder } = await imp('meshoptimizer'), sharp = (await imp('sharp')).default, fs = await import('fs');
const [raw, work, out, size = '1024', q = '82'] = process.argv.slice(2); await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }), d = await io.read(raw), r = d.getRoot(), buf = r.listBuffers()[0];
const D = JSON.parse(fs.readFileSync(work + '.json')), node = r.listNodes().find(n => n.getSkin() && n.getMesh()), skin = node.getSkin(), jn = skin.listJoints().map(j => j.getName().replace('mixamorig:', '')), map = D.joints.map(j => { const i = jn.indexOf(j); if (i < 0) throw Error('joint ' + j); return i; });
const acc = (t, a) => d.createAccessor().setType(t).setArray(a).setBuffer(buf), p = d.createPrimitive();
p.setAttribute('POSITION', acc('VEC3', new Float32Array(D.P))).setAttribute('NORMAL', acc('VEC3', new Float32Array(D.N))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(D.UV))).setAttribute('JOINTS_0', acc('VEC4', new Uint8Array(D.J.map((v, i) => D.W[i] ? map[v] : 0)))).setAttribute('WEIGHTS_0', acc('VEC4', new Float32Array(D.W))).setIndices(acc('SCALAR', new Uint16Array(D.I)));
const old = node.getMesh();
{ const a = old.listPrimitives()[0].getAttribute('POSITION'), lo = a.getMin([]), hi = a.getMax([]), [L, H] = D.bb, P = p.getAttribute('POSITION').getArray(), s = [0, 1, 2].map(i => (hi[i] - lo[i]) / (H[i] - L[i])); // the raw model keeps its points in a packed space; the skeleton expects that
  console.log('space', s.map(v => v.toFixed(4)).join(' ')); for (let i = 0; i < P.length; i++) P[i] = lo[i % 3] + (P[i] - L[i % 3]) * s[i % 3]; } for (const m of r.listMeshes()) m.dispose(); for (const t of r.listTextures()) t.dispose(); for (const m of r.listMaterials()) m.dispose();
const tex = async (f, s, k) => d.createTexture(k).setMimeType('image/webp').setImage(await sharp(f).removeAlpha().resize(+s, +s).webp({ quality: +k === k ? k : +q, effort: 6 }).toBuffer());
d.createExtension(EXTTextureWebP).setRequired(true); const mat = d.createMaterial('body').setRoughnessFactor(.85).setMetallicFactor(0).setBaseColorTexture(await tex(work + '_c.png', size, 'c'));
if (fs.existsSync(work + '_e.png')) mat.setEmissiveTexture(await tex(work + '_e.png', +size / 2, 'e')).setEmissiveFactor([1, 1, 1]);
p.setMaterial(mat); node.setMesh(d.createMesh('body').addPrimitive(p));
if (process.env.NOCLIPS) for (const a of r.listAnimations()) a.dispose();
await d.transform(F.prune(), F.dedup(), F.quantize({ quantizePosition: 13, quantizeNormal: 8, quantizeTexcoord: 11, quantizeWeight: 8 }), F.meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(out, d); console.log(out, fs.statSync(out).size);
