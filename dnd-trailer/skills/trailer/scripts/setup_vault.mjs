#!/usr/bin/env node
/**
 * Set up an Obsidian vault for /trailer. No dependencies; Node 22+.
 *
 *   node setup_vault.mjs new "path/to/My Vault"
 *       Folders and note templates. Existing files are never overwritten.
 *
 *   node setup_vault.mjs tag "path/to/folder" --type npc [--write]
 *       Add the missing properties to every note in a folder, for example a
 *       section imported from OneNote. Shows what would change unless --write
 *       is given. Existing properties and text are never altered.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseNote } from './prepare_source.mjs';

const PROPERTIES = {
  session: ['title', 'date', 'format', 'status', 'featured', 'threat', 'stakes', 'tagline', 'tone', 'previously', 'image'],
  npc: ['hook', 'quote', 'role', 'image'],
  location: ['hook', 'image'],
  faction: ['hook', 'image'],
};
const SECTIONS = {
  session: '## Premise\n\n\n## Trailer beats\n\n\n## GM Only\n\n',
  other: '## Player Safe\n\n\n## GM Only\n\n',
};
const fail = (message) => {
  console.error(`Error: ${message}`);
  process.exit(1);
};

function newVault(dir) {
  const made = [];
  const file = (name, text) => {
    const full = path.join(dir, name);
    if (fs.existsSync(full)) return;
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, text);
    made.push(name);
  };
  for (const d of ['Sessions', 'NPCs', 'Locations', 'Factions', 'Images', '.obsidian']) fs.mkdirSync(path.join(dir, d), { recursive: true });
  file('.obsidian/templates.json', '{\n  "folder": "Templates"\n}\n');
  for (const [type, name] of [['session', 'Session'], ['npc', 'NPC'], ['location', 'Location'], ['faction', 'Faction']]) {
    const props = PROPERTIES[type].map((p) => `${p}:`).join('\n');
    file(`Templates/${name}.md`, `---\ntype: ${type}\nsecret: false\n${props}\n---\n\n${SECTIONS[type] ?? SECTIONS.other}`);
  }
  console.log(`Vault ready: ${dir}`);
  console.log(made.length ? `Created: ${made.join(', ')}` : 'Everything was already there.');
}

function notesIn(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || /^(?:Templates|trailer-output.*)$/.test(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...notesIn(full));
    else if (e.isFile() && /\.md$/i.test(e.name)) out.push(full);
  }
  return out;
}

function tag(dir, type, write) {
  if (!Object.hasOwn(PROPERTIES, type ?? '')) fail(`--type must be one of ${Object.keys(PROPERTIES).join(', ')}.`);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) fail(`No such folder: ${dir}`);
  let changed = 0;
  for (const full of notesIn(dir)) {
    const name = path.relative(dir, full);
    const text = fs.readFileSync(full, 'utf8');
    const { data, error } = parseNote(text);
    if (error) {
      console.log(`Skipped ${name}: ${error}`);
      continue;
    }
    // Imported notes start out secret, so that nothing is usable until reviewed.
    const wanted = [['type', type], ['secret', type === 'session' ? 'false' : 'true'], ...PROPERTIES[type].map((p) => [p, ''])];
    const missing = wanted.filter(([k]) => !(k in data));
    if (data.type && data.type !== type) console.log(`Note: ${name} already has type "${data.type}"; leaving it.`);
    if (!missing.length) continue;
    changed++;
    console.log(`${write ? 'Updated' : 'Would update'} ${name}: ${missing.map(([k]) => k).join(', ')}`);
    if (!write) continue;
    const eol = /\r\n/.test(text) ? '\r\n' : '\n';
    const bom = text.startsWith('\uFEFF') ? '\uFEFF' : '';
    const body = text.slice(bom.length);
    const lines = missing.map(([k, v]) => (v ? `${k}: ${v}` : `${k}:`) + eol).join('');
    const existing = body.match(/^---[ \t]*\r?\n(?:[\s\S]*?\r?\n)?(?=---[ \t]*(?:\r?\n|$))/);
    fs.writeFileSync(full, bom + (existing ? existing[0] + lines + body.slice(existing[0].length) : `---${eol}${lines}---${eol}${body}`));
  }
  if (!changed) console.log('Every note already has these properties.');
  else if (!write) console.log(`\n${changed} note(s) would change. Nothing has been changed yet; add --write to do it.`);
}

const [command, target, ...rest] = process.argv.slice(2);
if (command === 'new' && target && !rest.length) newVault(target);
else if (command === 'tag' && target) {
  const at = rest.indexOf('--type');
  tag(target, at < 0 ? undefined : rest[at + 1], rest.includes('--write'));
} else fail('Usage: setup_vault.mjs new "<vault folder>"  |  setup_vault.mjs tag "<folder>" --type session|npc|location|faction [--write]');
