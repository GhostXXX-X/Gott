// ═══════════════════════════════════════════
// LUCY STUDIO — MAIN APPLICATION
// AI Video Agent powered by Decart + Supabase
// ═══════════════════════════════════════════

import { createDecartClient, models } from 'https://esm.sh/@decartai/sdk@latest';
// ── SUPABASE CONFIG ──
const SUPABASE_URL = (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_URL) || import.meta.env.VITE_SUPABASE_URL || 'https://YOUR_PROJECT.supabase.co';
const SUPABASE_ANON_KEY = (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_ANON_KEY) || import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_ANON_KEY';

import { 
  signIn, signUp, sendMagicLink, signOut, getUser,
  onAuthChange, saveRecording, getMyRecordings, deleteRecording,
  logAvatarUse, getUserStats
} from './supabase.js';


/* ── CONFIG ─────────────────────────────── */
const API_KEY  = 'chetustra_eHtjercQpcPNBenqWaCgxxZElkOXBcmBfasUYTJfQjEBfrpxNcQbiNWXMqwXMrBl';
let MAX_SECS   = 240;

/* ── AVATAR CATALOGUE ────────────────────── */
const CATS = {
  cartoon: [
    { id:'c1', emoji:'🧽', name:'SpongeBob',
      p:'Transform the person into SpongeBob SquarePants: yellow square sponge body, big blue eyes, buck teeth, brown pants, cartoon style' },
    { id:'c2', emoji:'🟡', name:'Homer Simpson',
      p:'Transform into Homer Simpson: yellow skin, bald with side hair, stubble, white shirt, blue pants, round belly, Simpsons cartoon style' },
    { id:'c3', emoji:'🐭', name:'Mickey Mouse',
      p:'Transform into Mickey Mouse: black circular mouse head, big round ears, white gloves, red shorts with buttons, Disney classic cartoon style' },
    { id:'c4', emoji:'🟢', name:'Shrek',
      p:'Transform into Shrek: large green ogre, big ears, bald head, Scottish ogre look, brown and green vest, DreamWorks 3D animation style' },
    { id:'c5', emoji:'💛', name:'Minion',
      p:'Transform into a Minion from Despicable Me: small yellow cylindrical body, blue denim overalls, single or double goggle eyes, cute animation style' },
    { id:'c6', emoji:'🚀', name:'Buzz Lightyear',
      p:'Transform into Buzz Lightyear: white purple and green space ranger suit, chin cleft, dark hair, Toy Story Pixar 3D animation style' },
    { id:'c7', emoji:'💀', name:'Jack Skellington',
      p:'Transform into Jack Skellington from Nightmare Before Christmas: skeleton face, black pinstripe suit, long thin body, gothic Tim Burton stop-motion style' },
    { id:'c8', emoji:'🧙', name:'Gandalf',
      p:'Transform into Gandalf the Grey: long white beard, grey robes, pointy wizard hat, staff, wise elderly wizard, fantasy cartoon style' },
    { id:'c9', emoji:'🐸', name:'Kermit',
      p:'Transform into Kermit the Frog: green muppet frog, round googly eyes, simple felt texture, Muppets puppet style' },
  ],
  anime: [
    { id:'a1', emoji:'🍥', name:'Naruto',
      p:'Transform into Naruto Uzumaki: spiky bright blonde hair, blue eyes, whisker marks on cheeks, orange and black ninja jumpsuit, headband, vibrant anime style' },
    { id:'a2', emoji:'✊', name:'Goku',
      p:'Transform into Son Goku Dragon Ball Z: wild spiky black hair, orange gi martial arts uniform, muscular build, determined anime expression, DBZ art style' },
    { id:'a3', emoji:'🌙', name:'Sailor Moon',
      p:'Transform into Sailor Moon: long twin-bun blonde hair with odango, white sailor fuku with red bow and blue skirt, large blue eyes, magical girl anime art style' },
    { id:'a4', emoji:'⚔️', name:'Demon Slayer',
      p:'Transform into Tanjiro Kamado from Demon Slayer: dark teal and black checkered haori, scar on forehead, focused dark red eyes, detailed modern anime style' },
    { id:'a5', emoji:'🌸', name:'Zero Two',
      p:'Transform into Zero Two from Darling in the FranXX: long pink hair, small red oni horns, pale skin, red and white military uniform, alluring anime style' },
    { id:'a6', emoji:'⚡', name:'Levi',
      p:'Transform into Levi Ackerman from Attack on Titan: short black undercut hair, grey Survey Corps uniform with cape, intense grey eyes, sharp angular anime style' },
    { id:'a7', emoji:'🏴‍☠️', name:'Luffy',
      p:'Transform into Monkey D. Luffy from One Piece: black messy hair, red vest, blue shorts, straw hat, X scar on chest, joyful grin, colorful anime style' },
    { id:'a8', emoji:'🔮', name:'Cyberpunk Anime',
      p:'Transform into futuristic cyberpunk anime character: neon-colored hair (blue/pink/purple), glowing cyber implants and tattoos, high-tech futuristic outfit, neon aesthetic' },
    { id:'a9', emoji:'🗡️', name:'Samurai',
      p:'Transform into Japanese samurai anime character: topknot hair, red and black samurai armor, katana at hip, intense focused expression, cinematic anime style' },
  ],
  personas: [
    { id:'p1', emoji:'💼', name:'Ejecutivo',
      p:'Transform into sharp business executive: tailored charcoal suit, crisp white shirt, silk tie, polished look, professional studio lighting, confident expression' },
    { id:'p2', emoji:'🧑‍🚀', name:'Astronauta',
      p:'Transform into NASA astronaut: white space suit with mission patches, reflective gold visor helmet up, mission emblem on chest, space station background' },
    { id:'p3', emoji:'🎸', name:'Rock Star',
      p:'Transform into rock star: leather jacket with studs, ripped jeans, electric guitar, dramatic stage lighting, smoky atmosphere, rock and roll attitude' },
    { id:'p4', emoji:'🦸', name:'Superhéroe',
      p:'Transform into Marvel-style superhero: colorful spandex suit with cape, heroic muscular pose, dramatic lighting, glowing power effects, comic book vivid style' },
    { id:'p5', emoji:'🏴‍☠️', name:'Pirata',
      p:'Transform into classic pirate captain: large tricorn hat, weathered leather coat, eye patch, golden earring, cutlass at belt, stormy sea background' },
    { id:'p6', emoji:'🧙‍♂️', name:'Mago',
      p:'Transform into powerful fantasy wizard: flowing dark star-covered robes, tall pointed hat, long beard, glowing magical staff, arcane energy swirling around' },
    { id:'p7', emoji:'⚔️', name:'Caballero',
      p:'Transform into medieval knight: full plate armor gleaming silver, plumed helmet visor up, sword in hand, castle battlements background, epic fantasy lighting' },
    { id:'p8', emoji:'🎤', name:'Urban Artist',
      p:'Transform into urban hip-hop artist: oversized hoodie, fitted cap, gold chains, streetwear sneakers, graffiti wall background, urban cool atmosphere' },
    { id:'p9', emoji:'🎃', name:'Zombie',
      p:'Transform into horror zombie: decayed pale green skin, dark hollow eyes, torn dirty clothes, exposed bones and wounds, horror movie practical effects style' },
  ],
};

