// Huff n Puff — on-device personalisation. Everything learned lives in store.taste
// with a plain "because you…" reason and can be inspected or undone on #/me/learned.
import * as store from './store.js';
import { EX_BY_ID, getEx } from './exercises.js';
import { vote } from './feedback.js';

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const timesWord = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
const dayKey = (t) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const weekKey = (t) => {
  const d = new Date(t);
  const ws = store.settings().weekStart ?? 1;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() - ws + 7) % 7));
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/* ---------- state helpers ---------- */
export function getTaste() {
  const raw = store.get('taste') || {};
  const base = structuredClone(store.DEFAULT_TASTE);
  return {
    ...base,
    ...raw,
    banned: raw.banned || {},
    alwaysSwap: raw.alwaysSwap || {},
    dismissedSwaps: raw.dismissedSwaps || {},
    workoutVotes: raw.workoutVotes || {},
    ignoredWorkouts: raw.ignoredWorkouts || {},
    pace: { gym: [], home: [], ...(raw.pace || {}) },
  };
}

export function patchTaste(patch) {
  const next = { ...getTaste(), ...patch };
  return store.set('taste', next);
}

/* ---------- banned moves ("Never show me this") ---------- */
export const isBanned = (id) => Boolean(getTaste().banned?.[id]);

export function bannedSet() {
  const b = getTaste().banned || {};
  return new Set(Object.keys(b).filter((id) => EX_BY_ID[id]));
}

export async function banMove(id, why = 'Because you chose never to show this move') {
  if (!id || !EX_BY_ID[id]) return false;
  const t = getTaste();
  const banned = { ...t.banned, [id]: { why, at: Date.now() } };
  const alwaysSwap = { ...t.alwaysSwap };
  for (const [k, rule] of Object.entries(alwaysSwap)) {
    if (rule?.to === id) delete alwaysSwap[k];
  }
  await patchTaste({ banned, alwaysSwap });
  return true;
}

export async function unbanMove(id) {
  const t = getTaste();
  if (!t.banned?.[id]) return false;
  const banned = { ...t.banned };
  delete banned[id];
  await patchTaste({ banned });
  return true;
}

/* ---------- always-swaps & repeated-swap detection ---------- */
export const alwaysSwaps = () => getTaste().alwaysSwap || {};

export async function setAlwaysSwap(fromId, toId, why) {
  if (!fromId || !toId || fromId === toId || !EX_BY_ID[fromId] || !EX_BY_ID[toId]) return false;
  const t = getTaste();
  const alwaysSwap = { ...t.alwaysSwap };
  const dismissedSwaps = { ...t.dismissedSwaps };

  // resolve target chains so alwaysSwap stays 1-hop and cycle-free
  let target = toId;
  const seen = new Set([fromId, target]);
  while (alwaysSwap[target]?.to) {
    const next = alwaysSwap[target].to;
    if (seen.has(next)) break;
    seen.add(next);
    target = next;
  }
  if (target === fromId || !EX_BY_ID[target]) return false;

  for (const [k, rule] of Object.entries(alwaysSwap)) {
    if (rule?.to === fromId) {
      if (k === target) delete alwaysSwap[k];
      else alwaysSwap[k] = { ...rule, to: target };
    }
  }
  alwaysSwap[fromId] = {
    to: target,
    why: why || `Because you set ${getEx(fromId)?.name || fromId} → ${getEx(target)?.name || target}`,
    at: Date.now(),
  };
  delete dismissedSwaps[`${fromId}->${target}`];
  delete dismissedSwaps[`${fromId}->${toId}`];

  await patchTaste({ alwaysSwap, dismissedSwaps });

  // promote redundant per-workout swaps so undoing the global rule restores fromId cleanly
  const allSwaps = store.get('swaps') || {};
  let changed = false;
  const nextSwaps = {};
  for (const [wid, map] of Object.entries(allSwaps)) {
    const nextMap = {};
    for (const [idx, v] of Object.entries(map || {})) {
      if (v && typeof v === 'object' && v.from === fromId && (v.to === target || v.to === toId)) {
        changed = true;
        continue;
      }
      nextMap[idx] = v;
    }
    if (Object.keys(nextMap).length) nextSwaps[wid] = nextMap;
    else if (Object.keys(map || {}).length) changed = true;
  }
  if (changed) await store.set('swaps', nextSwaps);
  return true;
}

