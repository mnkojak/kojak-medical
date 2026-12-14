// Shared helpers: Supabase client, language, settings, formatting, UI bits.
const sb = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey);

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

const App = {
  lang: store.get('km_lang') || null,
  settings: {},
  rate: null
};

function t(key) { return (I18N[App.lang] && I18N[App.lang][key]) || I18N.en[key] || key; }
function L(obj, base) { return obj[base + '_' + App.lang] || obj[base + '_' + (App.lang === 'ar' ? 'en' : 'ar')] || ''; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function applyLang(lang) {
  App.lang = lang;
  store.set('km_lang', lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll('[data-tp]').forEach(el => { el.placeholder = t(el.dataset.tp); });
  document.querySelectorAll('.lang-btn').forEach(b => { b.textContent = lang === 'ar' ? 'English' : 'العربية'; });
}

async function loadSettings() {
  const { data, error } = await sb.from('settings').select('key,value');
  if (error) { console.error(error); return; }
  App.settings = {};
  (data || []).forEach(r => { App.settings[r.key] = r.value; });
  if (!App.lang) App.lang = App.settings.default_lang || 'ar';
}

async function loadRate() {
  const { data } = await sb.from('current_rate').select('*').maybeSingle();
  App.rate = data || null;
  return App.rate;
}

function num(n, digits) {
  return Number(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
function fmtUSD(n) { return n == null ? '—' : '$' + num(n, 2); }
function fmtSYP(n) { return n == null ? '—' : num(n, 0) + ' ' + t('syp'); }
function fmtSYPOld(n) { return n == null ? '' : num(n * 100, 0) + ' ' + t('sypOld'); }
function sypFromUsd(usd) {
  if (usd == null || !App.rate) return null;
  const step = Math.max(Number(App.settings.syp_rounding) || 1, 1);
  return Math.round(usd * App.rate.usd_to_syp / step) * step;
}
function fmtDate(d) {
  return new Date(d).toLocaleString(App.lang === 'ar' ? 'ar-SY-u-nu-latn' : 'en-GB',
    { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function toast(msg, kind) {
  const el = document.createElement('div');
  el.className = 'toast ' + (kind || 'ok');
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('show'), 10);
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 3500);
}

function errMsg(e) {
  if (!e) return t('error');
  return (e.message || String(e)).replace(/^.*?: /, '');
}

const ICON_BOX = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 3 3 7.5v9L12 21l9-4.5v-9L12 3Z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/></svg>';
