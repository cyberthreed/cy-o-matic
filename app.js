// ୨୧ CY-O-MATIC ୨୧  insert coin → pick a slot → it drops → grab it → download
'use strict';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeFile = f => /^prizes\/[\w ./()-]+$/.test(f || '') && !f.includes('..') ? f : '';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('cyomatic:' + k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('cyomatic:' + k, JSON.stringify(v)); } catch {} } };
const wait = ms => new Promise(r => setTimeout(r, reduced ? Math.min(ms, 60) : ms));
const pick = a => a[Math.floor(Math.random() * a.length)];

const ROWS = ['A', 'B', 'C', 'D'], COLS = ['1', '2', '3'];
const KINDS = { blinkie: 'BLINKIE · 150×20', wallpaper: 'WALLPAPER', sticker: 'STICKER' };
const BLURB = {
  blinkie: 'a blinkie for your profile, your signature, or your myspace era fantasies.',
  wallpaper: 'a desktop wallpaper. your screen deserves this.',
  sticker: 'a sticker. put it somewhere it will annoy someone.',
};

// ---------- read prizes.txt ----------
function parse(txt) {
  return txt.split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => {
    const [kind, name, file, rare] = l.split('|').map(s => s.trim());
    return { kind: (kind || '').toLowerCase(), name, file: safeFile(file), rare: /^rare$/i.test(rare || '') };
  }).filter(p => KINDS[p.kind] && p.name && p.file);
}

// ---------- sound: off until you turn it on ----------
let AC = null, soundOn = store.get('sound', false);
function blip(type) {
  if (!soundOn) return;
  try {
    AC = AC || new AudioContext(); const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    const n = { coin: [988, 1319, .12, 'square'], key: [660, 660, .05, 'square'], whirr: [110, 90, .9, 'sawtooth'], thunk: [140, 60, .18, 'triangle'],
      prize: [523, 1047, .35, 'square'], stuck: [220, 180, .3, 'square'], nope: [200, 150, .2, 'square'] }[type] || [440, 440, .05, 'square'];
    o.type = n[3]; o.frequency.setValueAtTime(n[0], t); o.frequency.exponentialRampToValueAtTime(n[1], t + n[2]);
    g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.0001, t + n[2]);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + n[2] + .02);
  } catch {}
}
function paintSound() { const b = $('soundBtn'); b.textContent = soundOn ? '🔊 sound on' : '🔇 sound off'; b.setAttribute('aria-pressed', soundOn); }

// ---------- the machine's moods (a tiny state machine) ----------
// idle → (coin) → credit → (slot or surprise) → vending → (maybe stuck → shake) → ready → (grab) → prize card → idle/credit
const M = { state: 'idle', credit: 0, entry: '', stock: {}, all: [], dropped: null, stuck: 0 };
const LED = {
  idle: () => 'INSERT COIN',
  credit: () => M.entry ? `SLOT ${M.entry}_` : `CREDIT ${M.credit}<br>PICK A SLOT`,
  vending: () => 'VENDING...',
  stuck: () => 'IT\'S STUCK 😐<br>SHAKE ME',
  ready: () => 'GRAB IT ↓',
};
function set(state, msg) { M.state = state; led(msg || LED[state]()); $('tray').disabled = state !== 'ready'; $('coinslot').classList.toggle('hot', state === 'idle' && coins() > 0); }
function led(html, blink) { const l = $('led'); l.innerHTML = html; l.classList.remove('blink'); if (blink) { void l.offsetWidth; l.classList.add('blink'); } }
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600); }

// ---------- stocking ----------
function weightOf(p) { return p.rare ? 1 : 3; }
function restock() {
  const pool = [...M.all], picked = [];
  while (picked.length < 12 && pool.length) {
    const total = pool.reduce((s, p) => s + weightOf(p), 0); let r = Math.random() * total, i = 0;
    while ((r -= weightOf(pool[i])) > 0) i++;
    picked.push(pool.splice(i, 1)[0]);
  }
  M.stock = {}; picked.sort(() => Math.random() - .5).forEach((p, i) => { M.stock[ROWS[Math.floor(i / 3)] + COLS[i % 3]] = p; });
  drawSlots();
}
function pic(p, cls = '') {
  const c = p.kind === 'wallpaper' ? 'wall' : p.kind;
  return `<img class="${c} ${cls}" src="${esc(p.file)}" alt="${esc(p.name)}" loading="lazy" decoding="async">`;
}
function drawSlots() {
  $('slots').innerHTML = ROWS.flatMap(r => COLS.map(c => {
    const code = r + c, p = M.stock[code];
    return `<div class="slot ${p ? '' : 'sold'}" data-code="${code}">
      <div class="item ${p?.rare ? 'rare' : ''}">${p ? pic(p) : ''}</div><div class="coil"></div><div class="tag">${code}</div></div>`;
  })).join('');
}
const left = () => Object.values(M.stock).filter(Boolean).length;

