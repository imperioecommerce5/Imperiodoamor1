// Choreography lives apart from the original poses. Values describe the eyelids,
// brows and lips, not movement of the portrait. Each mood has its own timing.
const rest=[0,0,0,0,0,0];
const play=(duration,...keys)=>({duration,keys:[[0,...rest],...keys,[1,...rest]]});
export const facialMotions={
 feliz:play(1850,[.19,.12,-.01,.28,.34,.48,0],[.42,.34,-.02,.32,.30,.73,0],[.71,.08,0,.17,.13,.34,0]),
 animado:play(1650,[.15,-.22,-.21,.67,.30,.41,0],[.33,.36,.01,.44,.64,.69,0],[.58,-.17,-.11,.53,.27,.44,0],[.78,.24,0,.3,.49,.32,0]),
 empolgado:play(1660,[.15,-.32,-.32,.88,.41,.47,0],[.37,-.15,-.08,.78,.86,.72,0],[.63,.24,0,.55,.51,.48,0]),
 orgulhoso:play(1950,[.24,.13,.04,.32,.12,.43,.29],[.54,.29,.02,.61,.10,.68,.39],[.76,.08,0,.3,.05,.38,.16]),
 grato:play(2060,[.24,.35,.06,.14,.14,.55,0],[.44,.83,0,.08,.08,.62,0],[.66,.32,0,.14,.11,.40,0]),
 tranquilo:play(1920,[.24,.33,.01,-.11,.03,.20,0],[.47,.94,0,-.13,.05,.27,0],[.77,.38,0,-.10,.03,.20,0]),
 aliviado:play(2170,[.16,.22,.05,.42,.22,.02,0],[.38,.81,.04,-.40,.42,.04,0],[.59,.75,0,-.25,.23,.42,0],[.82,.26,0,-.17,.06,.47,0]),
 descansado:play(1750,[.18,.86,0,-.12,.04,.24,0],[.30,.30,0,.08,.07,.37,0],[.60,-.14,0,.18,.13,.38,0]),
 'em-paz':play(2300,[.20,.46,0,-.08,.02,.22,0],[.40,.95,0,-.20,.04,.24,0],[.69,.95,0,-.22,.04,.23,0]),
 cansado:play(2270,[.22,.27,.23,.03,.08,-.04,0],[.51,.66,.31,-.13,.17,-.10,0],[.75,.47,.30,-.09,.07,-.09,0]),
 exausto:play(2580,[.21,.42,0,.16,.34,.06,0],[.47,.93,0,.38,1.02,.24,0],[.71,.78,0,.16,.60,.15,0]),
 estressado:play(1800,[.17,.27,.03,-.44,-.23,-.32,0],[.40,.46,.03,-.62,-.34,-.48,0],[.67,.26,-.04,-.49,-.24,-.36,0]),
 sobrecarregado:play(2160,[.21,.11,.24,.69,.22,-.34,.20],[.49,.55,.15,.56,.34,-.31,-.22],[.69,.19,-.20,.35,.18,-.34,.13]),
 irritado:play(1620,[.20,.27,-.06,-.65,-.31,-.32,-.23],[.44,.42,0,-.89,-.42,-.58,-.34],[.71,.12,0,-.38,-.22,-.28,-.16]),
 triste:play(2120,[.21,.18,.24,.40,.08,-.30,0],[.51,.52,.32,.64,.13,-.74,0],[.79,.38,.27,.30,.10,-.45,0]),
 ansioso:play(2030,[.14,-.22,.24,.65,.22,-.24,.17],[.31,.57,-.23,.52,.12,-.33,-.16],[.48,-.10,.13,.70,.23,-.31,.18],[.71,.36,-.25,.59,.17,-.42,-.10]),
 preocupado:play(2160,[.26,.18,-.27,.43,.10,-.23,.16],[.51,.04,-.38,.64,.19,-.43,.19],[.77,.20,-.16,.39,.10,-.25,.06]),
 carente:play(2240,[.22,-.13,.18,.32,.19,-.16,0],[.49,-.19,.09,.71,.20,-.47,0],[.78,.20,.08,.38,.11,-.19,0]),
 saudade:play(2330,[.23,.18,.18,.29,.10,.26,.12],[.54,.64,.19,.41,.11,.51,0],[.77,.21,.13,.29,.06,.40,.13]),
 espaco:play(2280,[.22,.19,-.13,-.14,-.06,-.12,-.12],[.46,.48,-.33,-.25,-.10,-.15,-.18],[.73,.43,-.30,-.23,-.08,-.12,-.14]),
 neutral:play(1520,[.25,.14,0,.13,0,.1,0],[.40,.88,0,.04,0,.1,0],[.53,.13,0,.02,0,.08,0]),
};

