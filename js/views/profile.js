// Huff n Puff — "You": your clay twin (sculpted on its own screen), plan, training and preferences.
import * as store from '../store.js';
import * as stats from '../stats.js';
import { ClayPlayer } from '../clay.js';
import { getEx, EQUIPMENT } from '../exercises.js';
import { equipPicker, bindEquipPicker } from './equip-picker.js';
import { allWorkouts, getWorkout, generatePlan, estimateMinutes, LIMITS, HOME_KIT, hasGym, placedPlan, where, applyHabitDaysNow, undoHabitDays } from '../workouts.js';
import { getTaste, tasteSummary, detectHabitDays, dismissHabitDays, clearDaysLearned, fmtDays } from '../taste.js';
import { esc, icon, $, $$, sheet, toast, confirmDialog, stepper, bindSteppers } from '../ui.js';
import { go } from '../app.js';
import { say, unlock, deviceVoices, naturalVoiceReady, naturalVoices, reloadVoice } from '../audio.js';
import { LINES } from '../voice-lines.js';
import { SPEEDS } from '../clay.js';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const GOALS = { fit: '🌟 Stay active', lose: '🔥 Burn fat', strength: '💪 Get strong', mobility: '🧘 Move better' };
const LEVELS = { beginner: '🌱 Beginner', intermediate: '🌿 Intermediate', advanced: '🌳 Advanced' };
let clay = null;

function toggle(id, label, sub, on, ic, col) {
  return `<label class="li"><span class="set-ic" style="background:${col}">${icon(ic)}</span><div class="li-main"><div class="li-title">${label}</div>${sub ? `<div class="li-sub">${sub}</div>` : ''}</div><span class="switch"><input type="checkbox" data-set="${id}" ${on ? 'checked' : ''}><span></span></span></label>`;
}

function row(id, label, value, ic, col) {
  return `<button class="li" data-row="${id}"><span class="set-ic" style="background:${col}">${icon(ic)}</span><div class="li-main"><div class="li-title">${label}</div></div><span class="muted small bold">${value}</span>${icon('chev', 'chev')}</button>`;
}

