const API_BASE = 'https://api.data.gov.my/weather';
const LOCATION_TYPES = {Ds:'District', Tn:'Town', Rc:'Recreation area', St:'State', Dv:'Division'};
const TIME_ZONE = 'Asia/Kuala_Lumpur';
const FALLBACK_LOCATIONS = [
  {name:'Kuala Lumpur', state:'Kuala Lumpur'}, {name:'Petaling Jaya', state:'Selangor'},
  {name:'Shah Alam', state:'Selangor'}, {name:'Klang', state:'Selangor'},
  {name:'George Town', state:'Pulau Pinang'}, {name:'Butterworth', state:'Pulau Pinang'},
  {name:'Johor Bahru', state:'Johor'}, {name:'Batu Pahat', state:'Johor'},
  {name:'Melaka', state:'Melaka'}, {name:'Alor Setar', state:'Kedah'},
  {name:'Langkawi', state:'Kedah'}, {name:'Ipoh', state:'Perak'},
  {name:'Kuantan', state:'Pahang'}, {name:'Kota Bharu', state:'Kelantan'},
  {name:'Kuala Terengganu', state:'Terengganu'}, {name:'Seremban', state:'Negeri Sembilan'},
  {name:'Kuching', state:'Sarawak'}, {name:'Sibu', state:'Sarawak'},
  {name:'Miri', state:'Sarawak'}, {name:'Kota Kinabalu', state:'Sabah'},
  {name:'Sandakan', state:'Sabah'}, {name:'Tawau', state:'Sabah'},
  {name:'Kangar', state:'Perlis'}, {name:'Putrajaya', state:'Putrajaya'},
  {name:'Labuan', state:'Labuan'}
];
const STATES = ['kelantan','terengganu','johor','melaka','negeri sembilan','selangor','perak','pulau pinang','kedah','perlis','pahang','sarawak','sabah','kuala lumpur','putrajaya','labuan'];
const STATE_PATTERN = new RegExp(`\\b(?:${STATES.join('|')})\\b`, 'g');

// Checked in order: storms before rain, "no rain" before rain.
const CONDITIONS = [
  ['ribut petir', 'storm'],
  ['tiada hujan', 'sun'],
  ['hujan', 'rain'],
  ['berjerebu', 'haze']
];
const ENGLISH = new Map([
  ['Berjerebu','Hazy'],['Tiada hujan','No rain'],['Hujan','Rain'],
  ['Hujan di beberapa tempat','Scattered rain'],['Hujan di satu dua tempat','Isolated rain'],
  ['Hujan di satu dua tempat di kawasan pantai','Isolated coastal rain'],
  ['Hujan di satu dua tempat di kawasan pedalaman','Isolated inland rain'],
  ['Ribut petir','Thunderstorms'],['Ribut petir di beberapa tempat','Scattered thunderstorms'],
  ['Ribut petir di beberapa tempat di kawasan pedalaman','Inland thunderstorms'],
  ['Ribut petir di satu dua tempat','Isolated thunderstorms'],
  ['Ribut petir di satu dua tempat di kawasan pantai','Isolated coastal thunderstorms'],
  ['Ribut petir di satu dua tempat di kawasan pedalaman','Isolated inland thunderstorms'],
  ['Ribut petir di kebanyakan tempat','Widespread thunderstorms'],['Hujan di kebanyakan tempat','Widespread rain'],
  ['Ribut petir di beberapa tempat di kawasan pantai','Scattered coastal thunderstorms'],
  ['Hujan di beberapa tempat di kawasan pantai','Scattered coastal rain'],
  ['Hujan di beberapa tempat di kawasan pedalaman','Scattered inland rain'],
  ['Pagi','Morning'],['Petang','Afternoon'],['Malam','Night'],
  ['Pagi dan Petang','Morning & afternoon'],['Pagi dan Malam','Morning & night'],
  ['Petang dan Malam','Afternoon & night'],['Sepanjang Hari','Throughout the day']
].map(([malay, english]) => [malay.toLowerCase(), english]));

