// Huff n Puff — swap a move: a few safe stand-ins that work the same muscles, then every other move
// in the library (searchable), so you can put anything you like in its place.
import { getEx, EXERCISES, MUSCLES, CATS, EQUIPMENT } from './exercises.js';
import { alternativesFor, kitNow, avoided } from './workouts.js';
import { isBanned, banMove, checkSwapOffer, setAlwaysSwap } from './taste.js';
import { sheet, thumb, esc, icon, toast, $, $$ } from './ui.js';

const muscles = (e) => e.primary.map((m) => MUSCLES[m]).join(', ');
// what a move needs that you don't have where you're training (still pickable: it's your call)
function missingKit(e, owned) {
  if (e.equip.some((q) => q === 'none' || q === 'mat' || owned.has(q))) return null;
  return e.equip.map((q) => EQUIPMENT[q]).join(' or ');
}

// after a swap in a workout: offer to make repeated swaps permanent in a single toast
export function afterSwapToast(res, pickId, onAlways) {
  const toName = getEx(pickId)?.name || pickId;
  const offer = res?.from && checkSwapOffer(res.from, pickId);
  if (offer) {
    const fromName = getEx(offer.from)?.name || offer.from;
    toast(`Always use ${toName} instead of ${fromName}?`, {
      icon: '🔁',
      ms: 8500,
      action: {
        label: 'Always',
        run: async () => {
          await setAlwaysSwap(offer.from, pickId, `Because you swapped it in ${offer.count} workouts`);
          toast(`Always swapping ${fromName} → ${toName}`, { icon: '✅', ms: 2400 });
          onAlways?.();
        },
      },
    });
    return;
  }
  toast(`Swapped in ${toName}`, { icon: '🔁', ms: 1800 });
}

// resolves to the chosen move's id, or null if dismissed
export function pickSwap(exId, { used = [], allowBan = true } = {}) {
  const ex = getEx(exId);
  const alts = alternativesFor(exId, { used: new Set(used), n: 4 });
  const owned = new Set(kitNow());
  const avoid = avoided();
  const showBan = allowBan && ex && !isBanned(exId);
  const sameArea = new Set([...(ex?.primary || []), ...(ex?.secondary || [])]);
  // everything else: moves sharing muscles with this one first, then A–Z
  const rest = EXERCISES.filter((e) => e.id !== exId && !alts.includes(e))
    .map((e) => ({ e, sh: e.primary.filter((m) => sameArea.has(m)).length }))
    .sort((a, b) => b.sh - a.sh || a.e.name.localeCompare(b.e.name))
    .map((x) => x.e);
  const row = (e) => {
    const need = missingKit(e, owned);
    const note = avoid.has(e.id) ? 'On your go-easy list' : isBanned(e.id) ? 'Banned' : need ? `Needs ${need}` : e.machine || esc(CATS[e.cat] || e.cat);
    return `<button class="li swap-any" data-ex="${e.id}" data-hay="${esc([e.name, muscles(e), e.machine || '', e.equip.map((q) => EQUIPMENT[q]).join(' ')].join(' ').toLowerCase())}">
      <div class="li-main"><div class="li-title">${esc(e.name)}</div><div class="li-sub">${esc(muscles(e))} · <span class="${need || avoid.has(e.id) || isBanned(e.id) ? 'warn' : ''}">${esc(note)}</span></div></div>${icon('swap')}</button>`;
  };
  return new Promise((resolve) => {
    let picked = null;
    const sugg = alts.map((a) => `<button class="li" data-ex="${a.id}"><div class="li-thumb">${thumb(a.id)}</div><div class="li-main"><div class="li-title">${esc(a.name)}</div>
      <div class="li-sub">${esc(muscles(a))} · ${esc(a.machine || CATS[a.cat] || a.cat)}</div></div><span class="pill p small">${icon('swap')} Swap</span></button>`).join('');
    sheet(`<div class="dialog"><h3>Swap ${esc(ex?.name || 'this move')}</h3>
      ${showBan ? `<label class="row gap-s small bold" style="cursor:pointer"><span class="switch"><input type="checkbox" id="swapBan"><span></span></span>Never put ${esc(ex.name)} in my workouts</label>` : ''}
      ${alts.length ? `<p class="muted small">Suggested: same muscles, suits your equipment and limits.</p><div class="list">${sugg}</div>` : ''}
      <div class="muted tiny bold mt">OR PICK ANY MOVE</div>
      <input class="input mt" id="swapQ" type="search" placeholder="Search by name, muscle or machine" autocomplete="off">
      <div class="list mt" id="swapAll">${rest.map(row).join('')}</div>
      <p class="muted small mt" id="swapNone" hidden>No moves match that.</p></div>`, {
      onMount(el, close) {
        $$('[data-ex]', el).forEach((b) => (b.onclick = async () => {
          picked = b.dataset.ex;
          if ($('#swapBan', el)?.checked) {
            await banMove(exId, `Because you switched on “Never put ${ex.name} in my workouts”`);
          }
          await close();
          resolve(picked);
        }));
        const q = $('#swapQ', el);
        q.oninput = () => {
          const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
          let shown = 0;
          $$('#swapAll [data-hay]', el).forEach((b) => {
            const ok = words.every((w) => b.dataset.hay.includes(w));
            b.style.display = ok ? '' : 'none'; // .li sets its own display, so [hidden] wouldn't stick
            shown += ok;
          });
          $('#swapNone', el).hidden = shown > 0;
        };
      },
      onDismiss() { resolve(picked); },
    });
  });
}