// ---------- coins ----------
function today() { return new Date().toISOString().slice(0, 10); }
function coins() { return store.get('coins', 0); }
function setCoins(n) { store.set('coins', n); drawCoins(); }
function drawCoins() {
  const n = coins(), box = $('coins');
  box.innerHTML = n ? Array.from({ length: n }, (_, i) => `<button class="coin" data-i="${i}" aria-label="coin ${i + 1}: insert it"><i></i></button>`).join('')
    : '<p class="hint">your purse is empty 💸</p>';
  $('coinslot').classList.toggle('hot', M.state === 'idle' && n > 0);
}
function insert() {
  if (M.state === 'vending' || M.state === 'stuck' || M.state === 'ready') { toast('one thing at a time, babe'); return; }
  if (coins() < 1) { blip('nope'); led('NO COINS<br>CHECK UNDER ME', true); return; }
  setCoins(coins() - 1); M.credit++; blip('coin'); M.entry = ''; set('credit');
}

// drag a coin into the slot (tap / Enter works too)
let drag = null;
$('coins').addEventListener('pointerdown', e => {
  const c = e.target.closest('.coin'); if (!c) return;
  e.preventDefault(); const r = c.getBoundingClientRect();
  drag = { el: c, ox: e.clientX - r.left, oy: e.clientY - r.top, sx: e.clientX, sy: e.clientY, moved: false };
  c.setPointerCapture(e.pointerId);
});
$('coins').addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
  drag.moved = true; drag.el.classList.add('dragging');
  drag.el.style.left = e.clientX - drag.ox + 'px'; drag.el.style.top = e.clientY - drag.oy + 'px';
  const s = $('coinslot').getBoundingClientRect(), over = e.clientX > s.left - 20 && e.clientX < s.right + 20 && e.clientY > s.top - 20 && e.clientY < s.bottom + 20;
  $('coinslot').classList.toggle('hot', over);
});
$('coins').addEventListener('pointerup', e => {
  if (!drag) return; const d = drag; drag = null;
  const s = $('coinslot').getBoundingClientRect(), over = e.clientX > s.left - 20 && e.clientX < s.right + 20 && e.clientY > s.top - 20 && e.clientY < s.bottom + 20;
  if (!d.moved || over) { d.el.classList.add('spent'); setTimeout(insert, reduced ? 0 : 200); }
  else { d.el.classList.remove('dragging'); d.el.style.left = d.el.style.top = ''; $('coinslot').classList.toggle('hot', M.state === 'idle'); }
});
$('coins').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.coin')) { e.preventDefault(); insert(); } });
$('coinslot').onclick = insert;

// ---------- under the machine ----------
const UNDER = ['a gum wrapper. gross.', 'a ticket stub from 2003', 'byte\'s hairball 🤢', 'a single acrylic nail 💅', 'dust bunnies. so many.', 'a burned CD that says "MIX 4 U"', 'lint shaped like a heart ♡'];
let underCount = 0;
$('under').onclick = () => {
  underCount++;
  if (coins() >= 5) { toast('ur purse is full, go spend something'); return; }
  if (underCount % 3 === 0 || Math.random() < .35) { setCoins(coins() + 1); blip('coin'); toast('you found a coin! ✦'); }
  else toast('you found ' + pick(UNDER));
};

// ---------- keypad ----------
$('keypad').addEventListener('click', e => {
  const k = e.target.closest('button')?.dataset.k; if (!k) return; blip('key');
  if (M.state !== 'credit') { led(M.state === 'idle' ? 'INSERT COIN<br>FIRST, BESTIE' : LED[M.state](), true); return; }
  if (k === 'clr') { M.entry = ''; set('credit'); return; }
  if (ROWS.includes(k)) M.entry = k;
  else if (M.entry.length === 1 && COLS.includes(k)) { const code = M.entry + k; M.entry = ''; vend(code); return; }
  else { led('LETTER<br>THEN NUMBER', true); return; }
  set('credit');
});
$('surprise').onclick = () => {
  blip('key');
  if (M.state !== 'credit') { led(M.state === 'idle' ? 'INSERT COIN<br>FIRST, BESTIE' : LED[M.state](), true); return; }
  const codes = Object.keys(M.stock).filter(c => M.stock[c]); if (!codes.length) return;
  const weighted = codes.flatMap(c => Array(weightOf(M.stock[c])).fill(c)); vend(pick(weighted));
};

