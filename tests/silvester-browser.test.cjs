const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require('playwright');
const dist=path.resolve(__dirname,'../dist');
const prefix='/hacsfiles/frankys-stuff-christmas-card/';
const html='<!doctype html><meta charset="utf-8"><body style="background:#5caea8"><script type="module">import "'+prefix+'frankys-christmas-card.js";const card=document.createElement("frankys-seasonal-card");document.body.appendChild(card);card.setConfig({season:"silvester",seasonal_calendar:{enabled:true}});window.testCard=card;window.testReady=true;</script>';
const type={'.js':'application/javascript','.mjs':'application/javascript','.webp':'image/webp','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 if(url.pathname==='/'){res.writeHead(200,{'Content-Type':'text/html'});res.end(html);return;}
 if(url.pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}
 if(!url.pathname.startsWith(prefix)){res.writeHead(404);res.end();return;}
 const file=path.resolve(dist,url.pathname.slice(prefix.length));
 if(!file.startsWith(dist+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':type[path.extname(file)]||'application/octet-stream'});
 fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
  const echo={width:1920,height:1080},desktop={width:1280,height:800};
  for(const [zone,stamp,asset,withSound,viewport=echo,season='silvester'] of [
   ['Europe/Vienna','2026-12-30T22:59:59Z','Silvester-Fehlstart.webp',false],
   ['Europe/Vienna','2026-12-30T23:00:00Z','Silvester-31-Finale.webp',true],
   ['Europe/Berlin','2026-12-31T22:59:59Z','Silvester-31-Finale.webp',false],
   ['Europe/Berlin','2026-12-31T23:00:00Z','Silvester-Fehlstart.webp',false],
   ['Europe/Vienna','2026-12-30T12:00:00Z','Silvester-Fehlstart.webp',false,desktop],
   ['Europe/Vienna','2026-12-31T12:00:00Z','Silvester-31-Finale.webp',false,desktop],
   ['Europe/Vienna','2026-11-11T12:00:00Z','St_Martin_korrigiert.webp',false,desktop,'st_martin'],
  ]){
   const context=await browser.newContext({timezoneId:zone,viewport});
   try{
    const page=await context.newPage(), requests=[], errors=[];
    page.on('response',p=>{if(p.url().includes('/assets/'))requests.push([new URL(p.url()).pathname,p.status()]);});
    page.on('pageerror',e=>errors.push(e.message));
    await page.clock.setFixedTime(new Date(stamp));
    await page.goto('http://127.0.0.1:'+server.address().port+'/');
    await page.waitForFunction(()=>window.testReady===true);
    if(season!=='silvester')await page.evaluate(season=>window.testCard.setConfig({season,seasonal_calendar:{enabled:true}}),season);
    const card=page.locator('frankys-seasonal-card');
    if(!withSound)await card.locator('#sound').click();
    await card.locator('#test').click();
    await page.waitForFunction(()=>{const ctrl=window.__frankysSeasonalController;return ctrl.imageScene?.complete&&ctrl.imageScene.naturalWidth>0;});
    assert(requests.some(([url,status])=>url.endsWith('/'+asset)&&status===200),JSON.stringify(requests));
    const box=await page.evaluate(()=>{
     const image=window.__frankysSeasonalController.imageScene;
     const rect=image.getBoundingClientRect();
     return {x:rect.x,y:rect.y,width:rect.width,height:rect.height,fit:getComputedStyle(image).objectFit};
    });
    const ratio=season==='silvester'?.5:1,width=viewport.width*ratio,height=viewport.height*ratio;
    assert.deepEqual(box,{x:(viewport.width-width)/2,y:(viewport.height-height)/2,width,height,fit:'contain'},asset+' must use the centered box');
    if(withSound){
     await page.waitForFunction(()=>{const a=window.__frankysSeasonalController.nikolausAudio.active;return !!(a?.source||a?.audio&&!a.audio.paused);});
     assert(requests.some(([url,status])=>url.endsWith('/Silvester-31-Finale.mp3')&&status===200));
     await card.locator('#sound').click();
     assert.equal(await page.evaluate(()=>window.__frankysSeasonalController.nikolausAudio.active),null);
    }else{
     assert(!requests.some(([url])=>url.endsWith('.mp3')),JSON.stringify(requests));
    }
    await card.locator('#stop').click();
    assert.equal(await page.evaluate(()=>!!window.__frankysSeasonalController.imageScene),false);
    assert.deepEqual(errors,[]);
    console.log(zone,stamp,asset,box.width+'×'+box.height,'sound '+(withSound?'on/off verified':'muted'),'stop cleared');
   }finally{await context.close();}
  }
 }finally{if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
