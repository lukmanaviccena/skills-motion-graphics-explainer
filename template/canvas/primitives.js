const ctx=document.querySelector('canvas').getContext('2d');
const ink='#101611',paper='#f3f4e9',lime='#c2fa66',orange='#ff7650',muted='#a7b4a8',panel='#202b24';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3,pi=Math.PI;
function group(x,y,s,fn,r=0){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(r);fn();ctx.restore()}
function box(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.fill()}
function line(x,y,u,v,c,w=2){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
function txt(str,x,y,size,c=paper,weight=700,align='left',max=1800){
  ctx.font=`${weight} ${size}px ${weight===500?'Consolas,"DejaVu Sans Mono",monospace':'Poppins,Arial,sans-serif'}`;
  ctx.textAlign=align;ctx.fillStyle=c;ctx.fillText(str,x,y,max);
}
function logo(t){
  for(let i=0;i<5;i++){const h=[14,33,51,29,17][i]*(.84+.16*Math.sin(t*6+i));box(100+i*11,83-h/2,7,h,4,lime)}
  txt('Studio Suara',174,96,38,paper,800);txt('AUDACITY    /    '+window.videoDuration+' S',1815,94,27,muted,500,'right');
  line(100,143,1820,143,'#354238');line(100,143,100+1720*t/window.videoDuration,143,lime,4);
}
function reel(x,y,t){group(x,y,1,()=>{
  dot(0,0,105,'#41453b');dot(0,0,99,'#10130e');dot(0,0,84,'#343831');dot(0,0,73,paper);
  for(let i=0;i<6;i++){ctx.rotate(pi/3);dot(48,0,15,ink)}dot(0,0,23,ink);dot(0,0,12,'#68716a');
},t*1.85)}
function tape(t){
  for(let i=62;i>=0;i-=2)box(-322+i*.43,-248+i,644,496,44,i>0?'#a44127':orange);
  box(-291,-215,582,344,22,ink);box(-276,-201,552,72,9,paper);txt('MIC CHECK',-251,-151,37,ink,900);txt('A   /   01',249,-153,28,ink,500,'right');
  for(let i=0;i<4;i++)box(-271,-77+i*30,542,14,0,[orange,'#ffaf62',lime,paper][i]);
  reel(-145,1,t);reel(145,1,t);for(let i=0;i<4;i++){
    const x=i%2?297:-297,y=i>1?221:-221;dot(x,y,8,'#893b29');line(x-4,y-2,x+4,y+2,paper,2)
  }
  box(-198,155,396,94,20,'#dc5b34');for(let i=0;i<17;i++)box(-164+20*i,176,9,54,5,ink);
  dot(-246,191,15,ink);dot(246,191,15,ink);
}
function wave(x,y,w,h,t,play,amount=1){
  for(let i=0;i<182;i++){
    const a=i/182,peak=data.peaks[i]??(a>.13?.35*Math.sin(25*a)**6:0);
    const f=amount*(.11+.053*Math.sin(i*2.06+t*7)+.03*Math.sin(i*3.72));
    let height=Math.max(4,h*Math.min(.98,peak*1.4+f));
    box(x+w*a,y-height/2,w/182*.72,height,2,a<play?lime:peak>.018?'#82968b':orange);
  }
  const px=x+w*play;line(px,y-h*.54,px,y+h*.54,paper,3);dot(px,y-h*.54,6,paper);
}
function cursor(x,y,t,click){
  group(x,y,1-.16*Math.exp(-Math.abs(t-click)*20),()=>{
    const q=clamp((t-click)/.48);ctx.strokeStyle=`rgba(194,250,102,${1-q})`;ctx.lineWidth=5;
    if(q>0){ctx.beginPath();ctx.arc(0,0,q*64,0,pi*2);ctx.stroke()}
    const path=new Path2D('M0 0 L8 61 L23 46 L39 73 L53 65 L37 39 L59 34 Z');ctx.strokeStyle=ink;ctx.lineWidth=9;ctx.stroke(path);ctx.fillStyle=paper;ctx.fill(path);
  })
}