const CLOUD = 'M7 17h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 8.2 4.5 4.5 0 0 0 7 17Z';
const CLOUD_HIGH = 'M7 14h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 5.2 4.5 4.5 0 0 0 7 14Z';
const ICONS = {
  sun: `<circle class="sun-core" cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6m12 12 1.4 1.4M2.5 12h2m15 0h2M4.6 19.4 6 18M18 6l1.4-1.4"/>`,
  moon: `<path d="M19.5 14.6A7.6 7.6 0 0 1 9.4 4.5a7.6 7.6 0 1 0 10.1 10.1Z"/>`,
  cloud: `<path d="${CLOUD}"/>`,
  rain: `<path d="${CLOUD_HIGH}"/><path d="m8.5 17-1 3m4.5-3-1 3m4.5-3-1 3"/>`,
  storm: `<path d="${CLOUD_HIGH}"/><path d="m12.8 15.5-2.3 3.5h3l-2.2 3.5"/>`,
  haze: `<path d="M3 8h13M7 12h14M3 16h13M8 20h10"/><circle class="sun-core" cx="18.5" cy="5" r="2"/>`
};
const UI_ICONS = {
  alert: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5 2.8 19.2a1.2 1.2 0 0 0 1 1.8h16.4a1.2 1.2 0 0 0 1-1.8L12 3.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 9.5v4m0 3h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="m8 12.5 2.7 2.7L16 9.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v5m0-8h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};

const state = { location: FALLBACK_LOCATIONS[0], forecasts:[], warnings:[], searchLocations:FALLBACK_LOCATIONS, request:0 };
const $ = (id) => document.getElementById(id);
const safe = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const translate = (value) => ENGLISH.get(String(value ?? '').trim().toLowerCase()) || value || 'Forecast available';
const degrees = (value) => value == null ? '—' : `${value}°`;
const getLocation = (row) => row?.location?.location_name || row?.location_name || '';

function weatherIcon(kind, className = 'weather-icon') {
  return `<svg class="${className}" data-kind="${kind}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[kind] || ICONS.cloud}</svg>`;
}
function describe(text = '', {night = false} = {}) {
  const normalized = text.toLowerCase();
  const match = CONDITIONS.find(([key]) => normalized.includes(key));
  let kind = match ? match[1] : 'cloud';
  if (night && kind === 'sun') kind = 'moon';
  return {label: translate(text), kind};
}
function klHour() {
  return Number(new Intl.DateTimeFormat('en-GB', {timeZone:TIME_ZONE, hour:'numeric', hourCycle:'h23'}).format(new Date()));
}
function todayString() {
  return new Intl.DateTimeFormat('en-CA', {timeZone:TIME_ZONE, year:'numeric', month:'2-digit', day:'2-digit'}).format(new Date());
}
function formatDate(date, options) {
  if (Number.isNaN(date.valueOf())) return '';
  return new Intl.DateTimeFormat('en-MY', {timeZone:TIME_ZONE, ...options}).format(date);
}
function parseApiDate(day) { return new Date(`${day}T12:00:00+08:00`); }
function todayForecast() {
  return state.forecasts.find(row => row.date === todayString()) || state.forecasts[0];
}

async function getJSON(url) {
  const response = await fetch(url, {headers:{Accept:'application/json'}, signal:AbortSignal.timeout(12000)});
  if (!response.ok) throw new Error(`Weather service responded with ${response.status}`);
  const data = await response.json();
  return Array.isArray(data) ? data : (data.data || data.results || []);
}

function setUpdated(text, loading = false) {
  const chip = $('updated-label');
  chip.dataset.state = loading ? 'loading' : 'ready';
  chip.lastElementChild.textContent = text;
}
function setLocation() {
  $('hero-place').textContent = state.location.name;
  $('hero-state').textContent = `${state.location.state || 'Malaysia'}, Malaysia`;
  $('week-location').textContent = state.location.name;
  document.title = `${state.location.name} weather — Skycast`;
}
function renderHeader() {
  const hour = klHour();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  $('date-label').textContent = `${greeting} · ${formatDate(new Date(), {weekday:'long', day:'numeric', month:'long'})}`;
}

function renderCurrent() {
  const today = todayForecast();
  const hero = $('hero');
  if (!today) {
    hero.dataset.sky = 'cloudy';
    $('hero-icon').innerHTML = weatherIcon('cloud', 'hero-svg');
    $('hero-temp').textContent = '—';
    $('hero-condition').textContent = 'No forecast published for today yet';
    $('detail-low').textContent = '—'; $('detail-high').textContent = '—'; $('detail-summary').textContent = '—';
    return;
  }
  const isNight = klHour() >= 19 || klHour() < 7;
  const text = isNight
    ? (today.night_forecast || today.summary_forecast)
    : (today.summary_forecast || today.afternoon_forecast || today.morning_forecast);
  const details = describe(text, {night:isNight});
  const sky = {sun:'clear', moon:'night', cloud:'cloudy', rain:'rain', storm:'storm', haze:'haze'}[details.kind];
  hero.dataset.sky = isNight && sky === 'clear' ? 'night' : sky;
  $('hero-icon').innerHTML = weatherIcon(details.kind, 'hero-svg');
  $('hero-temp').textContent = today.max_temp ?? '—';
  $('hero-condition').textContent = isNight ? `Tonight: ${details.label}` : details.label;
  $('detail-low').textContent = degrees(today.min_temp);
  $('detail-high').textContent = degrees(today.max_temp);
  $('detail-summary').textContent = today.summary_when ? translate(today.summary_when) : 'All day';
}

function renderPeriods() {
  const today = todayForecast();
  if (!today) {
    $('period-list').innerHTML = `<li class="empty">${UI_ICONS.info}<div><strong>No published forecast</strong><p>MET Malaysia hasn’t published today’s outlook for this location.</p></div></li>`;
    return;
  }
  const periods = [['Morning','morning_forecast',false], ['Afternoon','afternoon_forecast',false], ['Night','night_forecast',true]];
  $('period-list').innerHTML = periods.map(([label, key, night]) => {
    const value = today[key] || today.summary_forecast || 'Forecast not available';
    const weather = describe(value, {night});
    return `<li class="period">${weatherIcon(weather.kind)}<div><span class="period-time">${label}</span><span class="period-condition" title="${safe(value)}">${safe(weather.label)}</span></div></li>`;
  }).join('');
}

function renderWeek() {
  const forecasts = [...state.forecasts].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 7);
  if (!forecasts.length) {
    $('forecast-list').innerHTML = `<li class="empty">${UI_ICONS.info}<div><strong>7-day forecast unavailable</strong><p>No official forecast is currently published for this location.</p></div></li>`;
    return;
  }
  const temps = forecasts.flatMap(row => [row.min_temp, row.max_temp]).filter(value => value != null).map(Number);
  const low = Math.min(...temps), high = Math.max(...temps), span = Math.max(high - low, 1);
  const today = todayString();
  $('forecast-list').innerHTML = forecasts.map(row => {
    const summary = describe(row.summary_forecast || row.afternoon_forecast || row.morning_forecast);
    const date = parseApiDate(row.date);
    const isToday = row.date === today;
    const day = isToday ? 'Today' : formatDate(date, {weekday:'short'});
    const hasRange = row.min_temp != null && row.max_temp != null;
    const left = hasRange ? ((row.min_temp - low) / span) * 100 : 0;
    const width = hasRange ? Math.max(((row.max_temp - row.min_temp) / span) * 100, 4) : 0;
    const label = `${formatDate(date, {weekday:'long', day:'numeric', month:'long'})}: ${summary.label}, low ${degrees(row.min_temp)}, high ${degrees(row.max_temp)}`;
    return `<li class="day${isToday ? ' is-today' : ''}" aria-label="${safe(label)}">
      <div class="day-name"><strong>${safe(day)}</strong><span>${safe(formatDate(date, {day:'numeric', month:'short'}))}</span></div>
      ${weatherIcon(summary.kind)}
      <span class="day-cond" title="${safe(summary.label)}">${safe(summary.label)}</span>
      <span class="day-range" aria-hidden="true"><span class="lo">${safe(degrees(row.min_temp))}</span><span class="range-track"><span class="range-fill" data-left="${left}" data-width="${width}"></span></span><span class="hi">${safe(degrees(row.max_temp))}</span></span>
    </li>`;
  }).join('');
  // Set positions through CSSOM: the Content-Security-Policy blocks inline style attributes.
  $('forecast-list').querySelectorAll('.range-fill').forEach(bar => {
    bar.style.left = `${bar.dataset.left}%`;
    bar.style.width = `${bar.dataset.width}%`;
  });
}