// ---------- vending ----------
async function vend(code) {
  const p = M.stock[code];
  if (!p) { blip('nope'); led(`${code}<br>SOLD OUT`, true); await wait(1100); set('credit'); return; }
  M.credit--; set('vending');
  const slot = document.querySelector(`.slot[data-code="${code}"]`), item = slot.querySelector('.item');
  slot.classList.add('spin'); blip('whirr'); await wait(900);
  // rare goodies like to cling on. shake the machine to free them.
  if (p.rare && Math.random() < .6) {
    slot.classList.remove('spin'); blip('stuck'); M.stuck = 3; M.pending = { code, p, slot, item }; set('stuck', LED.stuck()); return;
  }
  drop(code, p, slot, item);
}
async function drop(code, p, slot, item) {
  slot.classList.remove('spin'); item.classList.add('fall'); await wait(800);
  item.classList.add('gone'); M.stock[code] = null; slot.classList.add('sold'); blip('thunk');
  $('drop').innerHTML = pic(p, 'bounce'); M.dropped = p; set('ready');
}
$('machine').addEventListener('click', e => {
  if (M.state !== 'stuck' || e.target.closest('button')) return;
  const m = $('machine'); m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake'); blip('thunk');
  if (--M.stuck <= 0) { const q = M.pending; M.pending = null; drop(q.code, q.p, q.slot, q.item); }
  else led(`SHAKE ${M.stuck}<br>MORE TIME${M.stuck > 1 ? 'S' : ''}`, true);
});

// ---------- grab it ----------
$('tray').onclick = () => {
  if (M.state !== 'ready' || !M.dropped) return;
  const p = M.dropped; M.dropped = null; $('drop').innerHTML = '';
  const stash = store.get('stash', []); if (!stash.includes(p.file)) { stash.push(p.file); store.set('stash', stash); }
  drawStash(); show(p, true);
  set(M.credit > 0 ? 'credit' : 'idle');
  if (!left()) { toast('SOLD OUT! restocking... ✦'); setTimeout(restock, 1200); }
};
function show(p, fresh) {
  $('prizeRare').hidden = !p.rare;
  $('prizePic').innerHTML = pic(p, p.kind === 'blinkie' ? 'blinkie' : '');
  $('prizeKind').textContent = KINDS[p.kind];
  $('prizeName').textContent = p.name;
  $('prizeBlurb').textContent = BLURB[p.kind];
  const dl = $('prizeDl'); dl.href = p.file; dl.setAttribute('download', p.file.split('/').pop());
  $('prize').showModal();
  if (fresh) { blip('prize'); if (p.rare) sparkle(); }
}
$('prizeAgain').onclick = () => $('prize').close();
$('prize').addEventListener('click', e => { if (e.target === $('prize')) $('prize').close(); });
function sparkle() {
  if (reduced) return;
  for (let i = 0; i < 18; i++) {
    const s = document.createElement('span'); s.className = 'spark'; s.textContent = pick(['✦', '✧', '★', '♡']);
    s.style.left = innerWidth / 2 + 'px'; s.style.top = innerHeight / 2 + 'px';
    const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 160;
    s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
    document.body.append(s); setTimeout(() => s.remove(), 1000);
  }
}

// ---------- stash ----------
function drawStash() {
  const got = store.get('stash', []), mine = M.all.filter(p => got.includes(p.file));
  $('stashCount').textContent = `${mine.length}/${M.all.length}`;
  $('stash').innerHTML = mine.length ? mine.map(p => `<button data-f="${esc(p.file)}" aria-label="open ${esc(p.name)}">${pic(p)}</button>`).join('')
    : '<p class="empty">nothing yet. go spend a coin ✦</p>';
  if (mine.length === M.all.length && M.all.length) $('stashCount').textContent += ' · YOU GOT THEM ALL 👑';
}
$('stash').addEventListener('click', e => { const f = e.target.closest('button')?.dataset.f, p = M.all.find(x => x.file === f); if (p) show(p, false); });

// ---------- start ----------
$('soundBtn').onclick = () => { soundOn = !soundOn; store.set('sound', soundOn); paintSound(); if (soundOn) blip('coin'); };
paintSound();
fetch('prizes.txt', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(txt => {
  M.all = parse(txt);
  if (store.get('day', '') !== today()) { store.set('day', today()); setCoins(Math.max(coins(), 3)); } // 3 fresh coins a day
  drawCoins(); restock(); drawStash(); set('idle');
}).catch(() => led('OUT OF ORDER<br>TRY LATER'));
