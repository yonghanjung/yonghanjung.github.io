(() => {
  "use strict";
  if (new URLSearchParams(location.search).get("lesson") !== "practice") return;
  const E = GroupsLab,
    app = document.getElementById("app"),
    soundKey = "haydenGroupsLab.sound.v1",
    random = E.createRng(freshSeed());
  let soundEnabled = true,
    audio = null,
    toneToken = 0,
    sessionType = null,
    screen = "home",
    lesson = null,
    recent = [],
    demo = null,
    demoAuto = false,
    demoTimer = null,
    demoPhase = "swap";
  try {
    soundEnabled = localStorage.getItem(soundKey) !== "off";
  } catch (_) {}
  function freshSeed() {
    try {
      const values = new Uint32Array(1);
      if (window.crypto?.getRandomValues) {
        window.crypto.getRandomValues(values);
        return values[0];
      }
    } catch (_) {}
    return Math.floor(Math.random() * 4294967296) >>> 0;
  }
  function audioStatus(text = "") {
    const status = document.getElementById("audioStatus");
    status.textContent = text;
    status.hidden = !text;
  }
  function toneURL() {
    const rate = 44100,
      samples = Math.ceil(rate * 0.25),
      wave = new Float32Array(samples);
    let peak = 0;
    for (let i = 0; i < samples; i++) {
      const time = i / rate;
      [880, 1174.66].forEach((frequency, note) => {
        const t = time - note * 0.07;
        if (t >= 0 && t < 0.18) {
          const envelope = t < 0.01 ? t / 0.01 : Math.exp((-7 * (t - 0.01)) / 0.17);
          wave[i] += Math.sin(2 * Math.PI * frequency * t) * envelope;
        }
      });
      peak = Math.max(peak, Math.abs(wave[i]));
    }
    const bytes = new Uint8Array(44 + samples * 2),
      view = new DataView(bytes.buffer);
    const text = (offset, value) => [...value].forEach((char, i) => view.setUint8(offset + i, char.charCodeAt(0)));
    text(0, "RIFF");
    view.setUint32(4, bytes.length - 8, true);
    text(8, "WAVE");
    text(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    text(36, "data");
    view.setUint32(40, samples * 2, true);
    for (let i = 0; i < samples; i++) view.setInt16(44 + i * 2, Math.round((wave[i] / peak) * 0.12 * 32767), true);
    return `data:audio/wav;base64,${btoa(String.fromCharCode(...bytes))}`;
  }
  function restoreSession() {
    if (sessionType !== null) {
      try {
        if (navigator.audioSession?.type === "playback") navigator.audioSession.type = sessionType;
      } catch (_) {}
      sessionType = null;
    }
  }
  function stopTone() {
    toneToken++;
    if (audio) {
      audio.pause();
      try {
        audio.currentTime = 0;
      } catch (_) {}
    }
    restoreSession();
  }
  function ding(test = false) {
    if (!soundEnabled || document.hidden) return;
    stopTone();
    const token = toneToken;
    const failed = () => {
      if (token !== toneToken) return;
      restoreSession();
      audioStatus("Sound blocked. Tap Test sound.");
    };
    try {
      if (!audio) {
        audio = new Audio(toneURL());
        audio.preload = "auto";
      }
      try {
        if (navigator.audioSession && navigator.audioSession.type !== "playback") {
          sessionType = navigator.audioSession.type;
          navigator.audioSession.type = "playback";
        }
      } catch (_) {}
      audio.onended = () => {
        if (token === toneToken) restoreSession();
      };
      audio.onerror = failed;
      const playing = audio.play();
      if (playing?.then) {
        playing
          .then(() => {
            if (token !== toneToken) return;
            audioStatus(test ? "If silent, raise media volume." : "");
          })
          .catch(failed);
      }
    } catch (_) {
      failed();
    }
  }
  function updateSound() {
    const button = document.getElementById("sound");
    button.textContent = soundEnabled ? "🔊" : "🔇";
    button.setAttribute("aria-label", soundEnabled ? "Mute sound" : "Enable sound");
    button.setAttribute("aria-pressed", String(soundEnabled));
  }
  function saveSound() {
    try {
      localStorage.setItem(soundKey, soundEnabled ? "on" : "off");
    } catch (_) {}
    updateSound();
  }
  document.getElementById("sound").onclick = () => {
    soundEnabled = !soundEnabled;
    saveSound();
    if (soundEnabled) ding(true);
    else {
      stopTone();
      audioStatus();
    }
  };
  const btn = (text, action, cls = "", extra = "") => `<button class="${cls}" data-action="${action}" ${extra}>${text}</button>`;
  const dots = (n, ghost = 0) =>
    Array.from({ length: n }, () => '<span class="dot" aria-hidden="true"></span>').join("") +
    Array.from({ length: ghost }, () => '<span class="dot ghost" aria-hidden="true"></span>').join("");
  function freshState(q) {
    return {
      q,
      draft: { groups: 1, each: 1, value: q.stage === "story" ? null : 0 },
      first: null,
      correct: false,
      hint: 0,
      answerShown: false,
      assisted: false,
      notice: "",
      view: "groups",
    };
  }
  function start(questions) {
    stopDemoAuto();
    const qs = questions || E.generate(recent, random);
    if (!qs.every(E.verify)) return;
    lesson = { questions: qs, states: qs.map(freshState), index: 0, retry: !!questions };
    if (!questions) recent = qs.map((q) => q.signature);
    screen = "play";
    render();
  }
  function model(s) {
    const q = s.q;
    if (s.correct || q.unknown === "total") return { g: q.groups, e: q.each, total: q.total, pool: false };
    if (q.kind === "build") return { g: s.draft.groups, e: s.draft.each, total: q.total, pool: true };
    if (q.stage === "story") {
      return { g: q.unknown === "each" ? q.groups : 0, e: q.unknown === "each" ? (s.hint >= 2 ? 1 : 0) : q.each, total: q.total, pool: true };
    }
    return { g: q.unknown === "each" ? q.groups : s.draft.value, e: q.unknown === "each" ? s.draft.value : q.each, total: q.total, pool: true };
  }
  function board(s) {
    const q = s.q,
      m = model(s),
      used = m.g * m.e,
      assigned = Math.min(q.total, used),
      left = q.total - assigned;
    const facts =
      s.correct || q.kind === "build"
        ? `<span class="fact">Groups ${q.groups}</span><span class="fact">Each ${q.each}</span>`
        : q.unknown === "each"
          ? `<span class="fact">${q.total} ${q.item}</span><span class="fact">${q.groups} ${q.container}</span>`
          : q.unknown === "groups"
            ? `<span class="fact">${q.total} ${q.item}</span><span class="fact">${q.each} per ${
                q.container === "tables" ? "table" : q.container === "packs" ? "pack" : "bag"
              }</span>`
            : `<span class="fact">Groups ${q.groups}</span><span class="fact">Each ${q.each}</span>`;
    let groups = "";
    if (m.g === 0)
      groups = `<div class="group-card"><div class="group-label">One group: ${q.each} spots</div><div class="dots">${dots(0, q.each)}</div></div>`;
    else
      groups = Array.from({ length: m.g }, (_, group) => {
        let fill = 0;
        for (let i = 0; i < m.e; i++) {
          const index = q.unknown === "each" ? i * m.g + group : group * m.e + i;
          if (index < m.total) fill++;
        }
        return `<div class="group-card"><div class="group-label">${
          q.kind === "build" ? "Group" : q.container === "tables" ? "Table" : q.container === "packs" ? "Pack" : "Bag"
        } ${group + 1}</div><div class="dots">${dots(fill, m.e - fill)}</div></div>`;
      }).join("");
    if (s.view === "array" && m.g > 0)
      groups = `<div class="array" style="grid-template-columns:repeat(${Math.max(1, m.e)},18px)">${Array.from(
        { length: used },
        (_, i) => `<span class="dot ${i >= q.total ? "ghost" : ""}" aria-hidden="true"></span>`
      ).join("")}</div>`;
    return `<section class="board" aria-label="Groups model"><div class="facts">${facts}</div><div class="${
      s.view === "array" ? "" : "groups"
    }">${groups}</div>${
      m.pool
        ? `<div class="pool"><div class="pool-label">${left} ${q.item} left${
            used > q.total ? ` · ${used - q.total} empty spots` : ""
          }</div><div class="dots">${dots(left)}</div></div>`
        : ""
    }${q.kind === "build" || s.correct ? btn(s.view === "array" ? "Groups view" : "Array view", "view", "view-toggle soft") : ""}</section>`;
  }
  function control(label, key, value, max, plusLabel, min = 0) {
    return `<div class="control"><span class="control-label">${label}</span><div class="control-input">${btn(
      "−",
      `change:${key}:-1`,
      "",
      `aria-label="Undo ${label}" ${value <= min ? "disabled" : ""}`
    )}<output aria-label="${label}">${value}</output>${btn(
      "+",
      `change:${key}:1`,
      "",
      `aria-label="${plusLabel || "Add " + label}" ${value >= max ? "disabled" : ""}`
    )}</div></div>`;
  }
  function family(q) {
    return `<div class="family"><div>${q.groups} × ${q.each} = ${q.total}</div><div>${q.total} ÷ ${q.groups} = ${q.each}</div><div>${q.total} ÷ ${q.each} = ${q.groups}</div></div>`;
  }
  function play() {
    const s = lesson.states[lesson.index],
      q = s.q;
    const controls =
      q.kind === "build"
        ? control("Groups", "groups", s.draft.groups, Math.min(9, Math.floor(72 / Math.max(1, s.draft.each)))) +
          control("Each", "each", s.draft.each, Math.min(9, Math.floor(72 / Math.max(1, s.draft.groups))))
        : q.stage === "story"
          ? `<div class="choice-grid" role="group" aria-label="Answer choices">${q.options
              .map((n) => btn(n, `choose:${n}`, s.draft.value === n ? "selected" : "", `aria-pressed="${s.draft.value === n}"`))
              .join("")}</div><div class="quiet">${q.label}</div>`
          : control(
              q.unknown === "each" ? "Each" : "Groups",
              "value",
              s.draft.value,
              Math.min(9, Math.floor(72 / (q.unknown === "each" ? q.groups : q.each))),
              q.unknown === "each" ? "Share one each" : "Make group"
            );
    app.innerHTML = `<nav class="steps" aria-label="Learning steps">${["build", "solve", "story"]
      .map((x) =>
        btn(
          x[0].toUpperCase() + x.slice(1),
          `stage:${x}`,
          `step ${q.stage === x ? "active" : ""}`,
          `${q.stage === x ? 'aria-current="step"' : ""} ${lesson.questions.some((item) => item.stage === x) ? "" : "disabled"}`
        )
      )
      .join("")}<span class="counter">${lesson.index + 1} / ${lesson.states.length}</span></nav>${btn(
      lesson.index === lesson.states.length - 1 ? "Finish" : "Next",
      "next",
      "primary check"
    )}<div class="prompt">${q.prompt}</div><div class="stage-layout">${board(s)}<section class="actions" aria-label="Learning controls">${
      s.correct
        ? `<div class="feedback correct"><span class="emoji" aria-hidden="true">🌟</span> <span>Great! ${
            q.kind === "build" ? "Equal groups." : q.answer.value + " " + q.label + "."
          }</span></div>${family(q)}`
        : `${controls}${s.notice ? `<div class="feedback wrong" role="status">${s.notice}</div>` : ""}${btn(
            s.first ? "Check again" : "Check",
            "check",
            "primary check"
          )}<div class="action-row">${btn("Hint", "hint", "soft", s.hint >= 3 ? "disabled" : "")}${btn("Show answer", "answer", "soft")}</div>${
            s.hint ? `<div class="hint">${q.hints.slice(0, s.hint).join("\n")}</div>` : ""
          }${
            s.answerShown
              ? `<div class="hint">${q.kind === "build" ? `${q.groups} groups · ${q.each} each` : q.answer.value + " " + q.label}${family(q)}</div>`
              : ""
          }`
    }</section></div>`;
  }
  function stopDemoAuto() {
    demoAuto = false;
    if (demoTimer !== null) clearTimeout(demoTimer);
    demoTimer = null;
  }
  function swapDemo() {
    [demo.rows, demo.columns] = [demo.columns, demo.rows];
    demo.swapped = true;
  }
  function nextDemo() {
    const candidates = [],
      current = demo ? E.key(demo.rows, demo.columns) : null;
    for (let rows = 2; rows <= 9; rows++)
      for (let columns = 2; columns <= 9; columns++)
        if (rows * columns <= 72 && E.key(rows, columns) !== current) candidates.push({ rows, columns, swapped: false });
    demo = candidates[Math.floor(random() * candidates.length)];
  }
  function scheduleDemo() {
    if (!demoAuto || screen !== "home" || document.hidden) return;
    demoTimer = setTimeout(() => {
      demoTimer = null;
      if (!demoAuto || screen !== "home" || document.hidden) {
        stopDemoAuto();
        return;
      }
      if (demoPhase === "swap") {
        swapDemo();
        demoPhase = "next";
      } else {
        nextDemo();
        demoPhase = "swap";
      }
      render();
      scheduleDemo();
    }, 6000);
  }
  function home() {
    const { rows, columns, swapped } = demo,
      total = rows * columns;
    const controls =
      control("Rows", "rows", rows, Math.min(9, Math.floor(72 / columns)), undefined, 2) +
      control("Columns", "columns", columns, Math.min(9, Math.floor(72 / rows)), undefined, 2);
    app.innerHTML = `<section class="home explorer"><span class="eyebrow">Groups Lab</span><h1>Turn it around.</h1><div class="demo-toolbar">${btn(
      "Next",
      "demoNext",
      "primary"
    )}${btn(
      "↔ Swap",
      "swap",
      "soft"
    )}</div><div class="array-label">${rows} rows · ${columns} columns</div><div class="demo-array" role="img" aria-label="${rows} rows of ${columns} dots, ${total} dots total" style="grid-template-columns:repeat(${columns},18px)">${dots(
      total
    )}</div><div class="demo-equation">${rows} × ${columns} = ${columns} × ${rows}</div><div class="demo-total">${
      swapped ? "Same " : ""
    }${total} dots</div>${btn(demoAuto ? "Pause" : "Auto play", "demoAuto", "soft demo-auto-button", `aria-pressed="${demoAuto}"`)}${
      demoAuto ? '<div class="quiet">6s · Swap → Next</div>' : ""
    }<div class="demo-controls">${controls}</div><div class="optional-actions">${btn("Practice", "start", "soft")}${
      lesson ? btn(lesson.index >= lesson.states.length ? "Results" : "Continue", "continue", "soft") : ""
    }${btn("Test sound", "testSound", "soft")}</div></section>`;
  }
  function complete() {
    const result = E.summary(lesson.states),
      missed = lesson.states.filter((s) => s.first && !s.first.correct);
    app.innerHTML = `<section class="summary"><span class="eyebrow">Groups Lab</span><h1>${result.master ? "Master! 🌟" : "Lesson complete"}</h1>${
      result.total ? `<div class="score">${result.correct}<small> / ${result.total}</small></div>` : ""
    }<div class="quiet">${result.total ? "First answers · " : ""}${result.total} answered · ${result.skipped} skipped${
      result.helped ? " · " + result.helped + " with help" : ""
    }</div><div class="home-actions">${missed.length ? btn("Practice mistakes", "retry", "soft") : ""}${btn("New lesson", "start", "primary")}${btn(
      "Home",
      "home",
      "soft"
    )}</div>${
      missed.length
        ? `<div>${missed
            .map(
              (s) =>
                `<div class="note"><strong>${s.q.prompt}</strong><small>${
                  s.q.kind === "build" ? `${s.q.groups} groups · ${s.q.each} each` : s.q.answer.value + " " + s.q.label
                }</small></div>`
            )
            .join("")}</div>`
        : ""
    }</section>`;
  }
  function render() {
    updateSound();
    document.getElementById("home").hidden = screen === "home";
    if (screen === "home") home();
    else if (lesson.index >= lesson.states.length) complete();
    else play();
  }
  app.addEventListener("click", (event) => {
    const b = event.target.closest("[data-action]");
    if (!b || b.disabled) return;
    const action = b.dataset.action;
    if (action === "swap") {
      stopDemoAuto();
      swapDemo();
      return render();
    }
    if (action === "demoNext") {
      stopDemoAuto();
      nextDemo();
      return render();
    }
    if (action === "demoAuto") {
      if (demoAuto) stopDemoAuto();
      else {
        demoAuto = true;
        demoPhase = "swap";
        scheduleDemo();
      }
      return render();
    }
    if (screen === "home" && action.startsWith("change:")) {
      stopDemoAuto();
      const [, key, amount] = action.split(":"),
        value = demo[key] + Number(amount);
      if (!["rows", "columns"].includes(key) || value < 2 || value > 9) return;
      const other = key === "rows" ? demo.columns : demo.rows;
      if (value * other > 72) return;
      demo[key] = value;
      demo.swapped = false;
      return render();
    }
    if (action === "start") return start();
    if (action === "continue") {
      stopDemoAuto();
      screen = "play";
      return render();
    }
    if (action === "home") {
      stopDemoAuto();
      screen = "home";
      return render();
    }
    if (action === "testSound") {
      soundEnabled = true;
      saveSound();
      return ding(true);
    }
    if (action === "retry") {
      return start(lesson.states.filter((s) => s.first && !s.first.correct).map((s) => s.q));
    }
    const s = lesson.states[lesson.index],
      q = s.q;
    if (action === "next") {
      lesson.index++;
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (action.startsWith("stage:")) {
      const index = lesson.questions.findIndex((item) => item.stage === action.slice(6));
      if (index < 0) return;
      lesson.index = index;
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (action === "view") {
      s.view = s.view === "array" ? "groups" : "array";
      return render();
    }
    if (s.correct) return;
    if (action.startsWith("change:")) {
      const [, key, amount] = action.split(":"),
        value = s.draft[key] + Number(amount);
      if (value < 0 || value > 9) return;
      const g = key === "groups" ? value : q.kind === "build" ? s.draft.groups : q.unknown === "groups" ? value : q.groups,
        e = key === "each" ? value : q.kind === "build" ? s.draft.each : q.unknown === "each" ? value : q.each;
      if (g * e > 72) return;
      s.draft[key] = value;
      s.notice = "";
      return render();
    }
    if (action.startsWith("choose:")) {
      s.draft.value = Number(action.slice(7));
      s.notice = "";
      return render();
    }
    if (action === "hint") {
      s.hint = Math.min(3, s.hint + 1);
      s.assisted = true;
      return render();
    }
    if (action === "answer") {
      s.answerShown = true;
      s.assisted = true;
      return render();
    }
    if (action === "check") {
      const grade = E.grade(q, s.draft);
      if (!grade.valid) {
        s.notice = "Choose a number first.";
        return render();
      }
      if (!s.first) s.first = { correct: grade.correct, response: { ...s.draft } };
      s.correct = grade.correct;
      if (grade.correct) ding();
      else
        s.notice =
          q.kind === "build"
            ? "Match the groups and each count."
            : q.unknown === "each"
              ? "Use every item. Give each group the same number."
              : q.unknown === "groups"
                ? "Use every item. Keep the group size the same."
                : "Count all the equal groups.";
      render();
    }
  });
  document.getElementById("home").onclick = () => {
    stopDemoAuto();
    screen = "home";
    render();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopDemoAuto();
      if (screen === "home") render();
    }
  });
  window.addEventListener("pagehide", () => {
    stopDemoAuto();
    stopTone();
  });
  nextDemo();
  render();
})();

(() => {
  "use strict";

  const E = GroupsLab;
  const app = document.getElementById("app");
  const nav = document.getElementById("lessonNav");
  const labName = document.getElementById("labName");
  const lesson = new URLSearchParams(location.search).get("lesson");
  const activity = ["decimals", "fractions", "practice"].includes(lesson) ? lesson : "division";
  const titles = { division: "Division Practice", decimals: "Decimal Place Value", fractions: "Fractions", practice: "Groups Lab" };
  const activities = [
    { key: "division", title: "Division", href: "./" },
    { key: "decimals", title: "Decimals", href: "?lesson=decimals" },
    { key: "fractions", title: "Fractions", href: "?lesson=fractions" },
    { key: "practice", title: "Division quiz", href: "?lesson=practice" },
  ];
  nav.innerHTML = activities
    .map(({ key, title, href }) => `<a href="${href}"${key === activity ? ' aria-current="page"' : ""}>${title}</a>`)
    .join("");
  labName.textContent = titles[activity];
  document.title = `Math by Hayden.J · ${labName.textContent}`;
  if (activity === "practice") {
    document.getElementById("sound").hidden = false;
    return;
  }

  const divisionChapters = [
    { name: "Share", title: "Share equally" },
    { name: "Group", title: "Make groups of a certain size" },
    { name: "Two digits", title: "Divide tens and ones" },
    { name: "Leftovers", title: "Find the remainder" },
    { name: "Stretch", title: "Divide by a two-digit number" },
  ];
  const decimalChapters = [
    { name: "The point", title: "What does the decimal point tell us?" },
    { name: "Same value", title: "Show the same amount two ways" },
    { name: "Build", title: "Build a decimal" },
    { name: "Compare", title: "Which decimal is greater?" },
  ];
  const fractionChapters = [
    { name: "Cut and choose", title: "Make a fraction" },
    { name: "Compare", title: "Match one half" },
  ];
  const BUILD = [37, 84, 126, 59, 103];
  const COMPARE = [
    [60, 1, 56, 2],
    [38, 2, 40, 1],
    [50, 1, 50, 2],
    [108, 2, 180, 2],
    [45, 2, 42, 2],
  ];
  const newSteps = () => ({ tensMoved: 0, tensTraded: 0, onesMoved: 0, checked: false });
  const state = {
    chapter: 0,
    sharing: { counters: 12, groups: 3, moved: 0 },
    packed: 0,
    stretch: 0,
    divided: 84,
    division: { 84: newSteps(), 72: newSteps(), 85: newSteps() },
    cakePieces: 1,
    cakeSelected: new Set(),
    compareCake: new Set(),
    zoom: "whole",
    same: null,
    build: 0,
    built: 0,
    builtCheck: false,
    compare: 0,
    comparison: null,
  };
  const chapters = { division: divisionChapters, decimals: decimalChapters, fractions: fractionChapters }[activity];
  const announcer = document.createElement("p");
  announcer.className = "lesson-sr";
  announcer.setAttribute("role", "status");
  announcer.setAttribute("aria-live", "polite");
  document.getElementById("audioStatus").after(announcer);

  function button(label, action, { value = "", primary = false, disabled = false, pressed } = {}) {
    return `<button type="button"${primary ? ' class="primary"' : ""} data-action="${action}" data-value="${value}"${disabled ? " disabled" : ""}${
      pressed === undefined ? "" : ` aria-pressed="${pressed}"`
    }>${label}</button>`;
  }
  function actions(...buttons) {
    return `<div class="visual-actions">${buttons.join("")}</div>`;
  }
  function equation(text) {
    return `<p class="lesson-equation">${text}</p>`;
  }
  function note(title, text, extra = "") {
    return `<aside class="lesson-note ${extra}"><strong>${title}</strong><p>${text}</p></aside>`;
  }
  const plural = (count, one, many = one + "s") => (count === 1 ? one : many);
  const dots = (count) => '<span class="lesson-dot" aria-hidden="true"></span>'.repeat(count);
  function counterTile(count, label, pool = false) {
    return `<div class="counter-tile${pool ? " counter-pool" : ""}" role="img" aria-label="${label}, ${count} ${plural(count, "counter")}">
      <span class="mini-label">${label}</span><div class="lesson-dots">${dots(count)}</div><strong>${count}</strong>
    </div>`;
  }
  function shareModel() {
    const { counters, groups, moved } = state.sharing;
    return E.equalShare(counters, groups, moved);
  }
  function sharingEquation() {
    return `${state.sharing.counters} ÷ ${state.sharing.groups}`;
  }
  function share() {
    const { counters, groups } = state.sharing;
    return `<div class="share-inputs">
        <label>Counters<input id="shareCounters" type="number" inputmode="numeric" min="1" max="48" step="1" required value="${counters}" aria-describedby="shareError"></label>
        <label>Groups<input id="shareGroups" type="number" inputmode="numeric" min="2" max="8" step="1" required value="${groups}" aria-describedby="shareError"></label>
      </div>
      <p class="visual-error" id="shareError" role="status" hidden>Enter 1–48 counters and 2–8 groups.</p>
      <div id="shareBody">${shareBody()}</div>`;
  }
  function shareBody() {
    const { counters, groups, moved } = state.sharing;
    const model = shareModel();
    const remainder = model.remainder ? `, remainder ${model.remainder}` : "";
    const nextGroup = (moved % groups) + 1;
    const showRemainder = model.remainder && !model.toShare;
    return `<p>Share <strong>${counters}</strong> equally among <strong>${groups}</strong> groups. How many will each get?</p>
      <div class="lesson-diagram" aria-label="Share the counters">
        ${counterTile(model.remaining, showRemainder ? "Left over" : "Waiting to share", true)}
        <div class="counter-groups">${model.counts.map((count, index) => counterTile(count, `Group ${index + 1}`)).join("")}</div>
      </div>
      ${actions(
        button("Give one counter", "share", { primary: true, disabled: model.toShare === 0 }),
        button("Give one to each", "share-round", { disabled: model.toShare < groups }),
        button("Reset", "reset-share", { disabled: moved === 0 })
      )}
      ${
        model.toShare
          ? `<p class="teaching-line">Give the next counter to Group ${nextGroup}.</p>`
          : note(
              `${model.quotient} in each group`,
              `${sharingEquation()} = ${model.quotient}${remainder}. The quotient is the amount in each group.${
                showRemainder ? ` ${model.remainder} ${plural(model.remainder, "counter")} left over.` : ""
              }`,
              "success"
            ) + equation(`Check: ${groups} × ${model.quotient}${model.remainder ? ` + ${model.remainder}` : ""} = ${counters}.`)
      }`;
  }
  function shareInputs(event) {
    if (!event.target.matches("#shareCounters, #shareGroups")) return;
    const counters = document.getElementById("shareCounters");
    const groups = document.getElementById("shareGroups");
    const valid = [counters, groups].map((input) => input.validity.valid && /^\d+$/.test(input.value));
    for (const [index, input] of [counters, groups].entries()) input.setAttribute("aria-invalid", String(!valid[index]));
    document.getElementById("shareError").hidden = valid.every(Boolean);
    const body = document.getElementById("shareBody");
    if (!valid.every(Boolean)) {
      for (const control of body.querySelectorAll("button")) control.disabled = true;
      return;
    }
    const counterCount = Number(counters.value);
    const groupCount = Number(groups.value);
    if (state.sharing.counters !== counterCount || state.sharing.groups !== groupCount) {
      state.sharing = { counters: counterCount, groups: groupCount, moved: 0 };
    }
    document.getElementById("shareEquation").textContent = sharingEquation();
    body.innerHTML = shareBody();
  }
  function group(total, each, packed, stretch = false) {
    const model = E.packCounters(total, each, packed);
    const make = stretch ? "pack-stretch" : "pack";
    const reset = stretch ? "reset-stretch" : "reset-pack";
    return `<p>You have <strong>${total} counters</strong>. Make groups with <strong>${each} in each group</strong>. How many full groups can you make?</p>
      <div class="lesson-diagram" aria-label="Make groups of the same size">
        ${
          stretch
            ? `<div class="counter-tile counter-pool" role="img" aria-label="${model.remaining} counters left"><span class="mini-label">Counters left</span><strong class="pool-number">${model.remaining}</strong></div>`
            : counterTile(model.remaining, "Waiting to group", true)
        }
        ${
          model.counts.length
            ? `<div class="counter-groups ${stretch ? "stretch-groups" : ""}">${model.counts
                .map((count, index) => counterTile(count, `Group ${index + 1}`))
                .join("")}</div>`
            : '<p class="empty-groups">No full groups yet.</p>'
        }
      </div>
      ${actions(
        button(`Make a group of ${each}`, make, { primary: true, disabled: model.remaining < each }),
        button("Reset", reset, { disabled: packed === 0 })
      )}
      ${
        model.remaining >= each
          ? `<p class="teaching-line">Take out exactly ${each} at a time. Count the groups you make.</p>`
          : note(
              `${model.counts.length} full groups`,
              `${total} ÷ ${each} = ${model.counts.length}. The ${each} is the size of each group. The quotient tells us the number of groups.`,
              "success"
            ) +
            equation(`Check: ${model.counts.length} groups × ${each} counters = ${total}.`) +
            (!stretch
              ? "<p class='teaching-line'>With 12 counters, you can make 3 groups of 4 or 4 groups of 3. The question tells you which number to find.</p>"
              : "")
      }`;
  }

  function labelledBlocks(tens, ones, label) {
    const tiles = '<i class="ten-block" aria-hidden="true"></i>'.repeat(tens) + '<i class="one-block" aria-hidden="true"></i>'.repeat(ones);
    return `<div class="place-blocks" role="img" aria-label="${label}, ${tens} ${plural(tens, "ten")}, ${ones} ${plural(ones, "one")}">
      <span class="mini-label">${label}</span><div class="base-blocks">${tiles || '<span aria-hidden="true">—</span>'}</div>
      <strong>${tens} ${plural(tens, "ten")} · ${ones} ${plural(ones, "one")}</strong></div>`;
  }
  const divisionGroups = (total) => (total === 72 ? 3 : 4);
  function divide(total, remainderLesson = false) {
    const groups = divisionGroups(total);
    const steps = state.division[total];
    const model = E.divisionProgress(total, groups, steps);
    const { tens, ones, waitingTens } = model;
    const sharingTens = tens.toShare > 0;
    const trading = !sharingTens && waitingTens > 0;
    const sharingOnes = !sharingTens && !trading && ones.toShare > 0;
    const done = !sharingTens && !trading && !sharingOnes;
    const inProgress = steps.tensMoved + steps.tensTraded + steps.onesMoved > 0;
    const trays = tens.counts.map((count, index) => labelledBlocks(count, ones.counts[index], `Group ${index + 1}`)).join("");
    const examples = remainderLesson
      ? ""
      : actions(
          button("84 ÷ 4", "pick-division", { value: 84, pressed: total === 84 }),
          button("72 ÷ 3", "pick-division", { value: 72, pressed: total === 72 })
        );
    const next = sharingTens
      ? button("Give one ten", "share-ten", { value: total, primary: true })
      : trading
        ? button("Trade one ten for 10 ones", "trade-ten", { value: total, primary: true })
        : sharingOnes
          ? button("Give one cube", "share-one", { value: total, primary: true })
          : button("Check with multiplication", "check-division", { value: total, primary: true, disabled: steps.checked });
    const cue = sharingTens
      ? `Give the next ten to Group ${(steps.tensMoved % groups) + 1}.`
      : trading
        ? `There ${waitingTens === 1 ? "is" : "are"} ${waitingTens} ${plural(waitingTens, "ten")} left. Trade one ten for 10 ones.`
        : sharingOnes
          ? `Give the next one to Group ${(steps.onesMoved % groups) + 1}.`
          : "";
    const remainder = model.remainder ? `, remainder ${model.remainder}` : "";
    return `${examples}<p>Share <strong>${model.startingTens} tens and ${model.startingOnes} ones</strong> among ${groups} groups.</p>
      <div class="place-key" aria-label="A long block is one ten. A small block is one one."><i class="ten-block" aria-hidden="true"></i> 1 ten <i class="one-block" aria-hidden="true"></i> 1 one</div>
      <div class="lesson-diagram">
        ${labelledBlocks(waitingTens, ones.remaining, done ? "Left over" : "Waiting to share")}
        <div class="place-groups">${trays}</div>
      </div>
      ${actions(
        next,
        ...(sharingOnes && ones.toShare >= groups ? [button("Give one to each", "share-ones-round", { value: total })] : []),
        button("Reset", "reset-division", { value: total, disabled: !inProgress })
      )}
      ${cue ? `<p class="teaching-line">${cue}</p>` : ""}
      ${
        steps.tensTraded
          ? `<p class="teaching-line">${steps.tensTraded} ${plural(steps.tensTraded, "ten")} became ${
              steps.tensTraded * 10
            } ones. The total stayed the same.</p>`
          : ""
      }
      ${
        done
          ? note(
              `${model.quotient} in each group`,
              `Each group has ${model.tensEach} ${plural(model.tensEach, "ten")} and ${model.onesEach} ${plural(model.onesEach, "one")}.${
                model.remainder ? ` ${model.remainder} whole ${plural(model.remainder, "counter")} left over.` : ""
              }`,
              "success"
            ) + equation(`${total} ÷ ${groups} = ${model.quotient}${remainder}`)
          : ""
      }
      ${steps.checked ? equation(`Check: ${groups} × ${model.quotient}${model.remainder ? ` + ${model.remainder}` : ""} = ${total}.`) : ""}`;
  }
  function decimalGrid(amount, mode, label) {
    const cells = mode === "whole" ? 1 : mode === "tenths" ? 10 : 100;
    const fill = (i) => (mode === "whole" ? amount === 100 : mode === "tenths" ? i * 10 < amount : (i % 10) * 10 + Math.floor(i / 10) < amount);
    return `<div class="decimal-grid grid-${mode}" role="img" aria-label="${label}">${Array.from(
      { length: cells },
      (_, i) => `<span class="${fill(i) ? "shade" : ""}" aria-hidden="true"></span>`
    ).join("")}</div>`;
  }
  function decimalPlaces(value, places = 2) {
    const parts = E.decimalParts(value);
    return `<div class="decimal-places" aria-label="Place values of ${E.formatDecimalPlace(value, places)}">
      <span class="place-figure"><span class="mini-label">Ones</span><strong>${parts.wholes}</strong></span>
      <span class="decimal-dot" aria-label="Decimal point"><strong>.</strong></span>
      <span class="place-figure"><span class="mini-label">Tenths</span><strong>${parts.tenths}</strong></span>
      ${places === 2 ? `<span class="place-figure"><span class="mini-label">Hundredths</span><strong>${parts.hundredths}</strong></span>` : ""}
    </div>`;
  }
  function decimalPoint() {
    const mode = state.zoom;
    const labels = { whole: "1 whole", tenths: "10 tenths", hundredths: "100 hundredths" };
    return `<p>The <strong>decimal point</strong> separates whole units from parts of one unit. The digit just to its left counts ones. The first digit to its right counts tenths. The next counts hundredths.</p>
      ${decimalPlaces(124)}
      <p class="teaching-line">1.24 means 1 whole, 2 tenths and 4 hundredths.</p>
      <p>Cut the same whole into smaller equal pieces. Its size stays the same.</p>
      ${actions(
        button("Whole", "zoom", { value: "whole", pressed: mode === "whole" }),
        button("Tenths", "zoom", { value: "tenths", pressed: mode === "tenths" }),
        button("Hundredths", "zoom", { value: "hundredths", pressed: mode === "hundredths" })
      )}
      <figure class="one-decimal">
        ${decimalGrid(100, mode, `One whole shown as ${labels[mode]}`)}
        <figcaption>${labels[mode]}</figcaption>
      </figure>
      ${equation("1 whole = 10 tenths = 100 hundredths")}
      <p class="teaching-line">Each tenth can be split into 10 hundredths.</p>`;
  }
  function sameValue() {
    return `<p>Both squares below are the same size. Does one have more shade, or do they show the same amount?</p>
      <div class="decimal-comparison">
        <figure>${decimalGrid(50, "tenths", "Five of ten tenths shaded")}<figcaption>0.5 <small>5 tenths</small></figcaption></figure>
        <figure>${decimalGrid(
          50,
          "hundredths",
          "Fifty of one hundred hundredths shaded"
        )}<figcaption>0.50 <small>50 hundredths</small></figcaption></figure>
      </div>
      ${actions(
        button("Same value", "same", { value: "same", pressed: state.same === "same" }),
        button("Different values", "same", { value: "different", pressed: state.same === "different" })
      )}
      ${state.same === "different" ? note("Look again", "Count the filled columns. Only the size of each piece changed.") : ""}
      ${
        state.same === "same"
          ? note("0.5 = 0.50", "5 tenths make 50 hundredths. The final zero records zero extra hundredths. It does not add shade.", "success")
          : ""
      }`;
  }
  function buildDecimal() {
    const target = BUILD[state.build];
    const value = state.built;
    const parts = E.decimalParts(value);
    const format = E.formatDecimalPlace;
    return `<p>Build <strong>${format(target)}</strong>. Add to the ones, tenths or hundredths place and watch the picture change.</p>
      ${decimalPlaces(value)}
      <div class="decimal-comparison build-diagrams">
        ${parts.wholes ? `<figure>${decimalGrid(100, "whole", "One whole filled")}<figcaption>1 whole</figcaption></figure>` : ""}
        <figure>${decimalGrid(parts.fraction, "hundredths", `${parts.fraction} hundredths shaded`)}<figcaption>${
          parts.fraction
        } hundredths</figcaption></figure>
      </div>
      ${actions(
        button("Add a whole", "build-add", { value: 100, disabled: value >= 100 }),
        button("Add a tenth", "build-add", { value: 10, disabled: value > 189 }),
        button("Add a hundredth", "build-add", { value: 1, disabled: value >= 199 })
      )}
      ${actions(
        button("Check", "build-check", { primary: true }),
        button("Reset", "build-reset", { disabled: value === 0 }),
        button("Try another", "build-new")
      )}
      ${
        state.builtCheck
          ? value === target
            ? note(`${format(value)} matches`, "The point stayed in place as the amount grew.", "success")
            : note("Check each place", `You made ${format(value)}. Look at the ones, tenths and hundredths in ${format(target)}.`)
          : ""
      }`;
  }
  function compareDecimals() {
    const [a, ad, b, bd] = COMPARE[state.compare];
    const left = E.formatDecimalPlace(a, ad);
    const right = E.formatDecimalPlace(b, bd);
    const wanted = a === b ? "same" : a > b ? "left" : "right";
    const diagram = (value, places, label) => {
      const { wholes, fraction } = E.decimalParts(value);
      return `<figure>
        ${a >= 100 || b >= 100 ? decimalGrid(wholes * 100, "whole", `${wholes} whole shaded`) : ""}
        ${decimalGrid(fraction, places === 1 ? "tenths" : "hundredths", `${fraction} hundredths shaded`)}
        <figcaption>${label}</figcaption></figure>`;
    };
    function describe(value) {
      const { wholes, fraction } = E.decimalParts(value);
      return wholes ? `1 whole and ${fraction} hundredths` : `${fraction} hundredths`;
    }
    return `<p>Compare <strong>${left}</strong> and <strong>${right}</strong>. Look at wholes first, then tenths, then hundredths.</p>
      <div class="decimal-comparison">${diagram(a, ad, left)}${diagram(b, bd, right)}</div>
      ${actions(
        button(`${left} is greater`, "compare", { value: "left", pressed: state.comparison === "left" }),
        button("They are equal", "compare", { value: "same", pressed: state.comparison === "same" }),
        button(`${right} is greater`, "compare", { value: "right", pressed: state.comparison === "right" })
      )}
      ${
        state.comparison
          ? state.comparison === wanted
            ? note(
                `${left} ${a === b ? "=" : a > b ? "&gt;" : "&lt;"} ${right}`,
                `${left} shows ${describe(a)}. ${right} shows ${describe(b)}. Compare pieces of the same size.`,
                "success"
              )
            : note("Compare the shade", "Think of each amount in hundredths. For example, 1 tenth is 10 hundredths.")
          : ""
      }
      ${actions(button("Try another", "compare-new"))}`;
  }

  function cake(parts, selected, caption, action = "") {
    const pieces = Array.from({ length: parts }, (_, index) => {
      const picked = selected.has(index);
      const { polygon, x, y } = E.cakeSector(parts, index);
      const className = `cake-slice${picked ? " picked" : ""}`;
      const style = `${polygon ? `clip-path:${polygon};` : ""}--piece-x:${x}%;--piece-y:${y}%`;
      const marker = `<span class="slice-marker" aria-hidden="true">${picked ? "✓" : "·"}</span>`;
      return action
        ? `<button type="button" class="${className}" style="${style}" aria-label="${
            parts === 1 ? "Whole cake" : `Piece ${index + 1} of ${parts}`
          }" aria-pressed="${picked}" data-action="${action}" data-value="${index}">${marker}</button>`
        : `<span class="${className}" style="${style}" aria-hidden="true">${marker}</span>`;
    }).join("");
    return `<figure class="cake-figure"${action ? "" : ` role="img" aria-label="${selected.size} of ${parts} equal pieces selected"`}>
      <div class="cake-board"${action ? ` role="group" aria-label="${caption}"` : ""}>${pieces}</div><figcaption>${caption}</figcaption>
    </figure>`;
  }
  function fractionReadout(selected, parts) {
    return `<div class="fraction-readout" aria-label="${selected} out of ${parts}">
      <strong>${selected}</strong><span><b>Numerator</b> · Pieces chosen</span>
      <strong>${parts}</strong><span><b>Denominator</b> · Equal pieces in one cake</span>
    </div>`;
  }
  function cutCake() {
    const pieces = state.cakePieces;
    const count = state.cakeSelected.size;
    return `<p>Cut one cake into equal pieces. Tap the pieces you want.</p>
      <div class="visual-actions cake-cut" role="group" aria-label="Number of equal pieces">
        ${[1, 2, 3, 4, 6, 8]
          .map((size) => button(size === 1 ? "Whole" : String(size), "cut-cake", { value: size, pressed: size === pieces }))
          .join("")}
      </div>
      <div class="cake-workspace">
        ${cake(pieces, state.cakeSelected, pieces === 1 ? "Whole cake" : `${pieces} equal pieces`, "pick-piece")}
        <div>${fractionReadout(count, pieces)}
          <p class="teaching-line">${
            count === pieces
              ? `${count}/${pieces} is one whole cake.`
              : count === 0
                ? "No pieces chosen yet."
                : `${count} of ${pieces} equal pieces selected.`
          }</p>
          ${actions(button("Clear picks", "clear-cake", { disabled: count === 0 }))}
        </div>
      </div>`;
  }
  const halfCake = new Set([0]);
  function compareCakes() {
    const count = state.compareCake.size;
    return `<p>Both cakes are the same size. Choose as much cake on the right as on the left.</p>
      <div class="cake-comparison">${cake(2, halfCake, "1/2")}${cake(4, state.compareCake, `${count}/4`, "pick-comparison-piece")}</div>
      ${
        count === 2
          ? note("1/2 = 2/4", "One half covers the same amount as two fourths.", "success")
          : `<p class="teaching-line">${count ? "Compare the shaded amounts." : "Tap the fourths to match one half."}</p>`
      }`;
  }

  const renderDivision = [
    share,
    () => group(12, 3, state.packed),
    () => divide(state.divided),
    () => divide(85, true),
    () => group(96, 12, state.stretch, true),
  ];
  const renderChapters = {
    division: renderDivision,
    decimals: [decimalPoint, sameValue, buildDecimal, compareDecimals],
    fractions: [cutCake, compareCakes],
  };

  function render() {
    const lastChapter = chapters.length - 1;
    const chapterButtons = chapters
      .map(
        ({ name }, index) =>
          `<li><button type="button" data-action="chapter" data-value="${index}"${
            index === state.chapter ? ' aria-current="step"' : ""
          }>${name}</button></li>`
      )
      .join("");
    app.innerHTML = `<section class="visual-lesson">
      <h1>${titles[activity]}</h1>
      <nav aria-label="Lesson parts"><ol class="chapter-list">${chapterButtons}</ol></nav>
      <article class="visual-card" aria-labelledby="chapterTitle">
        ${
          activity === "division" && state.chapter === 0
            ? `<div class="share-heading"><h2 id="chapterTitle" tabindex="-1">${
                chapters[state.chapter].title
              }</h2><strong class="share-equation" id="shareEquation" aria-live="polite">${sharingEquation()}</strong></div>`
            : `<h2 id="chapterTitle" tabindex="-1">${chapters[state.chapter].title}</h2>`
        }
        ${renderChapters[activity][state.chapter]()}
        <nav class="lesson-next" aria-label="Next or previous lesson part">
          ${state.chapter > 0 ? button("Previous", "chapter", { value: state.chapter - 1 }) : ""}
          ${
            state.chapter < lastChapter
              ? button("Next", "chapter", { value: state.chapter + 1, primary: true })
              : activity === "division"
                ? '<a class="lesson-quiz" href="?lesson=practice">Try the division quiz</a>'
                : button(activity === "fractions" ? "Back to cutting" : "Start again", "chapter", { value: 0 })
          }
        </nav>
      </article>
    </section>`;
  }

  app.addEventListener("input", shareInputs);
  app.addEventListener("click", (event) => {
    const control = event.target.closest("button[data-action]");
    if (!control || !app.contains(control)) return;
    const { action, value } = control.dataset;
    const number = Number(value);
    let message = "";
    switch (action) {
      case "chapter":
        state.chapter = number;
        break;
      case "share":
      case "share-round":
        state.sharing.moved += action === "share" ? 1 : state.sharing.groups;
        message = `${shareModel().remaining} counters waiting.`;
        break;
      case "reset-share":
        state.sharing.moved = 0;
        break;
      case "pack":
        state.packed = Math.min(4, state.packed + 1);
        message = `${state.packed} full groups.`;
        break;
      case "reset-pack":
        state.packed = 0;
        break;
      case "pack-stretch":
        state.stretch = Math.min(8, state.stretch + 1);
        message = `${state.stretch} full groups.`;
        break;
      case "reset-stretch":
        state.stretch = 0;
        break;
      case "pick-division":
        state.divided = number;
        break;
      case "share-ten":
      case "trade-ten":
      case "share-one":
      case "share-ones-round":
      case "check-division": {
        const steps = state.division[number];
        const groups = divisionGroups(number);
        if (action === "share-ten") steps.tensMoved++;
        if (action === "trade-ten") steps.tensTraded++;
        if (action === "share-one") steps.onesMoved++;
        if (action === "share-ones-round") steps.onesMoved += groups;
        if (action === "check-division") steps.checked = true;
        const model = E.divisionProgress(number, groups, steps);
        message = steps.checked
          ? `Checked ${groups} groups of ${model.quotient}, plus ${model.remainder} left over, equals ${number}.`
          : `${model.waitingTens} tens and ${model.ones.remaining} ones waiting.`;
        break;
      }
      case "reset-division":
        state.division[number] = newSteps();
        break;
      case "cut-cake":
        if (state.cakePieces !== number) {
          state.cakePieces = number;
          state.cakeSelected.clear();
        }
        message = `${state.cakeSelected.size} of ${number} equal pieces selected.`;
        break;
      case "clear-cake":
        state.cakeSelected.clear();
        message = "No pieces chosen.";
        break;
      case "pick-piece":
      case "pick-comparison-piece": {
        const pieces = action === "pick-piece" ? state.cakeSelected : state.compareCake;
        if (pieces.has(number)) pieces.delete(number);
        else pieces.add(number);
        message = `${pieces.size} of ${action === "pick-piece" ? state.cakePieces : 4} equal pieces selected.`;
        if (action === "pick-comparison-piece" && pieces.size === 2) message += " One half equals two fourths.";
        break;
      }
      case "zoom":
        state.zoom = value;
        break;
      case "same":
        state.same = value;
        message = value === "same" ? "Correct. The shaded amount is the same." : "Look at how many full columns are shaded.";
        break;
      case "build-add":
        state.built = Math.min(199, state.built + number);
        state.builtCheck = false;
        message = `You have ${E.formatDecimalPlace(state.built)}.`;
        break;
      case "build-check":
        state.builtCheck = true;
        message = state.built === BUILD[state.build] ? "Correct. Your decimal matches." : "Check each place.";
        break;
      case "build-reset":
        state.built = 0;
        state.builtCheck = false;
        break;
      case "build-new":
        state.build = (state.build + 1) % BUILD.length;
        state.built = 0;
        state.builtCheck = false;
        break;
      case "compare":
        state.comparison = value;
        {
          const [a, , b] = COMPARE[state.compare];
          message = value === (a === b ? "same" : a > b ? "left" : "right") ? "Correct comparison." : "Compare the number of shaded hundredths.";
        }
        break;
      case "compare-new":
        state.compare = (state.compare + 1) % COMPARE.length;
        state.comparison = null;
        break;
      default:
        return;
    }
    render();
    announcer.textContent = message;
    if (action === "chapter") {
      document.getElementById("chapterTitle").focus({ preventScroll: true });
      app.scrollIntoView({ block: "start", behavior: "auto" });
    } else {
      const replacement = Array.from(app.querySelectorAll("button:not(:disabled)")).find(
        (candidate) => candidate.dataset.action === action && candidate.dataset.value === value
      );
      const nextControl = control.closest(".visual-actions") && app.querySelector(".visual-actions button.primary:not(:disabled)");
      (replacement || nextControl || document.getElementById("chapterTitle")).focus({ preventScroll: true });
    }
  });

  render();
})();
