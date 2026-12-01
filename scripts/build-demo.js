// Writes the sample plan into index.html with the same renderer as the shared
// plan page (api/_lib/planView.js), so the home page shows exactly what an
// invited person sees.
//
//   node scripts/build-demo.js          rewrite index.html
//   node scripts/build-demo.js --check  exit 1 if index.html is out of date
//
// Not deployed (.vercelignore). tests/site.test.js runs the same check.

const fs = require('node:fs');
const path = require('node:path');
const { planContent, lightBar, formatTime } = require('../api/_lib/planView.js');

const INDEX = path.join(__dirname, '..', 'index.html');

// Fixed so the date label never gains a year when the script is re-run later.
const NOW = new Date('2026-11-29T12:00:00Z');

// An invented plan in San Miguel de Allende, where every spot carries the
// owner's own photos (the screenshots use the same plan). Light times are what
// the backend's lightFor() computes for 19 December 2026 (suncalc, local noon),
// rounded to the minute. Refresh them from the demo plan's preview response if
// the date moves.
const SAMPLE_PLAN = {
  status: 'ok',
  can_join: true,
  plan: {
    title: 'San Miguel golden hour',
    status: 'scheduled',
    scheduled_for: '2026-12-19T22:00:00Z',
    notes: 'Meet at the Jardín. Bring the 35mm.'
  },
  owner: { display_name: 'Lena', avatar_url: null },
  crew_count: 3,
  timezone: 'America/Mexico_City',
  light: {
    date: '2026-12-19',
    timezone: 'America/Mexico_City',
    sunrise: '2026-12-19T13:14:00Z',
    golden_morning_end: '2026-12-19T13:47:00Z',
    golden_evening_start: '2026-12-19T23:33:00Z',
    sunset: '2026-12-20T00:06:00Z'
  },
  stops: [
    {
      name: 'Calle Aldama',
      address: 'Calle Aldama',
      city: 'San Miguel de Allende',
      timezone: 'America/Mexico_City',
      scheduled_at: '2026-12-19T22:50:00Z',
      notes: 'Warm walls in the low sun'
    },
    {
      name: 'Calle de Jesús',
      address: 'Calle de Jesús',
      city: 'San Miguel de Allende',
      timezone: 'America/Mexico_City',
      scheduled_at: '2026-12-19T23:25:00Z',
      notes: 'The Parroquia at the end of the street'
    },
    {
      name: 'Jardín Principal',
      address: 'Jardín Principal',
      city: 'San Miguel de Allende',
      timezone: 'America/Mexico_City',
      scheduled_at: '2026-12-19T23:50:00Z',
      notes: 'Golden light on the Parroquia'
    }
  ]
};

function demoBlock() {
  return `<div class="demo planview" aria-label="Sample plan, as the crew sees it in a browser">
      ${planContent(SAMPLE_PLAN, NOW, { demo: true })}
      <span class="button join-preview" aria-hidden="true">Join Lena’s crew</span>
          </div>`;
}

function dayBlock() {
  const items = SAMPLE_PLAN.stops
    .map(
      (stop, i) => `<li>
              <time datetime="${stop.scheduled_at}">${formatTime(stop.scheduled_at, stop.timezone)}</time>
              <strong>${i + 1}. ${stop.name}</strong>
              <span>${stop.notes}</span>
            </li>`
    )
    .join('\n            ');
  return `${lightBar(SAMPLE_PLAN.light, SAMPLE_PLAN.stops, { mergePercent: 2 })}
          <ol class="day-list">
            ${items}
          </ol>`;
}

const BLOCKS = { demo: demoBlock, day: dayBlock };

/** index.html with every generated block replaced by fresh output. */
function render(html) {
  let out = html;
  for (const [name, build] of Object.entries(BLOCKS)) {
    const pattern = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
    if (!pattern.test(out)) throw new Error(`index.html has no ${name} block`);
    out = out.replace(pattern, (_, start, end) => `${start}\n          ${build()}\n          ${end}`);
  }
  return out;
}

if (require.main === module) {
  const current = fs.readFileSync(INDEX, 'utf8');
  const next = render(current);
  if (process.argv.includes('--check')) {
    if (next !== current) {
      console.error('index.html is out of date: run node scripts/build-demo.js');
      process.exit(1);
    }
  } else if (next !== current) {
    fs.writeFileSync(INDEX, next);
    console.log('index.html updated');
  } else {
    console.log('index.html already up to date');
  }
}

module.exports = { render, SAMPLE_PLAN, NOW };