export async function removeAlwaysSwap(fromId) {
  const t = getTaste();
  const old = t.alwaysSwap?.[fromId];
  if (!old) return false;
  const alwaysSwap = { ...t.alwaysSwap };
  delete alwaysSwap[fromId];
  const dismissedSwaps = { ...t.dismissedSwaps, [`${fromId}->${old.to}`]: Date.now() };
  await patchTaste({ alwaysSwap, dismissedSwaps });
  return true;
}

export async function dismissSwapOffer(fromId, toId) {
  const t = getTaste();
  const dismissedSwaps = { ...t.dismissedSwaps, [`${fromId}->${toId}`]: Date.now() };
  await patchTaste({ dismissedSwaps });
}

export function repeatedSwapCandidates() {
  const all = store.get('swaps') || {};
  const t = getTaste();
  const byPair = {};
  for (const [wid, map] of Object.entries(all)) {
    for (const v of Object.values(map || {})) {
      if (!v || typeof v !== 'object' || !v.from || !v.to || v.from === v.to) continue;
      if (!EX_BY_ID[v.from] || !EX_BY_ID[v.to] || isBanned(v.to)) continue;
      const key = `${v.from}->${v.to}`;
      if (!byPair[key]) byPair[key] = { from: v.from, to: v.to, workouts: new Set() };
      byPair[key].workouts.add(wid);
    }
  }
  return Object.entries(byPair)
    .filter(([key, p]) => p.workouts.size >= 2 && t.alwaysSwap?.[p.from]?.to !== p.to && !t.dismissedSwaps?.[key])
    .map(([, p]) => ({ from: p.from, to: p.to, count: p.workouts.size, workouts: [...p.workouts] }))
    .sort((a, b) => b.count - a.count);
}

export function checkSwapOffer(fromId, toId) {
  if (!fromId || !toId) return null;
  return repeatedSwapCandidates().find((c) => c.from === fromId && c.to === toId) || null;
}

/* ---------- move affinity (thumbs + removals + skips) ---------- */
export function likedProfile() {
  const cats = new Set();
  const muscles = new Set();
  const fb = store.settings().moveFeedback || {};
  for (const [id, v] of Object.entries(fb)) {
    if (v <= 0) continue;
    const ex = EX_BY_ID[id];
    if (!ex) continue;
    cats.add(ex.cat);
    for (const m of ex.primary || []) muscles.add(m);
  }
  return { cats, muscles };
}

export function moveScore(id, prof = null) {
  if (isBanned(id)) return -100;
  const v = vote(id);
  let sc = v > 0 ? 5 : v < 0 ? -8 : 0;
  const st = (store.get('moveStats') || {})[id];
  if (st) {
    const neg = (st.skips || 0) + (st.removed || 0) * 2;
    const done = st.done || 0;
    if (neg > 0) sc -= Math.min(5.5, (neg / (neg + done + 1)) * 6);
  }
  if (v === 0 && prof) {
    const ex = EX_BY_ID[id];
    if (ex && ex.primary?.some((m) => prof.muscles.has(m))) {
      sc += prof.cats.has(ex.cat) ? 0.8 : 0.4;
    }
  }
  return sc;
}

export function easedMoves() {
  const all = store.get('moveStats') || {};
  return Object.entries(all)
    .filter(([id, r]) => {
      if (!EX_BY_ID[id] || isBanned(id) || vote(id) < 0) return false;
      const neg = (r.skips || 0) + (r.removed || 0) * 2;
      return neg >= 2 && neg > (r.done || 0);
    })
    .map(([id, r]) => {
      const skips = r.skips || 0;
      const removed = r.removed || 0;
      const done = r.done || 0;
      const neg = skips + removed * 2;
      let why;
      if (removed && skips) why = `Because you removed it ${timesWord(removed)} and skipped it ${timesWord(skips)}`;
      else if (removed) why = `Because you removed it ${timesWord(removed)}`;
      else why = `Because you skipped it ${timesWord(skips)}`;
      return { id, skips, removed, done, neg, why };
    })
    .sort((a, b) => b.neg - a.neg);
}

/* ---------- training-day habit learning ---------- */
export function fmtDays(days) {
  const ws = store.settings().weekStart ?? 1;
  const ordered = [...new Set(days)].sort((a, b) => ((a - ws + 7) % 7) - ((b - ws + 7) % 7));
  const names = ordered.map((d) => WEEKDAY_SHORT[d]);
  if (names.length <= 1) return names[0] || '';
  return `${names.slice(0, -1).join(', ')} & ${names.at(-1)}`;
}

