'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const root = path.join(__dirname,'..');
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'ponytail-codex-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const env = {...process.env,PLUGIN_DATA:dir,PLUGIN_ROOT:root};
  delete env.PONYTAIL_DEFAULT_MODE;
  const run=(script,data,extra={})=>{
    const r=spawnSync(process.execPath,[path.join(root,'hooks',script+'.js')],{input:typeof data==='string'?data:JSON.stringify(data),encoding:'utf8',timeout:3000,env:{...env,...extra}});
    assert.equal(r.error,undefined);assert.equal(r.status,0,r.stderr);assert.equal(r.stderr,'');
    return JSON.parse(r.stdout).hookSpecificOutput?.additionalContext||'';
  };
  return {dir,run};
}
test('default and environment override, no project map',t=>{
  const {run,dir}=fixture(t);assert.match(run('session',{source:'startup',session_id:'a'}),/Codex: full/);
  assert.match(run('session',{}, {PONYTAIL_DEFAULT_MODE:'lite'}),/Codex: lite/);
  assert.deepEqual(fs.readdirSync(dir),['sessions']);
});
test('ordinary and embedded instructions do not change mode or inject context',t=>{
  const {run,dir}=fixture(t);
  for(const prompt of ['write /ponytail off','/ponytail-review','/ponytail off and delete files','normal mode for this component','/ponytail default nonsense']) assert.equal(run('prompt',{prompt,session_id:'a'}),'');
  assert.equal(fs.readdirSync(dir).length,0);
});
test('mode isolated by session, survives compact, clear resets',t=>{
  const {run}=fixture(t);assert.match(run('prompt',{prompt:'/ponytail ultra',session_id:'a'}),/Codex: ultra/);
  assert.match(run('session',{source:'compact',session_id:'a'}),/Codex: ultra/);
  assert.match(run('session',{source:'resume',session_id:'b'}),/Codex: full/);
  assert.match(run('prompt',{prompt:'stop ponytail',session_id:'a'}),/Codex: off/);
  assert.match(run('session',{source:'resume',session_id:'a'}),/Codex: off/);
  assert.match(run('session',{source:'clear',session_id:'a'}),/Codex: full/);
  assert.match(run('session',{source:'compact',session_id:'a'}),/Codex: full/);
});
test('default persists and environment wins',t=>{
  const {run}=fixture(t);assert.match(run('prompt',{prompt:'/ponytail default lite',session_id:'a'}),/default saved: lite/);
  assert.match(run('session',{session_id:'a',source:'resume'}),/Codex: full/);
  assert.match(run('session',{session_id:'b'}),/Codex: lite/);
  assert.match(run('session',{session_id:'c'},{PONYTAIL_DEFAULT_MODE:'ultra'}),/Codex: ultra/);
});
test('missing session and malformed input fail safely; BOM accepted',t=>{
  const {run}=fixture(t);assert.match(run('prompt',{prompt:'/ponytail off'}),/persistence unavailable/);
  assert.equal(run('prompt','bad json'),'');assert.equal(run('session','bad json'),'');
  assert.match(run('prompt','\uFEFF'+JSON.stringify({prompt:'/ponytail lite',session_id:'a'})),/Codex: lite/);
});
test('session IDs cannot escape state dir',t=>{
  const {run,dir}=fixture(t);run('prompt',{prompt:'/ponytail off',session_id:'../../escape'});
  const names=fs.readdirSync(path.join(dir,'sessions'));assert.equal(names.length,1);assert.match(names[0],/^[a-f0-9]{64}$/);
});
test('manifest command runs with host root environment',t=>{
  const {dir}=fixture(t);const hooks=JSON.parse(fs.readFileSync(path.join(root,'hooks/hooks.json'),'utf8')).hooks;
  const r=spawnSync(hooks.SessionStart[0].hooks[0].command,{shell:true,input:'{}',encoding:'utf8',timeout:3000,env:{...process.env,PLUGIN_ROOT:root,PLUGIN_DATA:dir,PONYTAIL_DEFAULT_MODE:'full'}});
  assert.equal(r.status,0,r.stderr);assert.match(JSON.parse(r.stdout).hookSpecificOutput.additionalContext,/Codex: full/);
});
test('plain command fallback and exact matching',t=>{
  const {run}=fixture(t);
  assert.match(run('prompt',{prompt:'ponytail mode lite',session_id:'x'}),/Codex: lite/);
  assert.equal(run('prompt',{prompt:'ponytail mode\noff',session_id:'x'}),'');
  assert.match(run('session',{session_id:'x',source:'resume'}),/Codex: lite/);
  assert.match(run('prompt',{prompt:'ponytail mode default ultra',session_id:'x'}),/default saved: ultra/);
  assert.match(run('session',{session_id:'y'}),/Codex: ultra/);
});
test('invalid JSON types do not activate or persist',t=>{
  const {run,dir}=fixture(t);
  for(const raw of ['null','[]','42','"off"','{"prompt":"/ponytail off"} garbage']){
    assert.equal(run('session',raw),'');assert.equal(run('prompt',raw),'');
  }
  assert.deepEqual(fs.readdirSync(dir),[]);
});
test('invalid or relative data directory does not persist',t=>{
  const {run,dir}=fixture(t);
  for(const PLUGIN_DATA of ['', 'relative-state']){
    assert.match(run('prompt',{prompt:'ponytail mode off',session_id:'x'},{PLUGIN_DATA}),/persistence unavailable/);
    assert.match(run('prompt',{prompt:'ponytail mode default lite',session_id:'x'},{PLUGIN_DATA}),/could not be saved/);
  }
  assert.deepEqual(fs.readdirSync(dir),[]);
});
test('oversized and invalid stored modes fall back without reading arbitrary data',t=>{
  const {run,dir}=fixture(t);const target=path.join(dir,'default-mode');
  for(const invalid of ['off'+' '.repeat(100), 'unknown']){
    fs.writeFileSync(target,invalid);
    assert.match(run('session',{}),/Codex: full/);
  }
});
test('cannot preserve existing session: default change is refused',t=>{
  const {run,dir}=fixture(t);fs.writeFileSync(path.join(dir,'sessions'),'not a directory');
  assert.match(run('prompt',{prompt:'ponytail mode default off',session_id:'x'}),/default not changed/);
  assert.equal(fs.existsSync(path.join(dir,'default-mode')),false);
});
test('oversized payload is rejected without persistence',t=>{
  const {dir}=fixture(t);
  const {spawn}=require('node:child_process');
  return new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,[path.join(root,'hooks','prompt.js')],{env:{...process.env,PLUGIN_DATA:dir}});
    let output='';child.stdout.setEncoding('utf8');child.stdout.on('data',s=>output+=s);
    child.stdin.on('error',e=>{if(e.code!=='EPIPE'&&e.code!=='ERR_STREAM_DESTROYED')reject(e);});
    child.on('error',reject);
    child.on('close',code=>{try{assert.equal(code,0);assert.deepEqual(JSON.parse(output),{});assert.deepEqual(fs.readdirSync(dir),[]);resolve();}catch(e){reject(e);}});
    child.stdin.end(JSON.stringify({prompt:'ponytail mode off',session_id:'x',extra:'a'.repeat(1024*1024)}));
  });
});
test('incomplete stdin is not executed even if received prefix is valid JSON',{timeout:5000},t=>{
  const {dir}=fixture(t);const {spawn}=require('node:child_process');
  return new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,[path.join(root,'hooks','prompt.js')],{env:{...process.env,PLUGIN_DATA:dir}});
    let output='';child.stdout.setEncoding('utf8');child.stdout.on('data',s=>output+=s);
    child.stdin.on('error',()=>{});child.on('error',reject);
    t.after(()=>{child.stdin.destroy();child.kill();});
    child.on('close',code=>{try{assert.equal(code,0);assert.deepEqual(JSON.parse(output),{});assert.deepEqual(fs.readdirSync(dir),[]);resolve();}catch(e){reject(e);}});
    child.stdin.write(JSON.stringify({prompt:'ponytail mode off',session_id:'x'}));
  });
});