/* ── STATE ───────────────────────────────── */
let camOn=false, recOn=false;
let localStream=null, aiStream=null;
let rtClient=null, mr=null;
let chunks=[], recBlob=null;
let elapsed=0, tick=null;
let capW=1920, capH=1080, dlQ='1080p';
let currentRatio='169';
let selAvatar=null;
let uploads=[];
let currentUser=null;

/* ── DOM ─────────────────────────────────── */
const $=id=>document.getElementById(id);
const vid=$('video-el'), idle=$('idle');
const spin=$('spin'), timerH=$('timer-hud');
const cdot=$('cdot'), clbl=$('clbl'), adot=$('adot'), albl=$('albl');
const camDotSm=$('cam-dot-sm');
const recBadge=$('rec-badge'), progFill=$('prog-fill'), progRem=$('prog-rem');
const progWrap=$('prog-wrap');
const statusMsg=$('status-msg');
const btnRec=$('btn-rec'), btnDl=$('btn-dl'), btnCam=$('btn-cam');
const avaBadge=$('ava-on-video'), avaThumb=$('ava-thumb-el'), avaName=$('ava-name-el');

/* ── INIT ────────────────────────────────── */
buildGrids();
scanCameras();
setupDrag();
initAuth();

$('prompt-input').addEventListener('keydown', e => {
  if(e.key === 'Enter') { e.preventDefault(); sendPrompt(); }
});
$('btn-send-prompt').addEventListener('click', sendPrompt);
$('dl-modal').addEventListener('click', e => { if(e.target===$('dl-modal')) closeDl(); });
$('drawer-overlay2').addEventListener('click', closeSettings);
$('auth-modal').addEventListener('click', e => { if(e.target===$('auth-modal')) closeAuth(); });
$('gallery-modal').addEventListener('click', e => { if(e.target===$('gallery-modal')) closeGallery(); });

