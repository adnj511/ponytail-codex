'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const json = f => JSON.parse(read(f));
test('manifest paths, marketplace and versions agree', () => {
  const p = json('.codex-plugin/plugin.json');
  const m = json('.agents/plugins/marketplace.json');
  assert.equal(p.name, m.plugins[0].name); assert.equal(p.name, m.name);
  assert.equal(p.version, json('package.json').version);
  for (const f of [p.skills, p.hooks, p.interface.logo, p.interface.composerIcon]) assert.ok(fs.existsSync(path.join(root,f)), f);
  assert.match(m.plugins[0].source.url,/adnj511\/ponytail-codex\.git$/);
  assert.match(read('LICENSE'),/Copyright \(c\) 2026 DietrichGebert/);
});
test('skill metadata and referenced modules exist', () => {
  const dirs = fs.readdirSync(path.join(root,'skills'));
  assert.equal(dirs.length,6);
  for (const d of dirs) {
    const body = read(`skills/${d}/SKILL.md`);
    assert.ok(body.startsWith(`---\nname: ${d}\n`)); assert.match(body,/\ndescription:/);
  }
  for (const [,f] of read('skills/ponytail/SKILL.md').matchAll(/`(references\/[^`]+)`/g)) assert.ok(fs.existsSync(path.join(root,'skills/ponytail',f)),f);
});
test('only two bounded Codex hooks; no runtime dependency or foreign adapter', () => {
  const hooks = json('hooks/hooks.json').hooks;
  assert.deepEqual(Object.keys(hooks).sort(),['SessionStart','UserPromptSubmit']);
  for (const entries of Object.values(hooks)) for(const item of entries) for(const h of item.hooks) assert.ok(h.timeout<=5);
  assert.equal(json('package.json').dependencies,undefined);
  for(const f of ['.claude-plugin','.cursor','.opencode','.openclaw','pi-extension']) assert.ok(!fs.existsSync(path.join(root,f)));
});
test('release documents and original attribution are present',()=>{
  for(const f of ['CREDITS.md','SECURITY.md','PRIVACY.md','CONTRIBUTING.md','RELEASE.md','ROADMAP.md']) assert.ok(read(f).length>100,f);
  assert.match(read('CREDITS.md'),/Dietrich Gebert/);
  assert.match(read('README.md'),/Independent Codex-focused derivative/);
});
test('hooks use only documented Codex plugin environment',()=>{
  for(const f of ['hooks/hooks.json','hooks/runtime.js','hooks/session.js','hooks/prompt.js']) assert.doesNotMatch(read(f),/CLAUDE_PLUGIN_/);
  assert.match(read('hooks/hooks.json'),/PLUGIN_ROOT/);
  assert.match(read('hooks/runtime.js'),/PLUGIN_DATA/);
});
