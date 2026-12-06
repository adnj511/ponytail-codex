'use strict';
const r = require('./runtime');
r.receive(data => {
  const file = r.sessionFile(data);
  const previous = file && data.source !== 'clear' ? r.readMode(file) : null;
  const mode = previous || r.defaultMode();
  if (file && !previous) r.writeMode(file, mode);
  r.emit('SessionStart', r.context(mode));
});
