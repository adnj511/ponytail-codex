'use strict';
const path = require('node:path');
const r = require('./runtime');
r.receive(data => {
  const prompt = typeof data.prompt === 'string' ? data.prompt.trim().toLowerCase() : '';
  const match = prompt.match(/^(?:[/$@]ponytail(?:-codex:ponytail|:ponytail)?|ponytail mode)(?:[ \t]+(?:(default)[ \t]+)?(lite|full|ultra|off))?$/);
  const stop = /^(stop ponytail|normal mode)[.!?]?$/.test(prompt);
  if (!match && !stop) return r.emit('UserPromptSubmit', '');
  const file = r.sessionFile(data);
  const current = (file && r.readMode(file)) || r.defaultMode();
  if (match && match[1]) {
    if (file && !r.readMode(file) && !r.writeMode(file, current)) {
      return r.emit('UserPromptSubmit', 'Ponytail default not changed: unable to preserve current session state.');
    }
    const saved = r.dataDir && r.writeMode(path.join(r.dataDir, 'default-mode'), match[2]);
    return r.emit('UserPromptSubmit', saved ? `Ponytail default saved: ${match[2]}. New sessions use it unless PONYTAIL_DEFAULT_MODE overrides it. Current session unchanged.` : 'Ponytail default could not be saved. No persistent change was made.');
  }
  const mode = stop ? 'off' : match[2] || (current === 'off' ? r.defaultMode() === 'off' ? 'full' : r.defaultMode() : current);
  if (match && !match[2] && current !== 'off') return r.emit('UserPromptSubmit', `Ponytail Codex current mode: ${current}.`);
  const saved = r.writeMode(file, mode);
  r.emit('UserPromptSubmit', r.context(mode) + (saved ? '' : ' Session persistence unavailable; this preference applies to the current conversation context only.'));
});
