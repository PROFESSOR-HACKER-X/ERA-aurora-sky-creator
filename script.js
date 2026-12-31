function toast(m){var t=document.getElementById('toast');t.textContent=m;t.classList.add('show');setTimeout(function(){t.classList.remove('show')},2200);}

var canvas=document.getElementById('sky'),ctx=canvas.getContext('2d');
var THEMES=[[[60,255,170],[40,200,255],[150,90,255]],[[190,90,255],[255,90,200],[90,120,255]],[[40,220,255],[40,255,210],[80,140,255]],[[255,90,90],[255,170,60],[255,80,180]],[[220,230,240],[160,180,200],[255,255,255]]];
var state={theme:0,intensity:90,speed:70,stars:180,playing:true,t:0,starList:[],seed:Math.random()*1000};
function makeStars(){state.starList=[];for(var i=0;i<400;i++){state.starList.push({x:Math.random(),y:Math.random()*0.75,r:Math.random()*1.6+0.3,p:Math.random()*6.28});}}
makeStars();
function resize(){var w=canvas.clientWidth||900;var ratio=560/900;canvas.width=Math.round(w*window.devicePixelRatio||w);canvas.height=Math.round(canvas.width*ratio);canvas.style.height=(w*ratio)+'px';}
window.addEventListener('resize',resize);
function ribbon(band,time,w,h){
 var cols=THEMES[state.theme][band%3];
 var baseY=h*(0.18+band*0.11)+Math.sin(time*0.4+band*1.7+state.seed)*h*0.03;
 var amp=h*0.07*(state.intensity/90);
 ctx.beginPath();
 for(var x=0;x<=w;x+=8){
   var y=baseY+Math.sin(x/w*5+time+band*2+state.seed)*amp+Math.sin(x/w*11-time*1.4+band)*amp*0.35;
   if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
 }
 for(var x2=w;x2>=0;x2-=8){
   var y2=baseY+Math.sin(x2/w*5+time+band*2+state.seed)*amp+Math.sin(x2/w*11-time*1.4+band)*amp*0.35+h*(0.16+band*0.03)*(state.intensity/90);
   ctx.lineTo(x2,y2);
 }
 ctx.closePath();
 var g=ctx.createLinearGradient(0,baseY-amp,0,baseY+h*0.25);
 var a=Math.min(0.55,0.34*(state.intensity/90));
 g.addColorStop(0,'rgba('+cols[0]+','+cols[1]+','+cols[2]+','+a+')');
 g.addColorStop(1,'rgba('+cols[0]+','+cols[1]+','+cols[2]+',0)');
 ctx.fillStyle=g;ctx.fill();
}
function draw(){
 var w=canvas.width,h=canvas.height;
 var sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#04060f');sky.addColorStop(0.65,'#0a1224');sky.addColorStop(1,'#101a2e');
 ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 // moon
 ctx.beginPath();ctx.arc(w*0.84,h*0.16,h*0.045,0,6.283);ctx.fillStyle='#eef3f8';ctx.fill();
 ctx.beginPath();ctx.arc(w*0.825,h*0.145,h*0.04,0,6.283);ctx.fillStyle='#0a1224';ctx.fill();
 // stars
 for(var i=0;i<state.stars&&i<state.starList.length;i++){var s=state.starList[i];var tw=0.55+0.45*Math.sin(state.t*2+s.p);ctx.globalAlpha=tw;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(s.x*w,s.y*h,s.r*(w/900+0.4),0,6.283);ctx.fill();}
 ctx.globalAlpha=1;
 ctx.globalCompositeOperation='lighter';
 for(var b=0;b<4;b++)ribbon(b,state.t,w,h);
 ctx.globalCompositeOperation='source-over';
 // mountains
 ctx.beginPath();ctx.moveTo(0,h);
 var peaks=[[0,0.82],[0.12,0.68],[0.24,0.80],[0.38,0.62],[0.52,0.78],[0.66,0.66],[0.80,0.80],[0.92,0.70],[1,0.82]];
 peaks.forEach(function(p){ctx.lineTo(p[0]*w,p[1]*h)});
 ctx.lineTo(w,h);ctx.closePath();ctx.fillStyle='#070b13';ctx.fill();
 // snow caps hint + lake reflection strip
 ctx.fillStyle='rgba(180,205,230,0.10)';ctx.fillRect(0,h*0.93,w,h*0.07);
 // pine silhouettes
 ctx.fillStyle='#04070c';
 for(var x=10;x<w;x+=Math.max(26,w/28)){var th=h*(0.07+((x*37)%10)/220);var ty=h*0.94;ctx.beginPath();ctx.moveTo(x,ty-th);ctx.lineTo(x-th*0.28,ty);ctx.lineTo(x+th*0.28,ty);ctx.closePath();ctx.fill();ctx.fillRect(x-2,ty-4,4,8);}
}
var last=0;
function loop(ts){if(state.playing){var dt=Math.min(50,ts-last||16);state.t+=dt/1000*(state.speed/70)*0.55;draw();}last=ts;requestAnimationFrame(loop);}
function syncLabels(){document.getElementById('intensityVal').textContent='('+state.intensity+'%)';document.getElementById('speedVal').textContent='('+state.speed+'%)';document.getElementById('starsVal').textContent='('+state.stars+')';}
function bind(id,key){document.getElementById(id).addEventListener('input',function(e){state[key]=+e.target.value;syncLabels();if(!state.playing)draw();});}
bind('intensity','intensity');bind('speed','speed');bind('stars','stars');
document.getElementById('theme').addEventListener('change',function(e){state.theme=+e.target.value;if(!state.playing)draw();});
document.getElementById('pauseBtn').onclick=function(){state.playing=!state.playing;this.textContent=state.playing?'Pause':'Play';if(!state.playing)draw();};
document.getElementById('randomBtn').onclick=function(){
 state.theme=Math.floor(Math.random()*THEMES.length);state.intensity=40+Math.floor(Math.random()*110);state.speed=30+Math.floor(Math.random()*140);state.stars=60+Math.floor(Math.random()*300);state.seed=Math.random()*1000;makeStars();
 document.getElementById('theme').value=state.theme;document.getElementById('intensity').value=state.intensity;document.getElementById('speed').value=state.speed;document.getElementById('stars').value=state.stars;syncLabels();draw();toast('New aurora sky created');};
document.getElementById('downloadBtn').onclick=function(){draw();var a=document.createElement('a');a.download='era-aurora-sky.png';a.href=canvas.toDataURL('image/png');a.click();toast('PNG downloaded');};
resize();syncLabels();draw();requestAnimationFrame(loop);
