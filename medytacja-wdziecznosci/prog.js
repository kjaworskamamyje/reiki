/* Medytacja wdzięczności / Gratitude Meditation — browser prototype (level 0: no sensor). */
(function () {
  'use strict';

  const C = window.PROG_CONTENT;
  const S = C.shared;
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  // Dev only: ?speed=20 runs the clock 20x faster for testing. Ignored outside localhost.
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const SPEED = isLocal ? Math.max(1, Math.min(60, Number(params.get('speed')) || 1)) : 1;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ───────────── Language (shared with the main site's "lang" key) ───────────── */
  function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  let lang = params.get('lang') || safeGet('lang') || 'pl';
  if (!C[lang]) lang = 'pl';
  let L = C[lang];
  function t(key, vars) {
    let s = L.ui[key] != null ? L.ui[key] : key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  const num1 = (x) => (lang === 'pl' ? x.toFixed(1).replace('.', ',') : x.toFixed(1));
  const fmtPace = num1;
  const locale = () => (lang === 'pl' ? 'pl-PL' : 'en-GB');
  function plural(n) {
    if (lang !== 'pl') return n === 1 ? t('sessions1') : t('sessionsN');
    if (n === 1) return t('sessions1');
    const d = n % 10, h = n % 100;
    return (d >= 2 && d <= 4 && !(h >= 12 && h <= 14)) ? t('sessionsN') : t('sessions5');
  }

  function applyTexts() {
    document.documentElement.lang = lang;
    document.title = t('pageTitle');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('.app-name').forEach((el) => { el.textContent = L.appName; });
    $('screen-session').setAttribute('aria-label', t('sessionAria'));
    $('time-left').setAttribute('aria-label', t('timeLeft'));
    $('ctl-slower').setAttribute('aria-label', t('slowerAria'));
    $('ctl-faster').setAttribute('aria-label', t('fasterAria'));
    $('crisis-directory').href = S.crisisDirectoryUrl;
  }
  function switchLang() {
    lang = lang === 'pl' ? 'en' : 'pl';
    L = C[lang];
    try { localStorage.setItem('lang', lang); } catch (e) { /* ignore */ }
    if (params.has('lang')) { params.set('lang', lang); history.replaceState(null, '', '?' + params.toString()); }
    applyTexts();
    renderCrisis();
    if (current === 'screen-home') goHome();
  }
  document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', switchLang));

  /* ───────────── Storage ───────────── */
  const KEY = 'prog.v1';
  function defaults() {
    return {
      safetyAck: false, region: null,
      pace: S.pace.default, paceSource: 'default', calibration: null,
      prefs: { length: 5, voice: true, captions: true, sound: true, eyes: false },
      sessions: []
    };
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && typeof s === 'object') return Object.assign(defaults(), s);
    } catch (e) { /* ignore */ }
    return defaults();
  }
  let store = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* blocked */ } }

  const clampPace = (p) => Math.round(Math.min(S.pace.max, Math.max(S.pace.min, p)) * 2) / 2;
  const voiceOn = () => L.voiceReady && store.prefs.voice;

  /* ───────────── Screens ───────────── */
  let current = null;
  function show(id) {
    document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.id !== id; });
    current = id;
    document.body.classList.toggle('in-session', id === 'screen-session');
    const h = document.querySelector('#' + id + ' h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }

  /* ───────────── Safety ───────────── */
  function guessRegion() {
    if (lang === 'pl') return 'PL';
    const langs = navigator.languages || [navigator.language || 'en-US'];
    for (const l of langs) {
      const m = /-([A-Z]{2})$/i.exec(l);
      if (m && S.crisis[m[1].toUpperCase()]) return m[1].toUpperCase();
    }
    return 'DEFAULT';
  }
  function renderCrisis() {
    const region = store.region || guessRegion();
    $('region-select').value = region;
    const list = $('crisis-list');
    list.innerHTML = '';
    (S.crisis[region] || S.crisis.DEFAULT).forEach(([name, n]) => {
      const li = document.createElement('li');
      const a = document.createElement('span'); a.textContent = name;
      const b = document.createElement('strong'); b.textContent = n;
      li.append(a, b); list.append(li);
    });
  }
  $('region-select').addEventListener('change', (e) => { store.region = e.target.value; save(); renderCrisis(); });
  $('safety-ok').addEventListener('click', () => {
    store.safetyAck = true;
    if (!store.region) store.region = $('region-select').value;
    save(); goHome();
  });

  /* ───────────── Home ───────────── */
  function goHome() {
    const p = store.prefs;
    $('len-' + p.length).checked = true;
    $('opt-voice').disabled = !L.voiceReady;
    $('opt-voice').checked = voiceOn();
    $('voice-soon').hidden = L.voiceReady;
    $('opt-captions').checked = p.captions;
    $('opt-sound').checked = p.sound;
    $('opt-eyes').checked = p.eyes;
    $('eyes-hint').hidden = !p.eyes;
    $('pace-line').innerHTML = t('paceLine', { pace: fmtPace(store.pace) });
    $('pace-source').textContent = store.paceSource === 'calibrated' ? t('paceCalibrated')
      : store.paceSource === 'adjusted' ? t('paceAdjusted') : t('paceDefault');
    show('screen-home');
  }
  function readPrefs() {
    store.prefs = {
      length: $('len-10').checked ? 10 : 5,
      voice: L.voiceReady ? $('opt-voice').checked : store.prefs.voice,
      captions: $('opt-captions').checked,
      sound: $('opt-sound').checked,
      eyes: $('opt-eyes').checked
    };
    save();
  }
  ['len-5', 'len-10', 'opt-voice', 'opt-captions', 'opt-sound'].forEach((id) => $(id).addEventListener('change', readPrefs));
  $('opt-eyes').addEventListener('change', () => {
    if ($('opt-eyes').checked) { $('opt-sound').checked = true; if (L.voiceReady) $('opt-voice').checked = true; }
    $('eyes-hint').hidden = !$('opt-eyes').checked;
    readPrefs();
  });
  $('btn-safety').addEventListener('click', () => { renderCrisis(); show('screen-safety'); });
  $('btn-begin').addEventListener('click', () => {
    readPrefs(); unlockAudio();
    preloadVoice(S.schedule[store.prefs.length].map(([, id]) => id));
    openCheck('in');
  });
  $('btn-calibrate').addEventListener('click', () => {
    readPrefs(); $('calib-intro').hidden = false; $('calib-result').hidden = true; show('screen-calib');
  });
  $('btn-practice').addEventListener('click', openPractice);

  /* ───────────── Check-in / check-out ───────────── */
  let checkMode = 'in';
  let pending = null; // session record being built
  function openCheck(mode) {
    checkMode = mode;
    $('check-eyebrow').textContent = mode === 'in' ? t('checkIn') : t('checkOut');
    $('check-title').textContent = mode === 'in' ? t('checkInTitle') : t('checkOutTitle');
    $('checkout-extra').hidden = mode === 'in';
    if (mode === 'in') { $('sl-tension').value = 5; $('sl-space').value = 5; }
    $('pfb-ok').checked = true;
    $('intention').value = '';
    syncSliders();
    show('screen-check');
  }
  function syncSliders() {
    $('sl-tension-val').textContent = $('sl-tension').value;
    $('sl-space-val').textContent = $('sl-space').value;
  }
  $('sl-tension').addEventListener('input', syncSliders);
  $('sl-space').addEventListener('input', syncSliders);
  const readCheck = () => ({ tension: Number($('sl-tension').value), space: Number($('sl-space').value) });

  $('check-continue').addEventListener('click', () => finishCheck(true));
  $('check-skip').addEventListener('click', () => finishCheck(false));
  function finishCheck(answered) {
    if (checkMode === 'in') {
      pending = {
        date: new Date().toISOString(), lengthMin: store.prefs.length, pace: store.pace, lang,
        pre: answered ? readCheck() : null, post: null, completed: false, elapsedSec: 0
      };
      startPractice();
      return;
    }
    if (answered) {
      pending.post = readCheck();
      const fb = document.querySelector('input[name=pacefb]:checked').value;
      pending.paceFeedback = fb;
      if (fb !== 'ok') {
        store.pace = clampPace(store.pace + (fb === 'slower' ? -S.pace.step : S.pace.step));
        store.paceSource = 'adjusted';
      }
      const intent = $('intention').value.trim();
      if (intent) pending.intention = intent;
    }
    store.sessions.push(pending);
    save();
    showEnd(pending);
    pending = null;
  }

  function showEnd(rec) {
    $('end-title').textContent = rec.completed ? L.endText[rec.lengthMin] : t('endEarly');
    $('end-sub').textContent = rec.completed ? t('endSub') : t('endSubEarly');
    show('screen-end');
  }
  $('end-home').addEventListener('click', goHome);
  $('end-practice').addEventListener('click', openPractice);

  /* ───────────── Audio: breath sound, chime, recorded voice ───────────── */
  let ac = null, master = null, breathGain = null, breathFilter = null, droneGain = null, voiceGain = null;
  function unlockAudio() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);

      // Breath sound: soft filtered noise that rises on the in-breath.
      const len = ac.sampleRate * 2;
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
      const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      breathFilter = ac.createBiquadFilter(); breathFilter.type = 'lowpass'; breathFilter.frequency.value = 300; breathFilter.Q.value = 0.7;
      breathGain = ac.createGain(); breathGain.gain.value = 0;
      src.connect(breathFilter); breathFilter.connect(breathGain); breathGain.connect(master);
      src.start();

      // Very quiet warm drone underneath.
      droneGain = ac.createGain(); droneGain.gain.value = 0; droneGain.connect(master);
      [110, 164.8, 220.5].forEach((f, i) => {
        const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        const g = ac.createGain(); g.gain.value = [0.5, 0.3, 0.15][i];
        o.connect(g); g.connect(droneGain); o.start();
      });

      voiceGain = ac.createGain(); voiceGain.gain.value = 1; voiceGain.connect(master);
    }
    if (ac.state === 'suspended') ac.resume();
  }
  function setMaster(on) { if (ac) master.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, 0.4); }
  function chime() {
    if (!ac || !store.prefs.sound) return;
    const tm = ac.currentTime;
    [[587.3, 0.07], [880, 0.03]].forEach(([f, a]) => {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const g = ac.createGain(); g.gain.setValueAtTime(0, tm);
      g.gain.linearRampToValueAtTime(a, tm + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, tm + 3.5);
      o.connect(g); g.connect(ac.destination); o.start(tm); o.stop(tm + 3.6);
    });
  }

  // Recorded voice: medytacja-wdziecznosci/audio/<lang>/<id>.mp3, decoded ahead of time.
  // A missing file is skipped silently: the caption still shows.
  const voiceBuffers = {}; // key -> Promise<AudioBuffer|null>
  let voiceSrc = null, voiceToken = 0;
  function preloadVoice(ids) {
    if (!voiceOn() || !ac) return;
    ids.forEach((id) => {
      const key = lang + '/' + id;
      if (voiceBuffers[key]) return;
      voiceBuffers[key] = fetch('audio/' + key + '.mp3')
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
        .then((ab) => new Promise((res, rej) => ac.decodeAudioData(ab, res, rej)))
        .catch(() => null); // not recorded yet: the caption still shows
    });
  }
  function speak(id) {
    if (!voiceOn() || !ac) return;
    const pr = voiceBuffers[lang + '/' + id];
    if (!pr) return;
    const token = ++voiceToken;
    const asked = performance.now();
    pr.then((b) => {
      // Play only if this is still the latest prompt and it arrived within 4 s.
      if (!b || token !== voiceToken || performance.now() - asked > 4000 || !engine || !engine.running || engine.paused) return;
      hush();
      voiceSrc = ac.createBufferSource(); voiceSrc.buffer = b;
      voiceSrc.connect(voiceGain); voiceSrc.start();
    });
  }
  function hush() { if (voiceSrc) { try { voiceSrc.stop(); } catch (e) { /* already stopped */ } voiceSrc = null; } }

  /* ───────────── Wake lock ───────────── */
  let wakeLock = null;
  async function keepAwake(on) {
    try {
      if (on && 'wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
      if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
    } catch (e) { /* not available */ }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && engine && engine.running && !wakeLock) keepAwake(true);
  });

  /* ───────────── Session engine ───────────── */
  // One engine drives both the practice session and calibration.
  let engine = null;

  function startPractice() {
    const len = store.prefs.length;
    let start = 0;
    const phases = S.phases[len].map(([id, sec]) => {
      const seg = { id, sec, start, name: L.phaseNames[id] };
      start += sec; return seg;
    });
    engine = newEngine('practice');
    engine.phases = phases;
    engine.total = start;
    engine.prompts = S.schedule[len].map(([tt, id]) => ({ t: tt, id, text: L.prompts[id] }));
    preloadVoice(engine.prompts.map((p) => p.id));
    beginEngine();
  }

  function startCalibration() {
    unlockAudio();
    const cal = S.calibration;
    const n = cal.paces.length;
    let tt = 0;
    const segs = [];
    cal.paces.forEach((p, i) => {
      segs.push({ id: 'block', name: t('calibBlock', { pace: fmtPace(p), n: i + 1, total: n }), pace: p, start: tt, sec: cal.blockSec, idx: i });
      tt += cal.blockSec;
      segs.push({ id: 'rest', name: t('calibRest', { n: i + 1, total: n }), start: tt, sec: cal.restSec, idx: i });
      tt += cal.restSec;
    });
    engine = newEngine('calib');
    engine.phases = segs;
    engine.total = tt;
    engine.prompts = [{ t: 0, id: 'calib-1', text: L.prompts['calib-1'] }];
    engine.ratings = new Array(n).fill(null);
    preloadVoice(['calib-1', 'calib-rate']);
    beginEngine();
  }

  function newEngine(mode) {
    return {
      mode, running: false, paused: false, elapsed: 0, total: 0, phases: [], prompts: [],
      promptIdx: -1, phaseIdx: -1, cyclePos: 0, v: 0, inhaling: true,
      pacerAmp: 0, pace: store.pace, lastNow: 0, captionTimer: null, warm: 0
    };
  }

  function beginEngine() {
    $('caption').textContent = '';
    $('caption').classList.remove('fade');
    $('rating').hidden = true;
    $('ctl-pause').textContent = t('pause');
    $('screen-session').classList.remove('light');
    document.body.classList.toggle('eyes-closed', store.prefs.eyes);
    $('caption').hidden = !store.prefs.captions;
    show('screen-session');
    resizeCanvas();
    engine.running = true;
    engine.lastNow = performance.now();
    setMaster(true);
    keepAwake(true);
    nudgeControls();
    if (!tickTimer) tickTimer = setInterval(tick, 100);
    requestAnimationFrame(frame);
  }

  function stopEngine() {
    engine.running = false;
    setMaster(false);
    hush();
    keepAwake(false);
    clearTimeout(engine.captionTimer);
  }

  function phaseAt(e, tt) {
    for (let i = e.phases.length - 1; i >= 0; i--) if (tt >= e.phases[i].start) return i;
    return 0;
  }

  let tickTimer = null;
  function tick() {
    const e = engine;
    if (!e || !e.running) return;
    const now = performance.now();
    let dt = (now - e.lastNow) / 1000;
    e.lastNow = now;
    if (e.paused) return;
    dt *= SPEED;

    // Calibration: hold at the end of a rest until the rating is given.
    const prev = e.phases[phaseAt(e, e.elapsed)];
    if (e.mode === 'calib' && prev.id === 'rest' && e.ratings[prev.idx] == null &&
        e.elapsed + dt >= prev.start + prev.sec) {
      e.elapsed = prev.start + prev.sec - 0.001;
    } else {
      e.elapsed += dt;
    }
    if (e.elapsed >= e.total) { e.elapsed = e.total; finishEngine(true); return; }

    const pi = phaseAt(e, e.elapsed);
    if (pi !== e.phaseIdx) {
      const first = e.phaseIdx === -1;
      e.phaseIdx = pi;
      onPhase(e.phases[pi], first);
    }
    const ph = e.phases[pi];
    const inPhase = e.elapsed - ph.start;

    // Target pace and pacer amplitude
    let target = 6, ampTarget = 0.08;
    if (e.mode === 'practice') {
      if (ph.id === 'settle') {
        const r = Math.min(1, inPhase / S.pace.rampSeconds);
        target = S.pace.rampFrom + (store.pace - S.pace.rampFrom) * r;
        ampTarget = 1;
      } else if (ph.id === 'open' || ph.id === 'gratitude') {
        target = store.pace * 0.85; ampTarget = 0.18;
      }
    } else if (ph.id === 'block') { target = ph.pace; ampTarget = 1; }
    e.pace = target;
    e.pacerAmp += (ampTarget - e.pacerAmp) * Math.min(1, dt / 3);
    e.warm += ((ph.id === 'gratitude' ? 1 : 0) - e.warm) * Math.min(1, dt / 6);

    // Breath oscillator: cycle position advances at the current pace.
    e.cyclePos += dt * e.pace / 60;
    const wasInhaling = e.inhaling;
    const p = e.cyclePos % 1;
    const ir = S.pace.inhaleRatio;
    if (p < ir) { e.inhaling = true; e.v = (1 - Math.cos(Math.PI * p / ir)) / 2; }
    else { e.inhaling = false; e.v = (1 + Math.cos(Math.PI * (p - ir) / (1 - ir))) / 2; }
    if (wasInhaling && !e.inhaling && e.pacerAmp > 0.5 && navigator.vibrate && store.prefs.eyes) navigator.vibrate(30);

    if (ac && breathGain) {
      const soundOn = store.prefs.sound ? 1 : 0;
      breathGain.gain.setTargetAtTime((0.015 + 0.11 * e.v) * e.pacerAmp * soundOn, ac.currentTime, 0.08);
      breathFilter.frequency.setTargetAtTime(260 + 700 * e.v, ac.currentTime, 0.08);
      droneGain.gain.setTargetAtTime(0.012 * soundOn, ac.currentTime, 1.5);
    }

    for (let i = e.prompts.length - 1; i >= 0; i--) {
      if (e.elapsed >= e.prompts[i].t) {
        if (i > e.promptIdx) { e.promptIdx = i; showPrompt(e.prompts[i].text, e.prompts[i].id); }
        break;
      }
    }

    const left = Math.max(0, Math.ceil(e.total - e.elapsed));
    $('time-left').textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
    $('breath-cue').textContent = e.pacerAmp > 0.5 ? (e.inhaling ? t('breatheIn') : t('breatheOut')) : '';
    const showPaceCtl = e.mode === 'practice' && ph.id === 'settle';
    $('ctl-slower').hidden = !showPaceCtl;
    $('ctl-faster').hidden = !showPaceCtl;
    $('ctl-slower').disabled = store.pace <= S.pace.min;
    $('ctl-faster').disabled = store.pace >= S.pace.max;

    const light = e.mode === 'practice' && ph.id === 'return' && inPhase / ph.sec > 0.45;
    $('screen-session').classList.toggle('light', light);
  }

  function onPhase(ph, first) {
    $('phase-name').textContent = ph.name;
    if (!first && (engine.mode === 'practice' || ph.id === 'block')) chime();
    if (engine.mode === 'calib') {
      if (ph.id === 'rest') showRating(ph.idx);
      else { $('rating').hidden = true; if (ph.idx > 0) showPrompt(t('nextPace', { pace: fmtPace(ph.pace) })); }
    }
  }

  function showPrompt(text, id) {
    const cap = $('caption');
    cap.classList.remove('fade');
    cap.textContent = text;
    cap.classList.toggle('long', text.length > 160);
    clearTimeout(engine.captionTimer);
    engine.captionTimer = setTimeout(() => cap.classList.add('fade'), 16000 / SPEED);
    if (id) speak(id);
  }

  function finishEngine(completed) {
    const e = engine;
    if (!e || !e.running) return;
    stopEngine();
    if (completed) chime();
    if (e.mode === 'practice') {
      pending.completed = completed;
      pending.elapsedSec = Math.round(e.elapsed);
      if (completed) setTimeout(() => openCheck('out'), 1200);
      else openGrounding();
    } else if (completed) finishCalibration(e.ratings);
    else goHome();
  }

  $('ctl-end').addEventListener('click', () => finishEngine(false));
  $('ctl-pause').addEventListener('click', () => {
    if (!engine) return;
    engine.paused = !engine.paused;
    $('ctl-pause').textContent = engine.paused ? t('resume') : t('pause');
    setMaster(!engine.paused);
    if (engine.paused) hush();
  });
  function changePace(d) {
    store.pace = clampPace(store.pace + d);
    store.paceSource = 'adjusted';
    save();
    showPrompt(t('paceSet', { pace: fmtPace(store.pace) }));
  }
  $('ctl-slower').addEventListener('click', () => changePace(-S.pace.step));
  $('ctl-faster').addEventListener('click', () => changePace(S.pace.step));

  // Controls fade when idle and come back on any input. Nothing is ever penalised.
  let idleTimer = null;
  function nudgeControls() {
    $('session-controls').classList.remove('idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => $('session-controls').classList.add('idle'), 4000);
  }
  ['pointermove', 'pointerdown', 'keydown', 'touchstart'].forEach((ev) =>
    window.addEventListener(ev, () => { if (current === 'screen-session') nudgeControls(); }, { passive: true }));
  window.addEventListener('keydown', (ev) => {
    if (current === 'screen-session' && ev.key === 'Escape') finishEngine(false);
  });

  /* ───────────── Grounding ───────────── */
  function openGrounding() {
    const ol = $('ground-list'); ol.innerHTML = '';
    L.grounding.forEach((x) => { const li = document.createElement('li'); li.textContent = x; ol.append(li); });
    show('screen-grounding');
  }
  $('ground-continue').addEventListener('click', () => openCheck('out'));
  $('ground-help').addEventListener('click', () => { renderCrisis(); show('screen-safety'); });

  /* ───────────── Calibration ───────────── */
  $('calib-start').addEventListener('click', startCalibration);
  $('calib-back').addEventListener('click', goHome);
  $('calib-done').addEventListener('click', goHome);

  function showRating(idx) {
    const paces = S.calibration.paces;
    const labels = L.ui.rateLabels;
    $('rating-q').textContent = L.prompts['calib-rate'] + ' (' + fmtPace(paces[idx]) + ' ' + t('paceShort') + ')';
    const box = $('rating-btns'); box.innerHTML = '';
    box.setAttribute('aria-label', L.prompts['calib-rate']);
    for (let r = 1; r <= 5; r++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = r;
      if (labels[r - 1]) { const s = document.createElement('small'); s.textContent = labels[r - 1]; b.append(s); }
      b.setAttribute('aria-label', r + ' / 5' + (labels[r - 1] ? ', ' + labels[r - 1] : ''));
      b.addEventListener('click', () => {
        engine.ratings[idx] = r;
        box.querySelectorAll('button').forEach((x) => x.classList.toggle('sel', x === b));
      });
      box.append(b);
    }
    $('rating').hidden = false;
    speak('calib-rate');
    box.querySelector('button').focus({ preventScroll: true });
  }

  function finishCalibration(ratings) {
    const paces = S.calibration.paces;
    let best = 0;
    ratings.forEach((r, i) => { if ((r || 0) > (ratings[best] || 0)) best = i; }); // ties keep the faster pace
    store.pace = paces[best];
    store.paceSource = 'calibrated';
    store.calibration = { date: new Date().toISOString(), ratings: paces.map((p, i) => ({ pace: p, rating: ratings[i] })) };
    save();
    $('calib-result-line').innerHTML = t('calibResult', { pace: fmtPace(store.pace) });
    const tb = $('calib-table'); tb.innerHTML = '';
    paces.forEach((p, i) => {
      const tr = document.createElement('tr');
      if (i === best) tr.className = 'chosen';
      const a = document.createElement('td'); a.textContent = fmtPace(p) + (i === best ? ' ' + t('yourPace') : '');
      const b = document.createElement('td'); b.textContent = ratings[i] || '–';
      tr.append(a, b); tb.append(tr);
    });
    $('calib-intro').hidden = true;
    $('calib-result').hidden = false;
    show('screen-calib');
  }

  /* ───────────── Visuals ───────────── */
  const cv = $('field');
  const ctx = cv.getContext('2d');
  let W = 0, H = 0;
  function resizeCanvas() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', () => { if (current === 'screen-session') resizeCanvas(); });

  const lerp = (a, b, k) => a + (b - a) * k;
  const mixA = (c1, c2, k) => c1.map((v, i) => lerp(v, c2[i], k));
  const rgb = (c) => 'rgb(' + c.map(Math.round).join(',') + ')';
  const NIGHT = [31, 27, 23], DUSK = [52, 43, 34], OPEN = [70, 60, 45], WARM = [86, 62, 44], DAY = [250, 247, 242];

  function frame(now) {
    const e = engine;
    if (!e || current !== 'screen-session') return;
    draw(e, now / 1000);
    if (e.running) requestAnimationFrame(frame);
  }

  function draw(e, time) {
    const ph = e.phases[Math.max(0, e.phaseIdx)];
    const inPhase = e.elapsed - ph.start;
    const m = Math.min(W, H);
    const cx = W / 2, cy = H / 2 - Math.min(40, H * 0.04);

    let open = 0, day = 0, layers = 0;
    if (e.mode === 'practice') {
      const settle = e.phases.find((x) => x.id === 'settle');
      const settleT = Math.max(0, Math.min(settle.sec, e.elapsed - settle.start));
      layers = e.elapsed >= settle.start ? Math.min(6, 1 + settleT / 60 * (6 / Math.max(3, settle.sec / 60))) : 0;
      if (ph.id === 'open') open = Math.min(1, inPhase / 20);
      if (ph.id === 'gratitude') open = 1;
      if (ph.id === 'return') { open = 1; day = Math.min(1, inPhase / (ph.sec * 0.7)); }
    } else {
      layers = 2 + (ph.idx || 0) * 0.8;
    }
    if (reducedMotion.matches) layers = 0;
    const warm = e.warm * (1 - day);

    const bgIn = rgb(mixA(mixA(mixA(DUSK, OPEN, open), WARM, warm), DAY, day));
    const bgOut = rgb(mixA(NIGHT, DAY, day));
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(W, H) * 0.6);
    g.addColorStop(0, bgIn); g.addColorStop(1, bgOut);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    const dim = store.prefs.eyes ? 0.35 : 1;
    const v = e.v * e.pacerAmp + (1 - e.pacerAmp) * (0.5 + 0.5 * Math.sin(time * 0.6)) * 0.3;

    // Layers: soft rings of overlapping circles, added gradually during Settle.
    if (layers > 0) {
      ctx.save();
      ctx.translate(cx, cy);
      const full = Math.floor(layers);
      for (let l = 1; l <= Math.ceil(layers); l++) {
        const fadeIn = l <= full ? 1 : layers - full;
        const R = m * (0.1 + l * 0.055) * (1 + open * 1.4) * (0.92 + 0.12 * v);
        const petals = 6 + (l % 2) * 6;
        const rot = (reducedMotion.matches ? 0 : time * 0.012 * (l % 2 ? 1 : -1)) + l * 0.2;
        const alpha = (0.16 - open * 0.07) * fadeIn * dim * (1 - day * 0.8);
        ctx.lineWidth = 1 + open * 2.5;
        const k = l / 6;
        ctx.strokeStyle = 'rgba(' + Math.round(lerp(184, 140, k)) + ',' + Math.round(lerp(154, 170, k)) + ',' + Math.round(lerp(94, 130, k)) + ',' + alpha.toFixed(3) + ')';
        for (let i = 0; i < petals; i++) {
          const a = rot + (i / petals) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5, R * 0.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Core light = the pacer; it grows warmer and wider during Gratitude.
    const r = m * (0.06 + 0.11 * v) * (1 + open * 0.3 + warm * 0.35);
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.4);
    const fade = 1 - day * 0.6;
    core.addColorStop(0, 'rgba(255, 244, 222,' + (0.85 * dim * fade).toFixed(3) + ')');
    core.addColorStop(0.35, 'rgba(' + Math.round(lerp(230, 240, warm)) + ',' + Math.round(lerp(200, 170, warm)) + ',' + Math.round(lerp(140, 120, warm)) + ',' + (0.45 * dim * fade).toFixed(3) + ')');
    core.addColorStop(1, 'rgba(184, 154, 94, 0)');
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(cx, cy, r * 2.4, 0, Math.PI * 2); ctx.fill();
  }

  /* ───────────── Practice screen ───────────── */
  const dayKey = (d) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  function openPractice() {
    const s = store.sessions;
    const now = new Date();
    const daysWithin = (n) => {
      const from = new Date(now); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - (n - 1));
      return new Set(s.filter((x) => new Date(x.date) >= from).map((x) => dayKey(new Date(x.date)))).size;
    };
    const paired = s.filter((x) => x.pre && x.post).slice(-10);
    const avgDrop = paired.length ? paired.reduce((a, x) => a + (x.pre.tension - x.post.tension), 0) / paired.length : null;

    const stats = $('stats'); stats.innerHTML = '';
    const stat = (big, small, lbl) => {
      const d = document.createElement('div'); d.className = 'stat';
      const n = document.createElement('div'); n.className = 'num'; n.textContent = big;
      if (small) { const sm = document.createElement('span'); sm.className = 'muted small'; sm.textContent = small; n.append(sm); }
      const l = document.createElement('div'); l.className = 'lbl'; l.textContent = lbl;
      d.append(n, l); stats.append(d);
    };
    stat(String(daysWithin(7)), ' / 7', t('statWeek'));
    stat(String(daysWithin(28)), ' / 28', t('statMonth'));
    stat(avgDrop == null ? '–' : (avgDrop >= 0 ? '−' : '+') + num1(Math.abs(avgDrop)), '',
      avgDrop == null ? t('statChangeEmpty') : t('statChange', { n: paired.length }));

    renderChart(s);
    show('screen-practice');
  }
  $('practice-home').addEventListener('click', goHome);
  $('practice-clear').addEventListener('click', () => {
    if (!window.confirm(t('clearConfirm'))) return;
    const keepSafety = store.safetyAck, region = store.region;
    store = defaults(); store.safetyAck = keepSafety; store.region = region;
    save(); openPractice();
  });

  function weekStart(d) {
    const x = new Date(d); x.setHours(0, 0, 0, 0);
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); // Monday
    return x;
  }
  function renderChart(sessions) {
    const box = $('chart'); box.innerHTML = '';
    const weeks = [];
    const thisWeek = weekStart(new Date());
    for (let i = 7; i >= 0; i--) { const w = new Date(thisWeek); w.setDate(w.getDate() - i * 7); weeks.push({ start: w, vals: [] }); }
    sessions.forEach((x) => {
      if (!x.pre) return;
      const ws = weekStart(new Date(x.date)).getTime();
      const w = weeks.find((k) => k.start.getTime() === ws);
      if (w) w.vals.push(x.pre.tension);
    });
    const pts = weeks.map((w, i) => ({ i, start: w.start, n: w.vals.length, avg: w.vals.length ? w.vals.reduce((a, b) => a + b, 0) / w.vals.length : null }));
    const withData = pts.filter((p) => p.avg != null);
    if (withData.length < 2) {
      const p = document.createElement('p'); p.className = 'empty'; p.textContent = t('chartEmpty'); box.append(p);
      return;
    }
    const VW = 600, VH = 220, Lm = 34, Rm = 14, Tm = 14, Bm = 30;
    const x = (i) => Lm + (i / 7) * (VW - Lm - Rm);
    const y = (v) => Tm + (1 - v / 10) * (VH - Tm - Bm);
    const fmt = (d) => d.toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
    const tip = (p) => t('weekOf', { date: fmt(p.start) }) + ': ' + num1(p.avg) + ' (' + p.n + ' ' + plural(p.n) + ')';
    let svg = '<svg viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="' + t('chartAria') + '">';
    [0, 5, 10].forEach((gv) => {
      svg += '<line x1="' + Lm + '" x2="' + (VW - Rm) + '" y1="' + y(gv) + '" y2="' + y(gv) + '" stroke="#E0D8CF" stroke-width="1"/>';
      svg += '<text x="' + (Lm - 8) + '" y="' + (y(gv) + 4) + '" text-anchor="end" font-size="11" fill="#6B6560">' + gv + '</text>';
    });
    pts.forEach((p) => { if (p.i % 2 === 1 || p.i === 7) svg += '<text x="' + x(p.i) + '" y="' + (VH - 8) + '" text-anchor="middle" font-size="11" fill="#6B6560">' + fmt(p.start) + '</text>'; });
    let d = '', pen = false;
    pts.forEach((p) => { if (p.avg == null) { pen = false; return; } d += (pen ? 'L' : 'M') + x(p.i).toFixed(1) + ' ' + y(p.avg).toFixed(1); pen = true; });
    svg += '<path d="' + d + '" fill="none" stroke="#5C7A62" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
    withData.forEach((p) => {
      svg += '<circle cx="' + x(p.i) + '" cy="' + y(p.avg) + '" r="4.5" fill="#5C7A62" stroke="#FFFDF9" stroke-width="2"/>';
      svg += '<circle class="hit" data-i="' + p.i + '" cx="' + x(p.i) + '" cy="' + y(p.avg) + '" r="16" fill="transparent" tabindex="0" aria-label="' + tip(p) + '"/>';
    });
    svg += '</svg>';
    box.innerHTML = svg;
    const tipEl = document.createElement('div'); tipEl.className = 'chart-tip'; tipEl.hidden = true; box.append(tipEl);
    const svgEl = box.querySelector('svg');
    const showTip = (el) => {
      const p = pts[Number(el.dataset.i)];
      const sc = svgEl.getBoundingClientRect().width / VW;
      tipEl.textContent = tip(p);
      tipEl.style.left = (x(p.i) * sc) + 'px'; tipEl.style.top = (y(p.avg) * sc) + 'px'; tipEl.hidden = false;
    };
    box.querySelectorAll('.hit').forEach((el) => {
      el.addEventListener('pointerenter', () => showTip(el));
      el.addEventListener('focus', () => showTip(el));
      el.addEventListener('pointerleave', () => { tipEl.hidden = true; });
      el.addEventListener('blur', () => { tipEl.hidden = true; });
    });
  }

  /* ───────────── Start ───────────── */
  applyTexts();
  renderCrisis();
  if (store.safetyAck) goHome(); else show('screen-safety');
})();