// Attach to window for HTML onclick access
window.openAuth = openAuth;
window.closeAuth = closeAuth;
window.guestMode = guestMode;
window.authSwitch = authSwitch;
window.doLogin = doLogin;
window.doSignup = doSignup;
window.doMagicLink = doMagicLink;
window.doSignOut = doSignOut;
window.openProfile = openProfile;
window.closeProfile = closeProfile;
window.openGallery = openGallery;
window.closeGallery = closeGallery;
window.delGalleryItem = delGalleryItem;
window.openAvatarDrawer = openAvatarDrawer;
window.closeAvatarDrawer = closeAvatarDrawer;
window.openSettings = openSettings;
window.closeSettings = closeSettings;
window.openDl = openDl;
window.closeDl = closeDl;
window.toggleCam = toggleCam;
window.toggleRec = toggleRec;
window.doDownload = doDownload;
window.saveToCloud = saveToCloud;
window.toggleRatio = toggleRatio;
window.setRatio = setRatio;
window.setCap = setCap;
window.setMaxDur = setMaxDur;
window.setDl = setDl;
window.setDlM = setDlM;
window.applyUploadPrompt = applyUploadPrompt;
window.dTab = dTab;
window.camChange = camChange;
window.handleFiles = handleFiles;

/* ── AUTH INIT ───────────────────────────── */
async function initAuth() {
  const user = await getUser();
  if (user) handleUserLogin(user);

  onAuthChange((event, user) => {
    if (event === 'SIGNED_IN' && user) {
      handleUserLogin(user);
      closeAuth();
      toast('✓ Sesión iniciada como '+user.email);
    }
    if (event === 'SIGNED_OUT') {
      handleUserLogout();
    }
  });
}

function handleUserLogin(user) {
  currentUser = user;
  const name = user.user_metadata?.display_name || user.email?.split('@')[0] || 'Usuario';
  $('profile-name-display').textContent = name;
  $('profile-email-display').textContent = user.email || '—';
  $('profile-emoji').textContent = '😊';
  $('profile-avatar-display').textContent = name.charAt(0).toUpperCase();
  $('btn-profile').classList.add('logged');
  $('btn-signout').style.display = '';
  $('btn-login-cta').style.display = 'none';
  $('btn-signin').style.display = 'none';
  loadUserStats();
}

function handleUserLogout() {
  currentUser = null;
  $('profile-name-display').textContent = 'Invitado';
  $('profile-email-display').textContent = '—';
  $('profile-emoji').textContent = '👤';
  $('profile-avatar-display').textContent = '👤';
  $('btn-profile').classList.remove('logged');
  $('btn-signout').style.display = 'none';
  $('btn-login-cta').style.display = '';
  $('stat-recordings').textContent = '0';
  $('stat-avatars').textContent = '0';
}

async function loadUserStats() {
  if (!currentUser) return;
  try {
    const stats = await getUserStats(currentUser.id);
    $('stat-recordings').textContent = stats.recordings_count || 0;
    $('stat-avatars').textContent = stats.avatars_used_count || 0;
  } catch(e) {
    console.warn('Stats load failed:', e.message);
  }
}

/* ── AUTH MODAL CONTROLS ─────────────────── */
window.openAuth = function() { $('auth-modal').classList.add('open'); };
window.closeAuth = function() { $('auth-modal').classList.remove('open'); };
window.guestMode = function() {
  idle.style.display = 'none';
  st('Modo invitado — activa la cámara para comenzar', 'info');
  toast('Modo invitado activo');
};

window.authSwitch = function(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('on'));
  document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('on'));
  $('tab-'+tab).classList.add('on');
  $('auth-'+tab).classList.add('on');
};

window.doLogin = async function() {
  const email = $('login-email').value.trim();
  const pass  = $('login-pass').value;
  const errEl = $('auth-err');
  errEl.textContent = '';
  if (!email || !pass) { errEl.textContent = 'Completa todos los campos'; return; }
  try {
    await signIn(email, pass);
    errEl.className = 'auth-msg ok';
    errEl.textContent = '✓ Sesión iniciada';
  } catch(e) {
    errEl.className = 'auth-msg err';
    errEl.textContent = e.message;
  }
};