export function detectHabitDays(now = Date.now()) {
  const plan = store.get('plan') || {};
  const curDays = Object.keys(plan).filter((d) => plan[d]).map(Number).sort((a, b) => a - b);
  if (curDays.length < 1 || curDays.length > 6) return null;

  const since = now - 28 * 864e5;
  const sessions = (store.get('sessions') || []).filter((s) => {
    if (!s.start || s.start < since || s.start > now) return false;
    return !(s.early && (s.duration || 0) < 120);
  });

  // deduplicate by local calendar day
  const byDay = new Map();
  for (const s of sessions) {
    const dk = dayKey(s.start);
    if (!byDay.has(dk) || s.start > byDay.get(dk)) byDay.set(dk, s.start);
  }
  const totalDays = byDay.size;
  if (totalDays < 5) return null;
  const weeks = new Set([...byDay.values()].map(weekKey));
  if (weeks.size < 2) return null;

  const counts = [0, 0, 0, 0, 0, 0, 0];
  const weighted = [0, 0, 0, 0, 0, 0, 0];
  const recentCut = now - 14 * 864e5;
  for (const ts of byDay.values()) {
    const dow = new Date(ts).getDay();
    counts[dow] += 1;
    weighted[dow] += ts >= recentCut ? 1.2 : 1.0;
  }
  for (const d of curDays) weighted[d] += 0.1;

  const to = [0, 1, 2, 3, 4, 5, 6]
    .sort((a, b) => weighted[b] - weighted[a] || counts[b] - counts[a] || a - b)
    .slice(0, curDays.length)
    .sort((a, b) => a - b);

  const added = to.filter((d) => !curDays.includes(d));
  const dropped = curDays.filter((d) => !to.includes(d));
  if (!added.length || !dropped.length) return null;

  const maxAdded = Math.max(...added.map((d) => counts[d]));
  const minDropped = Math.min(...dropped.map((d) => counts[d]));
  if (maxAdded < 2 || maxAdded < minDropped + 2) return null;

  const sig = to.join(',');
  if (getTaste().dismissedDays === sig) return null;

  return {
    from: curDays,
    to,
    sig,
    counts,
    totalDays,
    why: `Because you mostly trained on ${fmtDays(to)} over the last 4 weeks`,
  };
}

export const noteDaysLearned = (shift) => patchTaste({
  daysLearned: { from: shift.from, to: shift.to, why: shift.why, at: Date.now() },
});
export const clearDaysLearned = () => patchTaste({ daysLearned: null });
export const dismissHabitDays = (sig) => patchTaste({ dismissedDays: sig });
export const setDaysAuto = (on) => patchTaste({ daysOff: !on });

/* ---------- setup-time / pace calibration ---------- */
function fmtSetup(sec) {
  if (sec < 90) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const r = sec % 60;
  if (r >= 20 && r <= 40) return `${m}½ min`;
  if (r > 40) return `${m + 1} min`;
  return r === 0 ? `${m} min` : `${m} min ${r}s`;
}

export async function recordPaceSample(place, sec) {
  const k = place === 'gym' ? 'gym' : 'home';
  const t = getTaste();
  const list = [...(t.pace?.[k] || []), Math.round(sec)].slice(-8);
  await patchTaste({ pace: { ...t.pace, [k]: list } });
}

export function learnedSetupSec(place, defSec) {
  const t = getTaste();
  if (t.paceOff) return defSec;
  const arr = t.pace?.[place] || [];
  if (arr.length < 2) return defSec;
  const avg = Math.round((defSec + arr.reduce((a, b) => a + b, 0)) / (1 + arr.length));
  return Math.abs(avg - defSec) >= 20 ? avg : defSec;
}

export function paceInfo(defaults = { gym: 210, home: 60 }) {
  const t = getTaste();
  const one = (k) => {
    const arr = t.pace?.[k] || [];
    const def = defaults[k];
    const learned = learnedSetupSec(k, def);
    const active = !t.paceOff && arr.length >= 2 && learned !== def;
    const rawAvg = arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : def;
    const why = arr.length < 2
      ? (arr.length === 1 ? '1 workout logged so far — one more to calibrate' : `Using the default ${fmtSetup(def)} per move`)
      : active
        ? `Because your last ${arr.length} workouts averaged ${fmtSetup(rawAvg)} setup per move (default ${fmtSetup(def)})`
        : `Matches the default ${fmtSetup(def)} per move across ${arr.length} workouts`;
    return { samples: arr.length, learned, def, active, label: fmtSetup(learned), defLabel: fmtSetup(def), why };
  };
  return { gym: one('gym'), home: one('home'), paceOff: !!t.paceOff };
}

export const resetPace = () => patchTaste({ pace: { gym: [], home: [] }, paceSeeded: true });
export const setPaceAuto = (on) => patchTaste({ paceOff: !on });

