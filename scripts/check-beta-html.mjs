#!/usr/bin/env node
import fs from 'fs';
import vm from 'vm';

const file = process.argv[2] || 'beta v1.5.html';
const html = fs.readFileSync(file, 'utf8');
const m = html.match(/<script>([\s\S]*?)<\/script>/);
if (!m) {
  console.error('No script block in', file);
  process.exit(1);
}
try {
  new vm.Script(m[1], { filename: file });
  console.log('OK: JavaScript syntax valid in', file);
} catch (e) {
  console.error('Syntax error in', file, e.message);
  process.exit(1);
}