window.doSignup = async function() {
  const name  = $('su-name').value.trim();
  const email = $('su-email').value.trim();
  const pass  = $('su-pass').value;
  const errEl = $('signup-err');
  errEl.textContent = '';
  if (!name || !email || !pass) { errEl.textContent = 'Completa todos los campos'; return; }
  if (pass.length < 6) { errEl.textContent = 'Contraseña mínimo 6 caracteres'; return; }
  try {
    await signUp(email, pass, name);
    errEl.className = 'auth-msg ok';
    errEl.textContent = '✓ Revisa tu email para confirmar tu cuenta';
  } catch(e) {
    errEl.className = 'auth-msg err';
    errEl.textContent = e.message;
  }
};

window.doMagicLink = async function() {
  const email = $('login-email').value.trim() || $('su-email').value.trim();
  if (!email) {
    toast('Ingresa tu email primero');
    $('auth-email') && ($('auth-email').focus());
    return;
  }
  try {
    await sendMagicLink(email);
    toast('✉️ Magic link enviado a '+email);
    $('auth-err').className = 'auth-msg ok';
    $('auth-err').textContent = '✓ Revisa tu email';
  } catch(e) {
    toast('Error: '+e.message);
  }
};

window.doSignOut = async function() {
  try {
    await signOut();
    closeProfile();
    toast('Sesión cerrada');
  } catch(e) {
    toast('Error: '+e.message);
  }
};

/* ── PROFILE DRAWER ──────────────────────── */
window.openProfile = function() {
  if (currentUser) {
    $('profile-overlay').classList.add('open');
    $('profile-drawer').classList.add('open');
    loadUserStats();
  } else {
    openAuth();
  }
};
window.closeProfile = function() {
  $('profile-overlay').classList.remove('open');
  $('profile-drawer').classList.remove('open');
};

/* ── GALLERY ─────────────────────────────── */
window.openGallery = async function() {
  $('gallery-modal').classList.add('open');
  if (!currentUser) {
    $('gallery-empty').style.display = '';
    $('gallery-empty').innerHTML = '🔐 Inicia sesión para ver tus grabaciones en la nube';
    return;
  }
  $('gallery-empty').style.display = 'none';
  $('gallery-grid').innerHTML = '<div style="color:var(--txt2);font-family:var(--ff-m);font-size:9px;letter-spacing:2px;padding:10px">Cargando…</div>';
  try {
    const recs = await getMyRecordings(currentUser.id);
    if (recs.length === 0) {
      $('gallery-grid').innerHTML = '';
      $('gallery-empty').style.display = '';
      return;
    }
    $('gallery-grid').innerHTML = '';
    recs.forEach(rec => {
      const card = document.createElement('div');
      card.className = 'gallery-card';
      const date = new Date(rec.created_at).toLocaleDateString('es-ES', {day:'2-digit',month:'short',year:'numeric'});
      const mb = (rec.file_size_bytes/1024/1024).toFixed(1);
      const dur = fmtTime(rec.duration_secs||0);
      card.innerHTML = `
        <div class="gallery-card-thumb">${rec.avatar_name ? '🎭' : '🎬'}</div>
        <div class="gallery-card-info">
          <strong>${rec.avatar_name||'Grabación'}</strong>
          ${date} · ${dur} · ${mb}MB
        </div>
        <button class="gallery-card-del" onclick="delGalleryItem('${rec.id}','${rec.storage_path}',event)">✕</button>
      `;
      card.addEventListener('click', () => {
        if (rec.public_url) window.open(rec.public_url, '_blank');
      });
      $('gallery-grid').appendChild(card);
    });
  } catch(e) {
    $('gallery-grid').innerHTML = `<div style="color:var(--red);font-family:var(--ff-m);font-size:9px;padding:10px">Error: ${e.message}</div>`;
  }
};

window.closeGallery = function() { $('gallery-modal').classList.remove('open'); };

window.delGalleryItem = async function(id, path, e) {
  e.stopPropagation();
  if (!confirm('¿Eliminar esta grabación de la nube?')) return;
  try {
    await deleteRecording(id, path);
    toast('Grabación eliminada');
    openGallery();
  } catch(err) {
    toast('Error: '+err.message);
  }
};

/* ── BUILD AVATAR GRIDS ──────────────────── */
function buildGrids(){
  ['cartoon','anime','personas'].forEach(cat=>{
    const g=$('ag-'+cat);
    CATS[cat].forEach(av=>{
      const d=document.createElement('div');
      d.className='acard';d.dataset.id=av.id;
      d.innerHTML=`<div class="ae">${av.emoji}</div>
        <div class="al">${av.name}</div>
        <div class="ach">✓</div>`;
      d.onclick=()=>pickAvatar(av);
      g.appendChild(d);
    });
  });
}