/* ---------- session ratings, early quits & workout votes ---------- */
export const workoutVote = (id) => getTaste().workoutVotes?.[id]?.v || 0;

export async function setWorkoutVote(id, v, why) {
  if (!id) return 0;
  const t = getTaste();
  const workoutVotes = { ...t.workoutVotes };
  if (!v || workoutVotes[id]?.v === v) {
    delete workoutVotes[id];
    await patchTaste({ workoutVotes });
    return 0;
  }
  workoutVotes[id] = {
    v: v > 0 ? 1 : -1,
    why: why || (v > 0 ? 'Because you asked for more sessions like this' : 'Because you asked to see this less often'),
    at: Date.now(),
  };
  await patchTaste({ workoutVotes });
  return workoutVotes[id].v;
}

export async function ignoreWorkoutHistory(id) {
  if (!id) return;
  const t = getTaste();
  await patchTaste({ ignoredWorkouts: { ...t.ignoredWorkouts, [id]: Date.now() } });
}

export function workoutRatingSignal(id) {
  const t = getTaste();
  const after = t.ignoredWorkouts?.[id] || 0;
  const list = (store.get('sessions') || [])
    .filter((s) => s.workoutId === id && (s.start || 0) > after)
    .sort((a, b) => (a.start || 0) - (b.start || 0))
    .slice(-5);
  if (!list.length) return { score: 0, avgRating: null, ratedCount: 0, earlyQuits: 0, why: '' };

  const rated = list.filter((s) => s.rating >= 1 && s.rating <= 5);
  const ratedCount = rated.length;
  const avgRating = ratedCount ? rated.reduce((n, s) => n + s.rating, 0) / ratedCount : null;
  const ratingSc = avgRating != null ? clamp((avgRating - 3) * 0.8, -1.6, 1.6) : 0;
  const earlyQuits = list.filter((s) => s.early && (!s.rating || s.rating <= 2)).length;
  const quitSc = -Math.min(1.8, earlyQuits * 0.7);
  const score = ratingSc + quitSc;

  const bits = [];
  if (ratedCount) bits.push(`rated it ${avgRating.toFixed(1).replace(/\.0$/, '')}/5 across ${ratedCount} session${ratedCount === 1 ? '' : 's'}`);
  if (earlyQuits) bits.push(`ended it early ${timesWord(earlyQuits)}`);
  const why = bits.length ? `Because you ${bits.join(' and ')}` : '';
  return { score, avgRating, ratedCount, earlyQuits, why };
}

export function workoutTasteScore(w) {
  if (!w) return 0;
  const wv = workoutVote(w.id);
  let sc = wv > 0 ? 3.5 : wv < 0 ? -4.5 : 0;
  sc += workoutRatingSignal(w.id).score;
  const items = w.items || [];
  if (items.length) {
    const prof = likedProfile();
    const avgMove = items.reduce((n, it) => n + clamp(moveScore(it.ex, prof), -4, 4), 0) / items.length;
    sc += avgMove * 0.35;
  }
  return sc;
}

/* ---------- summary & global reset ---------- */
export function tasteSummary() {
  const t = getTaste();
  const fbCount = Object.keys(store.settings().moveFeedback || {}).length;
  const paceActive = !t.paceOff
    ? (learnedSetupSec('gym', 210) !== 210 ? 1 : 0) + (learnedSetupSec('home', 60) !== 60 ? 1 : 0)
    : 0;
  const rules = Object.keys(t.alwaysSwap).length
    + Object.keys(t.banned).length
    + fbCount
    + easedMoves().length
    + Object.keys(t.workoutVotes).length
    + (t.daysLearned ? 1 : 0)
    + paceActive;
  const suggestions = repeatedSwapCandidates().length
    + (!t.daysOff && !t.daysLearned && detectHabitDays() ? 1 : 0);
  const parts = [];
  if (rules) parts.push(`${rules} rule${rules === 1 ? '' : 's'}`);
  if (suggestions) parts.push(`${suggestions} suggestion${suggestions === 1 ? '' : 's'}`);
  return { rules, suggestions, text: parts.join(' · ') || 'Nothing yet' };
}

export async function resetAllTaste() {
  const nextTaste = { ...structuredClone(store.DEFAULT_TASTE), paceSeeded: true };
  await store.set('taste', nextTaste);
  await store.setSetting('moveFeedback', {});
  const all = store.get('moveStats') || {};
  const cleaned = {};
  for (const [id, r] of Object.entries(all)) {
    cleaned[id] = { ...r, skips: 0, removed: 0 };
  }
  await store.set('moveStats', cleaned);
}
