// Weather per stage from Open-Meteo (free, no key).
// Within 16 days: forecast. Further out: same date last year, labelled as such.
const cache = new Map();
const CODES = [[0, 'Clear', '☀'], [2, 'Partly cloudy', '⛅'], [3, 'Cloudy', '☁'], [48, 'Fog', '🌫'], [57, 'Drizzle', '🌦'], [67, 'Rain', '🌧'], [77, 'Snow', '🌨'], [82, 'Showers', '🌦'], [86, 'Snow showers', '🌨'], [99, 'Thunderstorms', '⛈']];
export const describe = code => { for (const [max, label, icon] of CODES) if (code <= max) return { label, icon }; return { label: '–', icon: '·' }; };

const iso = d => d.toISOString().slice(0, 10);
export async function weatherFor([lon, lat], dateStr) {
  if (!dateStr) return null;
  const date = new Date(dateStr + 'T12:00:00Z'), today = new Date(); today.setUTCHours(12, 0, 0, 0);
  const days = Math.round((date - today) / 864e5);
  const key = `${lon.toFixed(2)},${lat.toFixed(2)},${dateStr}`;
  if (cache.has(key)) return cache.get(key);
  const p = (async () => {
    const q = `latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto`;
    let url, kind;
    if (days >= 0 && days <= 15) { url = `https://api.open-meteo.com/v1/forecast?${q}&start_date=${dateStr}&end_date=${dateStr}`; kind = 'forecast'; }
    else {
      const ly = new Date(date); ly.setUTCFullYear(days < 0 ? date.getUTCFullYear() : date.getUTCFullYear() - 1);
      if (ly > new Date(Date.now() - 6 * 864e5)) ly.setUTCFullYear(ly.getUTCFullYear() - 1);
      url = `https://archive-api.open-meteo.com/v1/archive?${q}&start_date=${iso(ly)}&end_date=${iso(ly)}`; kind = days < 0 ? 'recorded' : 'last year';
    }
    const r = await fetch(url); if (!r.ok) throw new Error('weather');
    const j = await r.json(), d = j.daily;
    return { kind, code: d.weather_code[0], tmax: d.temperature_2m_max[0], tmin: d.temperature_2m_min[0], rain: d.precipitation_sum[0], wind: d.wind_speed_10m_max[0] };
  })().catch(() => null);
  cache.set(key, p); return p;
}
