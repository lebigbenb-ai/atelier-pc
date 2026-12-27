const $=i=>document.getElementById(i),norm=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
const D={cpu:'Ryzen 5 7600',mb:'B650 mATX',gpu:'RTX 5070',ram:'32 Go DDR5',cool:'Ventirad simple tour',ssd:'SSD 1 To',psu:'650 W',box:'Moyen tour noir'};
const S={};let res=1;
let extra={};try{extra=JSON.parse(localStorage.extra)||{}}catch(e){}
for(const k in extra)if(P[k])P[k][1].push(...extra[k]);
const F={cpu:{s:'Socket (AM4, AM5, LGA1700, LGA1851)',p:'Puissance en jeu (9800X3D = 100)',w:'Consommation en watts'},mb:{s:'Socket (AM4, AM5, LGA1700, LGA1851)',r:'Mémoire (DDR4 ou DDR5)',f:'Taille (1 = mATX, 2 = ATX)'},gpu:{p:'Puissance en jeu (RTX 4090 = 100)',w:'Consommation en watts',l:'Longueur en mm'},ram:{r:'Type (DDR4 ou DDR5)',g:'Capacité en Go'},cool:{w:'Watts refroidis',h:'Hauteur en mm (55 pour un watercooling)'},ssd:{q:'Nombre de SSD'},psu:{v:'Puissance en watts'},box:{f:'Carte mère max (1 = mATX, 2 = ATX)',l:'Longueur max de carte graphique (mm)',h:'Hauteur max de ventirad (mm)'}};
function addPart(k,name){const o={n:name};if(k==='box')o.c=3359061;for(const x in F[k]){const a=prompt(F[k][x]);if(a===null||!a.trim())return;const text=x==='s'||x==='r';const val=text?a.replace(/\s/g,'').toUpperCase():Number(a.replace(',','.'));if(!text&&!(val>0))return alert('Il faut un nombre.');o[x]=val}
P[k][1].push(o);(extra[k]=extra[k]||[]).push(o);try{localStorage.extra=JSON.stringify(extra)}catch(e){}pick(k,P[k][1].length-1)}
let saved={};try{saved=JSON.parse(localStorage.pc)||{}}catch(e){}
try{if(location.hash.length>1){saved=JSON.parse(decodeURIComponent(location.hash.slice(1)));history.replaceState(null,'',location.pathname)}}catch(e){}
for(const k in P){const at=n=>P[k][1].findIndex(o=>o.n===n);let i=at(saved[k]);if(i<0)i=at(D[k]);S[k]=Math.max(0,i)}
const get=k=>P[k][1][S[k]];res=[1,.72,.43][S.scr]??1;
function pick(k,i){S[k]=i;if(k==='scr')res=[1,.72,.43][i]??res;try{localStorage.pc=JSON.stringify(Object.fromEntries(Object.keys(S).map(x=>[x,P[x][1][S[x]].n])))}catch(e){}draw()}
const eur=n=>n.toLocaleString('fr-FR')+' €';
const cost=(k,i)=>{const id=k+':'+P[k][1][i].n,v=SHOPS.map(x=>mine[id+'@'+x[0]]).filter(v=>v>0);return v.length?Math.min(...v):mine[id]??(PR[k]||[])[i]};
function showList(k){const d=$('d_'+k),r=d.querySelector('.res'),q=d.querySelector('input');if(!d.dataset.on){r.innerHTML='';return}const t=norm(q.value),y=r.scrollTop;r.innerHTML='';
const shut=()=>{d.dataset.on='';q.value='';q.blur()};
P[k][1].map((o,i)=>i).filter(i=>norm(P[k][1][i].n).includes(t)).sort((a,b)=>(cost(k,a)??1e9)-(cost(k,b)??1e9)).forEach(i=>{const b=document.createElement('button'),c=cost(k,i);b.innerHTML='<span></span><em></em>';b.firstChild.textContent=P[k][1][i].n;b.lastChild.textContent=c==null?'':eur(c);if(i===S[k])b.className='on';b.onclick=()=>{shut();pick(k,i)};r.appendChild(b);if((extra[k]||[]).includes(P[k][1][i])){const x=document.createElement('button');x.textContent='🗑 Supprimer '+P[k][1][i].n;x.onclick=()=>{shut();removePart(k,i)};r.appendChild(x)}});
const a=document.createElement('button');a.textContent='+ Ajouter une autre pièce';a.onclick=()=>{const n=q.value.trim()||(prompt('Nom de la pièce')||'').trim();if(n){shut();addPart(k,n)}};r.appendChild(a);r.scrollTop=y}
const INFO={cpu:'Le cerveau : il fait les calculs.',mb:'Relie toutes les pièces ; son socket doit correspondre au processeur.',gpu:'Dessine les images : la pièce la plus importante pour jouer.',ram:'Mémoire des programmes ouverts ; 16 Go au minimum pour jouer.',cool:'Évacue la chaleur du processeur.',ssd:'Stocke Windows, les jeux et les fichiers.',psu:'Alimente le PC ; garde une marge de puissance.',box:'Contient les pièces ; vérifie qu’elles rentrent.',fan:'Font circuler l’air frais.',os:'Le système qui fait tourner le PC.',scr:'Affiche l’image ; résolution et Hz comptent.',kb:'Pour taper et jouer.',mouse:'Pour viser et naviguer.',hs:'Pour entendre et parler.',wifi:'Internet sans câble.',paste:'Aide la chaleur à passer vers le refroidissement.'};
for(const k in P){const d=document.createElement('div');d.className='p';d.id='d_'+k;d.innerHTML=`<div class="h"><span>${P[k][0]}<b id="n_${k}"></b><small class="info">${INFO[k]}</small></span><em id="s_${k}"></em></div><input type="search" placeholder="Écris ici pour changer…" aria-label="${P[k][0]}"><div class="res"></div><details class="prx"><summary>💶 Prix chez les vendeurs</summary><label class="pr">Prix estimé <input type="number" min="0" inputmode="numeric" id="x_${k}" placeholder="?"> €</label><div class="buy" id="l_${k}"></div></details>`;$('sel').appendChild(d);
const q=d.querySelector('input'),pi=d.querySelector('[type=number]');
q.oninput=()=>{d.dataset.on=1;showList(k)};
q.onfocus=()=>{document.body.classList.add('typing');q.oninput()};
q.onblur=()=>setTimeout(()=>{if(d.contains(document.activeElement))return;d.dataset.on='';showList(k);if(!/INPUT/.test(document.activeElement.tagName))document.body.classList.remove('typing')},300);
pi.onfocus=()=>document.body.classList.add('typing');pi.onblur=()=>document.body.classList.remove('typing');
pi.oninput=()=>{const id=k+':'+get(k).n;if(pi.value==='')delete mine[id];else mine[id]=Math.max(0,+pi.value);try{localStorage.prix=JSON.stringify(mine)}catch(e){}total()}}
const rad=q=>q.rad??(q.h<60?240:0),room=b=>b.rad??(b.f>1?360:240);
function check(){const c=get('cpu'),m=get('mb'),g=get('gpu'),r=get('ram'),q=get('cool'),b=get('box'),out=[];
const add=(k,msg,ok)=>out.push({k,msg,i:P[k][1].findIndex(ok)});const need=Math.ceil((c.w+g.w+100)*1.25);
if(c.s!==m.s)add('mb',`La carte mère (${m.s}) n’accepte pas ce processeur (${c.s}).`,x=>x.s===c.s&&x.f<=b.f);
if(r.r!==m.r){const best=P.ram[1].filter(x=>x.r===m.r).sort((a,b)=>Math.abs(a.g-r.g)-Math.abs(b.g-r.g))[0];add('ram',`Cette carte mère demande de la ${m.r}.`,x=>x===best)}
if(m.f>b.f)add('box','La carte mère ATX ne rentre pas dans ce boîtier.',x=>x.f>=m.f&&x.l>=g.l&&room(x)>=rad(q));
if(g.l>b.l)add('box',`La carte graphique (${g.l} mm) est trop longue pour ce boîtier.`,x=>x.l>=g.l&&x.f>=m.f&&room(x)>=rad(q));
if(q.w<c.w)add('cool','Refroidissement trop juste pour ce processeur.',x=>x.w>=c.w&&x.h<=b.h&&rad(x)<=room(b));
if(q.h>b.h)add('cool','Ventirad trop haut pour ce boîtier.',x=>x.h<=b.h&&x.w>=c.w&&rad(x)<=room(b));
if(rad(q)>room(b))add('cool',`Le radiateur de ${rad(q)} mm ne rentre pas dans ce boîtier.`,x=>rad(x)<=room(b)&&x.h<=b.h&&x.w>=c.w);
if(get('psu').v<need)add('psu',`Alimentation trop faible : il faut au moins ${need} W.`,x=>x.v>=need);return out}
let ren,scene,cam,ctr,comp,grp,cur,lamp,lamp2,floor,wires,tip,wake,parts=[],fans=[],glows=[],glass=true,bad=new Set(),ex=0,exT=0,rain=true,sig='',clock,leds=[],asm=null,t0=-9,wt=0,drop=new Set(),setupOn=false,lo=false,ft=0,fn=0;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI,ORD=['box','psu','mb','cpu','cool','ram','gpu','ssd','fan','glass'],still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t}
let rt;try{rt=tex(256,4,(g,w,h)=>{for(let i=0;i<w;i++){g.fillStyle=`hsl(${i/w*360},100%,55%)`;g.fillRect(i,0,1,h)}});rt.wrapS=THREE.RepeatWrapping;
const v=$('v');ren=new THREE.WebGLRenderer({antialias:true});ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;v.appendChild(ren.domElement);v.style.position='relative';
scene=new THREE.Scene();scene.background=tex(256,256,g=>{const a=g.createRadialGradient(128,110,10,128,128,180);a.addColorStop(0,'#343f66');a.addColorStop(1,'#060912');g.fillStyle=a;g.fillRect(0,0,256,256)});
cam=new THREE.PerspectiveCamera(36,1,.1,100);cam.position.set(6.3,1.5,9.2);
const es=new THREE.Scene(),flat=(geo,color,side)=>new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color,side}));es.add(flat(new THREE.BoxGeometry(20,20,20),0x161c30,THREE.BackSide));
for(const[x,y,z,w,h,c]of[[0,9,0,8,8,0xffffff],[-9,2,3,3,9,0x88aaff],[9,1,-2,3,9,0xffd9b0],[2,3,9,10,1.5,0xdde6ff]]){const p=flat(new THREE.PlaneGeometry(w,h),c,THREE.DoubleSide);p.position.set(x,y,z);p.lookAt(0,0,0);es.add(p)}
scene.environment=new THREE.PMREMGenerator(ren).fromScene(es,.04).texture;
const d=new THREE.DirectionalLight(0xffffff,.7);d.position.set(3,7,6);d.castShadow=true;d.shadow.mapSize.set(1024,1024);d.shadow.bias=-.0005;const sc=d.shadow.camera;sc.left=sc.bottom=-6;sc.right=sc.top=6;scene.add(d,new THREE.HemisphereLight(0xaabbff,0x080a12,.55));
lamp=new THREE.PointLight(0x22d3ee,1.2,7);lamp.position.set(-.4,.3,.6);scene.add(lamp);lamp2=new THREE.PointLight(0xff33aa,1,5);lamp2.position.set(1.5,-.3,.8);scene.add(lamp2);
floor=new THREE.Mesh(new THREE.CylinderGeometry(4.6,4.8,.2,96),new THREE.MeshStandardMaterial({color:0x0d1222,metalness:.9,roughness:.28}));floor.receiveShadow=true;scene.add(floor);
ctr=new THREE.OrbitControls(cam,ren.domElement);ctr.enableDamping=true;ctr.enablePan=false;ctr.minDistance=4;ctr.maxDistance=20;ctr.maxPolarAngle=PI*.56;ctr.autoRotate=!still;ctr.autoRotateSpeed=.6;
ctr.addEventListener('start',()=>{ctr.autoRotate=false;clearTimeout(wake)});ctr.addEventListener('end',()=>wake=setTimeout(()=>ctr.autoRotate=!still&&!setupOn&&!$('view').value,5000));
if(THREE.UnrealBloomPass){comp=new THREE.EffectComposer(ren,ren.capabilities.isWebGL2?new THREE.WebGLMultisampleRenderTarget(1,1):undefined);comp.addPass(new THREE.RenderPass(scene,cam));comp.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(256,256),.55,.4,.75))}
new ResizeObserver(()=>{const w=v.clientWidth,h=v.clientHeight,r=Math.min(devicePixelRatio,lo?1:1.5);ren.setPixelRatio(r);ren.setSize(w,h);if(comp){comp.setPixelRatio(r);comp.setSize(w,h)}cam.aspect=w/h;cam.updateProjectionMatrix()}).observe(v);
const ui=(tag,css)=>{const e=document.createElement(tag);e.style.cssText='position:absolute;background:#000a;border:1px solid var(--rgb);border-radius:8px;'+css;v.appendChild(e);return e};
tip=ui('div','left:8px;bottom:8px;max-width:92%;padding:6px 10px;pointer-events:none;display:none');
const fs=ui('button','right:8px;top:8px');fs.textContent='⛶';fs.setAttribute('aria-label','Plein écran');fs.onclick=()=>{const on=v.style.position!=='fixed';v.style.cssText=on?'position:fixed;inset:0;height:100dvh;z-index:20;border-radius:0':'position:relative';fs.textContent=on?'✕':'⛶'};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&v.style.position==='fixed')fs.onclick()});
let dn;const el=ren.domElement;el.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);
el.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;const r=el.getBoundingClientRect(),ray=new THREE.Raycaster();ray.params.Line.threshold=0;ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);let k;for(const h of ray.intersectObject(grp,true)){let o=h.object;while(o&&!o.userData.k)o=o.parent;if(o){k=o.userData.k;break}}tip.style.display=k?'block':'none';if(k)tip.textContent=P[k][0]+' : '+get(k).n+($('learn').checked?' — '+INFO[k]:'')});
clock=new THREE.Clock();
(function loop(){requestAnimationFrame(loop);if(!grp)return;const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
if(!lo&&t>4&&!document.hidden){ft+=dt;if(++fn===90){if(ft/fn>.034){lo=true;comp=null;ren.shadowMap.enabled=false;ren.setPixelRatio(1);ren.setSize(v.clientWidth,v.clientHeight);scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}ft=fn=0}}
if(!still)fans.forEach(f=>f.rotation.z-=dt*14);ex+=(exT-ex)*Math.min(1,dt*4);parts.forEach(p=>{const k=p.userData.k;p.position.fromArray(p.userData.o).multiplyScalar(ex);const q=Math.max(0,Math.min(1,asm!=null?(t-asm-ORD.indexOf(k??'glass')*.45)/.6:drop.has(k)?(t-t0)/.9:1));p.position.y+=(1-q)**3*5;p.visible=q>0;if(asm!=null&&q>0&&q<1&&P[k]){tip.style.display='block';tip.textContent='Installation : '+P[k][0]}});
if(asm!=null){ren.shadowMap.needsUpdate=true;if(t-asm>ORD.length*.45+.6){asm=null;wt=t;tip.style.display='none'}}else if(t-t0<1)ren.shadowMap.needsUpdate=true;
wires.visible=ex<.05&&asm==null;wires.children.forEach(c=>c.geometry.setDrawRange(0,Math.floor(c.geometry.index.count/3*Math.max(0,Math.min(1,(t-wt)/1.5)))*3));
if(!rain){const fx=$('fx').value,sy=$('sy').checked,off=fx==='off';leds.forEach((m,i)=>{m.color.set($(sy?'rgb':{ram:'c2',gpu:'c3'}[m.userData.z]||'rgb').value);if(fx==='souffle')m.color.multiplyScalar(.2+.8*Math.sin(t*1.6)**2);if(fx==='vague')m.color.multiplyScalar(.2+.8*Math.max(0,Math.sin(t*4-i*.6)));if(off)m.color.setScalar(.05);if(m.emissive)m.emissive.copy(m.color)});lamp.color.set($('rgb').value);lamp.intensity=off?0:1.2;lamp2.color.set($(sy?'rgb':'c3').value);lamp2.intensity=off?0:1}else{lamp.intensity=1.2;lamp2.intensity=1}
if(Math.abs(exT-ex)>.002)ren.shadowMap.needsUpdate=true;
if(rain){rt.offset.x=-t*.15%1;lamp.color.setHSL(t*.12%1,1,.5);lamp2.color.setHSL((t*.12+.45)%1,1,.5)}const az=ctr.getAzimuthalAngle();if(az>1)ctr.autoRotateSpeed=.6;else if(az<.2)ctr.autoRotateSpeed=-.6;
cam.zoom=Math.min(1,cam.aspect/(setupOn?1.35:1.1))*(1-ex*0.4);cam.updateProjectionMatrix();ctr.target.set(setupOn?-2.6:ex*.4,0,setupOn?0:ex);ctr.update();comp?comp.render():ren.render(scene,cam)})()}
catch(e){console.error(e);ren=null;$('v').textContent='3D indisponible sur cet appareil.'}
const zoom=f=>ren&&cam.position.multiplyScalar(f);
$('zp').onclick=()=>zoom(.85);$('zm').onclick=()=>zoom(1.18);$('gl').onclick=()=>{glass=!glass;build()};$('ex').onclick=()=>exT=exT?0:1;$('fx').onchange=()=>{rain=$('fx').value==='rain';build()};$('mo').onclick=()=>{exT=ex=0;if(clock)asm=clock.elapsedTime};
$('rgb').oninput=()=>{if(rain){$('fx').value='fixe';rain=false}document.documentElement.style.setProperty('--rgb',$('rgb').value);build()};
function rgeo(w,h,d){const r=Math.min(.06,w/4,h/4),a=w/2-r,b=h/2-r,p=new THREE.Shape();p.absarc(a,b,r,0,PI/2);p.absarc(-a,b,r,PI/2,PI);p.absarc(-a,-b,r,PI,PI*1.5);p.absarc(a,-b,r,PI*1.5,PI*2);
const e=Math.min(.03,d*.3,r),g=new THREE.ExtrudeGeometry(p,{depth:d-2*e,bevelThickness:e,bevelSize:e*.8,bevelOffset:-e*.8,bevelSegments:2,curveSegments:5});g.translate(0,0,e-d/2);return g}
function mesh(geo,color,x,y,z,o={},par=cur){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial(Object.assign({color,metalness:.6,roughness:.34},o)));m.position.set(x,y,z);m.castShadow=!o.transparent;m.receiveShadow=true;par.add(m);if(o.emissive)glows.push(m.material);return m}
const cube=(w,h,d,c,x,y,z,o,p)=>mesh(rgeo(w,h,d),c,x,y,z,o,p);
const cyl=(r,h,c,x,y,z,o,p)=>{const m=mesh(new THREE.CylinderGeometry(r,r,h,32),c,x,y,z,o,p);m.rotation.x=PI/2;return m};
const glow=c=>({emissive:new THREE.Color(c),emissiveIntensity:.9});
function label(text,w,h,x,y,z,color='#9aa6c6'){const map=tex(512,Math.round(512*h/w),(g,W,H)=>{g.fillStyle=color;g.font=`700 ${H*.72}px 'Chakra Petch',sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2,W*.96)});const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}));m.position.set(x,y,z);cur.add(m);return m}
function pcb(){return tex(512,640,(g,W,H)=>{let n=7;const R=k=>(n=n*16807%2147483647)%k;g.fillStyle='#0b1a17';g.fillRect(0,0,W,H);g.lineWidth=2;
for(let i=0;i<150;i++){let x=R(W),y=R(H);const l=20+R(90),q=R(2)?1:-1;g.strokeStyle=i%5?'#1f4a40':'#8a7433';g.beginPath();g.moveTo(x,y);g.lineTo(x+=l,y);g.lineTo(x+=20,y+=20*q);g.lineTo(x,y+=l*q/2);g.stroke();g.fillStyle='#b9a35a';g.fillRect(x-3,y-3,6,6)}
for(let i=0;i<60;i++){g.fillStyle=R(2)?'#10131a':'#2a2f3b';g.fillRect(R(W),R(H),6+R(22),6+R(14))}})}
function part(k,x,y,z){cur=new THREE.Group();cur.userData={k,o:[x,y,z]};grp.add(cur);parts.push(cur)}
function lit(geo,x,y,z,par=cur){const mat=new THREE.MeshBasicMaterial(rain?{map:rt}:{color:$('rgb').value});mat.userData.z=cur.userData.k;if(!rain)leds.push(mat);const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);par.add(m);return m}
const bar=(len,x,y,z)=>lit(new THREE.BoxGeometry(len,.05,.05),x,y,z);
function fan(x,y,z,r,axis){const h=new THREE.Group();h.position.set(x,y,z);if(axis)h.rotation[axis]=PI/2;cur.add(h);
const f=new THREE.Shape(),a=r*1.18,o=new THREE.Path();f.moveTo(-a,-a);f.lineTo(a,-a);f.lineTo(a,a);f.lineTo(-a,a);o.absarc(0,0,r*1.06,0,PI*2,true);f.holes.push(o);
mesh(new THREE.ExtrudeGeometry(f,{depth:.2,bevelEnabled:false,curveSegments:32}),0x0a0c11,0,0,-.14,{metalness:.5},h);
lit(new THREE.TorusGeometry(r,.055,10,64),0,0,.06,h);lit(new THREE.TorusGeometry(r*.34,.022,8,32),0,0,.09,h);
const sp=new THREE.Group();h.add(sp);const p=new THREE.Shape();p.moveTo(.25,-.08);p.quadraticCurveTo(.6,-.34,.95,-.16);p.quadraticCurveTo(1.02,.14,.8,.36);p.quadraticCurveTo(.5,.1,.25,.12);
const g=new THREE.ExtrudeGeometry(p,{depth:.02,bevelEnabled:false});g.rotateX(.45);g.scale(r,r,r);
for(let i=0;i<9;i++){const c=rain?new THREE.Color().setHSL(i/9,.9,.6):new THREE.Color($('rgb').value);mesh(g,c,0,0,-.02,{emissive:c,emissiveIntensity:.35,transparent:true,opacity:.65,metalness:.1},sp);const bm=sp.children[sp.children.length-1];bm.rotation.z=i*PI*2/9;if(!rain){bm.material.userData.z=cur.userData.k;leds.push(bm.material)}}
cyl(r*.3,.12,0x0b0d12,0,0,.02,{},h);fans.push(sp);return h}
function cable(pts){mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),32,.028,8),0x07080c,0,0,0,{metalness:.1,roughness:.7},wires)}
function build(){if(!ren)return;if(grp){scene.remove(grp);grp.traverse(o=>{if(o.geometry){o.geometry.dispose();if(o.material.map&&o.material.map!==rt)o.material.map.dispose();o.material.dispose()}})}grp=new THREE.Group();scene.add(grp);wires=new THREE.Group();grp.add(wires);parts=[];fans=[];glows=[];
if(tip)tip.style.display='none';ren.shadowMap.needsUpdate=true;const prev=sig?JSON.parse(sig):null;sig=JSON.stringify(S);drop=new Set(prev?Object.keys(S).filter(k=>S[k]!==prev[k]):[]);leds=[];wt=t0=-9;if(drop.size&&!still)t0=wt=clock.elapsedTime;if((!prev||drop.has('box'))&&!still)asm=clock.elapsedTime;
const b=get('box'),g=get('gpu'),m=get('mb'),q=get('cool'),col=(k,c)=>bad.has(k)?0xff3355:c;
const W=(b.l+90)/100,H=b.f>1?4.8:4,D=(b.h+40)/100,X=-W/2,Z=-D/2,top=H/2-.3,sh=-H/2+1,sw=W-.75;
const bc=col('box',b.c>1e7?0xe8ecf4:0x0c0e14),gloss={metalness:.75,roughness:.28},hs={metalness:.9,roughness:.25},pane={transparent:true,opacity:.11,depthWrite:false,metalness:1,roughness:.03};
floor.position.y=-H/2-.38;
part('box',0,0,-.4);cube(W,H,.08,bc,0,0,Z,gloss);cube(W,.12,D,bc,0,H/2,0,gloss);cube(W,.14,D,bc,0,-H/2,0,gloss);cube(.1,H,D,bc,X,0,0,gloss);
for(const x of[X+.06,-X-.06])cube(.12,H,.1,bc,x,0,-Z,gloss);for(const y of[H/2,-H/2])cube(W,.14,.1,bc,0,y,-Z,gloss);
for(let i=0;i<14;i++)cube(.06,.015,D*.7,0x222738,X+.5+i*.16,H/2+.065,0);for(const x of[X+.5,-X-.5])cube(.7,.16,D*.85,0x07080c,x,-H/2-.16,0);for(let i=0;i<6;i++)cube(.06,.09,1,0x5a6275,X+.08,top-2.1-i*.16,.05);
if(glass){part(null,0,0,2.6);cube(W-.1,H-.1,.03,0x8fa6cc,0,0,-Z,pane);part(null,2.4,0,0);cube(.03,H-.1,D-.1,0x8fa6cc,-X,0,0,pane)}
part('psu',0,-.35,1.9);cube(sw,.95,D-.06,col('psu',0x0b0d12),X+sw/2,-H/2+.55,0,gloss);for(let i=0;i<8;i++)cube(.05,.4,.02,0x2a3042,X+.35+i*.12,-H/2+.5,D/2-.02);label(get('psu').n,1,.24,X+sw-.7,-H/2+.5,D/2-.015);bar(sw-.1,X+sw/2,sh+.06,D/2-.06);
const mw=2.44,mh=m.f>1?3.05:2.44,mx=X+mw/2+.12,my=top-mh/2,cx=X+1.15,cy=top-.75;
part('mb',0,0,.25);cube(mw,mh,.07,col('mb',0x11141c),mx,my,Z+.12);if(!bad.has('mb'))mesh(new THREE.PlaneGeometry(mw-.06,mh-.06),0xffffff,mx,my,Z+.158,{map:pcb(),metalness:.25,roughness:.6});
cube(.4,1.15,.34,0x2a2f3d,X+.42,top-.65,Z+.33,hs);bar(.9,X+.52,top-.65,Z+.51).rotation.z=PI/2;cube(1.1,.22,.22,0x2a2f3d,cx,top-.13,Z+.27,hs);cube(1.1,.2,.1,0x3a4052,cx,top-1.35,Z+.2,hs);cube(.6,.5,.14,0x2a2f3d,X+1.9,top-mh+.45,Z+.23,hs);label('ATELIER',.5,.12,X+1.9,top-mh+.45,Z+.305);
for(let i=0;i<4;i++)cube(.1,1.36,.05,0x05070d,X+1.87+i*.14,cy,Z+.18);for(let i=0;i<14;i++)cyl(.035,.1,0x9aa3b8,X+.3+i%7*.24,top-mh+.16+(i>6?.13:0),Z+.2);label(m.n,1.2,.14,X+.95,top-mh+.07,Z+.17);
part('cpu',-.2,.2,1.1);cube(.6,.6,.05,0xc9a14a,cx,cy,Z+.19);cube(.48,.48,.08,col('cpu',0xcfd6e6),cx,cy,Z+.24,hs);label(get('cpu').n,.46,.1,cx,cy,Z+.285,'#1a2033');
part('cool',-.5,.9,2);if(q.h<60){const n=q.w>300?3:2;cube(n*1.1,.22,1.1,col('cool',0x10131c),X+.3+n*.55,H/2-.2,0);for(let i=0;i<n;i++)fan(X+.85+i*1.1,H/2-.42,0,.44,'x');cyl(.38,.3,col('cool',0x0c0e14),cx,cy,Z+.45);lit(new THREE.TorusGeometry(.28,.04,10,48),cx,cy,Z+.61);for(const o of[-.14,.14])cable([V(cx+o,cy,Z+.6),V(cx+.8+o,cy+.3,Z+1.15),V(cx+.9+o,H/2-.3,0)])}
else{const h=Math.min(q.h/100,D-.45);for(let i=0;i<20;i++)cube(.95,.98,.014,col('cool',0xd5dcea),cx,cy,Z+.34+i*(h-.3)/20,hs);for(const x of[-.3,-.1,.1,.3])cyl(.04,h,0xd08a4e,cx+x,cy+.38,Z+h/2+.2,hs);fan(cx,cy,Z+h+.12,.42)}
part('ram',.9,.3,1.4);for(let i=0;i<(get('ram').g>16?4:2);i++){const x=X+1.87+i*.14;cube(.08,1.3,.34,col('ram',0x141824),x,cy,Z+.37,hs);bar(1.2,x,cy,Z+.57).rotation.z=PI/2}
const gl=g.l/100,gy=top-1.85,n=gl>2.8?3:2,gx=X+.1+gl/2,name=(/^(RTX|GTX|GT )/.test(g.n)?'GeForce ':g.n.startsWith('RX')?'Radeon ':'')+g.n;
part('gpu',.5,-.5,2.3);cube(gl,.46,1.2,col('gpu',0x0e1017),gx,gy,Z+.75,gloss);cube(gl,.05,1.22,0x2c3242,gx,gy+.26,Z+.75,hs);label(name,gl*.75,.2,gx,gy+.03,Z+1.36,'#c4cbe0');bar(gl*.85,gx,gy-.16,Z+1.35);label(name,gl*.7,.28,gx,gy+.29,Z+.75,'#c4cbe0').rotation.x=-PI/2;cube(.07,.7,1.25,0xc3cbe0,X+.1,gy,Z+.75,hs);cube(.9,.08,.05,0xc9a14a,X+.9,gy,Z+.17);
for(let i=0;i<n;i++)fan(X+.1+gl*(i+.5)/n,gy-.27,Z+.75,Math.min(.4,gl/n/2.5),'x');
part('ssd',-1,-.7,1.6);for(let i=0;i<get('ssd').q;i++){const y=gy-.55-i*.28;cube(.85,.2,.06,0x2b59c3,X+1.2,y,Z+.2);label(get('ssd').n,.6,.12,X+1.2,y,Z+.24,'#ffffff')}
const r=H*.125;part('fan',1.6,0,0);for(let i=0;i<3;i++)fan(-X-.2,(1-i)*H*.3,0,r,'y');part('fan',-1.6,0,0);fan(X+.2,H/2-.85,.1,.5,'y');
for(let i=0;i<6;i++){const o=i*.06;cable([V(X+2.7+o,sh,Z+.4),V(X+2.78+o,sh+.5,Z+.75),V(X+2.62+o*.5,top-1.1-o,Z+.5),V(X+2.5,top-1.1-o,Z+.2)])}
for(let i=0;i<2;i++)cable([V(X+.25+i*.07,sh,Z+.15),V(X+.17+i*.07,cy,Z+.2),V(X+.22+i*.07,top+.05,Z+.2),V(X+.7+i*.07,top-.06,Z+.22)]);
for(let i=0;i<(g.w>350?3:g.w>220?2:1);i++){const x=X+gl*.7+i*.14;cable([V(x,sh,.2),V(x+.1,gy-.45,Z+1.5),V(x,gy+.05,Z+1.6),V(x-.1,gy+.23,Z+1.3)])}
for(let i=0;i<3;i++){const y=(1-i)*H*.3;cable([V(W/2-.4,y,-.4),V(X+3,y*.7,Z+.35),V(X+2.5,y*.5,Z+.2)])}
floor.visible=!setupOn;
if(setupOn){const dy=-H/2-.25,w2=get('scr').n.startsWith('24')?4:4.6,h2=w2*.56,mx2=X-.5-w2/2,my2=dy+1.05+h2/2,kx=mx2-.2,kh=get('kb').n.includes('mécanique')?.11:.04;
part(null,0,0,0);cube(11,.22,4.8,0x4a2e18,-2.6,dy-.12,.3,{metalness:.1});mesh(new THREE.PlaneGeometry(11,4.8),0xffffff,-2.6,dy,.3,{map:wood(),metalness:.1,roughness:.55}).rotation.x=-PI/2;
part('scr',0,0,0);cube(1.6,.08,.9,0x1a1d24,mx2,dy+.04,-.8);cube(.22,1.2,.12,0x1a1d24,mx2,dy+.65,-.95);cube(w2+.12,h2+.12,.1,0x07080c,mx2,my2,-.85);const sm=new THREE.Mesh(new THREE.PlaneGeometry(w2,h2),new THREE.MeshBasicMaterial({map:screenTex(),color:0xbbbbbb}));sm.position.set(mx2,my2,-.79);cur.add(sm);
part('kb',0,0,0);cube(2.7,.14,1,0x141720,kx,dy+.08,1.5);bar(2.72,kx,dy+.04,2.03);for(let r=0;r<4;r++)for(let i=0;i<13;i++)cube(.16,kh,.17,0x3a4052,kx-1.2+i*.2,dy+.15+kh/2,1.17+r*.21);
part('mouse',0,0,0);cube(1.4,.03,1.3,0x0b0d12,kx+2.3,dy+.02,1.5);mesh(new THREE.SphereGeometry(.3,24,16),0x1a1d26,kx+2.3,dy+.16,1.5).scale.set(.85,.55,1.35);bar(.3,kx+2.3,dy+.33,1.4).rotation.y=PI/2;
if(!/sans fil/.test(get('mouse').n))cable([V(kx+2.3,dy+.1,1.1),V(kx+2.6,dy+.05,.2),V(X,dy+.1,-.6)]);if(!/sans fil/.test(get('kb').n))cable([V(kx+1,dy+.1,1),V(X-.6,dy+.05,0),V(X,dy+.25,-.8)])}
if(!rain){lamp.color.set($('rgb').value);lamp2.color.set($('rgb').value)}}
const G=L('Fortnite|420|330;Valorant|750|520;Counter-Strike 2|520|400;Apex Legends|300|300;Call of Duty : Warzone|220|230;Rocket League|600|450;GTA V Enhanced|190|190;Cyberpunk 2077|140|180;Red Dead Redemption 2|140|180;Minecraft (sans shaders)|900|600','a b');
function draw(){const list=check(),al=$('al');bad=new Set(list.map(x=>x.k));for(const k in P){$('n_'+k).textContent=get(k).n;const e=encodeURIComponent(({mb:'carte mère ',ram:'RAM ',psu:'alimentation PC ',box:'boîtier PC ',scr:'écran PC '}[k]||'')+get(k).n);shops(k,e);if(get(k).n.startsWith('Linux'))$('l_'+k).innerHTML='Gratuit';$('d_'+k).classList.toggle('warn',bad.has(k));showList(k)}
al.innerHTML=list.length?'':'<p>✅ Tout est compatible.</p>';
list.forEach(x=>{const d=document.createElement('div');d.className='bad';d.textContent=x.msg;const t=document.createElement(x.i<0?'small':'button');t.textContent=x.i<0?' Aucune pièce de la liste ne convient.':'Remplacer par : '+P[x.k][1][x.i].n;if(x.i>=0)t.onclick=()=>pick(x.k,x.i);d.appendChild(t);al.appendChild(d)});
const c0=get('cpu'),g0=get('gpu'),b0=get('box'),m0=get('mb'),r0=get('ram'),q0=get('cool');
al.insertAdjacentHTML('beforeend','<p>'+[['Socket du processeur',c0.s===m0.s],['Type de mémoire',r0.r===m0.r],['Longueur de la carte graphique',g0.l<=b0.l],['Hauteur du refroidissement',q0.h<=b0.h],['Format de la carte mère',m0.f<=b0.f],['Place pour le radiateur',rad(q0)<=room(b0)],['Puissance de l’alimentation',get('psu').v>=(c0.w+g0.w+100)*1.25],['Refroidissement suffisant',q0.w>=c0.w]].map(([n,ok])=>(ok?'✅ ':'❌ ')+n).join('<br>')+'</p><p>🔌 Câbles branchés automatiquement : carte mère, processeur, carte graphique et ventilateurs.</p>'+(n=>'<p>💡 Goulot d’étranglement estimé : '+(n>=7?'le processeur limite '+n+' jeux sur 10.':n<=3?'la carte graphique limite '+(10-n)+' jeux sur 10 (normal en jeu).':'processeur et carte graphique équilibrés.')+'</p>')(G.filter(o=>o.b*c0.p/100<o.a*g0.p/100*res).length));
if(list.length){const f=document.createElement('button');f.textContent='🔧 Tout corriger automatiquement';f.onclick=()=>{for(let n=0;n<8;n++){const x=check().find(x=>x.i>=0);if(!x)break;pick(x.k,x.i)}};al.appendChild(f)}
const rs=$('rs');rs.innerHTML='';[['1080p',1],['1440p',.72],['4K',.43]].forEach(([n,v])=>{const b=document.createElement('button');b.textContent=n;b.className=v===res?'on':'';b.onclick=()=>{res=v;draw()};rs.append(b,' ')});
const blocked=list.some(x=>['mb','ram','psu','box'].includes(x.k));
$('fps').innerHTML=blocked?'<p>Corrige d’abord les problèmes dans « Vérification ».</p>':G.map(o=>{const f=Math.round(Math.min(o.a*get('gpu').p/100*res*$('ql').value,o.b*get('cpu').p/100)*(get('ram').g<32?.95:1)/5)*5;return `<div class="g">${o.n}<b>${f} FPS</b></div><div class="bar"><i style="width:${Math.min(100,f/2.4)}%"></i></div>`}).join('');perf(blocked);total();build()}
const MC=Object.fromEntries('3200G:3.6,5600X:11,5600G:10.5,2700X:9.8,5700X3D:12.8,8400F:11.5,8600G:11.8,8700G:15.5,7900X3D:26,9900X3D:31,i3-10100F:6,i5-10400F:8,i5-11400F:9.6,i5-11600K:11,i7-10700K:13,i7-11700K:14,i9-10900K:15.8,i9-11900K:15,i3-13100F:8.8,i5-12600K:17.5,i7-12700F:21,i7-13700F:25,i9-12900K:27,1600:6.8,2600:7.5,3100:6.4,3700X:12,5900X:21,5950X:25.5,5500:10,5500F:10.5,7500:14,7500F:14,7900X:29,7950X3D:35,9900X:32,9950X:41,i3-12100F:8.3,i3-14100F:9,i5-13600K:24,i7-12700K:22.5,i7-13700K:30,i9-13900K:38,3600:9.2,5600:10.8,5700X:13.5,5800X3D:14,7600:14.5,7700X:19.5,7800X3D:18,9600X:16.5,9700X:20,9800X3D:23,9950X3D:41,i5-12400F:12,i5-13400F:16,i5-14400F:16.5,i5-14600K:24,i7-14700K:35,i9-14900K:40,245K:25,265K:36,285K:42'.split(',').map(x=>x.split(':')));
const before={};
function perf(blocked){if(blocked){$('perf').innerHTML='<p>Corrige d’abord les problèmes dans « Vérification ».</p>';return}
const c=get('cpu'),g=get('gpu'),r=get('ram'),q=get('cool'),psu=get('psu').v,fan=get('fan').n;
const clamp=x=>Math.max(0,Math.min(100,Math.round(x))),m=+(MC[c.n.split(' ').pop()]||c.p/5)/42,mem=Math.min(1,.55+r.g/70);
const air=(get('box').l>=400?3:0)+(fan.startsWith('5')?3:0)+(get('paste').n.includes('Kryonaut')?2:0),load=c.w/q.w;
const note=clamp(g.p*.55+c.p*.3+Math.min(10,r.g/3.2)+5),watts=Math.round(c.w*.7+g.w+70);
const tc=Math.min(100,Math.round(34+48*load-air)),tg=Math.round(56+g.w/18-air),db=Math.round(22+14*Math.min(1.5,load)+g.w/30+(fan.startsWith('5')?2:0)-(fan.includes('silencieux')?4:0));
const size=get('ssd').n.match(/(\d+)\s*(Go|To)/i),go=size?size[1]*(size[2].toLowerCase()==='to'?1000:1):1000,hz=(get('scr').n.match(/(\d+)\s*Hz/)||[0,60])[1];
const tone=(x,a,b)=>x<a?'#34d399':x<b?'#fbbf24':'#ff6683';
const row=(t,n,u,pct,color,dir=1)=>{const d=n-(before[t]??n);before[t]=n;return `<div class="g"><span>${t}</span><b>${d?`<small style="color:${d*dir>0?'#34d399':'#ff6683'}">${d>0?'▲ +':'▼ '}${d}</small> `:''}${n}${u}</b></div>`+(pct==null?'':`<div class="bar"><i style="width:${clamp(pct)}%${color?';background:'+color:''}"></i></div>`)};
const score=(t,x)=>row(t,clamp(x),' / 100',x);
$('perf').innerHTML=score('Note du PC',note)+score('Montage vidéo',(m*65+g.p*.35)*mem)+score('Rendu 3D',g.p*.7+m*30)+score('Streaming en jouant',(m*50+g.p*.5+10)*mem)+score('Multitâche',Math.sqrt(m)*60+Math.min(40,r.g*.8))
+row('Température processeur',tc,' °C',tc,tone(tc,70,85),-1)+row('Température carte graphique',tg,' °C',tg,tone(tg,72,82),-1)+row('Bruit',db,' dB',db*1.6,tone(db,38,46),-1)
+row('Consommation en jeu',watts,' W',watts/8.5,tone(watts,350,550),-1)+row('Réserve de l’alimentation',psu-watts,' W',(psu-watts)/psu*100)
+row('Électricité par an (3 h par jour)',Math.round(watts*3*365/1000*.2),' €',null,'',-1)+row('Gros jeux installables',Math.floor(go*.9/100),'')+row('Images/s maximum de l’écran',+hz,'')}

const PR=Object.fromEntries(Object.entries({
cpu:'60,130,110,90,230,130,180,270,330,520,50,70,90,110,130,150,180,190,90,170,190,280,260,40,50,50,100,260,330,75,90,150,135,300,520,330,500,80,90,220,210,300,400,70,120,160,300,175,250,340,200,280,450,650,110,160,150,220,340,450,220,290,560',
mb:'55,180,90,280,80,150,75,170,90,110,120,190,230,100,120,200,130,250',
gpu:'70,60,90,90,110,160,160,200,220,1000,380,50,80,110,120,200,500,380,130,60,80,150,80,130,190,300,230,260,300,550,850,420,700,850,1100,60,150,130,220,280,330,400,450,500,650,800,200,260,70,110,280,270,420,380,550,650,1200,2500,560,800,930,1500,1950,4000,220,300,330,650,1000,750,900,1060,270,330',
ram:'80,500,1700,140,260,300,550,1150',cool:'20,35,55,80,110',ssd:'90,160,280,500',psu:'45,60,75,95,120,160,220',box:'55,65,70,80,150',fan:'30,35,50',os:'145,259,0',scr:'130,220,400',kb:'60,20,50',mouse:'25,50',hs:'35,70',wifi:'30,20',paste:'9,10,12'}).map(([k,v])=>[k,v.split(',').map(Number)]));
let mine={};try{mine=JSON.parse(localStorage.prix)||{}}catch(e){}
function price(k){return cost(k,S[k])}
function fps0(){return Math.round(Math.min(G[0].a*get('gpu').p/100*res*$('ql').value,G[0].b*get('cpu').p/100)*(get('ram').g<32?.95:1)/5)*5}
function total(){let pc=0,acc=0,miss=0;for(const k in P){const v=price(k),i=$('x_'+k);if(document.activeElement!==i)i.value=v??'';$('s_'+k).textContent=v==null?'? €':eur(v);if(v==null)miss++;else if(['scr','kb','mouse','hs','wifi'].includes(k))acc+=v;else pc+=v}
$('total').innerHTML=`<div class="g tot">Prix total estimé<b>${eur(pc+acc)}</b></div><div class="g"><span>dont la tour (avec système)</span><b>${eur(pc)}</b></div><div class="g"><span>dont écran et accessoires</span><b>${eur(acc)}</b></div>`+(miss?`<p>Il manque ${miss} prix.</p>`:'');
$('bar').innerHTML=`<b>${eur(pc+acc)}</b><span>${bad.size?'⚠️ À corriger':'✅ Compatible'}</span><span>${bad.size?'':G[0].n+' ≈ '+fps0()+' FPS'}</span>`}
function shops(k,e){const box=$('l_'+k),id=k+':'+get(k).n;box.innerHTML='';const mn=Math.min(...SHOPS.map(x=>mine[id+'@'+x[0]]||1e9));
SHOPS.forEach(([n,u])=>{const row=document.createElement('div');row.className='sh'+(mine[id+'@'+n]===mn?' best':'');row.innerHTML=`<a target="_blank" rel="noopener" href="${u+e}">${n} ↗</a><input type="number" min="0" inputmode="numeric" placeholder="prix vu" aria-label="Prix chez ${n}"> €`;const i=row.querySelector('input');i.value=mine[id+'@'+n]??'';
i.onfocus=()=>document.body.classList.add('typing');i.onblur=()=>document.body.classList.remove('typing');i.onchange=()=>{if(+i.value>0){mine[id+'@'+n]=+i.value;(hist[id]=hist[id]||[]).push([new Date().toLocaleDateString('fr-FR'),n,+i.value]);try{localStorage.hist=JSON.stringify(hist)}catch(x){}}else delete mine[id+'@'+n];try{localStorage.prix=JSON.stringify(mine)}catch(x){}setTimeout(()=>{shops(k,e);total()})};box.appendChild(row)});if(hist[id]){const p=document.createElement('small');p.textContent='Historique noté : '+hist[id].slice(-4).map(x=>x.join(' ')+' €').join(' · ');box.appendChild(p)}}
function wood(){return tex(512,256,(g,w,h)=>{g.fillStyle='#8a5a32';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){const y=i*h/90;g.strokeStyle=i%2?'#6b4323':'#9c6a3d';g.lineWidth=1+i%3;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+6*Math.sin(i),w*.6,y-6*Math.cos(i*2),w,y+3);g.stroke()}})}
function screenTex(){return tex(640,360,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#38bdf8');a.addColorStop(.65,'#f9a8d4');g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle='#14532d';g.beginPath();[[0,260],[150,140],[290,250],[430,120],[640,260],[640,360],[0,360]].forEach(p=>g.lineTo(...p));g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(314,174,12,12);g.fillStyle='#000a';g.fillRect(12,12,380,46);g.fillStyle='#4ade80';g.font='700 26px sans-serif';g.fillText(G[0].n+' · '+fps0()+' FPS',24,45)})}
[['💰 Pas cher','Ryzen 5 5600','B550 mATX','16 Go DDR4','RX 7600','Ventirad compact','SSD 500 Go','550 W','Compact mATX noir'],['🎮 Moyen','Ryzen 5 7600','B650 mATX','16 Go DDR5','RTX 5060','Ventirad simple tour','SSD 1 To','650 W','Moyen tour noir'],['🚀 Puissant','Ryzen 7 7800X3D','B650 mATX','32 Go DDR5','RTX 5070 Ti','Ventirad double tour','SSD 2 To','750 W','Moyen tour noir'],['👑 Ultra','Ryzen 7 9800X3D','X870 ATX','64 Go DDR5','RTX 5090','Watercooling 360 mm','SSD 4 To','1200 W','Grand tour vitré']].forEach(([label,...names])=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{['cpu','mb','ram','gpu','cool','ssd','psu','box'].forEach((k,i)=>{const j=P[k][1].findIndex(o=>o.n===names[i]);if(j>=0)S[k]=j});pick('cpu',S.cpu)};$('pre').appendChild(b)});
$('bar').onclick=()=>$('al').scrollIntoView({behavior:'smooth',block:'center'});
$('ql').onchange=draw;
const solo=()=>{if(rain){$('fx').value='fixe';rain=false;build()}};$('c2').oninput=$('c3').oninput=()=>{$('sy').checked=false;solo()};$('sy').onchange=()=>{if(!$('sy').checked)solo()};
$('setup').onclick=()=>{setupOn=!setupOn;$('setup').textContent=setupOn?'↩️ Voir seulement le PC':'🖥️ Voir mon setup : PC, écran, clavier, souris';if(ren){cam.position.set(...(setupOn?[.4,3.2,13.5]:[6.3,1.5,9.2]));ctr.autoRotate=!setupOn&&!still;build()}document.querySelector('main').scrollIntoView({behavior:'smooth'})};
let hist={},saves=[];try{hist=JSON.parse(localStorage.hist)||{}}catch(e){}try{saves=JSON.parse(localStorage.saves)||[]}catch(e){}
const cfg=()=>Object.fromEntries(Object.keys(S).map(k=>[k,get(k).n])),idx=(k,n)=>P[k]?P[k][1].findIndex(o=>o.n===n):-1,obj=(c,k)=>P[k][1][idx(k,c[k])]||get(k);
const apply=c=>{for(const k in c){const i=idx(k,c[k]);if(i>=0)S[k]=i}pick('cpu',S.cpu)};
const tot=c=>Object.keys(c).reduce((t,k)=>{const i=idx(k,c[k]);return t+(i<0?0:cost(k,i)??0)},0);
const avg=(g,c,r)=>Math.round(G.reduce((t,o)=>t+Math.min(o.a*g.p/100*res,o.b*c.p/100)*(r.g<32?.95:1),0)/G.length);
function removePart(k,i){const o=P[k][1][i];extra[k]=extra[k].filter(x=>x!==o);P[k][1].splice(i,1);try{localStorage.extra=JSON.stringify(extra)}catch(e){}if(S[k]===i)S[k]=Math.max(0,idx(k,D[k]));else if(S[k]>i)S[k]--;pick(k,S[k])}
function store(){try{localStorage.saves=JSON.stringify(saves)}catch(e){}renderSaves()}
function renderSaves(){const box=$('saves');box.innerHTML='';saves.forEach((v,i)=>{const d=document.createElement('div');d.className='sv';d.innerHTML='<label><input type="checkbox"> <span></span></label><button>Charger</button><button aria-label="Supprimer">🗑</button>';d.querySelector('span').textContent=v.name+' · '+eur(tot(v.c));const[a,x]=d.querySelectorAll('button');a.onclick=()=>apply(v.c);x.onclick=()=>{saves.splice(i,1);store()};d.querySelector('input').onchange=compare;box.appendChild(d)});compare()}
function compare(){const sel=[...document.querySelectorAll('#saves input')].flatMap((x,i)=>x.checked?[saves[i]]:[]),box=$('cmp');if(sel.length<2){box.innerHTML=saves.length>1?'<small>Coche 2 configs pour les comparer.</small>':'';return}
const t=document.createElement('table'),head=t.insertRow();head.insertCell();sel.forEach(v=>head.insertCell().textContent=v.name);
[['Prix',c=>tot(c),' €',-1],['FPS moyens estimés',c=>avg(obj(c,'gpu'),obj(c,'cpu'),obj(c,'ram')),'',1],['Consommation',c=>Math.round(obj(c,'cpu').w*.7+obj(c,'gpu').w+70),' W',-1],...['cpu','gpu','ram','ssd'].map(k=>[P[k][0],c=>c[k],'',0])].forEach(([n,f,u,dir])=>{const tr=t.insertRow(),vals=sel.map(v=>f(v.c)),best=dir>0?Math.max(...vals):Math.min(...vals);tr.insertCell().textContent=n;vals.forEach(v=>{const td=tr.insertCell();td.textContent=v+u;if(dir&&v===best)td.className='win'})});box.innerHTML='';box.appendChild(t)}
function autobuild(budget){const list=(k,ok)=>P[k][1].map((o,i)=>[o,cost(k,i)]).filter(([o,c])=>c!=null&&ok(o)).sort((a,b)=>a[1]-b[1]),one=(k,ok)=>list(k,ok)[0];let best;
for(const[g,gc]of list('gpu',o=>/^(RTX 50|RX 90|Arc B)|^(RX 7600|RX 6600|RTX 4060)$/.test(o.n)))for(const[c,cc]of list('cpu',o=>/ (5500|5600|7500F|7600|7700X|7800X3D|9600X|9700X|9800X3D|9950X3D|i5-12400F|i5-14400F|i5-14600K|i7-14700K|245K|265K)$/.test(o.n))){
const m=one('mb',x=>x.s===c.s);if(!m)continue;const r=one('ram',x=>x.r===m[0].r&&x.g===(budget>=1400?32:16)),q=one('cool',x=>x.w>=c.w),d=one('ssd',x=>x.n===(budget>=1100?'SSD 1 To':'SSD 500 Go')),a=one('psu',x=>x.v>=Math.ceil((c.w+g.w+100)*1.25));if(!r||!q||!d||!a)continue;const b=one('box',x=>x.l>=g.l&&x.f>=m[0].f&&x.h>=q[0].h&&room(x)>=rad(q[0]));if(!b)continue;
const total=gc+cc+m[1]+r[1]+q[1]+d[1]+a[1]+b[1],score=avg(g,c,r[0]);if(total<=budget&&(!best||score>best.score||score===best.score&&total<best.total))best={score,total,c:{gpu:g.n,cpu:c.n,mb:m[0].n,ram:r[0].n,cool:q[0].n,ssd:d[0].n,psu:a[0].n,box:b[0].n}}}
if(best)apply(best.c);return best}
$('auto').onclick=()=>{const b=autobuild(+$('budget').value);$('automsg').textContent=b?'Config créée : '+eur(b.total)+' (tour neuve, sans écran, accessoires ni Windows).':'Aucune config neuve possible avec ce budget.'};
$('save').onclick=()=>{saves.push({name:$('nom').value.trim()||'Config '+(saves.length+1),c:cfg()});$('nom').value='';store()};
$('share').onclick=async()=>{const url=location.href.split('#')[0]+'#'+encodeURIComponent(JSON.stringify(cfg()));try{if(navigator.share)await navigator.share({title:'Mon PC',url});else{await navigator.clipboard.writeText(url);$('share').textContent='✅ Lien copié'}}catch(e){if(e.name!=='AbortError')prompt('Copie ce lien',url)}};
$('pdf').onclick=()=>{const p=$('print');p.innerHTML='';const h=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;p.appendChild(e);return e};h('h1','Atelier PC : ma configuration');h('p',new Date().toLocaleDateString('fr-FR'));const t=h('table','');for(const k in P){const r=t.insertRow();[P[k][0],get(k).n,price(k)==null?'?':eur(price(k))].forEach(x=>r.insertCell().textContent=x)}h('h2','Total estimé : '+eur(tot(cfg())));const bads=check();h('p',bads.length?'Problèmes : '+bads.map(x=>x.msg).join(' '):'Compatible selon les vérifications de l’atelier.');h('p','FPS moyens estimés sur '+G.length+' jeux : '+avg(get('gpu'),get('cpu'),get('ram')));h('small','Prix indicatifs et FPS estimés : ce ne sont pas des mesures.');window.print()};
$('view').onchange=()=>{if(!ren)return;const v=$('view').value;ctr.autoRotate=!v&&!still;if(v){cam.position.set(...v.split(',').map(Number));ctr.update()}};
$('learn').onchange=()=>document.body.classList.toggle('learn',$('learn').checked);
renderSaves();
draw();
