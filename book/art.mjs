import fs from 'node:fs';
import path from 'node:path';
export function artBundle(R) {
  const dir = path.join(R, 'src/art'), art = {};
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.svg')).sort()) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    art[f.replace('.svg', '')] = { vb: s.match(/viewBox="([^"]+)"/)[1], body: s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim() };
  }
  return art;
}