function getWarningsForLocation(warnings) {
  const name = state.location.name.toLowerCase();
  const locationState = (state.location.state || '').toLowerCase();
  const now = new Date();
  return warnings.filter(warning => {
    const validTo = warning.valid_to ? new Date(warning.valid_to) : null;
    if (validTo && !Number.isNaN(validTo.valueOf()) && validTo < now) return false;
    const heading = `${warning.heading_en || warning.warning_issue?.title_en || ''}`.trim().toLowerCase();
    if (heading === 'no advisory' || heading === 'no warning') return false;
    const text = `${warning.heading_en || ''} ${warning.text_en || ''} ${warning.instruction_en || ''}`.toLowerCase();
    if (!name || text.includes(name)) return true;
    const mentionedStates = text.match(STATE_PATTERN) || [];
    return mentionedStates.length === 0 || mentionedStates.includes(locationState);
  });
}

function renderWarnings() {
  const warnings = getWarningsForLocation(state.warnings);
  $('alert-count').hidden = warnings.length === 0;
  $('alert-count').textContent = warnings.length;
  $('alert-count').setAttribute('aria-label', `${warnings.length} active`);
  if (!warnings.length) {
    $('alerts-list').innerHTML = `<div class="empty">${UI_ICONS.check}<div><strong>No active weather warnings</strong><p>No current MET Malaysia warnings apply to ${safe(state.location.name)}.</p></div></div>`;
    return;
  }
  const when = (value) => value ? formatDate(new Date(value), {day:'numeric', month:'short', hour:'numeric', minute:'2-digit'}) : '';
  $('alerts-list').innerHTML = warnings.slice(0, 8).map(warning => {
    const title = warning.heading_en || warning.warning_issue?.title_en || 'Official weather warning';
    const body = warning.text_en || 'An active weather warning has been issued by MET Malaysia.';
    const start = when(warning.valid_from), end = when(warning.valid_to);
    const valid = start || end ? `<p class="alert-valid">Valid ${start ? `from ${safe(start)}` : ''}${end ? ` until ${safe(end)}` : ''}</p>` : '';
    return `<article class="alert"><div class="alert-head">${UI_ICONS.alert}<h3 class="alert-title">${safe(title)}</h3></div><p class="alert-body">${safe(body)}</p>${valid}</article>`;
  }).join('');
}

