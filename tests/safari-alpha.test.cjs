'use strict';
/* Safari playback regression for Christkind animation. */
const fs=require('node:fs');
const assert=require('node:assert/strict');
const webp=fs.readFileSync('dist/assets/christkind_lipsync_safari.webp');
const audio=fs.readFileSync('dist/assets/christkind_lipsync_safari.mp3');
const card=fs.readFileSync('dist/frankys-seasonal-card.js','utf8');
const entry=fs.readFileSync('dist/frankys-christmas-card.js','utf8');
assert(webp.length>1000000,'Safari animation must be bundled');
assert(audio.length>100000,'Safari soundtrack must be bundled');
assert.equal(webp.toString('ascii',0,4),'RIFF');
assert.equal(webp.toString('ascii',8,12),'WEBP');
assert.equal(webp.toString('ascii',12,16),'VP8X');
assert.equal(webp.readUInt32LE(4)+8,webp.length,'WebP must be complete');
assert((webp[20]&0x10)!==0,'WebP MUST contain an alpha channel');
assert((webp[20]&0x02)!==0,'WebP MUST be animated');
assert(card.includes('christkind_lipsync_safari.webp'),'Card must configure Safari WebP');
assert(card.includes('christkind_lipsync_safari.mp3'),'Card must configure separate Safari soundtrack');
assert(card.includes('const appleMobile='),'Apple iPad browsers must select the fallback');
assert(card.includes('const safariDesktop='),'Safari desktop must select the fallback');
assert(card.includes("const VERSION='0.5.4'"),'Version must be bumped');
assert(entry.includes("frankys-seasonal-card.js?v=0.5.4-display'"),'HACS entry must load the revised code');

(async()=>{
 const {getSceneURL,webpDuration}=await import('../dist/seasonal-scenes.mjs');
 const duration=bytes=>webpDuration(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 for(const [name,original] of [
  ['sleigh','dist/sleigh-ipad.webp'],
  ['christkind','dist/assets/christkind_lipsync_safari.webp'],
  ['st-martin','dist/assets/St_Martin_korrigiert.webp'],
  ['nikolaus','dist/assets/Nikolaus_ohne_Wasserzeichen_transparent.webp'],
 ]){
  const lite=fs.readFileSync(`dist/assets/${name}-lite.webp`),full=fs.readFileSync(original);
  assert.equal(lite.toString('ascii',12,16),'VP8X');
  assert.equal(lite[20]&0x12,0x12,`${name} stays animated and transparent`);
  assert.equal(lite.readUInt16LE(42),0,`${name} still loops`);
  assert.equal(duration(lite),duration(full),`${name} preserves the original duration`);
  assert(lite.readUIntLE(24,3)<full.readUIntLE(24,3),`${name} uses a smaller decode surface`);
  assert(lite.length<full.length*0.6,`${name} saves at least 40% of asset transfer size`);
 }
 assert.match(getSceneURL('st_martin','',true),/st-martin-lite\.webp$/);
 assert.match(getSceneURL('nikolaus','',true),/nikolaus-lite\.webp$/);
 assert.equal(getSceneURL('nikolaus','/local/custom.webp',true),'/local/custom.webp');
 console.log('OK: Safari fallbacks and lighter transparent animations with preserved durations');
})().catch(error=>{console.error(error);process.exitCode=1;});
