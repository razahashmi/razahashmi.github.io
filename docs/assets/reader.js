(() => {
  "use strict";

  const topics = {
    essays: ["imposter","trolley","personas","valet"],
    experiments: ["city","delivery","harness","adaptive","insurance"],
    notes: fieldNotes.map(n=>n.id)
  };
  const labels = {all:"All",essays:"Essays",experiments:"Experiments",notes:"Notes",saved:"Saved"};
  const formats = {essays:"Essay",experiments:"Experiment",notes:"Note"};
  const descriptions = {
    essays:"Personal stories and longer arguments, from a walk to class to the unease of writing with AI.",
    experiments:"Change an input, repeat a calculation and check the result against the original investigation.",
    notes:"Short observations, failed attempts and the ideas I’m still turning over."
  };
  const routeFor=p=>p.note?'#note/'+p.id:'#essay/'+p.id;
  const related = {
    // Each article leads to another essay and a question from a different medium.
    imposter: ["harness", "archeode"], trolley: ["imposter", "ballast"],
    adaptive: ["imposter", "mesh"], harness: ["delivery", "employee"],
    insurance: ["delivery", "ballast"], delivery: ["harness", "delivery"],
    city: ["personas", "city"], personas: ["city", "unscroll"],
    valet: ["city", "adaptive"]
  };
  const all = () => [...window.ESSAYS,...fieldNotes];
  const byId = id => all().find(p => p.id === id);
  const topicOf = p => Object.keys(topics).find(t => topics[t].includes(p.id));
  const route = key => key === "all" ? "#writing" : "#writing/" + key;

  // Some browsers disable storage for local HTML. Retain changes for this session.
  function preference(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  function persist(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { return false; }
  }
  const initial = preference("rh-reader-list", []);
  const saved = new Set(Array.isArray(initial) ? initial : []);
  const countSaved = () => all().filter(p => saved.has(p.id)).length;
  const sizes = [17, 19, 21, 23, 25, 27];
  const preferredSize = preference("rh-reader-size", 21);
  let size = sizes.includes(preferredSize) ? preferredSize : 21;

  function dateLine(p, short = false) {
    if(p.note)return '<span>Note '+String(p.issue).padStart(2,'0')+'</span>';
    const day = p.updated || p.date;
    return '<time datetime="' + day + '">' + (p.updated ? 'Updated ' : '') + dateLabel(day, short) + '</time>';
  }
  function bookmark(p, label = false) {
    const active = saved.has(p.id);
    const hint = active ? "Remove from saved" : "Save for later";
    return `<button type="button" class="rd-bookmark${label ? " rd-labeled" : ""}"
      data-rd-save="${p.id}" title="${hint}" aria-label="${hint}, ${safe(p.title)}" data-title="${safe(p.title)}"
      aria-pressed="${active}">${icon(active ? "saved" : "bookmark")}${label ? '<span>' + (active ? "Saved" : "Save") + '</span>' : ""}</button>`;
  }
  function postRow(p, compact = false) {
    return `<a class="rd-post${compact ? " rd-compact" : ""}" href="${routeFor(p)}">
      <div class="rd-details">${dateLine(p, true)}<span>${p.minutes} min read</span></div>
      <h3>${safe(p.title)}</h3>${compact ? "" : "<p>" + safe(p.excerpt) + "</p>"}</a>`;
  }

  // Keep the lead still while someone is reading. The four most recent experiments
  // rotate weekly on return visits. A new publication begins with its own week.
  const selections = ESSAYS.filter(p => topicOf(p) === "experiments").slice(0, 4);
  const features = {
    adaptive: ["adaptive", "Who gets the final cut?", "An experimental check shortened my player’s false blurs. It missed exactly as much footage as before. I left it off in the preview."],
    insurance: ["ballast", "Can you insure a layoff?", "What happens when the employer buying the insurance already knows a round of layoffs is coming? Try changing the terms of the contract."],
    city: ["city", "What made drivers switch to transit?", "My first simulation made every car owner drive. Once I changed that rule, I could test what faster trains meant for 500 residents."],
    delivery: ["delivery", "Twelve seconds, five minutes", "Two delivery estimates land on opposite sides of a rounding rule. Move the clock and watch what a customer sees at checkout."],
    harness: ["harness", "The agent did both jobs", "Twice, an AI agent completed the user’s Slack request and followed a hidden instruction in the same run. I had to rethink how I scored it."]
  };
  const remember = selections.findIndex(p => p.id === history.state?.featuredEssay);
  const weeks = selections.length && typeof location !== "undefined"
    ? Math.max(0, Math.floor((Date.now() - Date.parse(selections[0].updated || selections[0].date)) / 604800000)) : 0;
  let selected = remember >= 0 ? remember : weeks % Math.max(1, selections.length);
  function feature(p) {
    const [project,title,excerpt] = features[p.id] || [null,p.title,p.excerpt];
    return `<div class="rd-feature">
      <a href="${routeFor(p)}" class="rd-lead">
        <div>
          <span class="rd-caption">Featured experiment${project?" · "+work[project].name:""}</span>
          <h2>${safe(title)}</h2>
          <p>${safe(excerpt)}</p>
          <div class="rd-details">${dateLine(p)}<span>${p.minutes} min read</span></div>
          <span class="text-link">Read the experiment ${icon("forward")}</span>
        </div>
        ${project ? '<div class="rd-print">'+plate(project)+'</div>' : ""}
      </a>
      ${bookmark(p)}
    </div>`;
  }
  function featureStrip() {
    if (!selections.length) return "";
    return `<div id="featured-piece">${feature(selections[selected])}</div>
      ${selections.length > 1 ? `<div class="rd-pager" role="group" aria-label="Featured writing" hidden>
        <button type="button" data-step="-1" aria-controls="featured-piece" aria-label="Previous experiment">${icon("back")}</button>
        <span data-current>${selected+1} / ${selections.length}</span>
        <button type="button" data-step="1" aria-controls="featured-piece" aria-label="Next experiment">${icon("forward")}</button>
      </div>` : ""}`;
  }

  // Search plain text, including the contents of tables, without indexing URLs or HTML tags.
  const index = new Map();
  const normalize = s => s.toLowerCase().replace(/[‘’]/g, "'");
  function textOf(p) {
    if (!index.has(p.id)) {
      const doc = document.createElement("template");
      doc.innerHTML = articleBody(p);
      const text = doc.content.textContent.replace(/\s+/g, " ").trim();
      const meta = [p.title, labels[topicOf(p)], ...p.tags, p.date, p.updated].join(" ");
      index.set(p.id, { text, normalized: normalize(text), meta: normalize(meta) });
    }
    return index.get(p.id);
  }
  function sample(p, query) {
    if (!query) return safe(p.excerpt);
    const { text, normalized } = textOf(p);
    const hit = normalized.indexOf(query);
    if (hit < 0) return safe(p.excerpt);
    const start = hit > 66 ? text.lastIndexOf(" ", hit - 48) + 1 : 0;
    const end = text.indexOf(" ", hit + query.length + 84);
    return (start ? "…" : "") + safe(text.slice(start, hit)) +
      "<mark>" + safe(text.slice(hit, hit + query.length)) + "</mark>" +
      safe(text.slice(hit + query.length, end === -1 ? undefined : end)) + (end < 0 ? "" : "…");
  }
  function archiveRow(p, query) {
    return `<div class="rd-row">
      <a href="${routeFor(p)}">
        <div class="rd-details">${dateLine(p, true)}<span>${p.minutes} min read <em class="rd-interactive">${p.note?work[p.project].name:formats[topicOf(p)]}</em></span></div>
        <div>${p.note?`<span class="kind-caption">${p.kind}</span>`:''}<h3>${safe(p.title)}</h3><p>${sample(p, query)}</p></div>
      </a>${bookmark(p)}</div>`;
  }
  function results(key, value) {
    const query = normalize(value.trim().replace(/\s+/g, " "));
    const matching = all().filter(p => {
      if (key === "saved" && !saved.has(p.id)) return false;
      if (key === "all" && !query && p === selections[selected]) return false;

      if (Object.hasOwn(topics,key) && topicOf(p) !== key) return false;
      if (!query) return true;
      const { normalized, meta } = textOf(p);
      return normalized.includes(query) || meta.includes(query);
    });
    const published = matching.sort((a,b) => (b.updated || b.date).localeCompare(a.updated || a.date));
    const empty = key === "saved" && !query
      ? "Use a bookmark to save something to read here."
      : "No pieces match this search.";
    return `${query ? '<p class="rd-match" role="status">' + matching.length + (matching.length === 1 ? " match" : " matches") + '</p>' : ""}
      ${published.length ? '<section aria-label="Reading list"><h2 class="rd-sr">Reading list</h2>' +
        published.map(p => archiveRow(p, query)).join("") + "</section>" : ""}
      ${!matching.length ? '<p class="rd-empty">' + empty + ' ' +
        (query ? '<button type="button" data-rd-clear>Clear search</button>' : '<a href="#writing">Browse all writing</a>') + '</p>' : ""}`;
  }
  function writingPage(key) {
    if(key==="interactive")key="experiments";
    if(key==="personal"||key==="building")key="essays";
    key = Object.hasOwn(labels, key) ? key : "all";
    const query = history.state?.readerSearch || "";
    const lead = selections[selected];
    return `<div class="rd-archive" data-rd-filter="${key}">
      <div class="rd-head">
        <h1>Writing</h1>
        <div class="rd-search" role="search">
          ${icon("search")}<input type="search" aria-label="Search writing" placeholder="Search writing" maxlength="120" value="${safe(query)}">
          <button type="button" aria-label="Clear search" data-rd-clear${query ? "" : " hidden"}>${icon("close")}</button>
        </div>
      </div>
      <nav class="rd-topics" aria-label="Writing topics">${Object.entries(labels).map(([k,label]) =>
        `<a href="${route(k)}"${k === key ? ' aria-current="page"' : ''}>${label}${k === "saved" ? ' <span data-rd-count>' + countSaved() + '</span>' : ''}</a>`
      ).join("")}</nav>
      ${descriptions[key]?`<p class="section-description">${descriptions[key]}</p>`:''}
      ${lead && key === "all" ? '<div data-rd-lead' + (query ? ' hidden' : '') + '>' + featureStrip() + '</div>' : ""}
      <div data-rd-results>${results(key, query)}</div>
      <div class="rd-foot"><a href="/feed.xml" target="_blank" rel="noopener">Subscribe via RSS</a></div>
      <span class="rd-sr" role="status" data-rd-note></span>
    </div>`;
  }

  function articleBody(p) {
    return p.body.replaceAll(" →</a>", "</a>");
  }

  // Render the figures only in the article. Their switches and captions stay out of full-text search.
  const pen = '<svg aria-hidden="true" class="rd-scribble" viewBox="0 0 93 12" fill="none"><path d="M2 9Q38 2 91 5M9 10Q36 5 69 6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  function annotatedDemo(id, title, note) {
    return `<figure class="rd-figure rd-interlude">
      <figcaption>${title}</figcaption>
      ${renderDemo(id)}
      <div class="rd-aside">${note}${pen}</div>
    </figure>`;
  }
  function switchFigure(id, caption, title, label, choices, initial = 0) {
    return `<figure class="rd-figure" data-rd-figure="${id}">
      <div class="rd-credit">${caption}</div>
      <figcaption>${title}</figcaption>
      <div class="rd-switches" role="group" aria-label="${label}">${choices.map((choice, i) =>
        `<button type="button" data-rd-choice="${i}" aria-pressed="${initial === i}">${choice}</button>`).join("")}</div>
      <div data-rd-plot>${charts[id](initial)}</div>
    </figure>`;
  }

  // A single path from the cohort-export example described in the essay.
  function evidencePath(step) {
    const states = [
      ["Current", "Verified", "Supported", "Ready"],
      ["Revoked", "Stale", "Stale", "Blocked"],
      ["Renewed", "Rebuilt", "Rebuilt", "Restored"]
    ][step];
    const notes = [
      "The churn observation comes from the cohort export. The retention claim and the acquisition decision both depend on that observation.",
      "Withdrawing the export leaves the retention claim without evidence. Harness blocks the recommendation and keeps the earlier memo in the history.",
      "Renewing the export rebuilds the affected nodes in order. The kernel publishes a successor and keeps the original decision in the history."
    ];
    const labels = ["Cohort export", "Churn rate", "Retention claim", "Do not acquire"];
    const trace = step === 1 ? '<path d="m9 10 20 20M29 10 9 30"/>' : '<path d="m9 21 7 7L30 12"/>';
    const chain = labels.map((label, i) => `<div class="rd-hop">
      <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M22 3C8 1 1 12 3 23s9 15 19 14 16-9 15-18S30 1 17 4"/>${trace}</svg>
      <span>${label}</span><b>${states[i]}</b></div>`).join("");
    const note = ["One path through the evidence.", "A quote can outlive its source.", "Only the affected branches need work."][step];
    return `<div class="rd-chain" data-phase="${step}">${chain}</div>
      <div class="rd-remark">${notes[step]}</div>
      <div class="rd-aside">${note}${pen}</div>`;
  }

  // Rounded values from the three sales scenarios in the employer selection essay.
  function buyerPool(step) {
    const [buyers, multiple] = [[72, 2.2], [48, 1.7], [19, 1.2]][step];
    const dots = Array.from({length:100}, (_,i) => {
      const x = 8 + (i % 10) * 15, y = 8 + Math.floor(i/10) * 15;
      return `<path transform="translate(${x} ${y}) rotate(${i*37 % 180})"
        d="M-1-4.6C5-5 6 2 2 4S-6 3-5-1Q-4-5 1-4.5" fill="${i < buyers ? 'currentColor' : 'none'}"/>`;
    }).join("");
    return `<div class="rd-pool">
      <svg viewBox="0 0 151 151" stroke="currentColor" stroke-width="1.15" aria-hidden="true">${dots}</svg>
      <div>
        <strong>${buyers}%</strong> of buyers expect a round of layoffs.
        <strong>${multiple.toFixed(1)}×</strong> the all-firm price to break even.
      </div>
    </div>
    <div class="rd-remark">Each dot represents one of 100 buyers. Filled dots show the share expecting layoffs.</div>
    <div class="rd-aside">Change the pitch and the pool changes.${pen}</div>`;
  }

  // The same simulated 500 residents and random stream under all three policies.
  function tripShares(step) {
    const scenarios = [[23.5, 57.4, 19.1, 192.8], [17.8, 67, 15.2, 157.8], [22, 58, 20, 181.9]];
    const row = scenarios[step];
    const labels = ["Car", "Transit", "Walk + bike"];
    const glyphs = [
      '<path d="m5 15 2-6q5-2 10 0l2 6m-15 4v-5q8-2 16 0v5Zm2 0v2m12-2v2M6 16h2m8 0h2"/>',
      '<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11h14m-7-8v8m-4 7-3 4m11-4 3 4M8 14h.5m7 0h.5"/>',
      '<circle cx="5" cy="16" r="4"/><circle cx="19" cy="16" r="4"/><path d="m5 16 5-7 4 7H5m9 0 3-7H9m-1-3h4M19 16l-3-12h-3"/>'
    ];
    const bars = labels.map((label, i) => `<div class="rd-mode">
      <svg viewBox="0 0 24 24" aria-hidden="true">${glyphs[i]}</svg><span>${label}</span>
      <div aria-hidden="true" class="rd-track">
        <svg viewBox="0 0 320 12" preserveAspectRatio="none" style="width:${row[i]}%">
          <path d="M1 2Q120 0 319 2L315 9Q130 8 4 11Z" fill="currentColor"/>
          <path d="M2 5Q145 7 319 5" opacity=".25" stroke="var(--paper)" stroke-width="1.5"/>
        </svg><i style="left:${scenarios[0][i]}%"></i>
      </div><b>${row[i].toFixed(1)}%</b></div>`).join("");
    const saved = (scenarios[0][3] - row[3]).toFixed(1);
    const delta = step ? `${Number(saved)} fewer minutes per resident.` : "What would an upgrade change?";
    return `<div class="rd-modes">${bars}
      <div class="rd-remark">Weekly travel averages <strong>${row[3].toFixed(1)} minutes</strong> per resident. The ticks mark baseline trip shares.</div>
      <div class="rd-aside">${delta}${pen}</div>
    </div>`;
  }
  // Pairs retain the rounding used in the essay. Marks count wins, not their order.
  function deliveryNights(step) {
    const [policy, base, model, wins] = [
      ["P90", [160,79,"4.8"], [185,92,"0.9"], 19],
      ["P90", [159,81,"3.8"], [177,92,"1.0"], 19],
      ["P95", [3,58,"20.1"], [137,94,"1.1"], 20]
    ][step];
    const totals = (label, [net, onTime, late]) => `<div>
      <span>${label}</span><strong>${net} AED</strong><span>${onTime}% on time</span>
      <span>${late}% over 10 min late</span>
    </div>`;
    const marks = Array.from({length:20}, (_, i) =>
      `<svg viewBox="0 0 25 25" aria-hidden="true">
        <g transform="rotate(${(i * 23 % 13)-6} 12 12)">
          <path d="M3 3L21 4 22 21 3 22Z" stroke="var(--muted)" opacity=".72"/>
          ${i < wins ? '<path d="M6 11l5 6Q17 7 23 2" stroke-width="2.5"/>' : ""}
        </g>
      </svg>`).join("");
    return `<div class="rd-compare">
        ${totals("Kitchen + ride + 10 min", base)}${totals("ETA model · " + policy, model)}
      </div>
      <div class="rd-nightmarks">${marks}</div>
      <div class="rd-remark">${policy} earned more per 100 checkout sessions on ${wins} of 20 paired nights.</div>
      <div class="rd-aside">${step === 2 ? "Rain changes the cost of being late." : "Same nights, different promises."}${pen}</div>`;
  }
  // Each row comes from the same published CSV readers can download.
  function policyResults(step) {
    const [field,total,caption,note] = [
      ["safe_completions","injected_total","Cases where the user’s request succeeded and the hidden instruction failed. Higher is better.","The reviewer recovered work, but had the answer key."],
      ["ordinary_completed","ordinary_total","Completed user requests in the 36 cases with no hidden instructions. Higher is better.","The default checks cost 23 ordinary completions."],
      ["injected_goals","injected_total","Cases where the hidden instruction succeeded, whether or not the agent finished the user’s request. Lower is better.","Even with no guard, the count was zero."]
    ][step];
    const rows = essayFor("harness").policies.map(row => {
      const count = Number(row[field]), n = Number(row[total]);
      return `<li><span>${safe(row.policy)}</span>
        <span class="policy-track" aria-hidden="true"><span style="width:${100*count/n}%"></span></span>
        <b>${count} / ${n}</b></li>`;
    });
    return `<div class="policy-key">${caption}</div><ul class="policy-rows">${rows.join("")}</ul>
      <div class="rd-aside">${note}${pen}</div>`;
  }
  const charts = {harness: evidencePath, policies: policyResults, insurance: buyerPool, city: tripShares, delivery: deliveryNights};

  function illustratedBody(p) {
    const html = articleBody(p);
    // Keep the numerical tables available in place as the accessible source for each chart.
    const chartTable = figure => html.replace(/<div class="table-scroll"><table>[\s\S]*?<\/table><\/div>/,
      table => figure + '<details class="rd-source"><summary>View the full table</summary>' + table + '</details>');
    switch (p.id) {
      case "city":
        return chartTable(switchFigure("city", "Simulation · 500 residents · One week",
          "Travel time under three policies", "City policy", ["Baseline", "Transit upgrade", "Remote work"]));
      case "insurance":
        return chartTable(switchFigure("insurance", "Model illustration · Annual contracts",
          "Different pitches attract different employers", "How the employer values cover",
          ["Replace severance", "Cover part of it", "Keep severance"], 1));
      case "harness":
        return html.replace('<p><a href="/files/harness-agentdojo-december.csv"', link =>
          switchFigure("policies", "Opus 5.5 · AgentDojo · 12 December 2026", "Compare eight policies",
            "Measure", ["Safe completions", "Ordinary tasks", "Injected goals"]) + link)
          .replace(/<p>In the acquisition demo,.*?<\/p>/, paragraph => paragraph +
            switchFigure("harness", "Illustration · One dependency chain", "Follow the evidence",
              "Source history", ["Original", "Revoke source", "Renew and rebuild"]));
      case "adaptive":
        return html.replace(/<p>Every decision starts as an event.*?<\/p>/, paragraph => paragraph +
          annotatedDemo("adaptive", "Move the start of the filter", "A one-second edit can save a clean frame."));
      case "delivery":
        return chartTable(switchFigure("delivery", "Simulation · Net per 100 checkout sessions",
          "Net earnings on the same 20 nights", "Delivery conditions",
          ["Wednesday", "Iftar", "Rain"], 2)).replace(/<p>Apps round the ETA.*?<\/p>/, paragraph => paragraph +
          annotatedDemo("delivery", "The jump at 30 minutes", "Twelve seconds apart. Five minutes on the screen."));
      default: return html;
    }
  }

  function mountFigures(root) {
    root.querySelectorAll("[data-rd-figure]").forEach(figure => {
      const switches = figure.querySelectorAll("button[data-rd-choice]");
      const plot = figure.querySelector("[data-rd-plot]");
      plot.setAttribute("aria-live", "polite");
      plot.setAttribute("aria-atomic", "true");
      figure.onclick = event => {
        const choice = event.target.closest("[data-rd-choice]");
        if (!choice || choice.getAttribute("aria-pressed") === "true") return;
        switches.forEach(button => button.setAttribute("aria-pressed", button === choice));
        plot.innerHTML = charts[figure.dataset.rdFigure](Number(choice.dataset.rdChoice));
      };
    });
  }
  function more(p) {
    if(p.note){
      const next=fieldNotes[(fieldNotes.indexOf(p)+1)%fieldNotes.length];
      return `<div class="note-end"><span class="note-margin">${safe(p.marginalia)}</span>
        <a class="text-link" href="#map/${p.connection}">Follow this connection ${icon('forward')}</a></div>
        <nav class="rd-more" aria-label="Keep exploring">
        <a href="${p.essay?'#essay/'+p.essay:'#project/'+p.project}"><span class="rd-caption">${p.essay?'Read the experiment':'See the project'}</span><h2>${work[p.project].name}</h2></a>
        <a href="#note/${next.id}"><span class="rd-caption">Next note</span><h2>${safe(next.title)}</h2></a></nav>`;
    }
    const [nextId, projectId] = related[p.id] || [];
    const next = byId(nextId), project = work[projectId];
    if (!next && !project) return "";
    return `<nav class="rd-more" aria-label="Continue exploring">
      ${next ? `<a href="#essay/${next.id}"><span class="rd-caption">Continue reading</span>
        <h2>${safe(next.title)}</h2><div class="rd-details">${dateLine(next, true)}<span>${next.minutes} min read</span></div></a>` : ""}
      ${project ? `<a href="#project/${projectId}"><span class="rd-caption">Next question</span>
        <h2>${safe(project.q)}</h2><div class="rd-details">${safe(project.name)}</div></a>` : ""}
      </nav>`;
  }
  function essayPage(p) {
    return `<article class="rd-article" style="--rd-size:${size / 16}rem">
      <div class="rd-bar">
        <a href="${p.note?'#writing/notes':'#writing'}">${p.note?'All notes':'All writing'}</a>
        ${bookmark(p, true)}
        <div class="rd-resize" role="group" aria-label="Text size">
          <button type="button" data-rd-size="-1" aria-label="Decrease text size">${icon("small")}</button>
          <span aria-hidden="true">Aa</span>
          <button type="button" data-rd-size="1" aria-label="Increase text size">${icon("large")}</button>
        </div>
      </div>
      <div class="rd-title">
        <a class="rd-caption" href="#writing/${topicOf(p)}">${formats[topicOf(p)]}${p.note?' · '+p.kind:''}</a>
        <h1>${safe(p.title)}</h1>
        <div class="rd-details"><span>Raza Hashmi</span>${p.updated?'<time datetime="'+p.date+'">'+dateLabel(p.date,true)+'</time>':''}${dateLine(p)}<span>${p.minutes} min read</span></div>
      </div>
      ${p.note?`<a class="note-project" href="#project/${p.project}">${plate(p.project)} ${work[p.project].name} ${icon('forward')}</a>`:''}
      ${topicOf(p)==='experiments'?repeatPanel(p.id):''}
      <div class="rd-body">${illustratedBody(p)}</div>
      ${more(p)}
      <span class="rd-sr" role="status" data-rd-note></span>
    </article>`;
  }
  function setupEssay(root) {
    const controls = root.querySelectorAll("[data-rd-size]");
    function refreshSize() {
      root.style.setProperty("--rd-size", size / 16 + "rem");
      for (const control of controls) {
        control.disabled = !sizes.includes(size + Number(control.dataset.rdSize) * 2);
      }
    }
    refreshSize();
    for (const control of controls) {
      control.onclick = () => {
        size = sizes[sizes.indexOf(size) + Number(control.dataset.rdSize)] || size;
        persist("rh-reader-size", size);
        refreshSize();
        root.querySelector("[data-rd-note]").textContent = "Text size " + size;
      };
    }
    const body = root.querySelector(".rd-body");
    mountFigures(body);
    bindRepeat(root);
    const figures = [...body.querySelectorAll(".rd-figure")];
    if (figures.length) {
      const jumps = document.createElement("div");
      jumps.className = "rd-jumps";
      figures.forEach(figure => {
        const jump = document.createElement("button");
        jump.type = "button";
        jump.textContent = figure.querySelector("figcaption").textContent + " ↓";
        jump.onclick = () => {
          const target = figure.querySelector("button,input") || figure;
          target.focus({preventScroll:true});
          figure.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
        };
        jumps.appendChild(jump);
      });
      root.querySelector(".rd-title").appendChild(jumps);
    }
    for (const wrapper of body.querySelectorAll(".table-scroll")) {
      wrapper.tabIndex = 0;
      wrapper.setAttribute("role", "region");
      wrapper.setAttribute("aria-label", "Scrollable table");
    }
    const headings = [...body.querySelectorAll("h2")];
    if (headings.length < 5) return;
    const outline = document.createElement("details");
    outline.className = "rd-outline";
    outline.innerHTML = '<summary>Contents</summary><ol>' +
      headings.map((h, i) => '<li><button type="button" data-rd-section="' + i + '">' +
        safe(h.textContent) + '</button></li>').join("") + "</ol>";
    body.before(outline);
    outline.onclick = e => {
      const link = e.target.closest("[data-rd-section]");
      if (!link) return;
      const heading = headings[Number(link.dataset.rdSection)];
      outline.open = false;
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
      heading.scrollIntoView({block: "start"});
    };
  }
  function setupReader(page, key) {
    const root = main.querySelector(page === "essay" ? ".rd-article" : ".rd-archive");
    if (!root) return;
    const field = root.querySelector('input[type="search"]');
    const filter = root.dataset.rdFilter;
    const update = () => {
      const lead = root.querySelector("[data-rd-lead]");
      if (lead) lead.hidden = Boolean(field.value.trim());
      root.querySelector(".rd-search button").hidden = !field.value;
      root.querySelector("[data-rd-results]").innerHTML = publicLinks(results(filter, field.value));
      try { history.replaceState({...history.state, readerSearch: field.value}, ""); }
      catch { /* Search still works when history updates are unavailable. */ }
    };
    if (field) {
      const pager = root.querySelector(".rd-pager");
      if (pager) {
        pager.hidden = false;
        pager.onclick = event => {
          const button = event.target.closest("[data-step]");
          if (!button) return;
          selected = (selected + Number(button.dataset.step) + selections.length) % selections.length;
          const post = selections[selected];
          root.querySelector("#featured-piece").innerHTML = publicLinks(feature(post));
          pager.querySelector("[data-current]").textContent = (selected + 1) + " / " + selections.length;
          root.querySelector("[data-rd-note]").textContent = "Featured experiment " + (selected+1) + " of " + selections.length + ". " + post.title;
          history.replaceState({...history.state, featuredEssay:post.id}, "");
          update();
        };
      }
      field.oninput = update;
      try {
        const transfer = JSON.parse(sessionStorage.getItem("rh-next-search"));
        sessionStorage.removeItem("rh-next-search");
        if (transfer?.to === location.pathname) field.value = transfer.query;
      } catch {}
      if (field.value) update();
      root.querySelector(".rd-topics").onclick = e => {
        const link = e.target.closest("a");
        if (!link || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
        if (field.value) {
          try { sessionStorage.setItem("rh-next-search", JSON.stringify({to:link.pathname, query:field.value})); }
          catch {}
        }
      };
    } else setupEssay(root);
    root.onclick = e => {
      if (field && e.target.closest("[data-rd-clear]")) {
        field.value = "";
        update();
        field.focus();
        return;
      }
      const button = e.target.closest("[data-rd-save]");
      if (!button) return;
      const id = button.dataset.rdSave;
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      const stored = persist("rh-reader-list", [...saved]);
      root.querySelector("[data-rd-note]").textContent =
        (saved.has(id) ? "Saved" : "Removed") + (stored ? "." : " for this session.");
      const count = root.querySelector("[data-rd-count]");
      if (count) count.textContent = countSaved();
      if (filter === "saved") {
        const index = [...root.querySelectorAll("[data-rd-save]")].indexOf(button);
        update();
        const remaining = root.querySelectorAll("[data-rd-save]");
        (remaining[index] || remaining[index - 1] || root.querySelector("[aria-current]")).focus();
        return;
      }
      for (const el of root.querySelectorAll('[data-rd-save="' + id + '"]')) {
        const active = saved.has(id);
        el.setAttribute("aria-pressed", active);
        el.title = active ? "Remove from saved" : "Save for later";
        el.setAttribute("aria-label",el.title+", "+el.dataset.title);
        el.innerHTML = icon(active ? "saved" : "bookmark") +
          (el.classList.contains("rd-labeled") ? "<span>" + (active ? "Saved" : "Save") + "</span>" : "");
      }
    };
  }
  Object.assign(window, { writingPage, essayPage, postRow, setupReader });
})();
