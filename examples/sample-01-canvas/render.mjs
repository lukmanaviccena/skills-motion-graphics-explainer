import {createRequire} from 'node:module';
import {spawn, execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {existsSync,writeFileSync} from 'node:fs';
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
const duration=60,fps=30;
const browser=await puppeteer.launch({executablePath:chrome,headless:true,args:['--disable-background-networking','--disable-extensions']});
try{
  const page=await browser.newPage();
  await page.goto(new URL('index.html',import.meta.url).href);
  await page.evaluate(()=>Promise.all([600,700,800].map(w=>document.fonts.load(w+' 40px Poppins'))).then(()=>true));
  const frame=async t=>Buffer.from(await page.evaluate(t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.955).split(',')[1]},t),'base64');
  const output=process.argv.find(s=>s.startsWith('--out='))?.slice(6)||'canvas.mp4';
  if(!output.endsWith('.mp4'))throw Error('Gunakan --out=nama.mp4');
  if(!process.argv.includes('--preview') && existsSync(output))throw Error('Output sudah ada: '+output);
  writeFileSync(output.slice(0,-4)+'.jpg',await frame(Math.min(2.55,duration/2)),{flag:'wx'});
  if(!process.argv.includes('--preview')){
    const ff=spawn('ffmpeg',['-n','-v','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0','-i','master.wav','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',output],{stdio:['pipe','ignore','inherit']});
    const done=once(ff,'close');
    for(let i=0;i<duration*fps;i++){
      if(!ff.stdin.write(await frame(i/fps)))await once(ff.stdin,'drain');
      if(i%150===0)console.log(i/fps,'s');
    }
    ff.stdin.end();assert.equal((await done)[0],0);
    const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',output]));
    assert.deepEqual(streams.map(s=>s.codec_name),['h264','aac']);assert.equal(+streams[0].nb_frames,duration*fps);
  }
} finally {await browser.close()}
