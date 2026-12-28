// Takes the progress to another device: the save as one line of text, and back again.
const pack = async (bytes, S) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(S)).arrayBuffer());
export async function toCode(save) { const b = await pack(new TextEncoder().encode(JSON.stringify(save)), new CompressionStream('deflate')); let s = ''; for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.subarray(i, i + 4096)); return 'SAND1.' + btoa(s); }
// Gives the save, or nothing when the text is not a whole code.
export async function fromCode(text) {
  const t = String(text).replace(/\s+/g, ''); if (!t.startsWith('SAND1.')) return null;
  try { const b = Uint8Array.from(atob(t.slice(6)), c => c.charCodeAt(0)), t2 = new TextDecoder().decode(await pack(b, new DecompressionStream('deflate'))), s = t2.includes('<') ? null : JSON.parse(t2); return s?.v === 4 && s.design && s.done && typeof s.done === 'object' ? s : null; } catch { return null; }
}
