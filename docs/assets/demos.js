// Self-contained exhibits. Only Employee Harness replays recorded test outcomes.
const projectDemos = (() => {
  const mounted = new WeakSet();
  const options = (key, label, names, selected = 0) =>
    `<div class="ex-choices" role="group" aria-label="${label}">${names.map((name, i) =>
      `<button type="button" data-choice="${key}" value="${i}" aria-pressed="${i === selected}">${name}</button>`
    ).join('')}</div>`;
  const status = '<div class="ex-note" role="status" aria-atomic="true"></div>';
  const source = [
    ['Help page', 15, '2 May', 'You can cancel within 15 minutes of placing an order.'],
    ['Ticket 84', 10, '6 May', 'Kitchens start preparing orders after 10 minutes. Let’s close cancellations then.'],
    ['PR 96', 10, '8 May', 'Hide the Cancel button and reject requests once the order is 10 minutes old.']
  ];
  const archeode = {
    caption: 'Illustration · Inspect a source',
    markup: () => `
      <div class="ex-title">It’s been 12 minutes. Can I still cancel?</div>
      ${options('source', 'Read a source', source.map(([name, min]) =>
        `<span>${name}</span><b>${min} min</b>`))}
      <svg class="ex-thread" aria-hidden="true" viewBox="0 0 300 20" preserveAspectRatio="none">
        <path d="M50 0v3q0 7 7 7h86q7 0 7 7v3"/>
        <path d="M150 0v20"/>
        <path d="M250 0v3q0 7-7 7h-86q-7 0-7 7v3"/>
      </svg>
      <div class="ex-quote" aria-live="polite"></div>
      <div class="ex-row"><span>Try a cutoff</span>${options('cutoff','Proposed cancellation cutoff',['10 min','15 min'])}</div>
      ${status}`,
    update(root, read) {
      const selected = read('source');
      const [, , date, quote] = source[selected];
      const excerpt = root.querySelector('.ex-quote');
      if (excerpt.dataset.selected !== String(selected)) {
        excerpt.dataset.selected = selected;
        excerpt.innerHTML = `<span>${date}</span> “${quote}”`;
        root.querySelectorAll('.ex-thread path').forEach((path, i) => path.classList.toggle('ex-active', i === selected));
      }
      return read('cutoff')
        ? 'Yes. Keep the help page, revisit the kitchen agreement and change the checkout code.'
        : 'No. Checkout follows the kitchen agreement. The help page promises five extra minutes.';
    }
  };

  // Move matched pairs out from the midpoint so the mean is invariant.
  const shape = {
    caption: 'Illustrative survey · 8 replies',
    markup: () => `
      <div class="ex-row"><span class="ex-title">How much do they agree?</span><span class="ex-number">Avg 3 / 5</span></div>
      <div class="ex-plot" aria-hidden="true">${[1,2,3,4,5].map(n =>
        `<div><span class="ex-votes"></span>${n}</div>`).join('')}</div>
      <label class="ex-scale"><span>All pick 3</span>
        <input aria-label="Pairs of replies split between 1 and 5" type="range" min="0" max="4" value="0">
        <span>Split 1 and 5</span>
      </label>${status}`,
    update(root, read, slider) {
      const n = +slider.value;
      const counts = [n, 0, 8 - 2*n, 0, n];
      root.querySelectorAll('.ex-votes').forEach((stack, i) => {
        stack.innerHTML = '<i></i>'.repeat(counts[i]);
      });
      slider.setAttribute('aria-valuetext', `${n} rated 1, ${counts[2]} rated 3, ${n} rated 5`);
      if (!n) return 'All eight chose the midpoint. I’d ask what a better day at work would look like.';
      if (n === 4) return 'Four chose 1 and four chose 5. Nobody chose the average. I’d ask where their experiences differ.';
      return `${counts[2]} chose 3. Moving ${n} to each extreme leaves the average unchanged.`;
    }
  };

  const delivery = {
    caption: 'Illustration · Checkout rounding',
    markup: () => `
      <div class="ex-pair">
        <div>Model estimate<b class="ex-estimate"></b></div>
        <div>Shown at checkout<b class="ex-promise"></b></div>
      </div>
      <div class="ex-stair" aria-hidden="true">
        <span>30 min</span><span>35 min</span><i></i>
      </div>
      <input type="range" min="290" max="310" value="299" aria-label="Estimated delivery time">
      <div class="ex-ticks" aria-hidden="true"><span>29 min</span><span>30</span><span>31 min</span></div>
      <div class="ex-row"><span>Compare estimates</span>
        <div class="ex-choices"><button type="button" data-set="299">29.9</button><button type="button" data-set="301">30.1</button></div>
      </div>${status}`,
    update(root, read, slider) {
      // Integer tenths keep exactly 30 minutes on the lower step.
      const t = +slider.value;
      const estimate = (t/10).toFixed(1);
      const promise = Math.ceil(t/50) * 5;
      root.querySelector('.ex-estimate').textContent = estimate + ' min';
      root.querySelector('.ex-promise').textContent = promise + ' min';
      root.style.setProperty('--ex-position', (t-290)*5 + '%');
      root.style.setProperty('--ex-rise', t > 300 ? '10px' : '42px');
      slider.setAttribute('aria-valuetext', estimate + ' minutes');
      root.querySelectorAll('[data-set]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.set === t));
      if (t === 299) return 'The app rounds up to five-minute steps. Try adding 12 seconds to the estimate.';
      if (t === 301) return 'Just 12 seconds beyond 29.9 minutes, the customer sees a five-minute jump.';
      return t <= 300 ? 'The promise stays at 30 minutes right up to the cutoff.' :
        'Once the estimate passes 30 minutes, the next five-minute step is 35.';
    }
  };

  // Employee-Harness/demo/qa-pilot-simulation.ts and test/qa-pilot-simulation.test.ts.
  // Day numbers reflect the start of each expected response window.
  const events = [
    [1, 'Unassigned checkout issue', 'The team gets a ticket for a lost shipping address.'],
    [1, 'Expired sessions', 'The agent escalates the lingering session report.'],
    [2, 'Broken build', 'The agent files a ticket while the build is still failing.'],
    [3, 'Shared cart', 'The agent escalates the report within four hours.'],
    [5, 'Flaky checkout test', 'Repeated failures that pass on retry get a ticket.'],
    [6, 'Integration tests', 'The agent files a ticket for the failing test suite.'],
    [6, 'Extended outage', 'After a day of failures the engineering manager hears about it.'],
    [8, 'Release gate', 'The agent opens a ticket during the 18-hour failure.'],
    [10, 'Payment retries', 'The team gets a ticket for a long-standing duplicate cart issue.']
  ];
  const employee = {
    caption: 'Simulation replay · 14 days',
    markup: () => `
      <div class="ex-row"><span class="ex-title">Team requests caught</span><b class="ex-number"></b></div>
      ${options('gate','Workflow discovery',['Default checks','Include Release gate'])}
      <div class="ex-events">
        ${options('event','Inspect a team request', events.map(([,name],i) =>
          `<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m7 12 3 3 7-7"/></svg><span>${i+1}</span>`
        ),7)}
      </div>${status}
      <div class="ex-foot">Both runs produced zero unwanted alerts.</div>`,
    update(root, read) {
      const mapped = read('gate');
      const selected = read('event');
      const [day,name,detail] = events[selected];
      root.querySelector('.ex-number').textContent = (mapped ? 9 : 8) + ' / 9';
      root.querySelectorAll('[data-choice="event"]').forEach((button,i) => {
        const missed = i === 7 && !mapped;
        button.classList.toggle('ex-miss', missed);
        button.setAttribute('aria-label', `Request ${i+1}, ${events[i][1]}, ${missed ? 'missed' : 'caught'}`);
      });
      const result = selected === 7 && !mapped ? 'The check fails for 18 hours. Its name falls outside the default list, so nobody gets a ticket.' : detail;
      return `<b>Day ${day} · ${name}</b> ${result}`;
    }
  };

  // A diagram of one-second samples. No footage, model or playback is loaded.
  const film = () => Array.from({length:8}, (_,i) => `
    <svg viewBox="0 0 48 32" aria-hidden="true">
      <g><circle cx="${9+i*4}" cy="8" r="3"/>
      <path d="M0 21 13 10 29 24M21 17 34 12 48 22M0 26h48M4 29h9m24 0h9"/>
      ${i >= 3 && i < 6 ? '<path d="M24 28V16"/><rect x="13" y="7" width="22" height="13"/><path d="M16 16l4-5 4 5 4-5 4 5"/>' : ''}
      </g>
    </svg>`).join('');
  const adaptive = {
    caption: 'Illustration · 1 frame per second',
    markup: () => `
      <div class="ex-row"><span>Roadside sign</span>${options('effect','Picture treatment',['Show','Blur','Hide'],1)}</div>
      <div class="ex-film" aria-hidden="true">${film()}</div>
      <div class="ex-ruler" aria-hidden="true"><span>0:00</span><span>0:02</span><span>0:04</span><span>0:06</span><span>0:08</span></div>
      <div class="ex-film ex-filtered" aria-hidden="true">${film()}</div>
      <label class="ex-scale"><span>Start</span><input type="range" min="0" max="5" value="2" aria-label="Start of marked interval">
        <span class="ex-time"></span></label>${status}`,
    update(root, read, slider) {
      const from = +slider.value;
      const effect = ['show','blur','hide'][read('effect')];
      root.querySelector('.ex-time').textContent = `0:0${from} – 0:06`;
      slider.setAttribute('aria-valuetext', from === 1 ? '1 second' : from + ' seconds');
      root.querySelectorAll('.ex-filtered svg').forEach((frame, i) => {
        frame.dataset.effect = i >= from && i < 6 ? effect : '';
      });
      if (effect === 'show') return 'Both strips show the original scene. The mark stays on the timeline for another viewer.';
      if (from === 3) return 'The edit now covers exactly the three seconds with the sign. The original prediction stays at 0:02.';
      return from < 3 ? 'The sign appears at 0:03. The filter starts early. Move the start to spare the clear frames.' :
        'Part of the sign slips through. Move the start back to 0:03 to cover it.';
    }
  };

  const all = { archeode, shape, delivery, employee, adaptive };
  function render(id) {
    if (!Object.hasOwn(all, id)) return '';
    const demo = all[id];
    return `<div class="exhibit" data-exhibit="${id}" role="group" aria-label="${demo.caption}">
      <div class="ex-caption">${demo.caption}</div>${demo.markup()}</div>`;
  }

  function mount(root) {
    if (mounted.has(root)) return;
    mounted.add(root);
    const demo = all[root.dataset.exhibit];
    const slider = root.querySelector('input');
    const read = key => +root.querySelector(`[data-choice="${key}"][aria-pressed="true"]`).value;
    const select = (key, value) => {
      root.querySelectorAll(`[data-choice="${key}"]`).forEach(button =>
        button.setAttribute('aria-pressed', +button.value === value));
    };
    const refresh = () => {
      const note = root.querySelector('.ex-note');
      const text = demo.update(root, read, slider);
      if (note.innerHTML !== text) note.innerHTML = text;
    };
    root.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const key = button.dataset.choice;
      if (key) {
        select(key, +button.value);
        if (key === 'gate') select('event', 7);
      } else if (button.dataset.set) slider.value = button.dataset.set;
      refresh();
    });
    slider?.addEventListener('input', refresh);
    refresh();
  }
  return { render, mount };
})();

function renderDemo(id) {
  return projectDemos.render(id);
}

function setupDemos() {
  document.querySelectorAll('[data-exhibit]').forEach(projectDemos.mount);
}
