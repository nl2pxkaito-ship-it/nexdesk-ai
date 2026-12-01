const cp = require('child_process');
const semver = require('semver');
const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const seen = new Set();
const invalid = [];
const queue = [];
const deps = {...pkg.dependencies, ...pkg.devDependencies};
for (const [name, spec] of Object.entries(deps)) {
  queue.push({name, spec});
}

function isValidRange(v) {
  if (typeof v !== 'string') return false;
  v = v.trim();
  if (v === '') return false;
  if (v === '*') return true;
  if (v.startsWith('file:') || v.startsWith('link:') || v.startsWith('git+') || v.startsWith('http://') || v.startsWith('https://')) return true;
  if (v.includes(' ') && !v.includes('||')) return false;
  try {
    return semver.validRange(v) !== null || semver.valid(v) !== null;
  } catch (e) {
    return false;
  }
}

while (queue.length) {
  const {name, spec} = queue.shift();
  const key = `${name}@${spec}`;
  if (seen.has(key)) continue;
  seen.add(key);
  try {
    const out = cp.execSync(`npm view ${name}@${spec} --json`, {encoding:'utf8', maxBuffer:1024*1024*20});
    const meta = JSON.parse(out);
    const fields = ['dependencies','peerDependencies','optionalDependencies'];
    for (const field of fields) {
      const obj = meta[field];
      if (!obj) continue;
      for (const [dep, ver] of Object.entries(obj)) {
        if (typeof ver !== 'string') continue;
        if (!isValidRange(ver)) {
          invalid.push({from:key, field, dep, ver});
        }
        queue.push({name: dep, spec: ver});
      }
    }
  } catch (e) {
    invalid.push({from:key, error: e.message});
  }
}

console.log('invalid count', invalid.length);
for (const item of invalid) console.log(JSON.stringify(item));
