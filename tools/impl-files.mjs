import fs from 'node:fs';
import path from 'node:path';

/** 从测试文件找到它测的实现文件，并给出可自动翻转的变异候选点。
 *
 *  抽两个脚本都要用（spot-check 的现场变异、backtrace 的任务包），所以单独一层。
 *  两条硬约束：
 *   · 只认 `src/` 下的 import——测试若 import 了别处，说明它不是验收测试（C4 会拦）
 *   · 有预算（默认 20 个文件 / 600 行）：超了就不是"抽验"，是"通读"，token 会失控
 *
 *  测试常经 `src/app.ts` 这类门面间接调用实现（用例 → domain），所以只读测试直接 import
 *  的文件会漏掉真正含分支/拒绝判断的代码：收集时按相对 import 广度优先跟随，直到预算用完。
 */

/** @returns {{files:{rel:string,body:string,lines:number}[], note:string}} */
export function collectImpl(root, testRel, { maxFiles = 20, maxLines = 600 } = {}) {
  const abs = path.join(root, testRel);
  let txt = '';
  try { txt = fs.readFileSync(abs, 'utf8'); } catch { return { files: [], note: '测试文件读不到' }; }

  const relImport = /(?:from\s+|import\s*\(\s*|require\s*\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g;
  const resolve = (base) => {
    // TS 的 import 通常不带扩展名，得自己补：approve → approve.ts / approve/index.ts
    const tries = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, `${base}.mjs`, path.join(base, 'index.ts')];
    for (const p of tries) {
      try { if (fs.statSync(p).isFile()) return p; } catch { /* 继续试下一个 */ }
    }
    return null;
  };

  const files = [];
  let budget = maxLines;
  const seen = new Set();
  const queue = [...txt.matchAll(relImport)]
    .map((m) => resolve(path.resolve(path.dirname(abs), m[1])))
    .filter(Boolean);

  while (queue.length && files.length < maxFiles) {
    const hit = queue.shift();
    const rel = path.relative(root, hit).split(path.sep).join('/');
    if (!rel.startsWith('src/') || seen.has(rel)) continue;
    let body = '';
    try { body = fs.readFileSync(hit, 'utf8'); } catch { continue; }
    const lines = body.split('\n').length;
    if (budget - lines < 0) continue;
    seen.add(rel);
    budget -= lines;
    files.push({ rel, body, lines });
    for (const m of body.matchAll(relImport)) {
      const next = resolve(path.resolve(path.dirname(hit), m[1]));
      if (next) queue.push(next);
    }
  }
  return { files, note: '' };
}

/** 可自动翻转的单点变异：只碰一个运算符/布尔字面量，改错也只错一处，还原可靠。 */
const FLIPS = [
  // 顺序有意义：长的先匹配，`>=` 不会被当成 `>` + `=`
  ['>=', '>'], ['<=', '<'],
  // `>` ↔ `>=` 是 off-by-one 最典型的变异点，必须能翻
  ['>', '>='], ['<', '<='],
  ['===', '!=='], ['!==', '==='],
  ['&&', '||'], ['||', '&&'], ['true', 'false'], ['false', 'true'],
];

/** 单行的所有候选（运算符翻转在前，常量 +1 在后）。
 *  常量 +1 专治 off-by-one：`> 2` 收紧成 `>= 2` 抓不到测试，放宽成 `> 3` 才抓得到——
 *  两种都要给，否则"变异没变红"会被误读成"测试太弱"，而真问题可能是边界写错。 */
export function candidatesAtLine(body, lineNo) {
  const line = String(body || '').split('\n')[lineNo - 1] || '';
  if (/^\s*(\/\/|\*|\/\*)/.test(line)) return [];
  const out = [];
  for (const [from, to] of FLIPS) {
    if (line.includes(from)) { out.push({ from, to, kind: 'op', snippet: line.trim().slice(0, 100) }); break; }
  }
  const num = line.match(/(>=|<=|>|<)\s*(-?\d+)/);
  if (num) {
    out.push({
      from: `${num[1]} ${num[2]}`, to: `${num[1]} ${Number(num[2]) + 1}`,
      kind: 'num', snippet: line.trim().slice(0, 100),
    });
  }
  return out;
}

/** @returns {{file:string,line:number,from:string,to:string,kind:string,snippet:string}[]} */
export function mutationCandidates(files) {
  const out = [];
  for (const f of files) {
    f.body.split('\n').forEach((line, i) => {
      for (const c of candidatesAtLine(f.body, i + 1)) out.push({ file: f.rel, line: i + 1, ...c });
    });
  }
  return out;
}

/** 应用一个候选；找不到 from 就返回 null（由调用方报错，不静默）。 */
export function applyCandidate(text, lineNo, cand) {
  const lines = text.split('\n');
  const idx = lineNo - 1;
  if (idx < 0 || idx >= lines.length) return null;
  const line = lines[idx];
  const at = line.indexOf(cand.from);
  if (at < 0) return null;
  lines[idx] = line.slice(0, at) + cand.to + line.slice(at + cand.from.length);
  return { text: lines.join('\n'), from: cand.from, to: cand.to };
}

/** 兼容旧调用：取该行第一个候选并应用。 */
export function flipLine(text, lineNo) {
  const body = String(text);
  const cands = candidatesAtLine(body, lineNo);
  return cands.length ? applyCandidate(body, lineNo, cands[0]) : null;
}
