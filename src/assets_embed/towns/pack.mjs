import { NodeIO, Document } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { dedup, prune, quantize, reorder, weld, mergeDocuments, unpartition } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import fs from 'fs';
const B = '/tmp/kk/kkm/addons/kaykit_medieval_hexagon_pack/Assets/gltf/';
const list = JSON.parse(fs.readFileSync('/tmp/tw/list.json', 'utf8'));
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const out = new Document(); out.createBuffer();
const scene = out.createScene('S');
for (const f of list) {
  const d = await io.read(B + f);
  for (const t of d.getRoot().listTextures()) t.dispose();
  const map = mergeDocuments(out, d);
}
await out.transform(unpartition());
// put every model root node into one scene
const root = out.getRoot(); const sc = root.listScenes();
for (const s of sc) if (s !== scene) { for (const n of s.listChildren()) scene.addChild(n); s.dispose(); }
root.setDefaultScene(scene);
for (const m of root.listMaterials()) { m.setBaseColorTexture(null); }
await out.transform(dedup(), weld(), prune({ keepAttributes: true }), quantize(), reorder({ encoder: MeshoptEncoder }));
out.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
const glb = await io.writeBinary(out);
fs.writeFileSync('/tmp/tw/towns.glb', glb);
console.log('bytes', glb.length, scene.listChildren().map(n => n.getName()).join(' '));
