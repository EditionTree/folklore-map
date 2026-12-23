import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { prepare, parseNote, stripComments, stripGmSections, keepPlayerSafe, REDACTED } from '../skills/trailer/scripts/prepare_source.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXAMPLE = path.join(ROOT, 'examples/vault/Sessions/Session 12.md');
const SCRIPT = path.join(ROOT, 'skills/trailer/scripts/prepare_source.mjs');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'trailer-test-'));

/** Build a throwaway vault and run the filter. Returns the agent-visible JSON as text too. */
function run(files, opts = {}) {
  const root = tmp();
  fs.mkdirSync(path.join(root, '.obsidian'));
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), text);
  }
  const r = prepare(path.join(root, 'S.md'), opts);
  return { ...r, seen: JSON.stringify(r.source) };
}
const session = (body = '', props = 'featured: ["[[A]]"]') => `---\ntype: session\n${props}\n---\n# Player Safe\n${body}`;
const npc = (body = '', props = '') => `---\ntype: npc\n${props}\n---\n# Player Safe\n${body}`;

test('example vault: nothing secret reaches any file or output the agent reads', () => {
  const out = path.join(tmp(), 'out');
  const r = spawnSync('node', [SCRIPT, EXAMPLE, '--out', out], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const seen = r.stdout + r.stderr + fs.readFileSync(path.join(out, 'player-safe-source.md'), 'utf8') + fs.readFileSync(path.join(out, 'player-safe-source.json'), 'utf8');
  for (const leak of [/Thing Below/i, /Mawgrim/i, /sold the town/i, /paid the toll/i, /brother/i, /Tam Tallow/i, /true_identity/i, /crypt/i, /lying/i, /unwillingly/i, /seventh toll wakes/i, /gm-tide-map/i, /thing-below/i]) assert.doesNotMatch(seen, leak);
  for (const kept of [/Six nights running/, /Oilskin coat/, /when the storm took it/, /Bring dice/, /Saturday 16 January 2027/, /drowned man's coat/]) assert.match(seen, kept);
  assert.deepEqual(fs.readdirSync(path.join(out, 'images')).sort(), ['img-01.jpg', 'img-02.jpg']);
  const report = fs.readFileSync(path.join(out, 'gm-report.md'), 'utf8');
  assert.match(report, /true_identity/);
  assert.match(report, /GM Only/);
});

test('example vault: fields are carried through', () => {
  const { source } = prepare(EXAMPLE);
  assert.equal(source.session.title, 'The Drowned Bell');
  assert.equal(source.session.format, 'oneshot');
  assert.deepEqual(source.featured.map((n) => [n.name, n.isThreat]), [['Saltmere', false], ['Wren Tallow', false], ['The Bellkeeper', true]]);
  assert.match(source.featured[2].text, /\[REDACTED\]/);
});

test('secret notes are skipped however "true" is written', () => {
  for (const v of ['true', 'True', '"true"', 'yes', '1', 'TRUE # really', '', '[true]', 'tru', '\n  - true']) {
    const { source, seen } = run({ 'S.md': session(), 'A.md': npc('LEAK', `secret: ${v}`) });
    assert.equal(source.featured.length, 0, `secret: ${v}`);
    assert.doesNotMatch(seen, /LEAK/);
  }
  for (const props of ['Secret: true', '"secret": true', 'secret: true\nsecret: false', 'meta:\n  secret: true']) {
    assert.equal(run({ 'S.md': session(), 'A.md': npc('LEAK', props) }).source.featured.length, 0, props);
  }
  for (const line of ['secret:: true', '- [secret:: yes]', '**secret**:: true']) assert.equal(run({ 'S.md': session(), 'A.md': npc(line) }).source.featured.length, 0, line);
  for (const [props, body] of [['secret: false', ''], ['secret: "False"', ''], ['', ''], ['', 'secret:: false'], ['meta:\n  secret: false', '']]) {
    assert.equal(run({ 'S.md': session(), 'A.md': npc(body, props) }).source.featured.length, 1, props + body);
  }
});

test('notes that cannot be verified are skipped', () => {
  for (const a of ['no properties', '---\ntype: operation\n---\n', '---\ntype: npc\nLEAK never closed', '---\ntype: npc\nsecret true\n---\n', npc('', 'trailer: false')]) {
    assert.equal(run({ 'S.md': session(), 'A.md': a }).source.featured.length, 0, a);
  }
});

test('a secret, untyped or missing session stops the run', () => {
  assert.throws(() => run({ 'S.md': session('', 'secret: true') }), /marked secret/);
  assert.throws(() => run({ 'S.md': '# hi' }), /type: session/);
  assert.throws(() => prepare('/nope.md'), /No such note/);
});

test('comments', () => {
  const t = (s) => stripComments(s).text;
  assert.equal(t('a %%x%% b'), 'a  b');
  assert.equal(t('a\n%%\nx\n\ny\n%%\nb').replace(/\n+/g, '\n'), 'a\nb');
  assert.equal(t('a <!-- x --> b'), 'a  b');
  // Unclosed or ambiguous markers hide the rest.
  for (const s of ['a %% x\nx', 'a <!-- x', 'a <!-- %% --> x %% x', 'a %% <!-- %% x -->', 'a\n```mermaid\n%% c\n```\nx %% x %% x', 'a `%%` x %% x', 'a\n```\nx']) assert.doesNotMatch(t(s), /x/, s);
  assert.match(t('a `code` b\n```\nz\n```\nc'), /a `code` b[^z]*c/);
});

test('GM Only sections', () => {
  const g = (s) => stripGmSections(s).text;
  for (const h of ['## GM Only', '## gm only', '## GM-Only:', '## **GM Only**', '## 🔒 GM Only', '##   GM Only ##', '## DM Only', '> ## GM Only', '## Notes (GM Only)', 'GM Only\n---', '## GM\u00a0Only', '## Secrets and Clues']) {
    assert.equal(g(`a\n${h}\nLEAK\n### Sub\nLEAK\n## Next\nb`), 'a\n## Next\nb', h);
  }
  // Ends only at the same level; quoted headings do not end it.
  assert.doesNotMatch(g('## GM Only\n> ## Next\nLEAK'), /LEAK/);
  assert.doesNotMatch(g('## GM Only\n# Higher\nLEAK'), /LEAK/);
  assert.equal(stripGmSections('## GM Only\n# Higher\nx').overrun, true);
  // Nested GM headings neither shorten nor outlive the section around them.
  assert.equal(g('## GM Only\n### GM Only\nLEAK\n### Sub\nLEAK\n## Next\nb'), '## Next\nb');
  assert.doesNotMatch(g('### GM Only\nx\n## GM Only\n### Sub\nLEAK'), /LEAK/);
  // Not a heading, but still marked.
  assert.equal(g('a\n**GM only:** LEAK\nLEAK\n# Next\nb'), 'a\n# Next\nb');
  assert.equal(g('> [!secret]- LEAK\n> LEAK'), '');
  assert.equal(g('## The Secret Door\nb'), '## The Secret Door\nb');
});

test('a heading in a code block or comment does not end a GM Only section', () => {
  const { seen } = run({ 'S.md': session(), 'A.md': npc('## GM Only\n```\n## Next\n```\nLEAK\n%%\n## Next\n%%\nLEAK') });
  assert.doesNotMatch(seen, /LEAK/);
});

test('names of secret notes are redacted from safe text, links and fields', () => {
  const { seen, report } = run({
    'S.md': session('See [[B|the kindly priest]] and old zorvath. Bee stays.', 'stakes: Zorvath wakes\nfeatured: ["[[A]]"]'),
    'A.md': npc('Zorvath Keep is not Zorvath.', 'aliases: Zorvath Keep\nhook: Fears [x](B.md)'),
    'B.md': npc('', 'secret: true\naliases: [Zorvath]'),
  });
  assert.doesNotMatch(seen, /kindly priest|Zorvath(?! Keep)/i);
  assert.match(seen, /Zorvath Keep is not \[REDACTED\]/);
  assert.match(seen, /Bee stays/);
  assert.match(seen, new RegExp(REDACTED.replace(/[[\]]/g, '\\$&') + ' wakes'));
  assert.ok(report.some((r) => /redacted/.test(r.what)));
});

test('images come only from allowed notes and safe sections', () => {
  const r = run({
    'S.md': session('![[ok.png|300]] ![](sub/two%20words.jpg "t") ![[note.pdf]] ![](https://x.test/y.png)\n## GM Only\n![[gm.png]]'),
    'A.md': npc('%% ![[c.png]] %%', 'image: "[[hero.webp]]"'),
    'B.md': npc('![[b.png]]', 'secret: true'),
    'img/ok.png': 'x', 'sub/two words.jpg': 'x', 'gm.png': 'x', 'c.png': 'x', 'hero.webp': 'x', 'b.png': 'x',
  });
  assert.deepEqual(r.images.map((i) => i.source).sort(), ['hero.webp', 'img/ok.png', 'sub/two words.jpg']);
  assert.doesNotMatch(r.seen, /hero|gm\.png/); // copies get neutral names
});

test('ambiguous names are skipped unless the link gives the folder', () => {
  const files = { 'x/A.md': npc('one'), 'y/A.md': npc('two', 'secret: true') };
  assert.equal(run({ 'S.md': session(), ...files }).source.featured.length, 0);
  assert.equal(run({ 'S.md': session('', 'featured: ["[[x/A]]"]'), ...files }).source.featured[0].text, 'one');
});

test('links are followed one level deep, and only when featured', () => {
  const { source, seen } = run({ 'S.md': session('[[C]]'), 'A.md': npc('[[D]]'), 'C.md': npc('LEAKC'), 'D.md': npc('LEAKD') });
  assert.deepEqual(source.featured.map((n) => n.name), ['A']);
  assert.doesNotMatch(seen, /LEAK/);
});

test('fallbacks for missing optional fields', () => {
  const { source } = run({ 'S.md': session('[[C]]\n## Premise\n[[A]]\n### More\n[[B]]\n## Other\n[[C]]\n# Trailer beats\n[[D]]', ''), 'A.md': npc(), 'B.md': npc(), 'C.md': npc(), 'D.md': npc() });
  assert.deepEqual(source.featured.map((n) => n.name), ['A', 'B', 'D']);
  assert.equal(source.session.title, 'S');
  assert.equal(source.session.date, 'Coming soon');
  assert.ok(source.warnings.some((w) => /guessed/.test(w)));
  assert.ok(source.warnings.some((w) => /no hook/.test(w)));
});

test('a secret threat is withheld without naming it', () => {
  const { source, seen } = run({ 'S.md': session('', 'threat: "[[Zorvath]]"'), 'Zorvath.md': npc('', 'secret: true') });
  assert.doesNotMatch(seen, /Zorvath/);
  assert.ok(source.warnings.some((w) => /threat is withheld/.test(w)));
});

test('previously, status and format override', () => {
  const { source } = run({ 'S.md': '---\ntype: session\nstatus: played\nformat: oneshot\npreviously: "[[P]]"\n---\n', 'P.md': session('recap', '') }, { format: 'campaign' });
  assert.equal(source.session.format, 'campaign');
  assert.equal(source.session.status, 'played');
  assert.equal(source.previously.text, 'recap');
  assert.ok(source.warnings.some((w) => /already played/.test(w)));
});

test('symlinks out of the vault are not followed', () => {
  const outside = path.join(tmp(), 'A.md');
  fs.writeFileSync(outside, npc('LEAK'));
  const root = tmp();
  fs.mkdirSync(path.join(root, '.obsidian'));
  fs.writeFileSync(path.join(root, 'S.md'), session());
  fs.symlinkSync(outside, path.join(root, 'A.md'));
  assert.equal(prepare(path.join(root, 'S.md')).source.featured.length, 0);
});

test('property parsing', () => {
  const p = (s) => ({ ...parseNote(`---\n${s}\n---\nbody`).data });
  assert.deepEqual(p('a: "x: y" # c\nb: [one, "two, three"]\nc:\n  - "[[X]]"\n- y\nd: >\n  long\n  line\ne: \'it\'\'s\''), { a: 'x: y', b: ['one', 'two, three'], c: ['[[X]]', 'y'], d: 'long line', e: "it's" });
  assert.equal(p('image: [[x.png]]').image, '[[x.png]]');
  assert.equal(parseNote('\uFEFF---\r\nsecret: true\r\n---\r\n').data.secret, 'true');
});

test('CLI: existing output is not overwritten, and errors are plain', () => {
  const out = path.join(tmp(), 'trailer-output');
  for (let i = 0; i < 2; i++) assert.equal(spawnSync('node', [SCRIPT, EXAMPLE, '--out', out]).status, 0);
  assert.equal(fs.readdirSync(path.dirname(out)).length, 2);
  const bad = spawnSync('node', [SCRIPT, '--nope'], { encoding: 'utf8' });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /^Error: Unknown option/);
});

test('bundled copies match', () => {
  const read = (f) => fs.readFileSync(path.join(ROOT, 'skills', f), 'utf8');
  assert.equal(read('trailer-slim/scripts/prepare_source.mjs'), read('trailer/scripts/prepare_source.mjs'));
  assert.equal(read('trailer-slim/SKILL.md'), read('trailer/slim.md'));
});

test('the timing table in the docs matches the bundled cue sheets', () => {
  const skill = path.join(ROOT, 'skills/trailer');
  const table = fs.readFileSync(path.join(skill, 'references/step-2-plan.md'), 'utf8').split('## Timing')[1];
  for (const [col, track] of [[2, 'one-shot'], [3, 'campaign']]) {
    const cues = JSON.parse(fs.readFileSync(path.join(skill, `assets/music/${track}.cues.json`), 'utf8'));
    assert.ok(table.includes(`\`${track}\`, ${cues.duration} s`), track);
    for (const { beat, start, duration } of cues.sections) {
      const row = table.split('\n').find((l) => l.toLowerCase().startsWith(`| ${beat}`));
      assert.ok(row.split('|')[col].trim().startsWith(`${start}–${start + duration}`), `${track} ${beat}: ${row}`);
    }
  }
});

test('notes brought in from OneNote by Obsidian Importer', () => {
  const g = (x) => stripGmSections(x).text;
  // Bold text used as a heading, and hashes typed by hand (which it escapes).
  for (const h of ['**GM Notes**', '**<u>GM Notes</u>**', '\\## GM Only', '\\## Secrets', '***DM Notes***:']) assert.equal(g(`a\n\n${h}\n\nLEAK\n\n# Next\nb`), 'a\n\n# Next\nb', h);
  assert.match(g('**The GM Tower** is tall\nb'), /b/);
  // It writes page links as [text](Page%20title), with no .md.
  const { seen, source } = run({
    'S.md': session('Meet [the kindly priest](Father%20Voss) and \\[\\[Father Voss|a stranger\\]\\].\n## Premise\n[her](Dr.%20Ash) and \\[\\[A\\]\\]', ''),
    'Father Voss.md': npc('', 'secret: true'), 'Dr. Ash.md': npc('![](files/Dr.%20Ash%20image.png)'), 'A.md': npc(), 'files/Dr. Ash image.png': 'x',
  });
  assert.doesNotMatch(seen, /kindly priest|stranger|Voss/);
  assert.deepEqual(source.featured.map((n) => n.name), ['Dr. Ash', 'A']);
  assert.equal(source.images.length, 1);
});

test('text is hidden unless it is under a player-facing heading', () => {
  const k = (s, session = false) => keepPlayerSafe(s, session).text;
  assert.equal(k('LEAK\n## Player Safe\na\n### Sub\nb\n## Next\nLEAK'), 'a\n### Sub\nb');
  for (const h of ['Player-safe', 'For players:', '**Player Safe**', 'For the Players']) assert.equal(k(`## ${h}\na`), 'a', h);
  for (const h of ['Players', 'Not player safe', 'Player Safe?? check', 'Premise']) assert.equal(k(`## ${h}\nLEAK`), '', h);
  assert.match(k('## Premise\na', true), /a/);
  assert.equal(k('### Player Safe\na\n# Up\nLEAK'), 'a');
  assert.equal(k('## Player Safe\na\nUp\n---\nLEAK'), 'a');
  const r = run({ 'S.md': '---\ntype: session\nfeatured: ["[[A]]"]\n---\nLEAK ![[x.png]]', 'A.md': '---\ntype: npc\n---\nLEAK', 'x.png': 'x' });
  assert.doesNotMatch(r.seen, /LEAK/);
  assert.equal(r.images.length, 0);
  assert.ok(r.source.warnings.some((w) => /ask the GM for a hook/.test(w)));
  assert.ok(r.report.some((x) => /not under a player-facing heading/.test(x.what)));
});

const SETUP = path.join(ROOT, 'skills/trailer/scripts/setup_vault.mjs');
const setup = (...args) => spawnSync('node', [SETUP, ...args], { encoding: 'utf8' });

test('setup_vault new: makes a usable vault and never overwrites', () => {
  const dir = path.join(tmp(), 'My Vault');
  assert.equal(setup('new', dir).status, 0);
  for (const [f, type] of [['Session', 'session'], ['NPC', 'npc'], ['Location', 'location'], ['Faction', 'faction']]) {
    const { data, error } = parseNote(fs.readFileSync(path.join(dir, 'Templates', `${f}.md`), 'utf8'));
    assert.equal(error, null);
    assert.equal(data.type, type);
  }
  // A blank note made from each template goes through the filter.
  fs.copyFileSync(path.join(dir, 'Templates/Session.md'), path.join(dir, 'Sessions/S1.md'));
  assert.equal(prepare(path.join(dir, 'Sessions/S1.md')).source.session.title, 'S1');
  fs.writeFileSync(path.join(dir, 'Templates/NPC.md'), 'mine');
  assert.equal(setup('new', dir).status, 0);
  assert.equal(fs.readFileSync(path.join(dir, 'Templates/NPC.md'), 'utf8'), 'mine');
});

test('setup_vault tag: previews first, only adds, and starts notes as secret', () => {
  const dir = tmp();
  const files = { 'a.md': 'Body\n', 'b.md': '---\ntags:\n  - x\nhook: Mine\nsecret: false\n---\nBody', 'c.md': '\uFEFF---\r\ncreated: 1\r\n---\r\nBody\r\n', 'd.md': '---\nnever closed', 'sub/e.md': 'E', 'f.txt': 'F' };
  fs.mkdirSync(path.join(dir, 'sub'));
  const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
  for (const [f, v] of Object.entries(files)) fs.writeFileSync(path.join(dir, f), v);
  assert.match(setup('tag', dir, '--type', 'npc').stdout, /Nothing has been changed/);
  for (const [f, v] of Object.entries(files)) assert.equal(read(f), v);
  const r = setup('tag', dir, '--type', 'npc', '--write');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Skipped d\.md/);
  assert.equal(read('d.md'), files['d.md']);
  assert.equal(read('f.txt'), 'F');
  for (const f of ['a.md', 'b.md', 'c.md', 'sub/e.md']) assert.equal(parseNote(read(f)).data.type, 'npc', f);
  assert.equal(parseNote(read('a.md')).data.secret, 'true');
  assert.ok(read('a.md').endsWith('---\nBody\n'));
  const b = parseNote(read('b.md'));
  assert.deepEqual([b.data.secret, b.data.hook, b.data.tags, b.body], ['false', 'Mine', ['x'], 'Body']);
  assert.ok(read('c.md').startsWith('\uFEFF---\r\ncreated: 1\r\ntype: npc\r\n'));
  const before = read('b.md');
  setup('tag', dir, '--type', 'npc', '--write');
  assert.equal(read('b.md'), before);
  assert.equal(setup('tag', dir, '--type', 'dragon').status, 1);
});
