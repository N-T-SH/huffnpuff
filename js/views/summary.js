// Huff n Puff — post-workout celebration & reflection.
import * as store from '../store.js';
import * as stats from '../stats.js';
import { getEx } from '../exercises.js';
import { ClayPlayer } from '../clay.js';
import { esc, icon, $, $$, mmss, num, fmtW, confetti, look, toast, units } from '../ui.js';
import { go } from '../app.js';
import { nextChanges, undoProgress } from '../workouts.js';
import { workoutVote, setWorkoutVote } from '../taste.js';
import { makeShareCard, shareImage, siteURL } from '../sharecard.js';
import { trackEvent } from '../analytics.js';
import { characterFor, CAST_BY_ID } from '../cast.js';

let fresh = [];
export function setFresh(b) { fresh = b || []; }

const CHEERS = {
  pip: 'Sweatband soaked. Proud of you!', bruno: 'Hnnngh! That was heavy. Respect.', jolene: 'You were totally radical out there!',
  dee: 'That set was a certified banger!', fern: 'Breathe it in. You earned this calm.',
  merlin: 'Your core is now legend.', bao: 'Chef’s kiss. Now go eat something good.',
};

// whoever did the final move takes the bow
function starOf(s) {
  if (s.star && CAST_BY_ID[s.star]) return CAST_BY_ID[s.star];
  const last = [...s.entries].reverse().map((e) => getEx(e.ex)).find(Boolean);
  return last ? characterFor(last) : CAST_BY_ID.pip;
}

// progressive overload: what this session did to the workout's level
function progCard(s) {
  const p = s.prog;
  if (!p) return '';
  const ch = nextChanges(s.workoutId);
  const [e, title, sub] = p.held ? ['🫶', 'Holding steady', 'Same level next time — it’ll feel more doable']
    : p.note === 'up' ? ['📈', `Level ${p.to}!`, ch.length ? `Next time: ${ch.join(', ')}` : 'A little harder next time']
    : p.note === 'light' ? ['🌿', 'Lighter week done', 'Back to building next week']
    : p.note === 'eased' ? ['🫶', 'Eased back a notch', 'It’ll feel more doable next time']
    : ['📈', 'Progress banked', 'Finish it again next week to level up'];
  return `<div class="card mt row gap" id="progCard"><span style="font-size:30px">${e}</span><div class="grow"><b>${title}</b><div class="muted small">${sub}</div></div></div>`;
}

const MOODS = [['😵', 'Brutal'], ['😮‍💨', 'Hard'], ['🙂', 'Good'], ['😄', 'Great'], ['🤩', 'Amazing']];
let clay = null;

export function prLabel(p) {
  const ex = getEx(p.ex);
  const v = p.type === 'weight' ? `${fmtW(p.value)} heaviest` : p.type === 'e1rm' ? `${fmtW(p.value)} est. 1RM` : p.type === 'reps' ? `${p.value} reps` : `${mmss(p.value)} hold`;
  return `<div class="li" style="box-shadow:none;background:var(--card2)"><span style="font-size:24px">🏅</span><div class="li-main"><div class="li-title">${esc(ex?.name || p.ex)}</div><div class="li-sub">New record · ${v}</div></div></div>`;
}

