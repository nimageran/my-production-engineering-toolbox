// Reads a STEP file inside the browser. Nothing is uploaded.
importScripts('occt-import-js.js');
onmessage = async e => {
  try {
    const occt = await occtimportjs({ locateFile: f => f });
    const r = occt.ReadStepFile(new Uint8Array(e.data), { linearUnit: 'meter', linearDeflectionType: 'bounding_box_ratio', linearDeflection: 0.001, angularDeflection: 0.5 });
    if (!r.success || !r.meshes.length) throw Error('no shapes found');
    const names = []; const walk = (n, up) => { const nm = n.name || up; (n.meshes || []).forEach(i => names[i] = nm); (n.children || []).forEach(c => walk(c, nm)); }; if (r.root) walk(r.root, '');
    const out = r.meshes.map((m, i) => ({
      name: names[i] || m.name || '',
      color: m.color || null, faces: (m.brep_faces || []).map(f => ({ first: f.first, last: f.last, color: f.color || null })),
      pos: new Float32Array(m.attributes.position.array), nor: m.attributes.normal ? new Float32Array(m.attributes.normal.array) : null, idx: new Uint32Array(m.index.array) }));
    postMessage({ ok: true, meshes: out }, out.flatMap(m => [m.pos.buffer, m.idx.buffer, ...(m.nor ? [m.nor.buffer] : [])]));
  } catch (err) { postMessage({ ok: false, error: String(err && err.message || err) }); }
};
