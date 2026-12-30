/* DNS Blocker Card – AdGuard Home or Pi-hole at a glance: share of blocked queries, queries per hour, switch and pause.
   All Home Assistant languages, follows the user's language.  MIT License – see LICENSE */
const DBC_VERSION = '1.1.0';
// English and German are built in. All other languages of Home Assistant are in dns-blocker-card-lang.js (made from translations/*.json) and are loaded when needed.
const DBC_ALIAS = { 'es-419': 'es', gsw: 'de', nn: 'nb', no: 'nb' };
const DBC_CODES = ['af', 'ar', 'bg', 'bn', 'bs', 'ca', 'cs', 'cy', 'da', 'el', 'eo', 'es', 'et', 'eu', 'fa', 'fi', 'fr', 'fy', 'ga', 'gl', 'he', 'hi', 'hr', 'hu', 'hy', 'id', 'is', 'it', 'ja', 'ka', 'ko', 'lb', 'lt', 'lv', 'mk', 'ml', 'ms', 'nb', 'nl', 'pl', 'pt', 'pt-BR', 'ro', 'ru', 'sk', 'sl', 'sq', 'sr', 'sr-Latn', 'sv', 'ta', 'te', 'th', 'tr', 'uk', 'ur', 'vi', 'zh-Hans', 'zh-Hant'];
const DBC_CARDS = new Set(), DBC_WAIT = {};
const DBC_LOAD = (l) => {
  if (DBC_WAIT[l]) return;
  DBC_WAIT[l] = import(new URL('./dns-blocker-card-lang.js?v=' + DBC_VERSION, import.meta.url)).then((m) => {
    const x = m.load(l); if (!x) return;
    DBC_FORM[l] = x.DBC_FORM; DBC_I18N[l] = x.DBC_I18N;
    DBC_CARDS.forEach((ref) => { const c = ref.deref(); if (!c) { DBC_CARDS.delete(ref); return; } const h = c._hass || c._h; if (h) { c._sig = null; c.hass = h; } });
  }).catch((e) => console.warn('dns-blocker-card: language file not loaded, texts stay in English', e));
};
const DBC_LANG = (h) => {
  const w = String((h && ((h.locale && h.locale.language) || h.language)) || 'en'), l = DBC_ALIAS[w] || (DBC_CODES.includes(w) ? w : w.split('-')[0]);
  if (DBC_I18N[l]) return l;
  if (DBC_CODES.includes(l)) DBC_LOAD(l);
  return 'en';
};
const DBC_I18N = {
  en: { title: 'DNS filter', on: 'Protection is on', off: 'Protection is off', gone: 'not available', queries: 'Queries', blocked: 'Blocked', speed: 'Response time', pause: (n) => `Pause for ${n} minutes`, turnOff: 'Switch off', turnOn: 'Switch on', day: 'Last 24 hours', now: 'now', loading: 'Loading …' },
  de: { title: 'DNS-Filter', on: 'Schutz ist an', off: 'Schutz ist aus', gone: 'nicht erreichbar', queries: 'Anfragen', blocked: 'Geblockt', speed: 'Antwortzeit', pause: (n) => `${n} Minuten pausieren`, turnOff: 'Ausschalten', turnOn: 'Einschalten', day: 'Letzte 24 Stunden', now: 'jetzt', loading: 'Lädt …' },
};
// Labels of the visual editor follow the language of the Home Assistant user.
const DBC_UI = (o) => { const el = document.querySelector('home-assistant'); return o[DBC_LANG(el && el.hass)]; };
const DBC_FORM = {
  en: { entity: 'Switch of the DNS filter', title: 'Title', compact: 'Compact view', pause: 'Length of the pause in minutes', pause_script: 'Script for the pause', pause_script_: 'Only for AdGuard Home, which has no pause of its own', filters: 'Further switches', sensors: 'Choose entities yourself', queries: 'Queries', blocked: 'Blocked', ratio: 'Share blocked', speed: 'Response time' },
  de: { entity: 'Schalter des DNS-Filters', title: 'Titel', compact: 'Kompakte Ansicht', pause: 'Länge der Pause in Minuten', pause_script: 'Skript für die Pause', pause_script_: 'Nur für AdGuard Home, das selbst keine Pause anbietet', filters: 'Weitere Schalter', sensors: 'Entitäten selbst wählen', queries: 'Anfragen', blocked: 'Geblockt', ratio: 'Anteil geblockt', speed: 'Antwortzeit' },
};
// Numbers and times follow the user's Home Assistant profile (number format, 12/24 hours).
let DBC_F = { n: 'en', t: {} }, DBC_L = null;
const DBC_SYNC = (h) => {
  const l = (h && h.locale) || null; if (!l || l === DBC_L) return; DBC_L = l;
  const num = { comma_decimal: 'en-US', decimal_comma: 'de', space_comma: 'fr', quote_decimal: 'de-CH', system: undefined }, f = l.number_format in num ? num[l.number_format] : l.language || 'en';
  let n = f; try { new Intl.NumberFormat(f); } catch (e) { n = 'en'; }
  DBC_F = { n, t: l.time_format === '12' ? { hour: 'numeric', hour12: true } : l.time_format === '24' ? { hourCycle: 'h23' } : {} };
};
// Accessibility: keyboard operation, names for screen readers, visible focus, no motion when the system asks for it.
const DBC_A11Y = (card, o) => {
  if (!card._i18n) { card._i18n = true; DBC_CARDS.add(new WeakRef(card)); }
  const root = card.shadowRoot; if (!root || root._a11y) return; root._a11y = true;
  try { const s = new CSSStyleSheet(); s.replaceSync('@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}svg{direction:ltr}:is(button,a,input,select,[tabindex]):focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:-2px}'); root.adoptedStyleSheets = [...root.adoptedStyleSheets, s]; } catch (e) { /* old browser */ }
  const all = (q) => (q ? [...root.querySelectorAll(q)] : []), set = (e, k, v) => { if (v && !e.hasAttribute(k)) e.setAttribute(k, v); }, txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const foc = () => all('button,a[href],input,select,[tabindex="0"]');
  // Name of a field or group: the label in front of it; for a switch the chosen side.
  const before = (e) => { for (let n = e; n && n !== root; n = n.parentNode) for (let p = n.previousElementSibling; p; p = p.previousElementSibling) if (p.matches(o.label)) return txt(p.querySelector('.on') || p); return ''; };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let last = null;
  // Right-to-left languages: a number and its unit stay together and in their order.
  const ltr = () => {
    if (getComputedStyle(card).direction !== 'rtl') return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
    const unit = '(?:°[CF]?|%|mph|km\\/h|m\\/s|kn|Bft|mm|cm|in|hPa|mbar|inHg|mmHg|kPa|psi|kg|g|AM|PM|min|h|s)(?:\\/h)?(?![A-Za-z])(?:\\s?\\/\\s?3\\s?h)?', num = '\\d(?:[\\d.,:/–]*\\d)?'; const re = new RegExp(`(?<![\\w.,])(?:[-+−]?${num}\\s?${unit}|[-+−]${num})|°[CF]`, 'g');
    l.forEach((n) => { if (/[\d°]/.test(n.data) && !n.data.includes('\u2066') && !n.parentNode.closest('style,svg,option')) n.data = n.data.replace(re, '\u2066$&\u2069'); });
  };
  const run = () => {
    ltr();
    all(o.keys).forEach((e) => { if (!e.matches('button,a')) { set(e, 'tabindex', '0'); set(e, 'role', 'button'); } });
    all(o.toggles).forEach((e) => set(e, 'aria-pressed', String(e.classList.contains('on'))));
    all(o.hide).forEach((e) => set(e, 'aria-hidden', 'true'));
    all(o.alert).forEach((e) => set(e, 'role', 'alert'));
    if (o.label) { all('input:not([type=checkbox]),select').forEach((e) => set(e, 'aria-label', before(e))); all(o.groups).forEach((e) => { set(e, 'role', 'group'); set(e, 'aria-label', before(e)); }); }
    all('svg').forEach((e) => { const n = o.svg ? o.svg(e, txt, card) : ''; if (n) { set(e, 'role', 'img'); set(e, 'aria-label', n); } else if (!e.hasAttribute('role')) set(e, 'aria-hidden', 'true'); });
    if (o.more) o.more(root, set, card);
    if (calm) all('animate,animateTransform,animateMotion').forEach((e) => e.remove());
    // The card is redrawn on updates: give the focus back to the same control.
    if (last && !last.el.isConnected && !root.activeElement) { const n = foc()[last.i]; if (n && n.tagName === last.el.tagName) setTimeout(() => { if (n.isConnected && !root.activeElement) n.focus({ preventScroll: true }); }); else last = null; }
  };
  root.addEventListener('focusin', (e) => { last = { el: e.target, i: foc().indexOf(e.target) }; });
  root.addEventListener('focusout', (e) => { const el = e.target; setTimeout(() => { if (last && last.el === el && el.isConnected) last = null; }); });
  root.addEventListener('keydown', (e) => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && o.keys && t.matches(o.keys) && !t.matches('button,a')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); } });
  new MutationObserver(run).observe(root, { childList: true });  new MutationObserver(ltr).observe(root, { childList: true, subtree: true }); run();
};
// The sensors are found through the device of the switch, independent of names and language.
const DBC_KEYS = {
  queries: ['dns_queries', 'dns_queries_today'], blocked: ['dns_queries_blocked', 'ads_blocked', 'ads_blocked_today'],
  ratio: ['dns_queries_blocked_ratio', 'percent_ads_blocked', 'ads_percentage_today'], speed: ['average_processing_speed'],
};
const dbcReg = (h, id) => (h && h.entities && h.entities[id]) || {};
const dbcIs = (h, id) => { const r = dbcReg(h, id); return id.startsWith('switch.') && ((r.platform === 'adguard' && r.translation_key === 'protection') || r.platform === 'pi_hole'); };
class DnsBlockerCard extends HTMLElement {
  static getStubConfig(h) { return { entity: Object.keys((h && h.states) || {}).find((i) => dbcIs(h, i)) || '' }; }
  static getConfigForm() {
    const T = DBC_UI(DBC_FORM), pick = (domain) => ({ entity: { filter: { domain } } });
    return {
      schema: [
        { name: 'entity', required: true, selector: { entity: { filter: [{ domain: 'switch', integration: 'adguard' }, { domain: 'switch', integration: 'pi_hole' }] } } },
        { name: 'title', selector: { text: {} } },
        { name: 'compact', selector: { boolean: {} } },
        { name: 'filters', selector: { entity: { multiple: true, filter: { domain: 'switch' } } } },
        { name: 'pause', selector: { number: { mode: 'box', min: 1, max: 1440 } } },
        { name: 'pause_script', selector: pick('script') },
        { type: 'expandable', name: '', title: T.sensors, schema: ['queries', 'blocked', 'ratio', 'speed'].map((name) => ({ name, selector: pick('sensor') })) },
      ],
      computeLabel: (s) => T[s.name] || s.title || '', computeHelper: (s) => T[s.name + '_'],
    };
  }
  setConfig(c) {
    if (!c || !c.entity || !String(c.entity).startsWith('switch.')) throw new Error('entity (switch of AdGuard Home or Pi-hole) is required');
    this._c = c; this._sig = null; this._bars = null; this._t = 0;
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    DBC_A11Y(this, { keys: '.ring', toggles: '.ch', svg: (e, t, card) => (e.classList.contains('ring') ? card._label : e.classList.contains('bars') ? card._barsLabel : '') });
  }
  getCardSize() { return this._c.compact ? 3 : 5; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 6 }; }

  _ids() {
    const h = this._hass, c = this._c, dev = dbcReg(h, c.entity).device_id, out = {};
    Object.keys(DBC_KEYS).forEach((k) => {
      out[k] = c[k] || (dev && Object.keys(h.entities || {}).find((i) => i.startsWith('sensor.') && h.entities[i].device_id === dev && DBC_KEYS[k].includes(h.entities[i].translation_key))) || null;
    });
    return out;
  }

  set hass(h) {
    DBC_SYNC(h); this._hass = h;
    const c = this._c, ids = this._ids();
    const sig = DBC_LANG(h) + [c.entity, ...Object.values(ids), ...(Array.isArray(c.filters) ? c.filters : [])].map((e) => (e && h.states[e] ? h.states[e].state : '-')).join('|');
    if (Date.now() - this._t > 300e3) { this._t = Date.now(); this._load(ids); }
    if (sig !== this._sig) { this._sig = sig; this._render(ids); }
  }

  async _load(ids) {
    const h = this._hass; if (!ids.queries) return;
    const end = new Date(), start = new Date(end.getTime() - 864e5);
    try {
      const r = await h.callWS({ type: 'history/history_during_period', start_time: start.toISOString(), end_time: end.toISOString(), entity_ids: [ids.queries, ids.blocked].filter(Boolean), minimal_response: true, no_attributes: true });
      const top = new Date(end); top.setMinutes(0, 0, 0);
      const slots = Array.from({ length: 24 }, (_, i) => top.getTime() - (23 - i) * 36e5);
      // Queries per hour from a running total; a drop means the total started again (midnight) or old hours left the statistics.
      const per = (id) => {
        const out = slots.map(() => 0); let prev = null;
        ((id && r[id]) || []).forEach((p) => {
          const v = parseFloat(p.s), t = p.lu * 1000; if (Number.isNaN(v)) return;
          if (prev != null) { const add = v >= prev ? v - prev : v < prev / 2 ? v : 0, k = Math.floor((t - slots[0]) / 36e5); if (k >= 0 && k < 24) out[k] += add; }
          prev = v;
        });
        return out;
      };
      this._bars = { slots, q: per(ids.queries), b: per(ids.blocked) };
    } catch (e) { this._bars = { none: true }; }
    this._render(this._ids());
  }

  _render(ids) {
    const h = this._hass, c = this._c; if (!h) return;
    const T = DBC_I18N[DBC_LANG(h)], loc = (h.locale && h.locale.language) || h.language || 'en';
    const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    const st = (e) => (e && h.states[e] ? h.states[e].state : undefined), num = (e) => { const v = parseFloat(st(e)); return Number.isNaN(v) ? null : v; };
    const nf = (v, d = 0) => (v == null ? '–' : v.toLocaleString(DBC_F.n, { minimumFractionDigits: d, maximumFractionDigits: d }));
    const s = st(c.entity), on = s === 'on', up = on || s === 'off', pihole = dbcReg(h, c.entity).platform === 'pi_hole';
    const q = num(ids.queries), b = num(ids.blocked), ratio = num(ids.ratio) != null ? num(ids.ratio) : q && b != null ? 100 * b / q : null, ms = num(ids.speed);
    const mins = Math.min(1440, Math.max(1, Math.round(Number(c.pause) || 10))), canPause = pihole || !!c.pause_script;
    const state = !up ? T.gone : on ? T.on : T.off, cls = !up ? 'bad' : on ? 'ok' : 'off';
    const share = ratio == null ? '–' : nf(ratio, 1) + ' %';
    this._label = `${state}. ${T.blocked}: ${share}`;
    const R = 54, C = 2 * Math.PI * R, arc = Math.min(1, Math.max(0, ratio || 0) / 100) * C;
    const ring = `<svg viewBox="0 0 140 140" class="ring"><circle cx="70" cy="70" r="${R}" class="tr"/><circle cx="70" cy="70" r="${R}" class="ar" stroke-dasharray="${arc.toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 70 70)"/><path d="M70 40 92 48V66C92 82 82 93 70 98 58 93 48 82 48 66V48Z" class="sh"/><path d="${on ? 'M60 68 67 75 81 60' : up ? 'M63 60V77M77 60V77' : 'M62 60 78 76M78 60 62 76'}" class="mk"/></svg>`;
    const B = this._bars, hour = (t) => new Date(t).toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', ...DBC_F.t });
    let bars = `<div class="note">${T.loading}</div>`;
    if (!ids.queries || (B && B.none)) bars = '';
    else if (B) {
      const mx = Math.max(1, ...B.q), w = 100 / 24, sum = (a) => a.reduce((x, y) => x + y, 0);
      this._barsLabel = `${T.day}: ${T.queries} ${nf(sum(B.q))}, ${T.blocked} ${nf(sum(B.b))}`;
      const bar = (v, i, k) => { const y = 38 * Math.min(v, mx) / mx; return `<rect x="${(i * w + 0.35).toFixed(2)}" y="${(40 - y).toFixed(2)}" width="${(w - 0.7).toFixed(2)}" height="${y.toFixed(2)}" class="${k}"/>`; };
      bars = `<svg viewBox="0 0 100 40" preserveAspectRatio="none" class="bars">${B.q.map((v, i) => `<g><title>${esc(hour(B.slots[i]))} · ${T.queries} ${nf(v)} · ${T.blocked} ${nf(B.b[i])}</title>${bar(v, i, 'q')}${bar(Math.min(v, B.b[i]), i, 'b')}</g>`).join('')}</svg><div class="ax"><span>${T.day}</span><span><i class="lq"></i>${T.queries}<i class="lb"></i>${T.blocked}</span><span>${T.now}</span></div>`;
    }
    const btn = !up ? '' : on ? `${canPause ? `<button class="p" data-a="pause">${T.pause(mins)}</button>` : ''}<button data-a="off">${T.turnOff}</button>` : `<button class="p" data-a="on">${T.turnOn}</button>`;
    const more = (Array.isArray(c.filters) ? c.filters : []).filter((e) => h.states[e]).map((e, i) => { const n = h.states[e].attributes.friendly_name || e; return `<button class="ch${st(e) === 'on' ? ' on' : ''}" data-f="${i}">${esc(n)}</button>`; }).join('');
    const title = c.title != null ? c.title : T.title;
    this.shadowRoot.innerHTML = `<style>
ha-card{display:block;padding:16px;container-type:inline-size;--ok:#2e9e57;--off:#d99a12;--bad:var(--error-color,#db4437);--bl:#e8772e}
ha-card.ok{--c:var(--ok)}ha-card.off{--c:var(--off)}ha-card.bad{--c:var(--bad)}
.top{display:flex;gap:18px;align-items:center;flex-wrap:wrap}.ring{width:120px;height:120px;flex:none;cursor:pointer;display:block}
.tr{fill:none;stroke:var(--c);stroke-opacity:.16;stroke-width:12}.ar{fill:none;stroke:var(--bl);stroke-width:12}.sh{fill:var(--c);fill-opacity:.14;stroke:var(--c);stroke-width:2.2;stroke-linejoin:round}.mk{fill:none;stroke:var(--c);stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
.mid{flex:1;min-width:170px}.ti{font-size:13px;color:var(--secondary-text-color,#666)}.st{font-size:19px;font-weight:600;color:color-mix(in srgb,var(--c) 55%,var(--primary-text-color,#212121))}
.nu{display:flex;gap:6px 18px;margin-top:10px;flex-wrap:wrap}.nu div{display:flex;flex-direction:column}.nu b{font-size:20px;line-height:1.15}.nu span{font-size:12px;color:var(--secondary-text-color,#666)}
.bars{width:100%;height:64px;display:block;margin-top:14px}.q{fill:var(--secondary-text-color,#888);fill-opacity:.3}.b{fill:var(--bl)}
.ax{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:11px;color:var(--secondary-text-color,#666);margin-top:4px}.ax i{display:inline-block;width:8px;height:8px;border-radius:2px;margin:0 4px 0 8px}.lq{background:var(--secondary-text-color,#888);opacity:.45}.lb{background:var(--bl)}
.note{font-size:12px;color:var(--secondary-text-color,#666);margin-top:14px}
.bt{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}.bt:empty{display:none}
button{font:inherit;font-size:13px;border:1px solid transparent;border-radius:99px;padding:8px 14px;min-height:36px;cursor:pointer;background:var(--secondary-background-color,#eee);color:var(--primary-text-color,#212121)}
button.p{background:color-mix(in srgb,var(--c) 22%,transparent)}.ch{background:none;border-color:var(--divider-color,#ccc)}.ch.on{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 14%,transparent)}
.compact .ring{width:76px;height:76px}.compact .st{font-size:16px}.compact .nu{margin-top:4px}.compact .nu b{font-size:16px}.compact .bars{height:32px;margin-top:10px}.compact .ax{display:none}.compact .bt{margin-top:10px}
</style><ha-card class="${cls}${c.compact ? ' compact' : ''}"><div class="top">${ring}<div class="mid">${title === '' ? '' : `<div class="ti">${esc(title)}</div>`}<div class="st">${esc(state)}</div>
<div class="nu"><div><b>${share}</b><span>${T.blocked}${b == null ? '' : ` · ${nf(b)}`}</span></div>${q == null ? '' : `<div><b>${nf(q)}</b><span>${T.queries}</span></div>`}${ms == null ? '' : `<div><b>${nf(ms)} ms</b><span>${T.speed}</span></div>`}</div></div></div>
${bars}<div class="bt">${btn}${more}</div></ha-card>`;
    const root = this.shadowRoot, call = (d, sv, data) => h.callService(d, sv, data);
    root.querySelector('.ring').addEventListener('click', () => this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: c.entity }, bubbles: true, composed: true })));
    root.querySelectorAll('[data-a]').forEach((x) => x.addEventListener('click', () => {
      if (x.dataset.a !== 'pause') call('switch', x.dataset.a === 'on' ? 'turn_on' : 'turn_off', { entity_id: c.entity });
      else if (c.pause_script) call('script', 'turn_on', { entity_id: c.pause_script, variables: { minutes: mins } });
      else call('pi_hole', 'disable', { entity_id: c.entity, duration: `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}:00` });
    }));
    root.querySelectorAll('[data-f]').forEach((x) => x.addEventListener('click', () => { const e = c.filters.filter((i) => h.states[i])[Number(x.dataset.f)]; call('switch', st(e) === 'on' ? 'turn_off' : 'turn_on', { entity_id: e }); }));
  }
}
if (!customElements.get('dns-blocker-card')) customElements.define('dns-blocker-card', DnsBlockerCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'dns-blocker-card')) window.customCards.push({ type: 'dns-blocker-card', name: 'DNS Blocker Card', description: 'AdGuard Home or Pi-hole at a glance', preview: true, documentationURL: 'https://github.com/matthiasnattke/dns-blocker-card', getEntitySuggestion: (h, id) => (dbcIs(h, id) ? { config: { type: 'custom:dns-blocker-card', entity: id } } : null) });
console.info(`%c DNS-BLOCKER-CARD %c ${DBC_VERSION} `, 'color:#fff;background:#2e9e57;font-weight:700', 'color:#2e9e57;background:#fff');
{ const el = document.querySelector('home-assistant'); if (el && el.hass) DBC_LANG(el.hass); }