export const view = {
  tab: 'me',
  title: 'You',
  keepScroll: true,
  render() {
    const p = store.get('profile') || {};
    const s = store.settings();
    const plan = store.get('plan') || {};
    const placed = placedPlan();
    const t = stats.totals();
    const order = [1, 2, 3, 4, 5, 6, 0];
    const tState = getTaste();
    const tSum = tasteSummary();
    const habitOffer = !tState.daysOff && !tState.daysLearned ? detectHabitDays() : null;
    return `<div class="view settings">
      <div class="topbar"><h1>You</h1></div>
      <div class="card me-card" style="padding:14px">
        <div class="row gap">
          <div class="clay-stage" id="me" style="width:46%;flex:none"></div>
          <div class="grow"><h2 id="nm" class="graffiti">${esc(p.name || 'Champ')}</h2><p class="muted small">${GOALS[p.goal] || ''}<br>${LEVELS[p.level] || ''}</p>
            <div class="row gap-s mt wrap"><span class="pill y">🏆 ${t.workouts}</span><span class="pill t">⏱️ ${t.minutes}m</span></div>
            <a class="btn small mt" href="#/me/character">${icon('edit')} Customise</a></div>
        </div>
      </div>

      <div class="section"><div class="section-h"><h2>Weekly plan</h2><button class="link" id="regen">Rebuild</button></div>
        ${hasGym() && where() === 'home' ? '<p class="muted small mb">Showing your home sessions. Switch back to the gym on the Today screen.</p>' : ''}
        <div class="card mb">${toggle('autoPlan', 'Rebuild every week', `Each ${(store.settings().weekStart ?? 1) === 0 ? 'Sunday' : 'Monday'} the plan is rebuilt from what you did: missed sessions first, fresh versions of the rest`, store.settings().autoPlan !== false, 'calendar', 'var(--pink)')}</div>
        ${tState.daysLearned ? `<div class="card tight mb row gap" style="align-items:flex-start"><span style="font-size:22px">🧠</span><div class="grow small"><b>Moved to ${esc(fmtDays(tState.daysLearned.to))}</b><div class="muted wrap-sub">${esc(tState.daysLearned.why)}</div></div><div class="row gap-s"><button class="link" id="undoHabitDays">Undo</button></div></div>` : habitOffer ? `<div class="card tight mb row gap" style="align-items:flex-start"><span style="font-size:22px">🧠</span><div class="grow small"><b>Move to ${esc(fmtDays(habitOffer.to))}?</b><div class="muted wrap-sub">${esc(habitOffer.why)}</div></div><div class="row gap-s"><button class="link" id="keepHabitDays">Keep</button><button class="link" id="moveHabitDays">Move</button></div></div>` : ''}
        <div class="card">${order.map((d) => {
          const w = plan[d] ? getWorkout(placed[d] || plan[d]) : null; // shown for where you're training
          return `<button class="li" data-day="${d}"><span class="set-ic" style="background:${w ? w.color : 'var(--track)'};color:${w ? '#fff' : 'var(--muted)'}">${w ? w.emoji : '·'}</span><div class="li-main"><div class="li-title">${DAY_NAMES[d]}</div><div class="li-sub">${w ? `${esc(w.name)} · ${estimateMinutes(w)} min` : 'Rest day'}</div></div>${icon('chev', 'chev')}</button>`;
        }).join('')}</div></div>

      <div class="section"><div class="section-h"><h2>Training</h2></div>
        <div class="card">
          ${row('goal', 'Goal', GOALS[p.goal] || '—', 'sparkle', 'var(--primary)')}
          ${row('level', 'Level', LEVELS[p.level] || '—', 'chart', 'var(--green)')}
          ${row('equip', 'Equipment', (p.equipment || []).length ? `${p.equipment.length} item${p.equipment.length > 1 ? 's' : ''}` : 'None', 'dumbbell', 'var(--purple)')}
          ${row('limits', 'Go easy on', (p.limits || []).length ? p.limits.map((k) => LIMITS[k]?.label).filter(Boolean).join(', ') : 'Nothing', 'heart', 'var(--danger)')}
          <a class="li" href="#/me/learned"><span class="set-ic" style="background:var(--purple)">🧠</span><div class="li-main"><div class="li-title">Learned from you</div><div class="li-sub">${esc(tSum.text)}</div></div>${icon('chev', 'chev')}</a>
          <div class="li"><span class="set-ic" style="background:var(--accent)">${icon('calendar')}</span><div class="li-main"><div class="li-title">Weekly goal</div><div class="li-sub">Workout days per week</div></div><div style="width:150px">${stepper('weeklyGoal', s.weeklyGoal, { min: 1, max: 7, label: 'Weekly goal' })}</div></div>
          <div class="li"><span class="set-ic" style="background:var(--blue)">${icon('repeat')}</span><div class="li-main"><div class="li-title">Rest</div><div class="li-sub">Between every move and set, in all workouts</div></div><div style="width:150px">${stepper('moveRest', s.moveRest ?? 10, { min: 0, max: 120, step: 5, unit: 's', label: 'Rest' })}</div></div>
        </div></div>

      <div class="section"><div class="section-h"><h2>Preferences</h2></div>
        <div class="card">
          <div class="li"><span class="set-ic" style="background:var(--ink)">${icon('scale')}</span><div class="li-main"><div class="li-title">Units</div></div><div class="seg" style="width:150px" id="units"><button class="${s.units === 'kg' ? 'on' : ''}" data-u="kg">kg</button><button class="${s.units === 'lb' ? 'on' : ''}" data-u="lb">lb</button></div></div>
          <div class="li"><span class="set-ic" style="background:#3d3a6b">${icon('sparkle')}</span><div class="li-main"><div class="li-title">Theme</div></div><div class="seg" style="width:190px" id="theme">${['auto', 'light', 'dark'].map((t2) => `<button class="${s.theme === t2 ? 'on' : ''}" data-t="${t2}">${t2[0].toUpperCase() + t2.slice(1)}</button>`).join('')}</div></div>
          <div class="li"><span class="set-ic" style="background:var(--green)">${icon('bolt')}</span><div class="li-main"><div class="li-title">Battery saver</div><div class="li-sub">${{ auto: 'On below 30% battery', on: 'Lighter 3D scenes', off: 'Full-quality 3D' }[s.batterySaver || 'auto']}</div></div><div class="seg" style="width:190px" id="saver">${['auto', 'on', 'off'].map((m) => `<button class="${(s.batterySaver || 'auto') === m ? 'on' : ''}" data-m="${m}">${m[0].toUpperCase() + m.slice(1)}</button>`).join('')}</div></div>
          <div class="li"><span class="set-ic" style="background:var(--pink)">${icon('calendar')}</span><div class="li-main"><div class="li-title">Week starts on</div></div><div class="seg" style="width:150px" id="wstart"><button class="${s.weekStart === 1 ? 'on' : ''}" data-w="1">Mon</button><button class="${s.weekStart === 0 ? 'on' : ''}" data-w="0">Sun</button></div></div>
          ${toggle('sound', 'Sound effects', 'Beeps & countdown ticks', s.sound, 'volume', 'var(--primary)')}
          ${toggle('voice', 'Voice coach', 'Spoken cues during workouts', s.voice, 'info', 'var(--purple)')}
          <div class="li"><span class="set-ic" style="background:var(--purple)">${icon('volume')}</span><div class="li-main"><div class="li-title">Coach voice</div><div class="li-sub" id="voiceSub">${s.voiceEngine === 'device' ? 'Your phone’s own voice' : 'Natural voice, recorded for the app'}</div></div>
            <div class="seg" style="width:170px" id="vEngine"><button class="${s.voiceEngine !== 'device' ? 'on' : ''}" data-v="natural">Natural</button><button class="${s.voiceEngine === 'device' ? 'on' : ''}" data-v="device">Device</button></div></div>
          ${s.voiceEngine !== 'device' ? `<div class="li"><span class="set-ic" style="background:var(--purple)">${icon('sparkle')}</span><div class="li-main"><div class="li-title">Voice</div></div><select class="input" id="nPick" style="width:190px;padding:8px 10px"><option value="">Default</option></select></div>` : ''}
          ${s.voiceEngine === 'device' ? `<div class="li"><span class="set-ic" style="background:var(--purple)">${icon('phone')}</span><div class="li-main"><div class="li-title">Device voice</div></div><select class="input" id="vPick" style="width:170px;padding:8px 10px"><option value="">Automatic</option></select></div>` : ''}
          <div class="li"><span class="set-ic" style="background:var(--purple)">${icon('clock')}</span><div class="li-main"><div class="li-title">Voice speed</div></div>
            <div class="seg" style="width:200px" id="vRate">${[[0.9, 'Slower'], [1, 'Normal'], [1.15, 'Faster']].map(([r, l]) => `<button class="${(s.voiceRate || 1) === r ? 'on' : ''}" data-r="${r}">${l}</button>`).join('')}</div></div>
          ${toggle('haptics', 'Vibration', 'Buzz on transitions', s.haptics, 'phone', 'var(--teal)')}
          ${toggle('stopMotion', 'Stop-motion style', 'Claymation boil at 12 fps (off = smooth)', s.stopMotion, 'sparkle', 'var(--accent)')}
          <div class="li" style="flex-wrap:wrap"><span class="set-ic" style="background:var(--pink)">${icon('repeat')}</span><div class="li-main"><div class="li-title">Move speed</div><div class="li-sub">How fast the cast does each rep</div></div>
            <div class="seg" style="width:100%;margin-top:8px" id="mSpeed">${SPEEDS.map(([v, l]) => `<button class="${(s.moveSpeed || 3) === v ? 'on' : ''}" data-m="${v}">${l}</button>`).join('')}</div></div>
        </div></div>

      <div class="section"><div class="card">
        <a class="li" href="#/me/more"><span class="set-ic" style="background:var(--ink)">${icon('list')}</span><div class="li-main"><div class="li-title">More settings</div><div class="li-sub">Your data, backups, feedback, about</div></div>${icon('chev', 'chev')}</a>
      </div></div>
    </div>`;
  },
  mount(root) {
    clay = new ClayPlayer($('#me', root), getEx('flex'), { charId: 'me' });
    clay.play();
    const rerender = () => go('/me', { replace: true });
    $$('[data-set]', root).forEach((i) => (i.onchange = () => { store.setSetting(i.dataset.set, i.checked); if (i.checked && i.dataset.set === 'voice') { unlock(); say(LINES.voiceOn); } }));
    bindSteppers(root, (k, v) => store.setSetting(k, v));
    $$('#saver button', root).forEach((b) => (b.onclick = async () => { await store.setSetting('batterySaver', b.dataset.m); go('/me', { replace: true }); }));
    $$('#units button', root).forEach((b) => (b.onclick = async () => {
      const to = b.dataset.u;
      const from = store.settings().units;
      if (to === from) return;
      // convert logged weights so history stays correct
      const f = to === 'lb' ? 1 / 0.4536 : 0.4536;
      const round = (v) => Math.round(v * f * 2) / 2;
      const sessions = (store.get('sessions') || []).map((s) => ((s.units || from) === to ? s : {
        ...s, units: to,
        entries: s.entries.map((e) => ({ ...e, sets: e.sets.map((x) => (x.weight ? { ...x, weight: round(x.weight) } : x)) })),
        prs: (s.prs || []).map((p) => (p.type === 'weight' || p.type === 'e1rm' ? { ...p, value: round(p.value) } : p)),
      }));
      await store.set('sessions', sessions);
      await store.setSetting('units', to);
      toast(`Switched to ${to} — history converted`, { icon: '⚖️' });
      rerender();
    }));
    $$('#vEngine button', root).forEach((b) => (b.onclick = async () => { await store.setSetting('voiceEngine', b.dataset.v); unlock(); say(LINES.voiceOn); rerender(); }));
    $$('#mSpeed button', root).forEach((b) => (b.onclick = async () => { await store.setSetting('moveSpeed', +b.dataset.m); $$('#mSpeed button', root).forEach((x) => x.classList.toggle('on', x === b)); }));
    $$('#vRate button', root).forEach((b) => (b.onclick = async () => { await store.setSetting('voiceRate', +b.dataset.r); $$('#vRate button', root).forEach((x) => x.classList.toggle('on', x === b)); unlock(); say(LINES.letsGo); }));
    const nPick = $('#nPick', root);
    if (nPick) {
      naturalVoices().then((list) => {
        const cur = store.settings().naturalVoice || list[0]?.id || '';
        nPick.innerHTML = list.length ? list.map((v, i) => `<option value="${esc(v.id)}" ${v.id === cur ? 'selected' : ''}>${esc(v.label)}${i === 0 ? ' (default)' : ''}</option>`).join('') : '<option value="">Not available yet</option>';
      });
      nPick.onchange = async () => { await store.setSetting('naturalVoice', nPick.value); await reloadVoice(); unlock(); say(LINES.letsGo); };
    }
    const pick = $('#vPick', root);
    if (pick) {
      const fill = () => {
        const cur = store.settings().deviceVoice;
        pick.innerHTML = '<option value="">Automatic</option>' + deviceVoices().map((v) => `<option value="${esc(v.name)}" ${v.name === cur ? 'selected' : ''}>${esc(v.name)}</option>`).join('');
      };
      fill();
      if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = fill;
      pick.onchange = async () => { await store.setSetting('deviceVoice', pick.value); unlock(); say(LINES.voiceOn); };
    }
    if (store.settings().voiceEngine !== 'device') naturalVoiceReady().then((ok) => { if (!ok && $('#voiceSub', root)) $('#voiceSub', root).textContent = 'Not available yet: using your phone’s voice'; });
    $$('#theme button', root).forEach((b) => (b.onclick = () => { store.setSetting('theme', b.dataset.t); rerender(); }));
    $$('#wstart button', root).forEach((b) => (b.onclick = () => { store.setSetting('weekStart', +b.dataset.w); rerender(); }));

    $$('[data-day]', root).forEach((b) => (b.onclick = () => pickWorkout(+b.dataset.day, rerender)));
    $('#undoHabitDays', root)?.addEventListener('click', async () => {
      await undoHabitDays();
      toast('Back to your previous training days', { icon: '↩️' });
      rerender();
    });
    $('#moveHabitDays', root)?.addEventListener('click', async () => {
      const shift = detectHabitDays();
      if (shift) { await applyHabitDaysNow(shift); toast(`Plan moved to ${fmtDays(shift.to)}`, { icon: '📅' }); }
      rerender();
    });
    $('#keepHabitDays', root)?.addEventListener('click', async () => {
      const shift = detectHabitDays();
      if (shift) await dismissHabitDays(shift.sig);
      rerender();
    });
    $('#regen', root).onclick = async () => {
      if (!(await confirmDialog('Rebuild your weekly plan?', 'We’ll pick routines for your training days based on your goal, level and equipment.', { ok: 'Rebuild' }))) return;
      const p = store.get('profile');
      const days = Object.keys(store.get('plan') || {}).map(Number);
      await store.set('plan', generatePlan({ ...p, days: days.length ? days : p.days }));
      toast('Fresh plan ready', { icon: '📅' });
      rerender();
    };
    $$('[data-row]', root).forEach((b) => (b.onclick = () => {
      const k = b.dataset.row;
      const p = store.get('profile');
      if (k === 'goal' || k === 'level') {
        const map = k === 'goal' ? GOALS : LEVELS;
        sheet(`<div class="dialog"><h3>${k === 'goal' ? 'Main goal' : 'Fitness level'}</h3><div class="list">${Object.entries(map).map(([v, l]) => `<button class="li ${p[k] === v ? 'on' : ''}" data-v="${v}"><div class="li-main"><div class="li-title">${l}</div></div>${p[k] === v ? icon('check') : ''}</button>`).join('')}</div></div>`, {
          onMount(el, close) { $$('[data-v]', el).forEach((x) => (x.onclick = async () => { await store.set('profile', { ...p, [k]: x.dataset.v }); await close(); rerender(); })); },
        });
      } else if (k === 'limits') {
        const sel = new Set(p.limits || []);
        sheet(`<div class="dialog"><h3>Go easy on…</h3><p class="muted small">Workouts swap these moves for safe ones that work the same muscles.</p><div class="list">${Object.entries(LIMITS).map(([id, l]) => `<label class="li"><span style="font-size:22px">${l.emoji}</span><div class="li-main"><div class="li-title">${esc(l.label)}</div><div class="li-sub">${esc(l.sub)}</div></div><span class="switch"><input type="checkbox" data-l="${id}" ${sel.has(id) ? 'checked' : ''}><span></span></span></label>`).join('')}</div>
          <button class="btn primary block" id="limSave">Save</button></div>`, {
          onMount(el, close) {
            $$('[data-l]', el).forEach((x) => (x.onchange = () => { x.checked ? sel.add(x.dataset.l) : sel.delete(x.dataset.l); }));
            $('#limSave', el).onclick = async () => {
              const np = { ...p, limits: [...sel] };
              await store.set('profile', np);
              await close();
              if (await confirmDialog('Update your weekly plan too?', 'We’ll swap in workouts that suit these limits.', { ok: 'Update plan' })) await store.set('plan', generatePlan(np));
              rerender();
            };
          },
        });
      } else if (k === 'equip') {
        const sel = new Set(p.equipment || []);
        const home = new Set(p.homeEquipment || []);
        // what you have at home, for days you switch the plan to home sessions
        const homeChips = () => `<div class="muted tiny bold">AT HOME I HAVE</div><p class="muted small">Used when you switch to home sessions on the Today screen.</p>
          <div class="chips av-chips">${HOME_KIT.map((k) => `<button class="chip ${home.has(k) ? 'on' : ''}" data-home="${k}">${esc(EQUIPMENT[k])}</button>`).join('')}</div>`;
        sheet(`<div class="dialog"><h3>Your equipment</h3><p class="muted small">Workouts only use what’s switched on. Gym sessions swap out anything you turn off.</p>
          <div>${equipPicker(sel)}</div><div class="mt" id="homeKit" ${hasGym([...sel]) ? '' : 'hidden'}>${homeChips()}</div><button class="btn primary block mt" id="eqSave">Save</button></div>`, {
          onMount(el, close) {
            const homeBox = $('#homeKit', el);
            const bindHome = () => $$('[data-home]', homeBox).forEach((b) => (b.onclick = () => {
              if (home.has(b.dataset.home)) home.delete(b.dataset.home); else home.add(b.dataset.home);
              b.classList.toggle('on', home.has(b.dataset.home));
            }));
            bindHome();
            bindEquipPicker(el, sel, () => { homeBox.hidden = !hasGym([...sel]); });
            $('#eqSave', el).onclick = async () => {
              const np = { ...p, equipment: [...sel], homeEquipment: [...home] };
              await store.set('profile', np);
              await close();
              const days = Object.keys(store.get('plan') || {}).map(Number);
              if (await confirmDialog('Update your weekly plan too?', 'We’ll pick workouts that suit your equipment.', { ok: 'Update plan' })) await store.set('plan', generatePlan({ ...np, days: days.length ? days : np.days }));
              rerender();
            };
          },
        });
      }
    }));

    return () => { clay?.destroy(); clay = null; };
  },
};

function pickWorkout(day, done) {
  const plan = store.get('plan') || {};
  const list = allWorkouts();
  sheet(`<div class="dialog"><h3>${DAY_NAMES[day]}</h3><div class="list">
    <button class="li" data-w=""><span class="set-ic" style="background:var(--track);color:var(--muted)">💤</span><div class="li-main"><div class="li-title">Rest day</div></div>${!plan[day] ? icon('check') : ''}</button>
    ${list.map((w) => `<button class="li" data-w="${esc(w.id)}"><span class="set-ic" style="background:${w.color}">${w.emoji}</span><div class="li-main"><div class="li-title">${esc(w.name)}</div><div class="li-sub">${estimateMinutes(w)} min · ${esc(w.focus || '')}</div></div>${plan[day] === w.id ? icon('check') : ''}</button>`).join('')}
  </div></div>`, {
    onMount(el, close) {
      $$('[data-w]', el).forEach((b) => (b.onclick = async () => {
        const np = { ...plan };
        if (b.dataset.w) np[day] = b.dataset.w; else delete np[day];
        await store.set('plan', np);
        if (getTaste().daysLearned) await clearDaysLearned();
        await close();
        done();
      }));
    },
  });
}
