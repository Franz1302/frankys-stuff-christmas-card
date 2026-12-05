/* Prevent stale nested ES modules after a HACS version upgrade. */
const fs=require('node:fs');
const assert=require('node:assert/strict');
const read=path=>fs.readFileSync(path,'utf8');
const card=read('dist/frankys-seasonal-card.js');
const version=card.match(/^const VERSION='([^']+)';/m)?.[1];
assert(version,'Seasonal card must declare a release version');
assert(/^\d+\.\d+\.\d+$/.test(version),'Release version must be stable semver');
const revision=version+'-display';
const expected=[
 ['dist/frankys-christmas-card.js',`import './legacy-christmas-engine.js?v=${revision}';`],
 ['dist/frankys-christmas-card.js',`import './frankys-seasonal-card.js?v=${revision}';`],
 ['dist/frankys-seasonal-card.js',`import('./marshmallow-engine.js?v=0.4.2')`],
 ['dist/frankys-seasonal-card.js',`import('./seasonal-scenes.mjs?v=${revision}')`],
 ['dist/marshmallow-engine.js',`import('./vendor/three.module.js?v=0.4.2')`],
 ['dist/marshmallow-engine.js',`import('./vendor/GLTFLoader.js?v=0.4.2')`],
 ['dist/vendor/GLTFLoader.js',`from './three.module.js?v=0.4.2'`],
 ['dist/vendor/GLTFLoader.js',`from './BufferGeometryUtils.js?v=0.4.2'`],
 ['dist/vendor/BufferGeometryUtils.js',`from './three.module.js?v=0.4.2'`],
];
for(const [file,snippet] of expected){
 assert(read(file).includes(snippet),`Missing or stale version in ${file}: ${snippet}`);
}
const entry=read('dist/frankys-christmas-card.js');
assert(entry.includes(`v${version} — HACS entry`),'HACS entry banner must match version');
assert(read('tests/seasonal-calendar.test.cjs').includes(`seasonal-scenes.mjs?v=${revision}`),'Scene mocks follow the current revision');
console.log('OK: Updated modules use the same cache revision, unchanged modules retain their previous imports');