/* ── PICK AVATAR ─────────────────────────── */
function pickAvatar(av){
  selAvatar={...av};
  document.querySelectorAll('.acard').forEach(c=>c.classList.remove('on'));
  document.querySelectorAll('.uprev').forEach(c=>c.classList.remove('on'));
  const el=document.querySelector(`.acard[data-id="${av.id}"]`);
  if(el) el.classList.add('on');
  avaThumb.innerHTML=av.imgBase64
    ? `<img src="${av.imgBase64}"/>`
    : `<span style="font-size:18px">${av.emoji}</span>`;
  avaName.textContent=av.name;
  avaBadge.classList.add('on');
  $('prompt-input').value=av.name;
  toast('Avatar: '+av.name);
  if(rtClient) pushPrompt(av.p);
  else st('Avatar seleccionado: '+av.name+' — activa la cámara para aplicar','info');
  closeAvatarDrawer();
  // Log avatar use
  if (currentUser) logAvatarUse(currentUser.id).catch(()=>{});
}

/* ── SEND PROMPT from input field ────────── */
function sendPrompt(){
  const txt=$('prompt-input').value.trim();
  if(!txt){ st('Escribe un avatar o frase','err'); return; }
  const p=buildFullPrompt(txt);
  if(rtClient){
    pushPrompt(p);
    avaName.textContent=txt.slice(0,20);
    avaThumb.innerHTML=`<span style="font-size:18px">✨</span>`;
    avaBadge.classList.add('on');
    document.querySelectorAll('.acard').forEach(c=>c.classList.remove('on'));
    selAvatar={name:txt,emoji:'✨',p};
    toast('Aplicando: '+txt);
  } else {
    selAvatar={name:txt,emoji:'✨',p};
    st('Prompt guardado — activa la cámara para aplicar','info');
  }
}
window.sendPrompt = sendPrompt;

/* ── PROMPT BUILDER ──────────────────────── */
function buildFullPrompt(baseText){
  const bg=$('bg-input').value.trim();
  let p=baseText;
  if(bg) p+='. Replace the background with: '+bg+'. Keep person sharp in foreground.';
  else   p+='. Keep the background natural or studio-like.';
  return p;
}

function pushPrompt(p){
  if(!rtClient) return;
  try{ rtClient.setPrompt(p); st('✓ '+p.slice(0,60)+'…','info'); }
  catch(e){ st('Error aplicando prompt: '+e.message,'err'); }
}

/* ── APPLY UPLOAD PROMPT ─────────────────── */
window.applyUploadPrompt=function(){
  if(!selAvatar?.imgBase64){ st('Sube una imagen primero','err'); return; }
  const desc=$('up-desc').value.trim();
  const p=desc
    ? `Transform this person to look like the reference image: ${desc}. Match the appearance, style and visual characteristics exactly.`
    : `Transform this person to match the uploaded reference image style and appearance exactly. Replicate the look faithfully.`;
  selAvatar.p=p;
  avaName.textContent=selAvatar.name;
  avaThumb.innerHTML=`<img src="${selAvatar.imgBase64}"/>`;
  avaBadge.classList.add('on');
  $('prompt-input').value=selAvatar.name;
  if(rtClient) pushPrompt(p);
  else st('Imagen guardada — activa la cámara para aplicar','info');
  closeAvatarDrawer();
};

/* ── FILE UPLOAD ─────────────────────────── */
window.handleFiles=function(e){
  Array.from(e.target.files).forEach(readFile);
  e.target.value='';
};
function readFile(f){
  if(!f.type.startsWith('image/')) return;
  const r=new FileReader();
  r.onload=ev=>{
    const id='u'+Date.now();
    const name=f.name.replace(/\.[^.]+$/,'').slice(0,16);
    const b64=ev.target.result;
    uploads.push({id,name,b64});
    addPrev(id,name,b64);
  };
  r.readAsDataURL(f);
}
$('file-input').addEventListener('change', window.handleFiles);

