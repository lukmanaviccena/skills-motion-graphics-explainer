import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const require=createRequire(import.meta.url);
const root=process.env.P;
const chrome=process.env.REMOTION_BROWSER_PATH || process.env.CHROME_PATH || (process.platform==='win32' && 'C:/Program Files/Google/Chrome/Application/chrome.exe');
if(!chrome)throw Error('REMOTION_BROWSER_PATH belum disetel');
const paths=root?['tools/hf/node_modules/hyperframes','tools/hf','templates/remotion'].map(p=>join(root,p)):[process.cwd(),join(process.env.APPDATA||'.','npm/node_modules/hyperframes')];
const puppeteer=require(require.resolve('puppeteer-core',{paths}));
const [width,height,fps,frames,start,end]=process.argv.slice(2,8).map(Number);
const output=process.argv[8];
assert([width,height,fps,frames,start,end].every(Number.isSafeInteger)&&width>0&&height>0&&fps>0&&fps<=30&&start>=0&&end>start&&end<=frames&&output&&!existsSync(output));
const args=['--disable-background-networking','--disable-extensions','--disable-gpu','--disable-dev-shm-usage'];
if(process.platform==='linux' && process.getuid()===0){
  if(process.env.MUSE_CANVAS_TRUSTED_ROOT!=='1')throw Error('Jalankan Chrome sebagai non-root. Khusus container terisolasi dengan project tepercaya, baca SKILL.md tentang MUSE_CANVAS_TRUSTED_ROOT.');
  console.warn('Chrome root tanpa sandbox: hanya project lokal tepercaya.');
  args.push('--no-sandbox');
}
const browser=await puppeteer.launch({executablePath:chrome,headless:true,args});
let encoder;
try{
  const page=await browser.newPage();
  await page.setOfflineMode(true);
  let failure;
  page.on('pageerror',e=>failure=e);
  await page.evaluateOnNewDocument(seconds=>{window.manual=true;window.videoDuration=seconds},frames/fps);
  await page.goto(new URL('index.html',import.meta.url).href);
  await page.evaluate(async(w,h)=>{
    const fonts=await Promise.all([600,700,800].map(weight=>document.fonts.load(weight+' 40px Poppins')));
    if(fonts.some(f=>!f.length)) throw Error('Font Poppins tidak lengkap');
    ctx.canvas.width=w;ctx.canvas.height=h;ctx.scale(w/1920,h/1080);
  },width,height);
  encoder=spawn('ffmpeg',['-v','error','-n','-threads','1','-f','image2pipe','-framerate',String(fps),'-i','-',
    '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709','-pix_fmt','yuv420p','-c:v','libx264','-threads','1','-preset','veryfast','-crf','17','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',output],{stdio:['pipe','ignore','inherit']});
  encoder.stdin.on('error',e=>failure=e);
  const done=once(encoder,'close');
  for(let i=start;i<end;i++){
    const jpg=await page.evaluate(t=>{draw(t);return ctx.canvas.toDataURL('image/jpeg',.96).split(',')[1]},i/fps);
    if(failure)throw failure;
    await new Promise((resolve,reject)=>encoder.stdin.write(Buffer.from(jpg,'base64'),e=>e?reject(e):resolve()));
  }
  encoder.stdin.end();assert.equal((await done)[0],0);
}finally{encoder?.kill();await browser.close()}
