/* Exercise the actual HACS entry as a module in both standard and arbitrary
 * installation directories; in manual mode every standard path is a 404. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require('playwright');
const dist=path.resolve(__dirname,'../dist');
const standard='/local/community/frankys-stuff-christmas-card/';
const manual='/local/custom/nested/seasonal/';
const hacs='/hacsfiles/frankys-stuff-christmas-card/';
const custom='/local/my-custom-media/';
const types={'.js':'application/javascript','.mjs':'application/javascript','.mp3':'audio/mpeg','.webm':'video/webm','.webp':'image/webp'};
const safari='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.6 Safari/605.1.15';
const oldDefaults={
 christkind_video:standard+'assets/christkind_lipsync_transparent.webm',
 christkind_ios_video:standard+'assets/christkind_lipsync_safari.webp',
 christkind_ios_audio:standard+'assets/christkind_lipsync_safari.mp3',
};
const oldHacsDefaults=Object.fromEntries(Object.entries(oldDefaults).map(([field,file])=>[field,file.replace(standard,hacs)]));
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://127.0.0.1').pathname;
 const prefix=req.headers['x-seasonal-install']==='manual'?manual:standard;
 const legacy=req.headers['x-seasonal-card-type']==='legacy';
 const tag=legacy?'frankys-christmas-card':'frankys-seasonal-card';
 if(pathname==='/'){
  res.writeHead(200,{'Content-Type':'text/html'});
  return res.end(`<!doctype html><meta charset="utf-8"><body><script type="module">
   import "${prefix}frankys-christmas-card.js";
   const card=document.createElement('${tag}');
   card.setConfig({type:'custom:${tag}',season:'christmas',christkind_enabled:true});
   document.body.appendChild(card);window.testCard=card;window.testReady=true;
  </script></body>`);
 }
 if(pathname==='/favicon.ico'){res.writeHead(204);return res.end();}
 // Serve no /hacsfiles alias and only the active install directory.
 const base=[prefix,custom].find(base=>pathname.startsWith(base));
 if(!base){res.writeHead(404);return res.end('not installed');}
 if(req.headers['x-fail-lite']==='1'&&pathname.endsWith('-lite.webp')){res.writeHead(404);return res.end('lite omitted');}
 const file=path.resolve(dist,decodeURIComponent(pathname.slice(base.length)));
 if(!file.startsWith(dist+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end('not found');}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
 fs.createReadStream(file).pipe(res);
});

async function run(browser,baseURL,sample){
 const prefix=sample.manual?manual:standard;
 const context=await browser.newContext({userAgent:sample.safari?safari:undefined,extraHTTPHeaders:{
  'x-seasonal-install':sample.manual?'manual':'standard',
  'x-seasonal-card-type':sample.legacy?'legacy':'regular',
  'x-fail-lite':sample.fallback?'1':'0',
 }});
 try{
  const page=await context.newPage(),requests=[],errors=[];
  page.on('response',response=>{
   const url=new URL(response.url());
   if(/\.(mp3|webm|webp)$/.test(url.pathname))requests.push({path:url.pathname+url.search,status:response.status()});
  });
  page.on('pageerror',error=>errors.push(error.message));
  await page.clock.setFixedTime(new Date(2026,11,15,12));
  await page.goto(baseURL);
  await page.waitForFunction(()=>window.testReady===true);
  await page.evaluate(({performance,config})=>{
   const card=window.testCard;
   card.setConfig({type:'custom:'+card.localName,season:'christmas',christkind_enabled:true,performance_mode:performance,...config});
   window.__frankysSeasonalController.setState({sound:true});
  },{performance:!!sample.performance,config:sample.config||{}});
  const card=page.locator(sample.legacy?'frankys-christmas-card':'frankys-seasonal-card');
  await card.locator('#options').click();
  const expectResponse=async(expected,status=200)=>{
   for(let i=0;i<100&&!requests.some(response=>response.path===expected&&response.status===status);i++)await new Promise(resolve=>setTimeout(resolve,100));
   assert(requests.some(response=>response.path===expected&&response.status===status),sample.name+': missing '+expected+' '+JSON.stringify(requests));
  };
  if(sample.santa){
   await card.locator('#test-santa').click();
   const santaMedia=sample.santa.startsWith('/')?sample.santa:prefix+sample.santa;
   await expectResponse(santaMedia);
   await page.waitForFunction(({target})=>{
    const stage=document.querySelector('#frankys-christmas-flight');
    const media=stage?.querySelector(target.endsWith('.webm')?'video':'img[aria-hidden="true"]');
    return media?.tagName==='VIDEO'?media.readyState>=2&&media.style.display!=='none':media?.naturalWidth>0&&media.style.display!=='none';
   },{target:santaMedia});
   await expectResponse(prefix+'santa.mp3');
   await expectResponse(prefix+'bells.mp3');
   if(sample.fallback)await expectResponse(prefix+'assets/sleigh-lite.webp',404);
   await card.locator('#stop').click();
  }
  if(sample.christkind){
   await card.locator('#test-christkind').click();
   const christkindMedia=sample.christkind.startsWith('/')?sample.christkind:prefix+'assets/'+sample.christkind;
   await expectResponse(christkindMedia);
   await page.waitForFunction(()=>{
    const media=window.__frankysSeasonalController.christkindMedia;
    return media?.tagName==='VIDEO'?media.readyState>=2&&!media.muted:media?.naturalWidth>0;
   });
   if(sample.audio)await expectResponse(sample.audio.startsWith('/')?sample.audio:prefix+'assets/'+sample.audio);
   if(sample.fallback)await expectResponse(prefix+'assets/christkind-lite.webp',404);
   await card.locator('#stop').click();
  }
  if(sample.configChecks){
   const fields=await page.evaluate(()=>{
    const {christkind_video,christkind_ios_video,christkind_ios_audio}=window.__frankysSeasonalController.config;
    return {christkind_video,christkind_ios_video,christkind_ios_audio};
   });
   assert.deepEqual(fields,sample.configChecks,'only exact previous default values are relocated');
   // Saving an unrelated editor field must omit only the stock defaults, so
   // a later install move resolves to the new module. The cache behaves alike.
   const saved=await page.evaluate(()=>{
    const card=window.testCard,editor=card.constructor.getConfigElement();
    const ctrl=window.__frankysSeasonalController;
    editor.setConfig(ctrl.config);
    document.body.appendChild(editor);
    let result=null;
    editor.addEventListener('config-changed',event=>result=event.detail.config);
    const input=editor.shadowRoot.querySelector('[data-key="title"]');
    input.value='Saved title';input.dispatchEvent(new Event('change'));
    const cache=JSON.parse(localStorage.getItem('frankys-seasonal/calendar-config/v1'));
    return {editor:result,cache};
   });
   for(const [field,value] of Object.entries(sample.configChecks)){
    const stock=prefix+'assets/'+oldDefaults[field].split('/').pop();
    for(const config of [saved.editor,saved.cache]){
     assert.equal(Object.prototype.hasOwnProperty.call(config,field),value!==stock,'only actual custom overrides are persisted: '+field);
     if(value!==stock)assert.equal(config[field],value);
    }
   }
  }
  if(sample.manual)assert(!requests.some(({path})=>path.startsWith(standard)||path.startsWith('/hacsfiles/')),sample.name+' must not depend on either standard install alias: '+JSON.stringify(requests));
  assert.deepEqual(errors,[]);
  console.log('OK: '+sample.name);
 }finally{await context.close();}
}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 const stockPaths=Object.fromEntries(Object.entries(oldDefaults).map(([field,file])=>[field,file.replace(standard,manual)]));
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
  const baseURL='http://127.0.0.1:'+server.address().port+'/';
  const cases=[
   {name:'standard install, Santa WebM/voice/bells and Christkind WebM',santa:'sleigh.webm',christkind:'christkind_lipsync_transparent.webm'},
   {name:'manual nested install, Santa WebM/voice/bells and Christkind WebM (legacy YAML type)',manual:true,legacy:true,santa:'sleigh.webm',christkind:'christkind_lipsync_transparent.webm'},
   {name:'manual Safari selection, full Santa WebP and Christkind WebP/audio',manual:true,safari:true,santa:'sleigh-ipad.webp',christkind:'christkind_lipsync_safari.webp',audio:'christkind_lipsync_safari.mp3'},
   {name:'manual performance mode, saved exact old defaults select lite variants',manual:true,performance:true,config:oldDefaults,configChecks:stockPaths,santa:'assets/sleigh-lite.webp',christkind:'christkind-lite.webp',audio:'christkind_lipsync_safari.mp3'},
   {name:'manual performance mode, saved legacy /hacsfiles defaults and lite fallback serves full WebP',manual:true,performance:true,config:oldHacsDefaults,configChecks:stockPaths,santa:'sleigh-ipad.webp',christkind:'christkind_lipsync_safari.webp',audio:'christkind_lipsync_safari.mp3',fallback:true},
   {name:'manual performance mode preserves a custom desktop video URL',manual:true,performance:true,config:{...oldDefaults,christkind_video:custom+'assets/christkind_lipsync_transparent.webm?user=1'},configChecks:{...stockPaths,christkind_video:custom+'assets/christkind_lipsync_transparent.webm?user=1'},christkind:custom+'assets/christkind_lipsync_transparent.webm?user=1'},
   {name:'manual Safari keeps per-field custom WebP and audio, even with matching filenames',manual:true,safari:true,performance:true,config:{...oldDefaults,christkind_ios_video:custom+'assets/christkind_lipsync_safari.webp?user=1',christkind_ios_audio:custom+'assets/christkind_lipsync_safari.mp3?user=1'},configChecks:{...stockPaths,christkind_ios_video:custom+'assets/christkind_lipsync_safari.webp?user=1',christkind_ios_audio:custom+'assets/christkind_lipsync_safari.mp3?user=1'},christkind:custom+'assets/christkind_lipsync_safari.webp?user=1',audio:custom+'assets/christkind_lipsync_safari.mp3?user=1'},
   {name:'exact match only: a historic-path query, blank and explicitly custom values remain intact',manual:true,config:{christkind_video:oldDefaults.christkind_video+'?custom=1',christkind_ios_video:'',christkind_ios_audio:custom+'assets/christkind_lipsync_safari.mp3'},configChecks:{christkind_video:oldDefaults.christkind_video+'?custom=1',christkind_ios_video:'',christkind_ios_audio:custom+'assets/christkind_lipsync_safari.mp3'}},
  ];
  for(const sample of cases)await run(browser,baseURL,sample);
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