function addPrev(id,name,b64){
  const d=document.createElement('div');
  d.className='uprev';d.dataset.id=id;
  d.innerHTML=`<img src="${b64}" alt="${name}"/>
    <button class="del">✕</button>`;
  d.querySelector('.del').addEventListener('click', e => { e.stopPropagation(); delUp(id); });
  d.addEventListener('click', () => {
    document.querySelectorAll('.uprev').forEach(c=>c.classList.remove('on'));
    document.querySelectorAll('.acard').forEach(c=>c.classList.remove('on'));
    d.classList.add('on');
    const desc=$('up-desc').value.trim();
    selAvatar={id,name,emoji:'🖼️',imgBase64:b64,
      p:desc?`Transform to match uploaded image: ${desc}`:
         `Transform to exactly match the uploaded reference image named "${name}"`};
    avaThumb.innerHTML=`<img src="${b64}"/>`;
    avaName.textContent=name;
    avaBadge.classList.add('on');
    $('prompt-input').value=name;
    toast('Imagen: '+name);
    if(rtClient) pushPrompt(selAvatar.p);
  });
  $('up-prevs').appendChild(d);
  d.click();
}
function delUp(id){
  uploads=uploads.filter(u=>u.id!==id);
  document.querySelector(`.uprev[data-id="${id}"]`)?.remove();
  if(selAvatar?.id===id){ selAvatar=null; avaBadge.classList.remove('on'); }
}

/* ── DRAG & DROP ─────────────────────────── */
function setupDrag(){
  const z=$('upload-zone');
  z.addEventListener('dragover',e=>{e.preventDefault();z.classList.add('drag')});
  z.addEventListener('dragleave',()=>z.classList.remove('drag'));
  z.addEventListener('drop',e=>{
    e.preventDefault();z.classList.remove('drag');
    Array.from(e.dataTransfer.files).forEach(readFile);
  });
}

/* ── TABS ────────────────────────────────── */
window.dTab=function(tab,btn){
  document.querySelectorAll('.dtab').forEach(b=>b.classList.remove('on'));
  document.querySelectorAll('.dpanel').forEach(p=>p.classList.remove('on'));
  btn.classList.add('on');
  $('dp-'+tab).classList.add('on');
};

/* ── DRAWERS / MODALS ────────────────────── */
window.openAvatarDrawer=function(){
  $('drawer-overlay').classList.add('open');
  $('drawer').classList.add('open');
};
window.closeAvatarDrawer=function(){
  $('drawer-overlay').classList.remove('open');
  $('drawer').classList.remove('open');
};
window.openSettings=function(){
  $('drawer-overlay2').style.display='block';
  $('settings-drawer').classList.add('open');
};
window.closeSettings=function(){
  $('drawer-overlay2').style.display='none';
  $('settings-drawer').classList.remove('open');
};
window.openDl=()=>$('dl-modal').classList.add('open');
window.closeDl=()=>$('dl-modal').classList.remove('open');

/* ── RATIO ───────────────────────────────── */
window.setRatio=function(r,btn){
  currentRatio=r;
  document.querySelectorAll('.tog-btn').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
  $('stage').className=r==='169'?'r169':'r916';
};
window.toggleRatio=function(){
  const next=currentRatio==='169'?'916':'169';
  const btn=next==='169'?$('tbtn-169'):$('tbtn-916');
  setRatio(next,btn);
  $('btn-ratio').textContent=next==='169'?'⬜':'📱';
  toast('Ratio: '+(next==='169'?'16:9':'9:16'));
};

/* ── CAPTURE QUALITY ─────────────────────── */
window.setCap=function(p){
  document.querySelectorAll('#cqrow .qp').forEach(x=>x.classList.remove('on'));
  p.classList.add('on');capW=+p.dataset.w;capH=+p.dataset.h;
  if(camOn) st('Resolución cambiada — reinicia cámara para aplicar','info');
};

/* ── MAX DURATION ────────────────────────── */
window.setMaxDur=function(p){
  document.querySelectorAll('#durrow .qp').forEach(x=>x.classList.remove('on'));
  p.classList.add('on'); MAX_SECS=+p.dataset.s;
  timerH.textContent=fmtTime(MAX_SECS);
};

/* ── DOWNLOAD QUALITY ────────────────────── */
window.setDl=function(p){
  document.querySelectorAll('#dlqrow .qp').forEach(x=>x.classList.remove('on'));
  p.classList.add('on');dlQ=p.dataset.lbl;
  syncDlModal();
};
window.setDlM=function(p){
  document.querySelectorAll('#mdlq .qp').forEach(x=>x.classList.remove('on'));
  p.classList.add('on');dlQ=p.dataset.lbl;
  document.querySelectorAll('#dlqrow .qp').forEach(x=>x.classList.toggle('on',x.dataset.lbl===dlQ));
  syncDlModal();
};
function syncDlModal(){
  $('minfo').textContent=`MP4 · H.264 · ${dlQ} · Stereo Audio`;
  document.querySelectorAll('#mdlq .qp').forEach(x=>x.classList.toggle('on',x.dataset.lbl===dlQ));
}

