import groups from './events.json';

const allowed = new Set(Object.values(groups).flatMap(group => Object.keys(group)));
const calendar = new Intl.DateTimeFormat('sv-SE', {timeZone:'America/New_York'});
const reject = status => new Response(null, {status});

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return reject(405);
    if (request.headers.get('origin') !== 'https://auf.media') return reject(403);
    if (!(Number(request.headers.get('content-length') ?? Infinity) <= 512)) return reject(413);
    const data = await request.json().catch(() => null);
    if (!['home','ny27'].includes(data?.page) || !Array.isArray(data.events)
        || !data.events.length || data.events.length > 12
        || data.events.some(key => !allowed.has(key))) return reject(400);

    const day = calendar.format(new Date());
    const add = env.DB.prepare('INSERT INTO daily(day,page,event,total) VALUES(?,?,?,1) ON CONFLICT(day,page,event) DO UPDATE SET total=total+1');
    await env.DB.batch([...new Set(data.events)].map(event => add.bind(day,data.page,event)));
    return reject(204);
  }
};
