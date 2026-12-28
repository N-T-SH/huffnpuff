// Huff n Puff — "Learned from you": every personal preference, swap rule, habit shift
// and timing adjustment the app uses, with why it's there and one-tap undo.
import * as store from '../store.js';
import { EXERCISES, getEx, MUSCLES } from '../exercises.js';
import { vote, setVote, votes, clearMoveStat } from '../feedback.js';
import { pickSwap } from '../swap.js';
import {
  DEFAULT_SETUP, allWorkouts, applyHabitDaysNow, undoHabitDays,
} from '../workouts.js';
import {
  getTaste, banMove, unbanMove, alwaysSwaps, setAlwaysSwap, removeAlwaysSwap,
  dismissSwapOffer, repeatedSwapCandidates, easedMoves, fmtDays, detectHabitDays,
  clearDaysLearned, dismissHabitDays, setDaysAuto, paceInfo, resetPace, setPaceAuto,
  setWorkoutVote, ignoreWorkoutHistory, workoutRatingSignal, tasteSummary, resetAllTaste,
} from '../taste.js';
import { esc, icon, $, $$, sheet, toast, confirmDialog } from '../ui.js';
import { go, back } from '../app.js';

const moveName = (id) => getEx(id)?.name || id;
const workoutName = (id) => allWorkouts().find((w) => w.id === id)?.name || id;

function movePickerSheet(title, { exclude = new Set() } = {}) {
  return new Promise((resolve) => {
    let picked = null;
    const rows = EXERCISES
      .filter((e) => !exclude.has(e.id))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((e) => {
        const ms = e.primary.map((m) => MUSCLES[m]).join(', ');
        return `<button class="li swap-any" data-pick="${e.id}" data-hay="${esc((e.name + ' ' + ms + ' ' + (e.machine || '')).toLowerCase())}">
          <div class="li-main"><div class="li-title">${esc(e.name)}</div><div class="li-sub">${esc(ms)}</div></div>${icon('chev', 'chev')}</button>`;
      }).join('');
    sheet(`<div class="dialog"><h3>${esc(title)}</h3>
      <input class="input" id="lrQ" type="search" placeholder="Search by name or muscle" autocomplete="off">
      <div class="list" id="lrList" style="max-height:54vh;overflow-y:auto">${rows}</div>
      <p class="muted small" id="lrNone" hidden>No moves match that.</p></div>`, {
      onMount(el, close) {
        $$('[data-pick]', el).forEach((b) => (b.onclick = async () => { picked = b.dataset.pick; await close(); resolve(picked); }));
        const q = $('#lrQ', el);
        q.oninput = () => {
          const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
          let shown = 0;
          $$('#lrList [data-hay]', el).forEach((b) => {
            const ok = words.every((w) => b.dataset.hay.includes(w));
            b.style.display = ok ? '' : 'none';
            shown += ok;
          });
          $('#lrNone', el).hidden = shown > 0;
        };
      },
      onDismiss() { resolve(picked); },
    });
  });
}

function toggleRow(id, label, sub, on, ic, col) {
  return `<label class="li"><span class="set-ic" style="background:${col}">${ic}</span><div class="li-main"><div class="li-title">${label}</div><div class="li-sub wrap-sub">${sub}</div></div><span class="switch"><input type="checkbox" data-tset="${id}" ${on ? 'checked' : ''}><span></span></span></label>`;
}