/* ── CAMERA SCAN ─────────────────────────── */
async function scanCameras(){
  try{
    const tmp=await navigator.mediaDevices.getUserMedia({video:true});
    tmp.getTracks().forEach(t=>t.stop());
    const devs=await navigator.mediaDevices.enumerateDevices();
    const cams=devs.filter(d=>d.kind==='videoinput');
    const s=$('camsel');s.innerHTML='<option value="">— Auto / Default —</option>';
    cams.forEach(c=>{
      const o=document.createElement('option');
      o.value=c.deviceId;o.text=c.label||`Cámara ${c.deviceId.slice(0,6)}`;
      s.appendChild(o);
    });
    if(cams.length===1) s.value=cams[0].deviceId;
    st(cams.length+' cámara(s) detectada(s) · Elige tu avatar y graba','ok');
  }catch(e){ st('Permite acceso a la cámara','err') }
}
window.camChange=()=>{ if(camOn){ stopCam().then(startCam) } };

/* ── CAMERA ON/OFF ───────────────────────── */
window.toggleCam=async()=>{ camOn ? await stopCam() : await startCam() };

async function startCam(){
  st('Iniciando cámara…','info'); spinOn(true);
  try{
    const did=$('camsel').value;
    localStream=await navigator.mediaDevices.getUserMedia({
      video:{frameRate:{ideal:30},width:{ideal:capW},height:{ideal:capH},
        ...(did?{deviceId:{exact:did}}:{facingMode:'user'})},
      audio:true});
    vid.srcObject=localStream;
    idle.style.display='none';
    camOn=true;
    cdot.className='dot on'; clbl.textContent='CAM';
    camDotSm.className='dot on';
    btnCam.classList.add('on');
    btnCam.innerHTML='<span class="dot on"></span><span>On</span>';
    btnRec.disabled=false;
    st('Cámara activa — conectando Lucy AI…','info');
    await connectAI();
  }catch(e){
    st('Error cámara: '+e.message,'err'); spinOn(false);
  }
}

async function stopCam(){
  if(recOn) await stopRec();
  await disconnectAI();
  localStream?.getTracks().forEach(t=>t.stop());
  localStream=null; aiStream=null;
  vid.srcObject=null;
  idle.style.display='flex';
  camOn=false;
  cdot.className='dot'; clbl.textContent='CAM';
  adot.className='dot'; albl.textContent='AI';
  btnCam.classList.remove('on');
  btnCam.innerHTML='<span class="dot"></span><span>Cámara</span>';
  camDotSm.className='dot';
  btnRec.disabled=true;
  avaBadge.classList.remove('on');
  st('Cámara apagada','');
}

/* ── LUCY AI CONNECT ─────────────────────── */
async function connectAI(){
  try{
    adot.className='dot'; albl.textContent='AI…'; spinOn(true);
    const client=createDecartClient({apiKey:API_KEY});
    const model=models.realtime('lucy_2_rt');

    localStream?.getTracks().forEach(t=>t.stop());
    const did=$('camsel').value;
    localStream=await navigator.mediaDevices.getUserMedia({
      video:{frameRate:model.fps??30,
             width:model.width??capW,
             height:model.height??capH,
             ...(did?{deviceId:{exact:did}}:{facingMode:'user'})},
      audio:true});

    vid.srcObject=localStream;

    const initP=selAvatar ? buildFullPrompt(selAvatar.p) : 'keep original appearance and background';

    rtClient=await client.realtime.connect(localStream,{
      model,
      onRemoteStream:(stream)=>{
        aiStream=stream;
        vid.srcObject=stream;
        adot.className='dot on'; albl.textContent='AI';
        st('✓ Lucy AI activa'+(selAvatar?' · '+selAvatar.name:''),'ok');
        spinOn(false);
        if(selAvatar) avaBadge.classList.add('on');
      },
      initialState:{
        prompt:{text:initP}
      }
    });
  }catch(e){
    console.warn('[Lucy AI]',e);
    aiStream=localStream;
    adot.className='dot';  albl.textContent='RAW';
    st('Lucy AI no disponible — usando cámara directa: '+e.message,'err');
    spinOn(false);
  }
}

async function disconnectAI(){
  try{ rtClient?.close?.() }catch(_){}
  rtClient=null; aiStream=null;
}

/* ── RECORDING ───────────────────────────── */
window.toggleRec=async()=>{ recOn ? await stopRec() : await startRec() };

