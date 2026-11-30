// Prefer an optional local Three.js copy for offline play. If it is not
// present, load the same version from the CDN for the hosted/web version.
let THREE;
try {
  THREE = await import('./vendor/three.module.js');
  console.info('XDL: loaded local Three.js r160');
} catch (localEngineError) {
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
    console.info('XDL: loaded Three.js r160 from jsDelivr');
  } catch (cdnEngineError) {
    const startCopy = document.querySelector('#startPanel .copy');
    if (startCopy) startCopy.textContent = 'The 3D engine could not be loaded. Connect to the internet, or add Three.js r160 at vendor/three.module.js for offline play.';
    const startButton = document.getElementById('startButton');
    if (startButton) startButton.disabled = true;
    console.error('XDL: Three.js could not be loaded locally or from the CDN.', cdnEngineError);
    throw cdnEngineError;
  }
}

const canvas=document.querySelector('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x03060b);scene.fog=new THREE.FogExp2(0x050a12,.043);
const camera=new THREE.PerspectiveCamera(74,innerWidth/innerHeight,.08,90);camera.position.set(0,1.68,19);camera.rotation.order='YXZ';
const clock=new THREE.Clock();
const ambient=new THREE.HemisphereLight(0x49627c,0x080a10,.36);scene.add(ambient);
const flashlight=new THREE.SpotLight(0xc5efff,0,24,Math.PI/7,.48,1.25);flashlight.position.set(0,0,0);flashlight.target.position.set(0,0,-1);camera.add(flashlight,flashlight.target);scene.add(camera);
const fill=new THREE.PointLight(0x2a7195,.34,15);fill.position.set(0,3,2);scene.add(fill);
const materials={wall:new THREE.MeshStandardMaterial({color:0x17232b,roughness:.92}),floor:new THREE.MeshStandardMaterial({color:0x101a20,roughness:.96}),ceiling:new THREE.MeshStandardMaterial({color:0x0b1219,roughness:1}),metal:new THREE.MeshStandardMaterial({color:0x293943,metalness:.55,roughness:.6}),dark:new THREE.MeshStandardMaterial({color:0x030609,roughness:1}),cyan:new THREE.MeshStandardMaterial({color:0x73eaff,emissive:0x1b8caa,emissiveIntensity:2.4,roughness:.25}),red:new THREE.MeshStandardMaterial({color:0x9b2337,emissive:0x5b0613,emissiveIntensity:1.5})};
const colliders=[];const objects=[];const pickups=[];const lights=[];
function box(w,h,d,x,y,z,mat,collide=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);if(collide)colliders.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});return m;}
function addRoom(){box(30,.35,54,0,-.22,0,materials.floor,false);box(30,.35,54,0,4.2,0,materials.ceiling,false);}
addRoom();
// Outer shell
box(30,4.3,.5,0,1.95,-27,materials.wall);box(30,4.3,.5,0,1.95,27,materials.wall);box(.5,4.3,54,-15,1.95,0,materials.wall);box(.5,4.3,54,15,1.95,0,materials.wall);
// Long side walls with three doorway gaps on each side.
function segmentedWall(x){const gaps=[-15,0,15],gapHalf=2.15;let start=-26.75;for(const g of gaps){const a=g-gapHalf,b=g+gapHalf;if(a>start)box(.38,4.1,a-start,x,1.9,(start+a)/2,materials.wall);start=b;}if(start<26.75)box(.38,4.1,26.75-start,x,1.9,(start+26.75)/2,materials.wall);}
segmentedWall(-4.2);segmentedWall(4.2);
// A few partitions make the side wings feel like rooms, without trapping the player.
for(const z of [-8,8]){box(10,.25,.25,-9,2,z,materials.metal,false);box(10,.25,.25,9,2,z,materials.metal,false);}
// Wall ribs, conduit pipes and ceiling fixtures.
for(let z=-24;z<=24;z+=4){for(const x of [-14.45,-4.42,4.42,14.45]){const rib=box(.13,3.8,.22,x,1.9,z,materials.metal,false);rib.castShadow=false;}}
for(let z=-22;z<=22;z+=7){const lamp=box(1.35,.08,.28,0,3.95,z,new THREE.MeshStandardMaterial({color:0x9bc7d4,emissive:0x315c6b,emissiveIntensity:1.25}),false);const l=new THREE.PointLight(0x79cde5,1.1,9,2);l.position.set(0,3.55,z);scene.add(l);lights.push({mesh:lamp,light:l,phase:Math.random()*7});}
// Distant door and warning signs.
function sign(text,x,y,z,rot=0){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#07131b';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#4ebbd0';ctx.lineWidth=5;ctx.strokeRect(5,5,502,118);ctx.fillStyle='#a5efff';ctx.font='bold 34px monospace';ctx.textAlign='center';ctx.fillText(text,256,77);const tex=new THREE.CanvasTexture(c);const mesh=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.8),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));mesh.position.set(x,y,z);mesh.rotation.y=rot;scene.add(mesh);}
sign('SECTOR A // STORAGE',-8,3.05,-15,Math.PI/2);sign('SECTOR B // RELAY',8,3.05,0,-Math.PI/2);sign('TRANSMISSION // 07',0,3.05,-25,0);
// Exit door
const exitDoor=box(3.2,3.6,.24,0,1.65,-26.35,materials.red,false);const exitLamp=new THREE.PointLight(0xb32242,1.1,7);exitLamp.position.set(0,3.1,-25.5);scene.add(exitLamp);
// Pickups: small hovering signal cores.
const corePositions=[new THREE.Vector3(-9,1.15,-15),new THREE.Vector3(9,1.15,0),new THREE.Vector3(-9,1.15,15)];
corePositions.forEach((p,i)=>{const group=new THREE.Group();group.position.copy(p);const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.42,.1),materials.cyan);crystal.rotation.z=.2;group.add(crystal);const ring=new THREE.Mesh(new THREE.TorusGeometry(.68,.025,8,36),new THREE.MeshBasicMaterial({color:0x78eaff,transparent:true,opacity:.85}));ring.rotation.x=Math.PI/2;group.add(ring);const glow=new THREE.PointLight(0x53dfff,.75,5);group.add(glow);scene.add(group);pickups.push({group,active:true,index:i});});
// The Listener: a quiet, featureless silhouette.
const entity=new THREE.Group();const shadowMat=new THREE.MeshStandardMaterial({color:0x010204,roughness:1});const body=new THREE.Mesh(new THREE.CapsuleGeometry(.43,1.25,4,7),shadowMat);body.position.y=1.15;entity.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),shadowMat);head.position.y=2.12;entity.add(head);for(const side of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.95,3,6),shadowMat);arm.position.set(side*.52,1.25,.02);arm.rotation.z=side*-.12;entity.add(arm);}const eyeMat=new THREE.MeshBasicMaterial({color:0x8beaff});for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,8,8),eyeMat);eye.position.set(side*.105,2.14,-.3);entity.add(eye);}entity.position.set(0,0,-22);scene.add(entity);
const player={pos:new THREE.Vector3(0,1.68,19),yaw:0,pitch:0,speed:3.05,run:5.0};camera.position.copy(player.pos);
let started=false,paused=false,ended=false,flashOn=true,cores=0,entityActive=false,elapsed=0,walkBob=0,noiseTimer=0,toastTimer=0,audio=null;
const keys={};
function makeAudio(){if(audio)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ctx=new AC();const master=ctx.createGain();master.gain.value=.18;master.connect(ctx.destination);const osc=ctx.createOscillator();osc.type='sine';osc.frequency.value=47;const gain=ctx.createGain();gain.gain.value=.16;osc.connect(gain);gain.connect(master);osc.start();const lfo=ctx.createOscillator();lfo.frequency.value=.13;const lfoGain=ctx.createGain();lfoGain.gain.value=9;lfo.connect(lfoGain);lfoGain.connect(osc.frequency);lfo.start();const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.22;const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=380;const ng=ctx.createGain();ng.gain.value=.09;src.connect(filter);filter.connect(ng);ng.connect(master);src.start();audio={ctx,master,osc,gain,src,ng};}
function tone(freq=440,duration=.18,type='sine',volume=.12){if(!audio)return;const o=audio.ctx.createOscillator(),g=audio.ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,audio.ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.ctx.currentTime+duration);o.connect(g);g.connect(audio.master);o.start();o.stop(audio.ctx.currentTime+duration);}
function staticBurst(amount=.5){const el=document.querySelector('#staticFlash');el.style.opacity=String(amount);setTimeout(()=>el.style.opacity='0',110+Math.random()*120);}
function toast(text,ms=2200){const el=document.querySelector('#message');el.textContent=text;el.style.opacity='1';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.opacity='0',ms);}
function updateHUD(){document.querySelector('#signalCount').textContent=`${cores} / 3`;document.querySelector('#objectiveText').textContent=cores<3?'LOCATE THE THREE CORES':'RETURN TO THE TRANSMISSION DOOR';}
function startGame(){makeAudio();audio?.ctx.resume();started=true;paused=false;document.querySelector('#startPanel').classList.add('hidden');document.querySelector('#pausePanel').classList.add('hidden');document.querySelector('#hud').style.display='block';renderer.domElement.requestPointerLock?.();toast('RECOVERY LOG STARTED // 02:17');}
function pauseGame(){if(!started||ended)return;paused=true;document.querySelector('#pausePanel').classList.remove('hidden');document.exitPointerLock?.();}
function resumeGame(){if(ended)return;paused=false;document.querySelector('#pausePanel').classList.add('hidden');renderer.domElement.requestPointerLock?.();audio?.ctx.resume();}
function finish(win){ended=true;paused=true;document.exitPointerLock?.();document.querySelector('#hud').style.display='none';document.querySelector('#endPanel').classList.remove('hidden');document.querySelector('#endTitle').innerHTML=win?'YOU MADE<br><span>IT OUT.</span>':'THE SIGNAL<br><span>FOUND YOU.</span>';document.querySelector('#endCopy').textContent=win?'The station is silent. The transmission has ended. For now.':'Your radio clicks once. A voice on the other side says your name.';tone(win?660:90,1.2,'sawtooth',.16);}
document.querySelector('#startButton').addEventListener('click',startGame);document.querySelector('#resumeButton').addEventListener('click',resumeGame);document.querySelector('#restartButton').addEventListener('click',()=>location.reload());
document.addEventListener('pointerlockchange',()=>{if(started&&!ended&&document.pointerLockElement!==renderer.domElement&&!paused)pauseGame();});
document.addEventListener('mousemove',e=>{if(!started||paused||ended||document.pointerLockElement!==renderer.domElement)return;player.yaw-=e.movementX*.00215;player.pitch-=e.movementY*.0019;player.pitch=THREE.MathUtils.clamp(player.pitch,-1.28,1.28);});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape'&&started&&!ended){if(paused)resumeGame();else pauseGame();}if(e.code==='KeyF'&&started&&!paused){flashOn=!flashOn;flashlight.intensity=flashOn?3.4:0;tone(flashOn?720:260,.07,'square',.045);}if(e.code==='KeyE'&&started&&!paused)interact();});document.addEventListener('keyup',e=>keys[e.code]=false);
function collide(x,z){const r=.34;return colliders.some(c=>x+r>c.minX&&x-r<c.maxX&&z+r>c.minZ&&z-r<c.maxZ);}
function interact(){let nearest=null,dist=2.25;for(const p of pickups){if(!p.active)continue;const d=Math.hypot(player.pos.x-p.group.position.x,player.pos.z-p.group.position.z);if(d<dist){dist=d;nearest=p;}}if(nearest){nearest.active=false;nearest.group.visible=false;cores++;updateHUD();tone(620,.14,'sine',.13);setTimeout(()=>tone(880,.2,'sine',.1),100);toast(['CORE ACQUIRED // MEMORY FRAGMENT 01','CORE ACQUIRED // MEMORY FRAGMENT 02','CORE ACQUIRED // MEMORY FRAGMENT 03'][cores-1]);if(cores===3){entityActive=true;toast('TRANSMITTER UNLOCKED // RETURN TO SECTOR 07',3200);staticBurst(.55);tone(120,.6,'sawtooth',.08);}return;}
const d=Math.hypot(player.pos.x,player.pos.z+25.7);if(d<3.1){if(cores===3)finish(true);else toast(`ACCESS DENIED // ${3-cores} SIGNAL CORES REMAIN`);}}
function visibleToPlayer(){const to=new THREE.Vector3().subVectors(entity.position,player.pos);const forward=new THREE.Vector3(0,0,-1).applyEuler(camera.rotation);const dot=forward.dot(to.normalize());if(dot<.86)return false;const ray=new THREE.Raycaster(camera.position,forward,0,25);const hits=ray.intersectObject(entity,true);return hits.length>0;}
function updateEntity(dt){if(!entityActive)return;const distance=entity.position.distanceTo(new THREE.Vector3(player.pos.x,0,player.pos.z));if(distance>24){entity.position.set(player.pos.x*.4,0,player.pos.z-17);staticBurst(.3);}const seen=visibleToPlayer();if(!seen){const dx=player.pos.x-entity.position.x,dz=player.pos.z-entity.position.z;const len=Math.hypot(dx,dz)||1;const speed=distance<7?1.35:2.0;entity.position.x+=dx/len*speed*dt;entity.position.z+=dz/len*speed*dt;}entity.lookAt(player.pos.x,1.1,player.pos.z);const near=distance<8;if(near){noiseTimer+=dt;if(noiseTimer>1.3){noiseTimer=0;staticBurst(.16+Math.random()*.2);tone(80+Math.random()*35,.22,'sawtooth',.025);}}if(distance<1.38)finish(false);}
function updatePrompt(){let text='';let best=2.2;for(const p of pickups){if(!p.active)continue;const d=Math.hypot(player.pos.x-p.group.position.x,player.pos.z-p.group.position.z);if(d<best){best=d;text='[ E ]  RECOVER SIGNAL CORE';}}if(!text&&Math.hypot(player.pos.x,player.pos.z+25.7)<3.1)text=cores===3?'[ E ]  OPEN TRANSMISSION DOOR':`[ E ]  LOCKED // ${3-cores} CORES MISSING`;document.querySelector('#prompt').textContent=text;}
function update(dt){elapsed+=dt;for(const l of lights){const flicker=Math.sin(elapsed*3.1+l.phase)>.965?Math.random()*.12:1;l.light.intensity=flicker*(.72+.24*Math.sin(elapsed*1.6+l.phase));l.mesh.material.emissiveIntensity=flicker?1.05:0.1;}
for(const p of pickups)if(p.active){p.group.rotation.y+=dt*.65;p.group.position.y=1.15+Math.sin(elapsed*1.8+p.index)*.12;}
if(!started||paused||ended)return;
const forward=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw));const right=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw));let move=new THREE.Vector3();if(keys.KeyW||keys.ArrowUp)move.add(forward);if(keys.KeyS||keys.ArrowDown)move.sub(forward);if(keys.KeyD||keys.ArrowRight)move.add(right);if(keys.KeyA||keys.ArrowLeft)move.sub(right);if(move.lengthSq()>0){move.normalize();const running=keys.ShiftLeft||keys.ShiftRight;const speed=running?player.run:player.speed;const nx=player.pos.x+move.x*speed*dt,nz=player.pos.z+move.z*speed*dt;if(!collide(nx,player.pos.z))player.pos.x=THREE.MathUtils.clamp(nx,-14.1,14.1);if(!collide(player.pos.x,nz))player.pos.z=THREE.MathUtils.clamp(nz,-26.2,26.2);walkBob+=dt*(running?13:8);}
const moving=move.lengthSq()>0;camera.position.set(player.pos.x,player.pos.y+(moving?Math.sin(walkBob)*.035:0),player.pos.z);camera.rotation.set(player.pitch,player.yaw,0,'YXZ');flashlight.position.copy(camera.position);flashlight.target.position.copy(camera.position).add(forward.clone().applyAxisAngle(new THREE.Vector3(0,1,0),0).setY(Math.sin(player.pitch)).multiplyScalar(5));flashlight.intensity=flashOn?3.4:0;
updateEntity(dt);updatePrompt();if(moving&&Math.random()<dt*.75)tone(45+Math.random()*15,.035,'triangle',.012);
}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.045);update(dt);renderer.render(scene,camera);}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));});