async function fetchForecast(location, request) {
  // The API's `contains` filter is case-sensitive, so keep the official capitalisation.
  const query = `${location.name}@location__location_name`;
  const rows = await getJSON(`${API_BASE}/forecast?contains=${encodeURIComponent(query)}&sort=date&limit=60`);
  if (request !== state.request) return;
  const matching = rows.filter(row => getLocation(row).toLowerCase() === location.name.toLowerCase()
    && typeof row.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(row.date));
  state.forecasts = [...new Map(matching.map(row => [row.date, row])).values()].sort((a, b) => a.date.localeCompare(b.date));
  renderCurrent(); renderPeriods(); renderWeek();
}
async function fetchWarnings(request) {
  try {
    const warnings = await getJSON(`${API_BASE}/warning?limit=200`);
    if (request !== state.request) return;
    state.warnings = warnings;
    renderWarnings();
  } catch {
    $('alerts-list').innerHTML = `<div class="empty">${UI_ICONS.info}<div><strong>Warnings are temporarily unavailable</strong><p>Try refreshing the official weather feed.</p></div></div>`;
  }
}
async function loadWeather(location = state.location) {
  const request = ++state.request;
  state.location = location;
  setLocation(); renderHeader();
  $('error-banner').hidden = true;
  $('loading-banner').textContent = `Loading the forecast for ${location.name}…`;
  $('refresh-button').setAttribute('aria-busy', 'true');
  setUpdated('Updating…', true);
  const [forecastOutcome] = await Promise.allSettled([fetchForecast(location, request), fetchWarnings(request)]);
  if (request !== state.request) return;
  $('refresh-button').removeAttribute('aria-busy');
  if (forecastOutcome.status === 'rejected') {
    $('error-banner').hidden = false;
    $('loading-banner').textContent = 'The forecast could not be loaded.';
    setUpdated('Offline', true);
    return;
  }
  $('loading-banner').textContent = `Forecast for ${location.name} loaded.`;
  setUpdated(`Updated ${formatDate(new Date(), {hour:'numeric', minute:'2-digit'})}`);
}