const liveTiles={feliz:0,animado:2,empolgado:2,orgulhoso:8,grato:8,tranquilo:0,aliviado:0,descansado:0,'em-paz':0,cansado:7,exausto:4,estressado:6,sobrecarregado:5,irritado:6,triste:7,ansioso:5,preocupado:5,carente:7,saudade:8,espaco:0,neutral:0};
export const faceReactions={
 smile:['feliz',0],laugh:['animado',1],calm:['em-paz',3],sleepy:['exausto',4],
 thinking:['preocupado',5],playful:['orgulhoso',0],support:['grato',8],love:['saudade',8]
};
export function facePlan(mood){
 const code=typeof mood==='string'&&mood.startsWith('reaction:')?mood.slice(9):'';
 if(Object.hasOwn(faceReactions,code)){
  const [id,tile]=faceReactions[code];
  return {id:mood,tile,...facialMotions[id]};
 }

 const id=Object.hasOwn(facialMotions,mood)?mood:'neutral';
 return {id,tile:liveTiles[id],...facialMotions[id]};
}

// Centers for original artwork, in percent of each square. The brows sit just
// above each eye; closed-eye poses use smaller eyelid deformation.
const marks={
 'rhuan-v5':[[42,46,66,46,53,62],[40,45,65,45,53,62],[46,45,69,45,58,64],[41,46,66,46,54,63],[37,45,63,43,54,65],[40,45,64,46,54,65],[45,51,67,50,55,68],[40,50,67,50,53,67],[40,45,66,43,53,63]],
 'anne-v5':[[42,49,68,49,55,64],[41,50,69,50,55,63],[43,47,70,49,55,64],[41,51,68,51,54,64],[38,47,64,50,51,65],[41,48,66,50,54,66],[42,51,69,51,56,68],[42,55,68,54,55,72],[43,47,68,50,53,64]],
 'rhuan-v6':[[43,49,70,49,56,65],[41,49,66,46,56,63],[36,50,60,48,49,64],[43,50,69,50,56,63],[40,49,66,45,57,63],[44,48,68,44,58,63],[44,53,71,51,59,68],[41,57,67,58,53,73],[41,53,65,46,54,64]],
 'anne-v6':[[43,48,69,48,54,63],[43,49,68,51,53,62],[46,47,71,51,54,65],[44,48,70,49,54,62],[43,46,67,49,52,63],[44,48,67,47,57,64],[43,51,66,52,53,65],[44,55,68,56,57,70],[43,47,70,47,54,63]]
};
const size=192, z=size/100;
function regions(centers){
 const [lx,ly,rx,ry,mx,my]=centers.map(n=>n*z),field=new Map();
 for(const [cx,cy,w,h,part] of [[lx,ly,14*z,9*z,0],[rx,ry,14*z,9*z,1],[lx,ly-11*z,14*z,9*z,2],[rx,ry-11*z,14*z,9*z,3],[mx,my,17*z,10*z,4]]){
  for(let y=Math.ceil(cy-h);y<cy+h;y++)for(let x=Math.ceil(cx-w);x<cx+w;x++){
   const dx=x-cx,dy=y-cy,nx=dx/w,ny=dy/h,t=1-nx*nx-ny*ny;
   if(t<=0)continue;
   const i=(y*size+x)*4;
   if(!field.has(i))field.set(i,[x,y,i,[]]);
   field.get(i)[3].push([part,dx,dy,nx,t*t]);
  }
 }
 return [...field.values()];
}
function sample(keys,t){
 let i=1;while(i<keys.length-1&&keys[i][0]<t)i++;
 const a=keys[i-1],b=keys[i],q=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]))),u=q*q*(3-2*q);
 return a.slice(1).map((v,j)=>v+(b[j+1]-v)*u);
}
function paint(raw,out,mesh,params){
 const [lid,gaze,brow,open,smile,tilt]=params;
 out.set(raw);
 for(const [x,y,i,parts] of mesh){
  let ax=x,ay=y;
  for(const [part,dx,dy,nx,f] of parts){
   if(part<2){ax-=gaze*5*f;ay+=(lid*dy*1.65+gaze*2)*f;}
   else if(part<4){ay+=(brow*6+tilt*(part===2?4:-4))*f;ax-=tilt*2*f;}
   else {ax-=(smile*.23*dx+tilt*3)*f;ay+=(-open*.54*dy+smile*9*Math.min(1,Math.abs(nx)*1.8)+tilt*7*nx)*f;}
  }
  const ix=Math.floor(ax),iy=Math.floor(ay),xx=ax-ix,yy=ay-iy, j=(iy*size+ix)*4;
  for(let c=0;c<4;c++){const a=raw[j+c],b=raw[j+4+c],d=raw[j+size*4+c],e=raw[j+size*4+4+c];out[i+c]=(a+(b-a)*xx)*(1-yy)+(d+(e-d)*xx)*yy;}
 }
}
const assets=new Map();
function load(atlas){
 if(!assets.has(atlas)){
  const img=new Image();
  assets.set(atlas,new Promise((ok,fail)=>{img.onload=()=>ok(img);img.onerror=()=>{assets.delete(atlas);fail(Error('Retrato indisponível'));};img.src='/assets/'+atlas+'-face.webp';}));
 }
 return assets.get(atlas);
}
export function faceMarkup(uid,mood,look){
 const plan=facePlan(mood),x=plan.tile%3*50,y=Math.floor(plan.tile/3)*50;
 if(!['anne','rhuan'].includes(uid))return '';
 const sintonia=look==='sintonia';
 return `<span class="animated-portrait" data-face-atlas="${uid}-${sintonia?'v6':'v5'}" data-face-mood="${plan.id}" aria-hidden="true"><span class="avatar-art atlas-${uid}-face${sintonia?' sintonia-look':''}" style="--tile-x:${x}%;--tile-y:${y}%"></span></span>`;
}
export function playFace(node,{manual=false}={}){
 if(!node)return;
 const atlas=node.dataset.faceAtlas, {tile,duration,keys}=facePlan(node.dataset.faceMood);
 if(!marks[atlas])return;
 const token=(Number(node.dataset.playToken)||0)+1;node.dataset.playToken=token;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches&&!manual)return;
 load(atlas).then(img=>{
  if(!node.isConnected||Number(node.dataset.playToken)!==token)return;
  const canvas=node.querySelector('canvas')||document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return;
  const w=img.naturalWidth/3,h=img.naturalHeight/3;
  ctx.drawImage(img,tile%3*w,Math.floor(tile/3)*h,w,h,0,0,size,size);
  const frame=ctx.getImageData(0,0,size,size), base=new Uint8ClampedArray(frame.data), mesh=regions(marks[atlas][tile]);
  node.append(canvas);node.classList.add('face-rendered');
  const started=performance.now();let next=0;
  const tick=now=>{
   if(!node.isConnected||Number(node.dataset.playToken)!==token||document.hidden)return;
   if(now>=next){const t=Math.min((now-started)/duration,1);paint(base,frame.data,mesh,sample(keys,t));ctx.putImageData(frame,0,0);next=now+38;if(t===1)return;}
   requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
 }).catch(()=>{}); // Non-blocking: the static portrait remains readable.
}
