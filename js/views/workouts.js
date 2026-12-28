// Huff n Puff — workout catalogue and workout detail.
import * as store from '../store.js';
import { allWorkouts, getWorkout, estimateMinutes, workoutMuscles, equipmentFor, canDo, workoutExercises, fitsMe, suitScore, kitNow, placedPlan, warmupFor, cooldownFor, swapMove, resetSwaps, zoneOf, ZONES } from '../workouts.js';
import { pickSwap, afterSwapToast } from '../swap.js';
import { workoutVote, setWorkoutVote } from '../taste.js';
import { encodeWorkout } from './shared.js';
import { siteURL } from '../sharecard.js';
import { trackEvent } from '../analytics.js';
import { getEx, EQUIPMENT, MUSCLES } from '../exercises.js';
import { esc, icon, thumb, $, $$, toast, confirmDialog, sheet, stepper, bindSteppers, haptic, hydrateThumbs } from '../ui.js';
import { bodyMap } from '../charts.js';
import { workoutCard } from './home.js';
import { go, back } from '../app.js';
import * as stats from '../stats.js';

const FILTERS = [
  ['foryou', '✨ For you'], ['all', 'All'], ['gym', '🏢 Gym'], ['quick', '⚡ ≤ 12 min'], ['Full body', 'Full body'], ['Upper body', 'Upper'], ['Lower body', 'Lower'],
  ['Core', 'Core'], ['Cardio', 'Cardio'], ['Mobility', 'Mobility'], ['mine', '🧩 Mine'], ['fav', '♥ Saved'],
];
let filter = 'foryou'; // the library opens on what suits you
let onlyMine = false;

function filtered() {
  const profile = store.get('profile') || {};
  const owned = kitNow(); // gym kit, or your home kit when you've switched to home
  const favs = new Set(store.get('favorites') || []);
  const list = allWorkouts().filter((w) => {
    if (onlyMine && !canDo(w, owned)) return false;
    if (filter === 'foryou') return fitsMe(w, { ...profile, equipment: owned });
    if (filter === 'all') return true;
    if (filter === 'gym') return !!w.gym;
    if (filter === 'quick') return estimateMinutes(w) <= 12;
    if (filter === 'mine') return !w.builtin;
    if (filter === 'fav') return favs.has(w.id);
    return w.focus === filter;
  });
  if (filter === 'foryou') list.sort((a, b) => suitScore(b, profile) - suitScore(a, profile));
  return list;
}

export const listView = {
  tab: 'workouts',
  title: 'Workouts',
  keepScroll: true,
  render(_p, query = {}) {
    if (query.f && FILTERS.some(([k]) => k === query.f)) filter = query.f;
    const list = filtered();
    return `<div class="view">
      <div class="topbar"><h1>Workouts</h1><a class="btn small primary" href="#/build">${icon('plus')} Build</a></div>
      <div class="chips" id="wf">${FILTERS.map(([k, l]) => `<button class="chip ${filter === k ? 'on' : ''}" data-f="${k}">${l}</button>`).join('')}</div>
      <label class="row gap mb small bold"><span class="switch"><input type="checkbox" id="onlyMine" ${onlyMine ? 'checked' : ''}><span></span></span>Only show what my equipment allows</label>
      ${list.length ? `<div class="wk-grid">${list.map((w) => workoutCard(w)).join('')}</div>` : `<div class="empty"><div class="clay-stage">${thumb('meditate')}</div><h3>Nothing here yet</h3><p class="muted small mt">${filter === 'mine' ? 'Build your own routine with the button above.' : filter === 'fav' ? 'Tap ♥ on any workout to save it here.' : 'Try another filter.'}</p></div>`}
    </div>`;
  },
  mount(root) {
    $$('#wf .chip', root).forEach((b) => (b.onclick = () => { filter = b.dataset.f; go('/workouts', { replace: true }); }));
    $('#onlyMine', root).onchange = (e) => { onlyMine = e.target.checked; go('/workouts', { replace: true }); };
    const on = $('#wf .chip.on', root);
    on?.scrollIntoView({ inline: 'center', block: 'nearest' });
  },
};

