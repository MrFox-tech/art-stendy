// Orthographic model. World units are metres, the aisle is on the +Z side.
function createStand(host, showcase=false) {
 const T=THREE;
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
 host.replaceChildren(renderer.domElement);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,80);
 const lamp=new T.DirectionalLight(0xfff9f0,2.1);
 lamp.position.set(4,8,5);lamp.castShadow=true;
 Object.assign(lamp.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:25});
 lamp.shadow.mapSize.set(showcase?2048:1024,showcase?2048:1024);
 lamp.shadow.normalBias=.008;lamp.shadow.bias=-.00015;lamp.shadow.radius=3;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const fill=new T.DirectionalLight(0xe4ddff,.65);fill.position.set(-4,4,-3);
 scene.add(lamp,fill,new T.HemisphereLight(0xffffff,0xdfd7fa,1.85));
 let model,boxBounds,angle=showcase?.42:.50,topView=false,previousShape;
 const white=0xf8f8ff,metal=0xa9abb6,ink=0x20202d,wood=0xb98251;
 function mesh(parent,g,m,x,y,z,shadows=true){
  const obj=new T.Mesh(g,m.isMaterial?m:new T.MeshStandardMaterial({color:m,roughness:.72}));
  obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=shadows;parent.add(obj);return obj;
 }
 function box(p,w,h,d,x,y,z,m){return mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)}
 function tube(p,rt,rb,h,x,y,z,m){return mesh(p,new T.CylinderGeometry(rt,rb,h,32),m,x,y,z)}
 function pole(p,a,b,r,m){
  const v=new T.Vector3(...a),end=new T.Vector3(...b),mid=end.clone().lerp(v,.5);
  const obj=tube(p,r,r,v.distanceTo(end),...mid.toArray(),m);
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(v).normalize());
 }
 function group(p,x,y,z,ry=0){
  const g=new T.Group();p.add(g);g.position.set(x,y,z);g.rotation.y=ry;return g;
 }
 function plane(p,w,h,x,y,z,material){
  return mesh(p,new T.PlaneGeometry(w,h),material,x,y,z,false);
 }
 function canvasMap(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
 }
 function softShadow(p,x,z,w,d,y=.003){
  const map=canvasMap(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64);
   g.addColorStop(0,'rgba(24,16,50,.46)');g.addColorStop(.52,'rgba(32,22,57,.22)');g.addColorStop(1,'rgba(41,32,63,0)');
   c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const a=plane(p,w,d,x,y,z,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));a.rotation.x=-Math.PI/2;
 }
 let graphic=null;
 function paintLogo(c,x,y,width,height){
  const scale=Math.min(width/graphic.width,height/graphic.height);
  const w=graphic.width*scale,h=graphic.height*scale;
  c.drawImage(graphic,x-w/2,y-h/2,w,h);
 }
 function art(w,h,base,accent,label,kind='wall',wooden=false,finish=0){
  const map=canvasMap(1024,Math.round(1024*h/w),(c,W,H)=>{
   let grad=c.createLinearGradient(0,0,W,H);grad.addColorStop(0,base);grad.addColorStop(1,accent);
   c.fillStyle=kind==='desk'?'#fcfcff':grad;c.fillRect(0,0,W,H);
   if(finish){
    c.fillStyle=finish===1&&!wooden?'#f4f4f8':wooden&&finish===2?'#d8ad7b':base;
    c.fillRect(0,0,W,H);
    if(wooden&&finish===2){
     for(let i=0;i<320;i++){
      c.fillStyle=i%3?'#6c35130d':'#fff4d726';
      c.fillRect((i*379)%W,0,1+i%4,H);
     }
    }
   }else if(kind==='wall'||kind==='screen'){
    c.save();c.scale(W,H);
    for(let i=0;i<5;i++){
     c.fillStyle=['#ffffff18','#24115739','#ffffff22',kind==='screen'?'#f68d38':'#ffb928','#ffffff'][i];
     c.beginPath();c.moveTo(0,.64+i*.087);c.bezierCurveTo(.5,.3+i*.2,.68,1.22+i*.035,1,.05+i*.13);c.lineTo(1,1);c.lineTo(0,1);c.fill();
    }c.restore();
   }
   if(!label)return;
   c.fillStyle=kind==='desk'||(finish===1&&!wooden)||(finish===2&&wooden)?base:'#fff';
   c.textAlign='center';c.textBaseline='middle';
   const y=kind==='wall'?H*.245:H*.5;
   c.font='800 '+Math.min(kind==='fascia'?H*.61:145,H*.34)+'px "Golos Text",sans-serif';
   if(graphic&&kind!=='screen'){
    paintLogo(c,W*(wooden?.59:.5),y,W*(wooden?.64:.80),H*(kind==='wall'?.39:.77));
    return;
   }
   c.fillText(label,W*(wooden?.59:.5),y,W*(wooden?.64:.80));
  });
  return new T.MeshBasicMaterial({map});
 }
 // Spaced alpha-cut letter faces create depth while retaining the browser's Cyrillic font.
 function lettering(g,width,y,z,brand,sign,light){
  const map=canvasMap(1024,256,(c,W,H)=>{
   if(graphic){paintLogo(c,W/2,H/2,W*.92,H*.9);return}
   c.font='800 180px "Golos Text",sans-serif';c.fillStyle='white';
   c.textAlign='center';c.textBaseline='middle';c.fillText(brand,W/2,H/2,W*.92);
  });
  const h=width/4;
  if(sign===2){
   const halo=canvasMap(1024,256,c=>{
    c.shadowColor='#69ffff';c.shadowBlur=32;
    for(let i=0;i<5;i++)c.drawImage(map.image,0,0);
   });
   plane(g,width,h,0,y,z+.001,new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false}));
  }
  const edge=new T.MeshBasicMaterial({map,alphaTest:.45,color:sign===2?0x54eefb:0x363047});
  for(let i=0;i<12;i++)plane(g,width,h,0,y,z+.003+i*.005,edge);
  plane(g,width,h,0,y,z+.064,new T.MeshBasicMaterial({map,alphaTest:.45,color:!graphic&&light&&sign!==2?ink:white}));
 }
 function plant(p,x,z,scale=1){
  const g=group(p,x,0,z);g.scale.setScalar(scale);
  softShadow(g,0,0,.81,.72);tube(g,.187,.134,.37,0,.185,0,white);tube(g,.172,.172,.015,0,.37,0,0x382d21);
  for(let i=0;i<26;i++){
   const a=i*2.39,b=.11+.24*(i%7)/6,h=.45+.59*(1-i%7/7)+.09*Math.sin(i);
   const v=[Math.cos(a)*b,h+.26,Math.sin(a)*b];
   pole(g,[0,.33,0],v,.005,0x466626);
   const leaf=mesh(g,new T.SphereGeometry(1,8,7),[0x457120,0x204624,0x71962e,0x284f0e][i%4],...v);
   leaf.scale.set(.071,.23,.023);leaf.rotation.order='YXZ';leaf.rotation.y=Math.PI/2-a;leaf.rotation.x=.45+(i%7)*.148;
  }
 }
 function furniture(p,x,z,lounge){
  const g=group(p,x,0,z);softShadow(g,0,0,1.62,1.18);
  tube(g,.36,.36,.05,0,.73,0,white);tube(g,.038,.043,.69,0,.36,0,metal);
  tube(g,.216,.23,.03,0,.02,0,0xb6b8bf);
  for(const s of [-1,1]){
   const chair=group(g,s*(lounge?.625:.57),0,0,-s*1.25);
   if(lounge){
    softShadow(chair,0,0,.98,.89);
    box(chair,.54,.07,.45,0,.055,0,metal);
    box(chair,.60,.34,.51,0,.25,0,white);
    box(chair,.60,.42,.13,0,.59,-.2,white);
    for(const side of [-1,1])box(chair,.082,.22,.49,.263*side,.51,0,white);
    continue;
   }
   softShadow(chair,0,0,.78,.74);
   for(const a of [-1,1])for(const b of [-1,1]){
    pole(chair,[a*.19,.01,b*.184],[a*.12,.43,b*.118],.019,wood);
    pole(chair,[a*.167,.16,b*.143],[-a*.12,.42,b*.118],.007,ink);
   }
   const seat=mesh(chair,new T.SphereGeometry(1,24,16),white,0,.45,0);
   seat.scale.set(.251,.055,.238);
   const back=mesh(chair,new T.SphereGeometry(1,24,16),white,0,.62,-.194);
   back.scale.set(.236,.224,.046);back.rotation.x=-.19;
  }
  plant(g,0,0,.16);g.children.at(-1).position.y=.755;
 }
 function addTruss(type,w,d,owner,shade,brand){
  const h=4.18,frame=new T.MeshStandardMaterial({color:0x9ca1b3,metalness:.27,roughness:.48});
  // Batch the lattice rods into one instanced mesh, including the diagonals.
  const transforms=[];
  function rod(parent,a,b,r){
   const start=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(start);
   const mid=start.lerp(end,.5),scale=new T.Vector3(r,dir.length(),r);
   const rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
   parent.updateMatrix();
   const matrix=new T.Matrix4().compose(mid,rotation,scale);
   if(parent!==model)matrix.premultiply(parent.matrix);
   transforms.push(matrix);
  }
 function beam(a,b){
  const p=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(p);
  const length=dir.length(),n=Math.ceil(length/.42),r=.147;
  const g=group(model,...a);
  g.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),dir.normalize());
  for(const sign of [-1,1]){
   for(const side of [-1,1])rod(g,[0,r*sign,r*side],[length,r*sign,r*side],.031);
   for(let j=0;j<n;j++){
    const x=j*length/n,next=(j+1)*length/n,s=j%2===0?r:-r;
    rod(g,[x,s,r*sign],[next,-s,r*sign],.017);
    rod(g,[x,r*sign,s],[next,r*sign,-s],.014);
   }
   for(const x of [0,length]){
    rod(g,[x,r*sign,r],[x,r*sign,-r],.021);
    rod(g,[x,r,r*sign],[x,-r,r*sign],.021);
   }
  }
 }
 if(type==='ring'){
  const n=32, radius=Math.min(w,d)*.43;
  const pt=(i,r,y)=>[Math.cos(i*Math.PI*2/n)*r,y,Math.sin(i*Math.PI*2/n)*r];
  for(let i=0;i<n;i++){
   for(const r of [(radius-.29),radius]){
    for(const y of [h-.16,h+.16])rod(model,pt(i,r,y),pt(i+1,r,y),.027);
    const v=i%2?.16:-.16;
    rod(model,pt(i,r,h+v),pt(i+1,r,h-v),.018);
   }
   for(const y of [h-.16,h+.16])rod(model,pt(i,(radius-.29),y),pt(i,radius,y),.018);
   if(i%4===0){
    rod(model,pt(i,radius,h-.16),pt(i,radius,h-.44),.012);
    tube(model,.097,.097,.17,...pt(i,(radius-.14),h-.26),ink);
   }
  }
  const map=canvasMap(2048,124,(c,w,t)=>{
   c.fillStyle=owner;c.fillRect(0,0,w,t);c.fillStyle='white';c.font='bold 69px "Golos Text"';
   for(let i=0;i<4;i++){if(graphic)paintLogo(c,221+i*512,88,374,130);else c.fillText(brand,34+i*512,88,374);c.fillStyle='#ffbb2a';c.fillRect(446+i*512,44,31,31);c.fillStyle='white'}
  });
  const mat=new T.MeshBasicMaterial({map});
  mesh(model,new T.CylinderGeometry(radius,radius,.72,80,1,true),new T.MeshBasicMaterial({color:owner,side:T.BackSide}),0,h-.80,0);
  const ring=mesh(model,new T.CylinderGeometry((radius+.01),(radius+.01),.72,80,1,true),mat,0,h-.80,0);
  ring.rotation.y=.42;
  for(let i=0;i<4;i++)rod(model,pt(i*8,(radius-.15),h+.12),pt(i*8,(radius-.15),h+.82),.009);
 }else{
  const deep=type==='perimeter',z=d/2-.28,side=w/2-.28;
  for(const edge of deep?[z,-z]:[z]){
   beam([-side-.15,h,edge],[side+.15,h,edge]);
   for(const x of [-side,side]){
    box(model,.56,.05,.56,x,.025,edge,0x535363);
    beam([x,.05,edge],[x,h-.15,edge]);
   }
   for(const x of [-side+.46,-side+.84,side-.84,side-.46]){
    tube(model,.077,.102,.185,x,h-.265,edge,ink);
    tube(model,.097,.097,.012,x,h-.361,edge,0xffd883);
   }
  }
  if(deep)for(const x of [-side,side])beam([x,h,-z+.15],[x,h,z-.15]);
  box(model,(w*.51),.75,.054,0,h-.56,z,owner);
  plane(model,(w*.51),.75,0,h-.56,z+.028,art((w*.51),.75,owner,shade,brand,'fascia'));
  if(!deep)for(const x of [-side,side]){
   box(model,.48,1.55,.38,x,.79,z,owner);
   plane(model,.48,1.55,x,.79,z+.191,art(.48,1.55,owner,shade,'','screen'));
  }
 }

  const rods=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),frame,transforms.length);
  transforms.forEach((m,i)=>rods.setMatrixAt(i,m));rods.computeBoundingBox();model.add(rods);
 }
 function island(base,accent,brand,sign){
  softShadow(model,0,0,2.4,2.4);
  box(model,1.22,2.83,1.22,0,1.425,0,ink);
  box(model,1.31,.09,1.31,0,.065,0,base);
  box(model,1.29,.07,1.29,0,2.82,0,white);
  for(let n=0;n<4;n++){
   const face=group(model,0,0,0,n*Math.PI/2);
   plane(face,1.13,2.59,0,1.44,.617,art(1.13,2.59,base,accent,sign?'':brand));
   if(sign)lettering(face,1.08,2.10,.621,brand,sign,false);
   for(const edge of [-1,1])box(face,.022,2.64,.025,.57*edge,1.435,.626,new T.MeshBasicMaterial({color:0xe1ffff}));
   for(let j=0;j<5;j++)box(face,.027,1.31,.042,-.49+.054*j,.82,.643,wood);
  }
 }
 function sofa(x,z,base,accent){
  const g=group(model,x,0,z);
  softShadow(g,0,0,2.52,1.48);
  box(g,1.82,.13,.69,0,.095,0,ink);
  box(g,1.97,.23,.84,0,.24,0,white);
  box(g,1.97,.52,.16,0,.6,-.35,white).rotation.x=-.09;
  for(const sign of [-1,1]){
   box(g,.16,.49,.82,sign*.91,.42,0,white);
   box(g,.812,.142,.64,sign*.412,.411,.059,0xe9e9f4);
   box(g,.814,.405,.16,sign*.413,.652,-.177,white).rotation.x=-.13;
   const pillow=box(g,.31,.31,.12,sign*.61,.64,.005,sign>0?base:accent);
   pillow.rotation.set(-.26,-sign*.32,sign*.21);
  }
 }
 function build(s){
  graphic=s.logo||null;
  if(model){
   model.traverse(o=>{if(o.isMesh){if(o.isInstancedMesh)o.dispose();o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});
   scene.remove(model);
  }
  model=group(scene,0,0,0);
  if(s.shape!==previousShape&&!showcase)angle=s.shape===2?.12:.50;
  previousShape=s.shape;
  const [w,d]=s.dims,hw=w/2,hd=d/2,H=showcase?3.2:2.5;
  const [base,accent]=s.palette,brand=s.brand||'Ваш бренд';
  const glow=new T.MeshBasicMaterial({color:0xfff9e9});
  box(model,w+.08,.11,d+.08,0,-.061,0,0x7d7589);
  box(model,w+.08,.024,d+.08,0,-.012,0,showcase?0xe1d6c6:0xcac9d3);
  if(showcase)for(let i=0;i<23;i++)box(model,.006,.003,d,i*w/23-hw,.001,0,0xc3b7a7);
  function wall(length,x,z,ry,main){
   const g=group(model,x,0,z,ry);
   const depth=s.wall===2?.14:.062;
   box(g,length,H,depth,0,H/2,-depth/2,white);
   plane(g,length,H,0,H/2,.002,art(length,H,base,accent,main&&!showcase&&!s.sign?brand:'','wall',s.wall===2,s.finish));
   if(main&&s.sign){
    const mount=group(g,s.wall===2?length*.09:0,H*.75,.065);
    lettering(mount,Math.min(length*(s.wall===2?.66:.84),3.6),0,0,brand,s.sign,s.finish===1&&s.wall===1||s.finish===2&&s.wall===2);
   }
   if(s.wall===1){
    for(let i=0;i<=length;i++)box(g,.049,H,.065,i-length/2,H/2,.021,metal);
    for(let y of [.035,H-.035])box(g,length,.07,.07,0,y,.018,metal);
   }
   if(s.wall===2){
    const l=length*.21;
    for(let i=0;i<10;i++)box(g,l/18,H,.08,-length/2+i*l/10+.04,H/2,.04,wood);
    box(g,.021,H,.06,-length/2+l,H/2,.033,glow);
   }
   if(!showcase&&main){
    for(const a of [-.35,0,.35]){
     pole(g,[length*a,H-.04,0],[length*a,H+.1,.33],.015,ink);
     const spot=tube(g,.047,.067,.109,length*a,H+.086,.33,ink);spot.rotation.x=.56;
     tube(g,.059,.059,.01,length*a,H+.035,.296,glow).rotation.x=.56;
    }
   }
  }
  if(s.truss)addTruss(s.truss,w,d,base,accent,brand);
  if(s.shape!==3)wall(w,0,-hd,0,true);
  if(s.shape===1||s.shape===2)wall(d,-hw,0,Math.PI/2,false);
  if(s.shape===2)wall(d,hw,0,-Math.PI/2,false);
  if(showcase){
   const f=.64;
   box(model,w+.32,f,.38,0,H-.1,hd-.1,base);
   box(model,.38,f,d,-hw+.02,H-.1,0,base);
   box(model,.34,f,d,hw-.015,H-.1,0,base);
   box(model,w+.33,.046,.386,0,H-.41,hd-.1,glow);
   box(model,.35,.045,d,hw-.015,H-.41,0,glow);
   box(model,.36,H,.38,-hw+.029,H/2,hd-.1,base);
   for(let i=0;i<10;i++)box(model,.16,H,.066,hw,H/2,hd-.115-i*.129,wood);
   box(model,.18,H,.09,hw,H/2,hd-.05,white);
   for(let i=0;i<4;i++){const light=tube(model,.082,.082,.023,-hw+.65+i*1.2,H-.443,hd-.12,glow)}
   const logo=new T.TextureLoader().load('dev-frame/images/header-logo-white-2026.svg',render);
   logo.colorSpace=T.SRGBColorSpace;
   plane(model,1.6,.505,0,H-.09,hd+.094,new T.MeshBasicMaterial({map:logo,transparent:true}));
   plant(model,hw-.47,hd-.52,.99);
   plant(model,-hw+.52,-hd+.65,1.45);
  }
  if(s.layout==='island')island(base,accent,brand,s.sign);
  if(s.layout==='lounge')sofa(-hw*.32,-hd+.86,base,accent);
  if(s.tv){
   const screen=group(model,0,0,s.layout==='island'?hd+.576:0);
   const x=s.layout==='island'?0:s.layout==='lounge'?hw*.50:showcase?.18:Math.min(.46,hw-.69),y=showcase?1.38:1.16;
   const tw=showcase?2.12:1.08;
   if(!showcase&&s.layout!=='island'){
    box(screen,.053,y,.063,x,y/2,-hd+.077,ink);
    box(screen,.43,.018,.22,x,.01,-hd+.13,ink);
   }
   box(screen,tw+.064,tw*.56+.064,.115,x,y,-hd+.144,ink);
   plane(screen,tw,tw*.56,x,y,-hd+.203,art(1,.56,'#17183d',base,'','screen'));
   box(screen,.058,.008,.01,x,y-tw*.28-.018,-hd+.206,white);
  }
  if(s.set||s.lounge){
   const meetingX=showcase?.66:s.layout==='island'?hw-1.30:hw-(s.large?1.56:1.04);
   const meetingZ=showcase?.04:s.layout==='lounge'?.08:-hd+(s.large?1.35:.81);
   furniture(model,meetingX,meetingZ,s.lounge);
  }
  if(s.desk){
   const x=-hw+(showcase?1.31:s.large?1.55:.86),z=hd-(s.large?.94:.48),L=showcase?1.74:1.18;
   softShadow(model,x,z,L*1.5,1.2);
   box(model,L-.09,.11,.44,x,.057,z,base);
   box(model,L,1,.49,x,.58,z,white);
   box(model,L+.065,.044,.54,x,1.09,z,showcase?wood:white);
   plane(model,L,.95,x,.595,z+.246,art(L,.95,base,accent,brand,'desk'));
   box(model,L,.04,.5,x,.129,z,base);
   plant(model,x-L*.32,z,.21);model.children.at(-1).position.y=1.118;
  }
  if(s.rack){
   const x=hw-(s.large?.92:.32),z=hd-(s.large?1.02:.4);
   softShadow(model,x,z,.68,.67);
   for(let i=0;i<4;i++){
    box(model,.48,.039,.36,x,.11+i*.444,z,white);
    for(let j=0;j<3;j++)box(model,.091,.157,.082,x-.13+j*.13,.207+i*.444,z,j===0?base:white);
   }
   for(let a of [-1,1])box(model,.029,1.53,.357,x+.23*a,.766,z,metal);
  }
  if(s.green)plant(model,-hw+(s.large?.84:.36),-hd+(s.large?.94:.39),s.large?1.25:.94);
  boxBounds=new T.Box3().setFromObject(model);
  softShadow(model,0,0,w*1.58,d*1.65,-.126);
  const floor=plane(model,w+.08,d+.08,0,-.123,0,new T.ShadowMaterial({opacity:.09}));
  floor.receiveShadow=true;floor.rotation.x=-Math.PI/2;
  render();
 }
 function render(){
  if(!boxBounds||!host.clientWidth||!host.clientHeight)return;
  const w=host.clientWidth,h=host.clientHeight;
  const density=showcase?1:Math.min(2,window.devicePixelRatio||1.35);
  if(renderer.getPixelRatio()!==density)renderer.setPixelRatio(density);
  if(renderer.domElement.clientWidth!==w||renderer.domElement.clientHeight!==h||!renderer.domElement.dataset.sized){
   renderer.setSize(w,h);renderer.domElement.dataset.sized='1';
  }
  const center=boxBounds.getCenter(new T.Vector3());
  camera.position.copy(center).add(topView?new T.Vector3(0,15,.0001):new T.Vector3(14*Math.sin(angle),showcase?3.9:6.4,14*Math.cos(angle)));
  camera.lookAt(center);camera.updateMatrixWorld();
  const bounds=boxBounds.clone().applyMatrix4(camera.matrixWorldInverse).getSize(new T.Vector3());
  const width=Math.max(bounds.x,bounds.y*w/h)*(showcase?1.075:1.10);
  camera.left=-width/2;camera.right=width/2;camera.top=width*h/w/2;camera.bottom=-camera.top;
  camera.updateProjectionMatrix();renderer.render(scene,camera);
 }
 const resize=new ResizeObserver(render);resize.observe(host);
 return {build,render,rotate(step){angle+=step;render()},view(plan){topView=plan;render()}};
}
