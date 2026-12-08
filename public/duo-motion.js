// Both characters are in one illustration. Each motion moves a local part of
// that same scene, with shared hand/shoulder anchors keeping contact intact.
// Track: x, y, horizontal/vertical spread, peak dx/dy (fractions of canvas).
const hug=[0,.36,1,.64,.83,.35,0];
export const duoMotion={
 'care-anne':{ms:2550,pulse:hug,tracks:[
  [.72,.59,.20,.23,-.035,.025], // his arm gathers her shoulder
  [.56,.35,.21,.25,-.022,.027], // her temple leans into him
  [.39,.31,.14,.18,.010,.012],
  [.60,.76,.17,.12,-.014,.008],
 ]},
 'care-rhuan':{ms:2520,pulse:hug,tracks:[
  [.51,.62,.16,.17,.021,-.031], // her hand pulls his upper arm closer
  [.44,.37,.19,.26,.031,.031], // he settles on her shoulder
  [.65,.27,.15,.19,-.013,.023],
  [.25,.53,.12,.16,.022,.012],
 ]},
 rest:{ms:2780,pulse:[0,.30,.64,1,.61,.31,0],tracks:[
  [.49,.39,.25,.20,0,.028],
  [.49,.65,.25,.18,0,-.024], // joined hands and one shared blanket
  [.57,.84,.36,.15,0,-.024],
 ]},
 celebrate:{ms:1820,pulse:[0,-.39,1,.19,.57,.13,0],tracks:[
  [.52,.23,.19,.24,0,-.067], // palms move together, not two slides
  [.45,.39,.18,.19,.022,-.025],
  [.65,.40,.18,.17,-.025,-.023],
  [.33,.34,.14,.16,.016,-.013],
  [.74,.33,.14,.16,-.016,-.013],
 ]},
 coffee:{ms:2220,pulse:[0,-.24,.65,1,.34,.15,0],tracks:[
  [.51,.49,.22,.23,0,-.040],
  [.35,.55,.14,.17,.019,-.009],
  [.66,.55,.14,.17,-.019,-.009],
  [.67,.31,.13,.14,-.008,.015],
 ]},
 embrace:{ms:2440,pulse:[0,.31,.90,1,.53,.67,0],tracks:[
  [.49,.47,.25,.27,0,.035],
  [.43,.62,.15,.20,.022,.010],
  [.65,.62,.15,.17,-.022,.010],
  [.37,.31,.13,.17,.016,.023],
  [.62,.34,.13,.16,-.019,.020],
 ]},
 'space-anne':{ms:2350,pulse:[0,-.10,.84,1,.56,.12,0],tracks:[
  [.42,.76,.18,.16,.022,.041], // sets mug down, then releases
  [.30,.39,.15,.18,-.024,-.012],
 ]},
 'space-rhuan':{ms:2350,pulse:[0,-.10,.84,1,.56,.12,0],tracks:[
  [.58,.76,.18,.16,-.022,.041],
  [.70,.39,.15,.18,.024,-.012],
 ]},
};
const W=330,H=220,playing=new WeakMap();
function mesh(tracks) {
 const fields=[];
 for(let y=1;y<H-2;y++)for(let x=1;x<W-2;x++){
  let dx=0,dy=0;
  for(const [cx,cy,rx,ry,mx,my] of tracks){
   const px=(x/W-cx)/rx,py=(y/H-cy)/ry,r=1-px*px-py*py;
   if(r>0){dx+=mx*W*r*r;dy+=my*H*r*r;}
  }
  if(dx*dx+dy*dy>.004)fields.push([x,y,(y*W+x)*4,dx,dy]);
 }
 return fields;
}
function easing(points,p){
 const t=Math.max(0,Math.min(1,p))*(points.length-1), i=Math.min(points.length-2,Math.floor(t));
 const q=t-i, smooth=q*q*(3-2*q);
 return points[i]+(points[i+1]-points[i])*smooth;
}
function draw(before,after,field,strength){
 for(const [x,y,d,dx,dy] of field){
  const sx=Math.max(0,Math.min(W-2,x-dx*strength)),sy=Math.max(0,Math.min(H-2,y-dy*strength));
  const ax=Math.floor(sx),ay=Math.floor(sy),u=sx-ax,v=sy-ay,k=(ay*W+ax)*4,k2=k+W*4;
  for(let i=0;i<3;i++){const a=before[k+i],b=before[k+4+i],c=before[k2+i],e=before[k2+4+i];after[d+i]=(a+u*(b-a))*(1-v)+(c+u*(e-c))*v;}
 }
}
export function mountDuo(stage){playDuo(stage);}
export function playDuo(stage,{manual=false}={}){
 const plan=duoMotion[stage?.dataset.duo], image=stage?.querySelector('img');
 if(!plan||!image||(!manual&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
 const token=Symbol();playing.set(stage,token);
 stage.querySelector('canvas')?.remove();
 const start=()=>{
  if(!stage.isConnected||playing.get(stage)!==token||!image.naturalWidth)return;
  const canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=H;canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx)return;
  ctx.drawImage(image,0,0,W,H);
  const frame=ctx.getImageData(0,0,W,H), original=new Uint8ClampedArray(frame.data),field=mesh(plan.tracks);
  stage.append(canvas);
  const from=performance.now();let next=0;
  const tick=now=>{
   if(!stage.isConnected||playing.get(stage)!==token||document.hidden){canvas.remove();return;}
   if(now-from>=plan.ms){canvas.remove();return;}
   if(now>=next){draw(original,frame.data,field,easing(plan.pulse,(now-from)/plan.ms));ctx.putImageData(frame,0,0);next=now+32;}
   requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
 };
 if(image.complete)start();else image.addEventListener('load',start,{once:true});
}