/* ---------- detail ---------- */
// the warm-up moves, listed ahead of the workout when the toggle is on
function warmSection(warm, on) {
  if (!on) return '';
  return `<div class="muted tiny bold mb" style="letter-spacing:.08em">WARM-UP</div><div class="list warm-list">${warm.map((x) => {
    const ex = getEx(x.ex);
    return ex ? `<a class="li" href="#/exercise/${ex.id}"><div class="li-thumb">${thumb(ex.id)}</div><div class="li-main"><div class="li-title">${esc(ex.name)}</div><div class="li-sub">${x.dur}s · easy</div></div>${icon('chev', 'chev')}</a>` : '';
  }).join('')}</div><div class="muted tiny bold mt mb" style="letter-spacing:.08em">WORKOUT</div>`;
}

// the cool-down stretches, listed after the workout when the toggle is on
function coolSection(cool, on) {
  if (!on) return '';
  return `<div class="muted tiny bold mt mb" style="letter-spacing:.08em">COOL-DOWN</div><div class="list warm-list">${cool.map((x) => {
    const ex = getEx(x.ex);
    return ex ? `<a class="li" href="#/exercise/${ex.id}"><div class="li-thumb">${thumb(ex.id)}</div><div class="li-main"><div class="li-title">${esc(ex.name)}</div><div class="li-sub">${x.dur}s · slow and easy</div></div>${icon('chev', 'chev')}</a>` : '';
  }).join('')}</div>`;
}
// about how long a warm-up / cool-down takes, gaps included
const extraMin = (list) => Math.max(1, Math.round((list.reduce((n, x) => n + x.dur, 0) + (list.length - 1) * (store.settings().moveRest ?? 10)) / 60));

// gym sessions read as a walk around the gym: a small heading each time you move to another area
function movesByArea(w, items) {
  if (!w.gym) return items.map((it) => itemLine(w, it)).join('');
  let prev = null;
  return items.map((it) => {
    const z = zoneOf(getEx(it.ex)) || prev;
    const head = z && z !== prev ? `<div class="area-h muted tiny bold">${esc(ZONES[z].toUpperCase())}</div>` : '';
    prev = z;
    return head + itemLine(w, it);
  }).join('');
}

function itemLine(w, it) {
  const ex = getEx(it.ex);
  if (!ex) return '';
  let meta;
  if (w.mode === 'circuit') meta = `${it.work || w.work}s`;
  else if (it.time || (ex.type === 'time' && !it.reps)) {
    // long cardio blocks read as minutes ("5 min"), short holds as seconds ("3 × 45s")
    const sec = it.time || ex.time;
    const d = sec >= 120 && sec % 60 === 0 ? `${sec / 60} min` : `${sec}s`;
    meta = it.sets > 1 ? `${it.sets} × ${d}` : d;
  } else meta = `${it.sets} × ${it.reps} reps${ex.perSide ? ' / side' : ''}`;
  // tap the row to read about the move; the swap button trades it for a stand-in
  const swap = it._i != null ? `<button class="icon-btn swap-btn" data-swap="${it._i}" data-ex="${ex.id}" aria-label="Swap ${esc(ex.name)}">${icon('swap')}</button>` : icon('chev', 'chev');
  return `<a class="li" href="#/exercise/${ex.id}"><div class="li-thumb">${thumb(ex.id)}</div><div class="li-main"><div class="li-title">${esc(ex.name)}</div><div class="li-sub">${meta} · ${esc(ex.machine || ex.primary.map((m) => MUSCLES[m]).join(', '))}</div></div>${swap}</a>`;
}