async function startRec(){
  const src=aiStream||localStream;
  if(!src){ st('Sin stream','err'); return; }
  chunks=[]; elapsed=0;
  const br={'1080p':8e6,'2K':16e6,'4K':40e6}[dlQ]??8e6;
  const types=['video/mp4;codecs=avc1','video/mp4',
               'video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
  let mime='';
  for(const t of types){ if(MediaRecorder.isTypeSupported(t)){mime=t;break} }
  try{ mr=new MediaRecorder(src,{mimeType:mime||undefined,videoBitsPerSecond:br}) }
  catch(e){ mr=new MediaRecorder(src) }
  mr.ondataavailable=e=>{ if(e.data?.size>0) chunks.push(e.data) };
  mr.onstop=finalize;
  mr.start(1000); recOn=true;
  recBadge.classList.add('on');
  cdot.className='dot live';
  btnRec.classList.add('recording');
  st('⏺ Grabando…','info');
  tick=setInterval(()=>{
    elapsed++;
    const rem=MAX_SECS-elapsed;
    updTimer(rem);
    progFill.style.width=(elapsed/MAX_SECS*100)+'%';
    progRem.textContent=fmtTime(rem);
    progWrap.querySelector('.prog-time').textContent=fmtTime(elapsed);
    if(rem<=30){ progFill.classList.add('danger'); timerH.classList.add('danger') }
    if(rem<=0) stopRec();
  },1000);
}

async function stopRec(){
  if(!recOn) return;
  clearInterval(tick); recOn=false; mr?.stop();
  recBadge.classList.remove('on');
  cdot.className='dot on';
  btnRec.classList.remove('recording');
  timerH.classList.remove('danger');
  progFill.classList.remove('danger');
  st('Detenido — procesando…','info');
}

function finalize(){
  recBlob=new Blob(chunks,{type:mr?.mimeType||'video/webm'});
  const mb=(recBlob.size/1024/1024).toFixed(1);
  $('msize').textContent='Tamaño: ~'+mb+' MB';
  btnDl.disabled=false;
  st('✔ Grabación lista · '+mb+' MB · Descarga disponible','ok');
  toast('¡Listo! '+mb+' MB — toca ⬇ para descargar');
  openDl();
}

/* ── DOWNLOAD ────────────────────────────── */
window.doDownload=function(){
  if(!recBlob){ st('Sin grabación','err'); return; }
  const ext=recBlob.type.includes('mp4')?'mp4':'webm';
  const ts=new Date().toISOString().slice(0,19).replace(/[:T]/g,'-');
  const fn=`LucyStudio_${(selAvatar?.name||'video').replace(/\s/g,'_')}_${dlQ}_${ts}.${ext}`;
  const url=URL.createObjectURL(recBlob);
  const a=document.createElement('a'); a.href=url; a.download=fn; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
  st('⬇ Descargando '+fn,'ok'); toast('Descargando '+fn); closeDl();
};

/* ── SAVE TO CLOUD ───────────────────────── */
window.saveToCloud=async function(){
  if(!recBlob){ st('Sin grabación','err'); return; }
  if(!currentUser){
    toast('🔐 Inicia sesión para guardar en la nube');
    closeDl();
    openAuth();
    return;
  }
  const ext=recBlob.type.includes('mp4')?'mp4':'webm';
  const ts=new Date().toISOString().slice(0,19).replace(/[:T]/g,'-');
  const fn=`LucyStudio_${(selAvatar?.name||'video').replace(/\s/g,'_')}_${dlQ}_${ts}.${ext}`;
  st('☁ Subiendo a la nube…','info');
  try{
    await saveRecording({
      blob: recBlob,
      filename: fn,
      avatarName: selAvatar?.name||null,
      duration: elapsed,
      userId: currentUser.id,
    });
    st('✓ Grabación guardada en la nube','ok');
    toast('☁ Guardado en la nube: '+fn);
    closeDl();
    loadUserStats();
  }catch(e){
    st('Error guardando: '+e.message,'err');
    toast('Error: '+e.message);
  }
};

/* ── HELPERS ─────────────────────────────── */
function updTimer(s){ timerH.textContent=fmtTime(s); }
function fmtTime(s){
  s=Math.max(0,s);
  const m=Math.floor(s/60),sc=s%60;
  return m+':'+(sc<10?'0':'')+sc;
}
function st(msg,type){
  statusMsg.textContent=msg;
  statusMsg.className=type||'';
}
function spinOn(on){ spin.classList.toggle('go',on) }
function toast(msg){
  const t=$('toast'); t.textContent=msg; t.classList.add('on');
  setTimeout(()=>t.classList.remove('on'),2600);
}