export const view = {
  tab: 'me',
  title: 'Learned from you',
  keepScroll: true,
  render() {
    const t = getTaste();
    const sum = tasteSummary();
    const swapOffers = repeatedSwapCandidates();
    const dayOffer = !t.daysOff && !t.daysLearned ? detectHabitDays() : null;
    const swapRules = Object.entries(alwaysSwaps()).filter(([f, r]) => getEx(f) && getEx(r?.to));
    const banned = Object.entries(t.banned || {}).filter(([id]) => getEx(id));
    const fb = votes();
    const voted = Object.entries(fb).filter(([id, v]) => v && getEx(id) && !t.banned?.[id]);
    const eased = easedMoves();
    const pace = paceInfo(DEFAULT_SETUP);
    const wVotes = Object.entries(t.workoutVotes || {}).filter(([, r]) => r?.v);
    const implicitWorkouts = allWorkouts()
      .filter((w) => w.builtin && !t.workoutVotes?.[w.id])
      .map((w) => ({ w, sig: workoutRatingSignal(w.id) }))
      .filter(({ sig }) => (sig.ratedCount + sig.earlyQuits) >= 2 && Math.abs(sig.score) >= 1.1)
      .sort((a, b) => Math.abs(b.sig.score) - Math.abs(a.sig.score));

    const hasSuggestions = swapOffers.length > 0 || Boolean(dayOffer);
    const hasMoveRules = swapRules.length || banned.length || voted.length || eased.length;
    const hasWorkoutRules = wVotes.length || implicitWorkouts.length;

    return `<div class="view settings">
      <div class="topbar"><button class="icon-btn" data-back aria-label="Back">${icon('back')}</button><h1>Learned from you</h1></div>
      <p class="muted small mb">Everything Huff n Puff adapts stays on this device. Every change shows why it happened and can be undone anytime.</p>

      ${hasSuggestions ? `<div class="section"><div class="section-h"><h2>Suggestions</h2></div><div class="card">
        ${swapOffers.map((o) => `<div class="li" style="align-items:flex-start"><span class="set-ic" style="background:var(--primary)">${icon('swap')}</span>
          <div class="li-main"><div class="li-title">Always use ${esc(moveName(o.to))}?</div>
            <div class="li-sub wrap-sub">Because you swapped ${esc(moveName(o.from))} → ${esc(moveName(o.to))} in ${o.count} workouts.</div>
            <div class="row gap-s mt" style="margin-top:8px"><button class="btn small primary" data-acc-swap="${esc(o.from)}" data-to="${esc(o.to)}" data-cnt="${o.count}">Always</button><button class="btn small ghost" data-dis-swap="${esc(o.from)}" data-to="${esc(o.to)}">Not now</button></div></div></div>`).join('')}
        ${dayOffer ? `<div class="li" style="align-items:flex-start"><span class="set-ic" style="background:var(--pink)">${icon('calendar')}</span>
          <div class="li-main"><div class="li-title">Move plan to ${esc(fmtDays(dayOffer.to))}?</div>
            <div class="li-sub wrap-sub">${esc(dayOffer.why)}. Currently planned for ${esc(fmtDays(dayOffer.from))}.</div>
            <div class="row gap-s mt" style="margin-top:8px"><button class="btn small primary" id="accDays">Move days</button><button class="btn small ghost" id="disDays">Keep</button></div></div></div>` : ''}
      </div></div>` : ''}

      <div class="section"><div class="section-h"><h2>Moves</h2></div>
        <div class="card">
          ${swapRules.map(([from, r]) => `<div class="li" style="align-items:flex-start"><span class="set-ic" style="background:var(--blue)">${icon('swap')}</span>
            <div class="li-main"><div class="li-title">${esc(moveName(from))} → ${esc(moveName(r.to))}</div>
              <div class="li-sub wrap-sub">Always swapped · ${esc(r.why || 'Because you set this rule')}</div></div>
            <button class="link" data-unswap="${esc(from)}">Undo</button></div>`).join('')}
          ${banned.map(([id, r]) => `<div class="li" style="align-items:flex-start"><span class="set-ic" style="background:var(--danger)">🚫</span>
            <div class="li-main"><div class="li-title">${esc(moveName(id))}</div>
              <div class="li-sub wrap-sub">Swapped out everywhere · ${esc(r.why || 'Because you banned this move')}</div></div>
            <button class="link" data-unban="${esc(id)}">Undo</button></div>`).join('')}
          ${voted.map(([id, v]) => `<div class="li" style="align-items:flex-start"><span class="set-ic" style="background:${v > 0 ? 'var(--teal)' : 'var(--purple)'}">${v > 0 ? '👍' : '👎'}</span>
            <div class="li-main"><div class="li-title">${esc(moveName(id))}</div>
              <div class="li-sub wrap-sub">${v > 0 ? 'Favoured in swaps · Because you gave it a thumbs up' : 'Hidden from library & swaps · Because you gave it a thumbs down'}</div></div>
            <button class="link" data-unvote="${esc(id)}">Undo</button></div>`).join('')}
          ${eased.map((m) => `<div class="li" style="align-items:flex-start"><span class="set-ic" style="background:var(--accent)">🏃</span>
            <div class="li-main"><div class="li-title">${esc(moveName(m.id))}</div>
              <div class="li-sub wrap-sub">Ranked lower · ${esc(m.why)}</div>
              <div class="row gap-s" style="margin-top:6px"><button class="link" data-ban-now="${esc(m.id)}">Never show</button><span class="muted">·</span><button class="link" data-clear-stat="${esc(m.id)}">Undo</button></div></div></div>`).join('')}
          ${!hasMoveRules ? '<div class="li"><div class="li-main"><div class="li-sub wrap-sub">No move rules yet. Thumbs, bans, skips and repeated swaps will show up here.</div></div></div>' : ''}
        </div>
        <div class="row gap mt">
          <button class="btn small grow" id="addBan">🚫 Ban a move</button>
          <button class="btn small grow" id="addSwap">${icon('swap')} Always swap…</button>
        </div>
      </div>

      <div class="section"><div class="section-h"><h2>Schedule &amp; timing</h2></div>
        <div class="card">
          ${t.daysLearned ? `<div class="li" style="align-items:flex-start"><span class="set-ic" style="background:var(--pink)">${icon('calendar')}</span>
            <div class="li-main"><div class="li-title">Plan moved to ${esc(fmtDays(t.daysLearned.to))}</div>
              <div class="li-sub wrap-sub">${esc(t.daysLearned.why)} (was ${esc(fmtDays(t.daysLearned.from))}).</div></div>
            <button class="link" id="undoDays">Undo</button></div>` : ''}
          ${toggleRow('daysAuto', 'Adapt training days', 'Move your weekly plan to the days you actually train', !t.daysOff, icon('calendar'), 'var(--pink)')}
          ${['gym', 'home'].map((k) => {
            const p = pace[k];
            const label = k === 'gym' ? 'Gym setup pace' : 'Home setup pace';
            return `<div class="li" style="align-items:flex-start"><span class="set-ic" style="background:var(--blue)">${icon('clock')}</span>
              <div class="li-main"><div class="li-title">${label}: ${esc(p.label)} / move</div>
                <div class="li-sub wrap-sub">${esc(p.why)}</div></div>
              ${p.samples ? `<button class="link" data-reset-pace="${k}">Reset</button>` : ''}</div>`;
          }).join('')}
          ${toggleRow('paceAuto', 'Learn my workout pace', 'Adjust session time estimates from how long workouts really take you', !t.paceOff, icon('clock'), 'var(--teal)')}
        </div>
      </div>

      <div class="section"><div class="section-h"><h2>Workouts</h2></div>
        <div class="card">
          ${wVotes.map(([id, r]) => `<div class="li" style="align-items:flex-start"><span class="set-ic" style="background:${r.v > 0 ? 'var(--green)' : 'var(--purple)'}">${r.v > 0 ? '👍' : '👎'}</span>
            <div class="li-main"><div class="li-title">${esc(workoutName(id))}</div>
              <div class="li-sub wrap-sub">${r.v > 0 ? 'Favoured in your plan' : 'Planned less often'} · ${esc(r.why || '')}</div></div>
            <button class="link" data-unwvote="${esc(id)}">Undo</button></div>`).join('')}
          ${implicitWorkouts.map(({ w, sig }) => `<div class="li" style="align-items:flex-start"><span class="set-ic" style="background:${sig.score > 0 ? 'var(--teal)' : 'var(--accent)'}">${sig.score > 0 ? '🙂' : '😮‍💨'}</span>
            <div class="li-main"><div class="li-title">${esc(w.name)}</div>
              <div class="li-sub wrap-sub">${sig.score > 0 ? 'Favoured in your plan' : 'Planned less often'} · ${esc(sig.why)}</div></div>
            <button class="link" data-ignore-w="${esc(w.id)}">Ignore</button></div>`).join('')}
          ${!hasWorkoutRules ? '<div class="li"><div class="li-main"><div class="li-sub wrap-sub">No workout preferences yet. Tap “More like this” or “Less often” after a workout to steer your plan.</div></div></div>' : ''}
        </div>
      </div>

      ${sum.rules > 0 ? `<div class="section"><button class="btn ghost block" id="clearAll" style="color:var(--danger)">${icon('trash')} Clear everything learned</button></div>` : ''}
    </div>`;
  },
  mount(root) {
    const rerender = () => go('/me/learned', { replace: true });
    root.querySelector('[data-back]').onclick = () => back('/me');

    $$('[data-acc-swap]', root).forEach((b) => (b.onclick = async () => {
      const from = b.dataset.accSwap, to = b.dataset.to, cnt = b.dataset.cnt;
      await setAlwaysSwap(from, to, `Because you swapped it in ${cnt} workouts`);
      toast(`Always swapping ${moveName(from)} → ${moveName(to)}`, { icon: '✅', ms: 2200 });
      rerender();
    }));
    $$('[data-dis-swap]', root).forEach((b) => (b.onclick = async () => {
      await dismissSwapOffer(b.dataset.disSwap, b.dataset.to);
      rerender();
    }));
    $('#accDays', root)?.addEventListener('click', async () => {
      const shift = detectHabitDays();
      if (shift) {
        await applyHabitDaysNow(shift);
        toast(`Plan moved to ${fmtDays(shift.to)}`, { icon: '📅', ms: 2200 });
      }
      rerender();
    });
    $('#disDays', root)?.addEventListener('click', async () => {
      const shift = detectHabitDays();
      if (shift) await dismissHabitDays(shift.sig);
      rerender();
    });

    $$('[data-unswap]', root).forEach((b) => (b.onclick = async () => {
      await removeAlwaysSwap(b.dataset.unswap);
      toast('Always-swap rule removed', { icon: '↩️', ms: 1800 });
      rerender();
    }));
    $$('[data-unban]', root).forEach((b) => (b.onclick = async () => {
      await unbanMove(b.dataset.unban);
      toast(`${moveName(b.dataset.unban)} allowed again`, { icon: '↩️', ms: 1800 });
      rerender();
    }));
    $$('[data-unvote]', root).forEach((b) => (b.onclick = async () => {
      const id = b.dataset.unvote;
      await setVote(id, vote(id)); // toggles off
      toast('Vote cleared', { icon: '↩️', ms: 1600 });
      rerender();
    }));
    $$('[data-ban-now]', root).forEach((b) => (b.onclick = async () => {
      const id = b.dataset.banNow;
      await banMove(id, `Because you chose never to show ${moveName(id)}`);
      toast(`${moveName(id)} will be swapped out everywhere`, { icon: '🚫', ms: 2000 });
      rerender();
    }));
    $$('[data-clear-stat]', root).forEach((b) => (b.onclick = async () => {
      await clearMoveStat(b.dataset.clearStat);
      toast('Move ranking reset', { icon: '↩️', ms: 1600 });
      rerender();
    }));

    $('#addBan', root).onclick = async () => {
      const banned = new Set(Object.keys(getTaste().banned || {}));
      const pick = await movePickerSheet('Ban a move', { exclude: banned });
      if (!pick) return;
      await banMove(pick, `Because you banned ${moveName(pick)}`);
      toast(`${moveName(pick)} will be swapped out everywhere`, { icon: '🚫', ms: 2200 });
      rerender();
    };
    $('#addSwap', root).onclick = async () => {
      const from = await movePickerSheet('Which move to replace?');
      if (!from) return;
      const to = await pickSwap(from, { allowBan: false });
      if (!to) return;
      await setAlwaysSwap(from, to, `Because you set ${moveName(from)} → ${moveName(to)}`);
      toast(`Always swapping ${moveName(from)} → ${moveName(to)}`, { icon: '🔁', ms: 2200 });
      rerender();
    };

    $('#undoDays', root)?.addEventListener('click', async () => {
      await undoHabitDays();
      toast('Back to your previous training days', { icon: '↩️', ms: 2200 });
      rerender();
    });
    $$('[data-tset]', root).forEach((inp) => (inp.onchange = async () => {
      if (inp.dataset.tset === 'daysAuto') await setDaysAuto(inp.checked);
      if (inp.dataset.tset === 'paceAuto') await setPaceAuto(inp.checked);
      rerender();
    }));
    $$('[data-reset-pace]', root).forEach((b) => (b.onclick = async () => {
      await resetPace();
      toast('Workout timing reset to defaults', { icon: '↩️', ms: 1800 });
      rerender();
    }));

    $$('[data-unwvote]', root).forEach((b) => (b.onclick = async () => {
      await setWorkoutVote(b.dataset.unwvote, 0);
      toast('Preference cleared', { icon: '↩️', ms: 1600 });
      rerender();
    }));
    $$('[data-ignore-w]', root).forEach((b) => (b.onclick = async () => {
      await ignoreWorkoutHistory(b.dataset.ignoreW);
      toast('Past ratings ignored for this workout', { icon: '↩️', ms: 1800 });
      rerender();
    }));

    $('#clearAll', root)?.addEventListener('click', async () => {
      if (!(await confirmDialog('Clear everything learned?', 'Removes bans, always-swaps, move votes, workout preferences, habit shifts and pace calibration. Your workout history and records stay safe.', { ok: 'Clear', danger: true }))) return;
      await resetAllTaste();
      toast('Learned rules cleared', { icon: '🧹', ms: 2200 });
      rerender();
    });
  },
};