export const detailView = {
  tab: 'workouts',
  title: ([id]) => getWorkout(id)?.name || 'Workout',
  render([id]) {
    const w = getWorkout(id);
    if (!w) return `<div class="view"><div class="topbar"><button class="icon-btn" data-back>${icon('back')}</button><h2>Not found</h2></div><p class="muted">This workout doesn’t exist anymore.</p></div>`;
    const favs = new Set(store.get('favorites') || []);
    const eq = equipmentFor(w);
    const times = stats.sessions().filter((s) => s.workoutId === w.id);
    const last = times.at(-1);
    const items = w.mode === 'circuit' ? w.items : w.items;
    const fakeEx = { primary: workoutMuscles(w), secondary: [] };
    const warm = warmupFor(w);
    const cool = cooldownFor(w);
    const extras = w.focus !== 'Mobility';
    return `<div class="view">
      <div class="topbar"><button class="icon-btn" data-back aria-label="Back">${icon('back')}</button><span class="grow"></span>
        <button class="icon-btn" id="shareW" aria-label="Share this workout">${icon('share')}</button>
        <button class="icon-btn${favs.has(w.id) ? ' on' : ''}" id="fav" aria-label="Save">${icon(favs.has(w.id) ? 'heartFill' : 'heart')}</button>
        <button class="icon-btn" id="more" aria-label="More">${icon('edit')}</button></div>
      <div class="clay-stage">${thumb(w.items[0]?.ex)}</div>
      <div class="mt row gap"><div class="emoji-badge" style="background:${w.color}">${w.emoji}</div><div class="grow"><h1 style="font-size:26px">${esc(w.name)}</h1><div class="muted small bold">${esc(w.focus || '')}${w.level ? ' · ' + esc(w.level[0].toUpperCase() + w.level.slice(1)) : ''}</div></div></div>
      ${w.desc ? `<p class="muted mt">${esc(w.desc)}</p>` : ''}
      <div class="row wrap gap-s mt">
        <span class="pill p">${icon('clock')} ${estimateMinutes(w)} min</span>
        <span class="pill v">${icon('list')} ${w.items.length} moves</span>
        <span class="pill t">${w.mode === 'circuit' ? `${icon('repeat')} ${w.rounds} round${w.rounds > 1 ? 's' : ''}` : `${icon('dumbbell')} Sets & reps`}</span>
        ${eq.length ? eq.map((q) => `<span class="pill y">${esc(EQUIPMENT[q])}</span>`).join('') : '<span class="pill y">No equipment</span>'}
        ${workoutVote(w.id) ? `<span class="pill ${workoutVote(w.id) > 0 ? 't' : 'p'}">${workoutVote(w.id) > 0 ? '👍 More like this' : '👎 Less often'}</span>` : ''}
      </div>
      ${last ? `<div class="card tight mt row gap"><span style="font-size:24px">📅</span><div class="grow small"><b>Done ${times.length}×</b><div class="muted">Last: ${new Date(last.start).toLocaleDateString()} · ${Math.round(last.duration / 60)} min</div></div><a class="link" href="#/session/${last.id}">View</a></div>` : ''}
      ${w.mode === 'circuit' ? `<div class="card mt"><h3>Today’s tweak</h3><p class="muted small">Applies to this session. Rest is set in You → Training.</p>
        <div class="set-logger">
          <div><div class="lbl">Work</div>${stepper('work', w.work, { step: 5, min: 10, max: 300, unit: 's', label: 'Work seconds' })}</div>
          <div><div class="lbl">Rounds</div>${stepper('rounds', w.rounds, { step: 1, min: 1, max: 10, label: 'Rounds' })}</div>
        </div></div>` : ''}
      ${extras ? `<div class="extras mt">
        <label class="card tight extra"><div class="row between"><span class="extra-e">🔥</span><span class="switch"><input type="checkbox" id="warm" ${store.settings().warmup ? 'checked' : ''}><span></span></span></div>
          <b>Warm-up</b><div class="muted small">${warm.length} easy moves · ~${extraMin(warm)} min</div></label>
        <label class="card tight extra"><div class="row between"><span class="extra-e">🧊</span><span class="switch"><input type="checkbox" id="cool" ${store.settings().cooldown ? 'checked' : ''}><span></span></span></div>
          <b>Cool-down</b><div class="muted small">${cool.length} stretches · ~${extraMin(cool)} min</div></label>
      </div>` : ''}
      ${w.prog ? `<a class="card tight mt row gap" href="#/progress?tab=levels"><span style="font-size:24px">${w.prog.light ? '🌿' : '📈'}</span><div class="grow small"><b>${w.prog.light ? 'Lighter week' : w.prog.level ? `Level ${w.prog.level}` : 'Level 0'}</b><div class="muted">${w.prog.light ? 'Every 4th week eases off so you recover' : w.prog.changes.length ? w.prog.changes.join(' · ') : 'Finish it this week to start levelling up'}</div></div>${icon('chev', 'chev')}</a>` : ''}
      ${w.mine?.length ? `<div class="card tight mt row gap"><span style="font-size:24px">🔁</span><div class="grow small"><b>Your swaps</b><div class="muted">${w.mine.map(([a, b]) => `${esc(getEx(a)?.name || a)} → ${esc(getEx(b)?.name || b)}`).join(' · ')}</div></div><button class="link" id="unswap">Undo</button></div>` : ''}
      ${w.learned?.length ? `<div class="card tight mt row gap" style="align-items:flex-start"><span style="font-size:24px">🧠</span><div class="grow small"><b>Tailored to you</b>${w.learned.map((x) => `<div class="muted" style="margin-top:2px">${esc(getEx(x.from)?.name || x.from)} → ${esc(getEx(x.to)?.name || x.to)}${x.why ? ` · ${esc(x.why)}` : ''}</div>`).join('')}</div><a class="link" href="#/me/learned">Undo</a></div>` : ''}
      ${w.swaps?.length ? `<div class="card tight mt row gap"><span style="font-size:24px">🩹</span><div class="grow small"><b>Adapted for you</b><div class="muted">${w.swaps.map(([a, b]) => `${esc(getEx(a)?.name || a)} → ${esc(getEx(b)?.name || b)}`).join(' · ')}</div></div><a class="link" href="#/me">Change</a></div>` : ''}
      <div class="section"><div class="section-h"><h2>The moves</h2></div>
        <div id="warmList">${warmSection(warm, store.settings().warmup && w.focus !== 'Mobility')}</div>
        <div class="list">${movesByArea(w, items)}</div>
        <div id="coolList">${coolSection(cool, store.settings().cooldown && extras)}</div></div>
      <div class="section card"><h3 class="graffiti center">Muscles worked</h3>${bodyMap({}, { highlight: fakeEx })}</div>
      <div style="height:80px"></div>
      <div style="position:fixed;left:0;right:0;bottom:calc(var(--nav-h) + 22px + var(--safe-b));display:flex;justify-content:center;z-index:20;pointer-events:none">
        <button class="btn primary big" id="start" style="pointer-events:auto;width:min(528px,calc(100% - 32px))">${icon('play')} Start workout</button></div>
    </div>`;
  },
  mount(root, [id]) {
    const w = getWorkout(id);
    root.querySelector('[data-back]')?.addEventListener('click', () => back('/workouts'));
    if (!w) return;
    const tweak = {};
    bindSteppers(root, (k, v) => { tweak[k] = v; });
    $('#warm', root)?.addEventListener('change', (e) => {
      store.setSetting('warmup', e.target.checked);
      $('#warmList', root).innerHTML = warmSection(warmupFor(w), e.target.checked);
      hydrateThumbs($('#warmList', root));
    });
    $('#cool', root)?.addEventListener('change', (e) => {
      store.setSetting('cooldown', e.target.checked);
      $('#coolList', root).innerHTML = coolSection(cooldownFor(w), e.target.checked);
      hydrateThumbs($('#coolList', root));
    });
    // swap a move for a stand-in (it stays swapped in this workout until you undo it)
    root.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-swap]');
      if (!b) return;
      e.preventDefault(); e.stopPropagation();
      const pick = await pickSwap(b.dataset.ex, { used: w.items.map((it) => it.ex) });
      if (!pick) return;
      const res = await swapMove(w.id, +b.dataset.swap, pick);
      haptic();
      afterSwapToast(res, pick, () => {
        if (location.hash.startsWith('#/workout/')) go('/workout/' + encodeURIComponent(w.id), { replace: true });
      });
      go('/workout/' + encodeURIComponent(w.id), { replace: true });
    }, true);
    $('#unswap', root)?.addEventListener('click', async () => {
      await resetSwaps(w.id);
      toast('Back to the original moves', { icon: '↩️' });
      go('/workout/' + encodeURIComponent(w.id), { replace: true });
    });
    $('#start', root).onclick = () => {
      haptic();
      if ($('#warm', root)?.checked) tweak.warm = '1';
      if ($('#cool', root)?.checked) tweak.cool = '1';
      const qs = Object.keys(tweak).length ? '?' + new URLSearchParams(tweak).toString() : '';
      go('/play/' + encodeURIComponent(w.id) + qs);
    };
    // share the workout: built-in ones by name, your own ones with the whole workout in the link
    $('#shareW', root).onclick = async () => {
      const url = siteURL() + (w.builtin ? `#/workout/${encodeURIComponent(w.id)}` : `#/w/${encodeWorkout(w)}`);
      const text = `Try “${w.name}” with me on Huff n Puff 💪 (${estimateMinutes(w)} min)`;
      trackEvent('share-workout');
      try {
        if (navigator.share) await navigator.share({ title: w.name, text, url });
        else { await navigator.clipboard.writeText(`${text} ${url}`); toast('Link copied', { icon: '🔗' }); }
      } catch { /* cancelled */ }
    };
    $('#fav', root).onclick = async (e) => {
      const btn = e.currentTarget; // (currentTarget is gone once we've awaited)
      await store.toggleFavorite(w.id);
      const on = (store.get('favorites') || []).includes(w.id);
      btn.innerHTML = icon(on ? 'heartFill' : 'heart');
      btn.classList.toggle('on', on);
      toast(on ? 'Saved to your favourites' : 'Removed from favourites', { icon: on ? '💖' : '🤍' });
    };
    $('#more', root).onclick = () => {
      const wv = workoutVote(w.id);
      sheet(`<div class="dialog"><h3>${esc(w.name)}</h3><div class="list">
        ${!w.builtin ? `<button class="li" data-a="edit">${icon('edit')}<div class="li-main"><div class="li-title">Edit workout</div></div></button>` : ''}
        ${w.builtin ? `<button class="li" data-a="wlike"><span style="font-size:20px">👍</span><div class="li-main"><div class="li-title">${wv > 0 ? 'Stop favouring in my plan' : 'More like this in my plan'}</div></div></button>
        <button class="li" data-a="wless"><span style="font-size:20px">👎</span><div class="li-main"><div class="li-title">${wv < 0 ? 'Show normally in my plan' : 'Less often in my plan'}</div></div></button>` : ''}
        <button class="li" data-a="dup">${icon('copy')}<div class="li-main"><div class="li-title">${w.builtin ? 'Customise a copy' : 'Duplicate'}</div><div class="li-sub">Make it your own in the builder</div></div></button>
        <button class="li" data-a="plan">${icon('calendar')}<div class="li-main"><div class="li-title">Add to my weekly plan</div></div></button>
        ${!w.builtin ? `<button class="li" data-a="del" style="color:var(--danger)">${icon('trash')}<div class="li-main"><div class="li-title">Delete</div></div></button>` : ''}
      </div></div>`, {
        onMount(el, close) {
          $$('[data-a]', el).forEach((b) => (b.onclick = async () => {
            const a = b.dataset.a;
            await close();
            if (a === 'edit') go('/build/' + encodeURIComponent(w.id));
            if (a === 'wlike' || a === 'wless') {
              const nv = await setWorkoutVote(w.id, a === 'wlike' ? 1 : -1);
              toast(nv > 0 ? 'We’ll plan more sessions like this' : nv < 0 ? 'We’ll plan this one less often' : 'Preference cleared', { icon: nv > 0 ? '👍' : nv < 0 ? '👎' : '↩️', ms: 2000 });
              go('/workout/' + encodeURIComponent(w.id), { replace: true });
            }
            if (a === 'dup') go('/build/' + encodeURIComponent(w.id) + '?copy=1');
            if (a === 'plan') pickDay(w);
            if (a === 'del' && (await confirmDialog('Delete this workout?', 'Your history stays intact.', { ok: 'Delete', danger: true }))) {
              await store.deleteCustom(w.id);
              toast('Workout deleted', { icon: '🗑️' });
              go('/workouts', { replace: true });
            }
          }));
        },
      });
    };
  },
};

function pickDay(w) {
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const plan = store.get('plan') || {};
  const placed = placedPlan();
  sheet(`<div class="dialog"><h3>Which day?</h3><div class="list">${names.map((n, i) => {
    const cur = plan[i] ? getWorkout(placed[i] || plan[i]) : null;
    return `<button class="li" data-d="${i}"><div class="li-main"><div class="li-title">${n}</div><div class="li-sub">${cur ? 'Currently: ' + esc(cur.name) : 'Rest day'}</div></div></button>`;
  }).join('')}</div></div>`, {
    onMount(el, close) {
      $$('[data-d]', el).forEach((b) => (b.onclick = async () => {
        await store.set('plan', { ...plan, [b.dataset.d]: w.id });
        await close();
        toast(`${w.name} planned for ${names[b.dataset.d]}`, { icon: '📅' });
      }));
    },
  });
}

export { workoutExercises };