export const view = {
  immersive: true,
  title: 'Workout complete',
  render([id]) {
    const s = stats.sessions().find((x) => x.id === id);
    if (!s) return `<div class="view no-nav"><div class="empty"><h3>Session not found</h3><a class="btn primary mt" href="#/">Home</a></div></div>`;
    const sets = s.entries.reduce((a, e) => a + e.sets.length, 0);
    const vol = stats.sessionVolume(s);
    const reps = stats.sessionReps(s);
    const streak = stats.dayStreak();
    const week = stats.weekSummary();
    const goal = store.settings().weeklyGoal || 3;
    const star = starOf(s);
    return `<div class="summary fs">
      <div class="clay-stage p-canvas" id="cel"></div>
      <div class="sum-top"><div class="sum-title glass"><h1 class="graffiti">${s.early ? 'Good effort!' : 'Workout complete!'}</h1><p class="muted small bold">${esc(s.name)} · ${new Date(s.start).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</p></div></div>
      <div class="speech pop sum-cheer" style="--tail-x:28px"><span class="who">${star.emoji} ${esc(star.name)}</span>${esc(CHEERS[star.id] || 'Amazing work!')}</div>
      <div class="sum-scroll" id="sumScroll">
        <div class="sum-spacer"></div>
        <div class="sum-sheet">
          <div class="stats3">
            <div class="stat"><div class="e">⏱️</div><div class="v">${mmss(s.duration)}</div><div class="l">Time</div></div>
            <div class="stat"><div class="e">🔥</div><div class="v">${num(s.calories)}</div><div class="l">kcal (est.)</div></div>
            <div class="stat"><div class="e">${vol ? '🏋️' : '🔁'}</div><div class="v">${vol ? num(Math.round(vol)) : reps || sets}</div><div class="l">${vol ? units() + ' lifted' : reps ? 'Reps' : 'Intervals'}</div></div>
          </div>
          <div class="card mt row gap"><span style="font-size:30px">🔥</span><div class="grow"><b>${streak}-day streak</b><div class="muted small">${week.days}/${goal} days this week${week.days >= goal ? ' — weekly goal smashed! 🎯' : ''}</div></div></div>
          ${progCard(s)}
          ${s.prs?.length ? `<div class="section"><div class="section-h"><h2>Personal records</h2></div><div class="list">${s.prs.map(prLabel).join('')}</div></div>` : ''}
          ${fresh.length ? `<div class="section"><div class="section-h"><h2>Badges unlocked</h2></div><div class="badges">${fresh.map((b) => `<div class="badge"><div class="medal">${b.icon}</div>${esc(b.name)}</div>`).join('')}</div></div>` : ''}
          <div class="section card">
            <h3 class="center">How did that feel?</h3>
            <div class="rating mt" id="rate">${MOODS.map(([e, l], i) => `<button data-r="${i + 1}" class="${s.rating === i + 1 ? 'on' : ''}" aria-label="${l}" title="${l}">${e}</button>`).join('')}</div>
            ${!s.workoutId?.startsWith('ex:') ? (() => { const wv = workoutVote(s.workoutId); return `<div class="row gap-s mt" style="justify-content:center" id="wkVote"><button class="chip ${wv > 0 ? 'on' : ''}" data-wv="1">👍 More like this</button><button class="chip ${wv < 0 ? 'on' : ''}" data-wv="-1">👎 Less often</button></div>`; })() : ''}
            <textarea class="input mt" id="notes" placeholder="Notes for future you (optional)">${esc(s.notes || '')}</textarea>
          </div>
          <div class="row gap mt">
            <button class="btn grow" id="share">${icon('share')} Share</button>
            <button class="btn primary grow" id="done">Done</button>
          </div>
        </div>
      </div>
    </div>`;
  },
  mount(root, [id]) {
    const s = stats.sessions().find((x) => x.id === id);
    if (!s) return;
    clay = new ClayPlayer($('#cel', root), getEx('celebrate'), { look: look(), charId: starOf(s).id, safe: { top: 0.12, bottom: 0.46 }, noStill: true, maxDpr: 2.5 });
    clay.play();
    setTimeout(() => confetti(), 200);
    const badge = fresh[0];
    if (badge) setTimeout(() => toast(`Badge unlocked: ${badge.name}`, { icon: badge.icon }), 900);
    $$('#rate button', root).forEach((b) => (b.onclick = () => {
      $$('#rate button', root).forEach((x) => x.classList.toggle('on', x === b));
      store.updateSession(id, { rating: +b.dataset.r });
      // too much? hold the level instead of stepping up
      if (+b.dataset.r === 1 && s.prog?.note === 'up' && !s.prog.held) {
        undoProgress(s.workoutId).then((done) => {
          if (!done) return;
          s.prog = { ...s.prog, held: true };
          store.updateSession(id, { prog: s.prog });
          $('#progCard', root)?.replaceWith(Object.assign(document.createElement('div'), { innerHTML: progCard(s) }).firstElementChild);
          toast('Got it — this workout stays at its level for now', { icon: '🫶' });
        });
      }
    }));
    $$('#wkVote button', root).forEach((b) => (b.onclick = async () => {
      const nv = await setWorkoutVote(s.workoutId, +b.dataset.wv);
      $$('#wkVote button', root).forEach((x) => x.classList.toggle('on', +x.dataset.wv === nv));
      toast(nv > 0 ? 'We’ll plan more sessions like this' : nv < 0 ? 'We’ll plan this one less often' : 'Preference cleared', { icon: nv > 0 ? '👍' : nv < 0 ? '👎' : '↩️', ms: 1800 });
    }));
    $('#notes', root).onchange = (e) => store.updateSession(id, { notes: e.target.value });
    $('#done', root).onclick = () => { store.updateSession(id, { notes: $('#notes', root).value }); fresh = []; go('/', { replace: true }); };
    // share a picture of the workout (the star of it, the numbers, the link)
    $('#share', root).onclick = async (e) => {
      const btn = e.currentTarget;
      const label = btn.innerHTML;
      btn.disabled = true; btn.innerHTML = 'Making your card…';
      const text = `I just finished “${s.name}” with Huff n Puff 💪 ${Math.round(s.duration / 60)} min, ~${s.calories} kcal${s.prs?.length ? `, ${s.prs.length} new PR${s.prs.length > 1 ? 's' : ''}` : ''}! Join me: ${siteURL()}`;
      try {
        const blob = await makeShareCard(s, { charId: 'me', streak: stats.dayStreak() });
        const how = await shareImage(blob, { text });
        trackEvent('share-card');
        if (how === 'downloaded') toast('Card saved, and the message copied', { icon: '📸' });
      } catch { /* cancelled */ }
      btn.disabled = false; btn.innerHTML = label;
    };
    return () => { clay?.destroy(); clay = null; };
  },
};
