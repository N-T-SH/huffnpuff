// Huff n Puff — the equipment picker (onboarding and You → Equipment): one tap for a whole gym, then
// switch off anything yours doesn't have, group by group.
import { EQUIPMENT, EQUIP_GROUPS, GYM_KIT } from '../exercises.js';
import { esc, $, $$ } from '../ui.js';

const allGym = (sel) => GYM_KIT.every((k) => sel.has(k));
const setAll = (sel, keys, on) => keys.forEach((k) => (on ? sel.add(k) : sel.delete(k)));

export function equipPicker(sel) {
  return `<div class="eq-pick">
    <button class="choice eq-gym ${allGym(sel) ? 'on' : ''}" id="eqGym"><span class="e">🏢</span><b>I train at a gym</b><span>Selects everything below. Tap anything your gym doesn’t have to switch it off.</span></button>
    ${EQUIP_GROUPS.map(([label, keys]) => `<div class="eq-group"><div class="row between"><div class="muted tiny bold">${esc(label.toUpperCase())}</div>
      <button class="link small" data-eqall="${esc(label)}">${keys.every((k) => sel.has(k)) ? 'None' : 'All'}</button></div>
      <div class="chips av-chips">${keys.map((k) => `<button class="chip ${sel.has(k) ? 'on' : ''}" data-eq="${k}">${esc(EQUIPMENT[k])}</button>`).join('')}</div></div>`).join('')}
  </div>`;
}

// onChange(set) after every tap; the picker redraws itself so the group and gym toggles stay in step
export function bindEquipPicker(root, sel, onChange) {
  const host = $('.eq-pick', root)?.parentElement;
  if (!host) return;
  const redraw = () => {
    host.querySelector('.eq-pick').outerHTML = equipPicker(sel);
    bindEquipPicker(root, sel, onChange);
    onChange?.(sel);
  };
  $('#eqGym', host).onclick = () => { setAll(sel, GYM_KIT, !allGym(sel)); redraw(); };
  $$('[data-eq]', host).forEach((b) => (b.onclick = () => { setAll(sel, [b.dataset.eq], !sel.has(b.dataset.eq)); redraw(); }));
  $$('[data-eqall]', host).forEach((b) => (b.onclick = () => {
    const keys = EQUIP_GROUPS.find(([l]) => l === b.dataset.eqall)[1];
    setAll(sel, keys, !keys.every((k) => sel.has(k)));
    redraw();
  }));
}