function setupSearch() {
  const input = $('location-search');
  const list = $('search-results');
  let matches = [], active = -1, timer, pending = false;
  const remoteCache = new Map();
  const knownState = new Map(FALLBACK_LOCATIONS.map(place => [place.name.toLowerCase(), place.state]));
  // The API filter is case-sensitive and names are title case, so "kota k" becomes "Kota K".
  const titleCase = (text) => text.trim().replace(/\s+/g, ' ').toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, gap, letter) => gap + letter.toUpperCase());

  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); active = -1; };
  const choose = (place) => { if (!place) return; input.value = ''; close(); loadWeather(place); };
  function highlight(index) {
    const options = list.querySelectorAll('[role="option"]');
    if (!options.length) return;
    active = (index + options.length) % options.length;
    options.forEach((option, i) => option.setAttribute('aria-selected', String(i === active)));
    input.setAttribute('aria-activedescendant', options[active].id);
    options[active].scrollIntoView({block:'nearest'});
  }
  function render() {
    const needle = input.value.trim().toLowerCase();
    if (!needle) { close(); return; }
    const local = state.searchLocations.filter(place => place.name.toLowerCase().includes(needle) || place.state.toLowerCase().includes(needle));
    const remote = remoteCache.get(titleCase(needle)) || [];
    matches = [...new Map([...local, ...remote].map(place => [place.name.toLowerCase(), place])).values()].slice(0, 10);
    const status = pending ? '<li class="no-results" role="presentation">Searching official forecast locations…</li>'
      : matches.length ? '' : '<li class="no-results" role="presentation">No Malaysian forecast locations found</li>';
    list.innerHTML = matches.map((place, i) => `<li id="search-option-${i}" class="search-result" role="option" aria-selected="false" data-index="${i}"><span>${safe(place.name)}</span><small>${safe(place.state)}</small></li>`).join('') + status;
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    active = -1;
    input.removeAttribute('aria-activedescendant');
  }
  async function searchRemote(term) {
    if (term.length < 2 || remoteCache.has(term)) return;
    pending = true; render();
    try {
      const url = `${API_BASE}/forecast?contains=${encodeURIComponent(`${term}@location__location_name`)}&filter=${encodeURIComponent(`${todayString()}@date`)}&limit=40`;
      const rows = await getJSON(url);
      remoteCache.set(term, rows.map(row => {
        const name = getLocation(row);
        const type = LOCATION_TYPES[String(row.location?.location_id || '').slice(0, 2)];
        return {name, state: knownState.get(name.toLowerCase()) || type || 'Malaysia'};
      }).filter(place => place.name));
    } catch { /* Keep showing the built-in matches. */ }
    pending = false;
    if (titleCase(input.value) === term && document.activeElement === input) render();
  }

  input.addEventListener('focus', () => { if (input.value.trim()) render(); });
  input.addEventListener('input', () => {
    render();
    clearTimeout(timer);
    const term = titleCase(input.value);
    timer = setTimeout(() => searchRemote(term), 350);
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') { event.preventDefault(); if (list.hidden) render(); highlight(active + 1); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); highlight(active - 1); }
    else if (event.key === 'Enter') { if (!list.hidden && matches.length) { event.preventDefault(); choose(matches[Math.max(active, 0)]); } }
    else if (event.key === 'Escape') { if (!list.hidden) close(); else input.blur(); }
  });
  list.addEventListener('mousedown', event => event.preventDefault());
  list.addEventListener('click', event => {
    const option = event.target.closest('[role="option"]');
    if (option) choose(matches[Number(option.dataset.index)]);
  });
  input.addEventListener('blur', close);

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  $('search-kbd').textContent = isMac ? '⌘ K' : 'Ctrl K';
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); input.focus(); input.select(); }
  });
}

renderHeader();
setupSearch();
$('refresh-button').addEventListener('click', () => loadWeather());
$('retry-button').addEventListener('click', () => loadWeather());
loadWeather();
