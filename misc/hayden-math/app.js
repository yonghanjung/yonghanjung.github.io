(() => {
  "use strict";
  const E = window.HaydenMath;
  const app = document.getElementById("app");
  const toolbar = document.getElementById("toolbar");
  const STORAGE = "haydenMathLab.v1";
  if (E.reviewedBankIsFixture) document.querySelector(".brand small").textContent = "Math Lab · Preview";
  const TOPICS = {
    mix: "Mixed topics",
    arithmetic: "Arithmetic Challenge",
    measurement: "Measurement",
    geometry: "Geometry",
    narrative: "Narrative",
    brain: "Brain Teaser",
    addsub: "Add & Subtract",
    findfix: "Find & Fix",
    decimal: "Decimals",
  };
  const PUZZLE_TITLES = {
    reviewed_blocked_grid_routes: "Restricted Lattice Paths",
    reviewed_cube_silhouette: "Extrema from Projections",
    reviewed_hwangso_mixed_pairs: "Same- and Mixed-Type Pairs",
    reviewed_hwangso_pair_totals: "Pairwise Sum Reconstruction",
    reviewed_hwangso_selection_bounds: "Selection Cardinality Bounds",
    reviewed_kangaroo_fewest_feature_tiles: "Cardinality Minimization",
    reviewed_kangaroo_line_gap: "Ordinal Rank and Position",
    reviewed_kangaroo_pattern_crossing: "Periodic Pattern Intersections",
    reviewed_singapore_comparison_chain: "Additive Comparison Chains",
    reviewed_singapore_groups_removed: "Quotients and Remainders",
    reviewed_singapore_part_compare: "Part–Whole Decomposition",
    reviewed_tablet_team_bounds: "Discrete Allocation Bounds",
  };
  const puzzleTitle = ({ typeId, title }) => PUZZLE_TITLES[typeId] ?? title;
  const ROUND_BANKS = {
    adaptive: "Current",
    challenge: "Previous challenge",
    daily: "Previous daily",
    contextual: "Previous Narrative",
    expanded: "Expanded",
    original: "Earlier sets",
  };
  const ROUND_SETTINGS = {
    domains: E.SELECTABLE_DOMAINS,
    section: "selected",
    addsubOps: ["+", "−"],
    findfixOps: ["+", "−", "×", "÷"],
    maxDigits: 4,
  };
  const legacyBanks = new Set(["contextual", "expanded", "original"]);
  function historicalSettings(saved) {
    let domains;
    try {
      domains = E.normalizeDomains(saved?.domains ?? (E.SELECTABLE_DOMAINS.includes(saved?.section) ? [saved.section] : E.DOMAINS));
    } catch {
      domains = [...E.DOMAINS];
    }
    const section =
      domains.length === 1
        ? domains[0]
        : domains.every((domain, index) => domain === E.DOMAINS[index]) && domains.length === E.DOMAINS.length
          ? "mix"
          : "selected";
    const restored = { domains, section, maxDigits: [1, 2, 3, 4].includes(saved?.maxDigits) ? saved.maxDigits : ROUND_SETTINGS.maxDigits };
    for (const key of ["addsubOps", "findfixOps"]) {
      const allowed = ROUND_SETTINGS[key];
      const ops = Array.isArray(saved?.[key]) ? allowed.filter((op) => saved[key].includes(op)) : [];
      restored[key] = ops.length ? ops : [...allowed];
    }
    return restored;
  }
  const prefs = { count: 10, customCount: 10, difficulty: "practice", includeDivision: false, archive: historicalSettings() };
  const catalog = E?.problemCatalog() ?? [];
  const catalogById = new Map(catalog.map((item) => [item.id, item]));
  for (const item of E.reviewedTypes({ includeDivision: true })) catalogById.set(item.typeId, item);
  let summaries = [],
    screen = "home",
    round = null,
    notice = "",
    seedDraft = "",
    bankDraft = "adaptive",
    archiveSettingsOpen = false,
    reviewedMode = false,
    reviewedFamilyDraft = "all",
    sessionRecentVisible = [];
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE));
    if (saved?.version === 1) {
      if ([10, 15, 20, "custom", "unlimited"].includes(saved.prefs?.count)) prefs.count = saved.prefs.count;
      if (Number.isInteger(saved.prefs?.customCount) && saved.prefs.customCount >= 1 && saved.prefs.customCount <= 999)
        prefs.customCount = saved.prefs.customCount;
      if (saved.prefs?.difficulty === "challenge") prefs.difficulty = "challenge";
      prefs.includeDivision = saved.prefs?.includeDivision === true;
      prefs.archive = historicalSettings(saved.prefs?.archive ?? saved.prefs);
      if (Array.isArray(saved.summaries))
        summaries = saved.summaries
          .filter(
            (s) => s && Number.isInteger(s.answered) && s.answered >= 0 && Number.isInteger(s.correct) && s.correct >= 0 && s.correct <= s.answered
          )
          .slice(-12);
    }
  } catch {}
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = String(text);
    return n;
  };
  function button(text, action, cls = "", label) {
    const b = el("button", cls, text);
    b.type = "button";
    if (label) b.setAttribute("aria-label", label);
    b.addEventListener("click", action);
    return b;
  }
  function save() {
    try {
      localStorage.setItem(STORAGE, JSON.stringify({ version: 1, prefs, summaries: summaries.slice(-12) }));
    } catch {}
  }
  function valid(q) {
    try {
      return Boolean(E && E.verifyQuestion(q).ok);
    } catch {
      return false;
    }
  }
  function fetchQuestion() {
    if (round.queue) return round.queue[round.index];
    if (!round.cycle.length) {
      const count = round.total === null ? 20 : Math.min(20, round.total - round.index);
      const baselineFingerprints = round.config.seed ? [] : round.baselineVisible,
        recentFingerprints = round.config.seed ? [] : round.recent;
      const questions = E.generateRound({
        section: round.config.section,
        count,
        seed: round.config.seed,
        offset: round.index,
        maxDigits: round.config.maxDigits,
        domains: round.config.domains,
        addsubOps: round.config.addsubOps,
        findfixOps: round.config.findfixOps,
        roundKey: round.config.roundKey,
        bank: round.config.bank,
        difficulty: round.config.difficulty,
        includeDivision: round.config.includeDivision,
        reviewedFamily: round.config.reviewedFamily,
        baselineFingerprints,
        recentFingerprints,
      });
      if (!Array.isArray(questions) || questions.length !== count || !questions.every(valid)) throw new Error("Questions unavailable");
      round.cycle = questions;
    }
    const q = round.cycle.shift();
    if (!valid(q)) throw new Error("Invalid question");
    return q;
  }
  function resetQuestion(q) {
    round.current = q;
    round.first = null;
    round.response = {};
    round.grade = null;
    round.hintShown = false;
    round.answerShown = false;
    round.activeField = 0;
    const fingerprint = E.questionFingerprint(q, true);
    round.recent.push(fingerprint);
    round.recent = round.recent.slice(-20);
    sessionRecentVisible.push(fingerprint);
    sessionRecentVisible = sessionRecentVisible.slice(-20);
  }
  function rememberQuestion() {
    round.visited[round.index] = {
      current: round.current,
      response: { ...round.response },
      first: round.first,
      grade: round.grade,
      hintShown: round.hintShown,
      answerShown: round.answerShown,
      activeField: round.activeField,
    };
  }
  function restoreQuestion(index) {
    const saved = round.visited[index];
    round.index = index;
    Object.assign(round, saved, { response: { ...saved.response } });
  }
  function start(config = { ...prefs, seed: seedDraft }, retry = null) {
    notice = "";
    const count = config.count === "custom" ? config.customCount : config.count;
    if (count !== "unlimited" && (!Number.isInteger(count) || count < 1 || count > 999)) {
      notice = "Choose 1–999 questions.";
      return render();
    }
    let seed;
    try {
      seed = E.normalizeSeed(config.seed ?? "");
    } catch {
      notice = "Enter a valid date: YYYYMMDD.";
      return render();
    }
    const difficulty = config.difficulty === "challenge" ? "challenge" : "practice";
    const includeDivision = config.includeDivision === true;
    let bank =
      config.bank === "reviewed" ? "reviewed" : seed && includeDivision && Object.hasOwn(ROUND_BANKS, config.bank) ? config.bank : "adaptive";
    const earlierSettings = legacyBanks.has(bank) ? historicalSettings(config.archive ?? prefs.archive) : null;
    if (bank === "contextual" && !earlierSettings.domains.includes("narrative")) bank = "expanded";
    if (bank === "reviewed") {
      const eligible = E.reviewedTypes({ includeDivision });
      if (!eligible.length || (config.reviewedFamily !== "all" && !eligible.some((item) => item.typeId === config.reviewedFamily))) {
        notice = "Choose a puzzle type.";
        return render();
      }
    }
    const priorRound = round;
    try {
      const queue = retry || null;
      if (queue && (!Array.isArray(queue) || !queue.length || queue.some((q) => !valid(q)))) throw new Error("Invalid question set");
      round = {
        config: {
          ...config,
          ...(earlierSettings ?? ROUND_SETTINGS),
          archive: earlierSettings,
          seed,
          bank,
          difficulty,
          includeDivision,
          roundKey: seed ? null : Array.from(crypto.getRandomValues(new Uint32Array(2))).join(":"),
        },
        queue,
        total: queue ? queue.length : count === "unlimited" ? null : count,
        index: 0,
        visited: [],
        cycle: [],
        baselineVisible: seed ? [] : sessionRecentVisible.slice(),
        recent: [],
        answered: 0,
        correct: 0,
        mistakes: [],
        skipped: new Set(),
        current: null,
        finished: false,
      };
      resetQuestion(fetchQuestion());
      rememberQuestion();
      screen = "play";
      save();
      render();
      window.scrollTo(0, 0);
    } catch {
      round = priorRound;
      notice = "Questions are unavailable. Please try again.";
      screen = "home";
      render();
    }
  }
  function reviewedPicker(card, families) {
    const row = el("div", "setup-row");
    const label = el("label", "label", "Puzzle type");
    label.htmlFor = "reviewed-family";
    const familyPicker = el("select");
    familyPicker.id = "reviewed-family";
    familyPicker.append(new Option("Mixed Mathematical Topics", "all"));
    for (const family of families) familyPicker.append(new Option(puzzleTitle(family), family.typeId));
    familyPicker.value = reviewedFamilyDraft;
    familyPicker.addEventListener("change", () => {
      reviewedFamilyDraft = familyPicker.value;
      notice = "";
    });
    const control = el("div", "problem-bank");
    control.append(familyPicker);
    row.append(label, control);
    card.append(row);
  }
  function fixtureNote() {
    return el("p", "notice", "Preview · New puzzles");
  }
  function archiveChecks(title, id, options, chosen, saveSelection) {
    const fieldset = el("fieldset", "setup-row");
    fieldset.append(el("legend", "label", title));
    const controls = el("div", "difficulty-grid");
    controls.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 9rem), 1fr))";
    for (const [index, [value, name]] of options.entries()) {
      const label = el("label", "division-setting");
      const input = el("input");
      input.type = "checkbox";
      input.id = id + "-" + index;
      input.checked = chosen.includes(value);
      input.addEventListener("change", () => {
        if (!input.checked && chosen.length === 1) {
          input.checked = true;
          return;
        }
        const next = input.checked ? [...chosen, value] : chosen.filter((selected) => selected !== value);
        saveSelection(next);
        archiveSettingsOpen = true;
        save();
        render();
        document.getElementById(input.id)?.focus({ preventScroll: true });
      });
      label.append(input, el("span", "", name));
      controls.append(label);
    }
    fieldset.append(controls);
    return fieldset;
  }
  function archiveControls() {
    const { domains, addsubOps, findfixOps, maxDigits } = prefs.archive;
    const details = el("details", "generator-section");
    details.open = archiveSettingsOpen;
    details.addEventListener("toggle", () => {
      if (details.isConnected) archiveSettingsOpen = details.open;
    });
    const active = E.SELECTABLE_DOMAINS.map((topic) => [topic, TOPICS[topic]]);
    details.append(
      el("summary", "", "Earlier set settings"),
      archiveChecks("Topics", "archive-topics", active, domains, (topics) => {
        prefs.archive = historicalSettings({ ...prefs.archive, domains: topics });
      })
    );
    const operationNames = { "+": "Addition", "−": "Subtraction", "×": "Multiplication", "÷": "Division" };
    for (const [topic, key, chosen] of [
      ["addsub", "addsubOps", addsubOps],
      ["findfix", "findfixOps", findfixOps],
    ]) {
      if (!domains.includes(topic)) continue;
      const pairs = ROUND_SETTINGS[key].map((op) => [op, operationNames[op]]);
      details.append(
        archiveChecks(TOPICS[topic] + " operations", "archive-" + topic, pairs, chosen, (operations) => {
          prefs.archive = historicalSettings({ ...prefs.archive, [key]: operations });
        })
      );
    }
    const hasAddSubtract =
      (domains.includes("addsub") && addsubOps.length) || (domains.includes("findfix") && findfixOps.some((op) => ["+", "−"].includes(op)));
    if (hasAddSubtract) {
      const row = el("div", "problem-bank");
      const label = el("label", "", "Maximum digits");
      const digits = el("select");
      digits.id = "archive-max-digits";
      label.htmlFor = digits.id;
      for (const size of [1, 2, 3, 4]) digits.append(new Option(String(size), String(size)));
      digits.value = String(maxDigits);
      digits.addEventListener("change", () => {
        prefs.archive.maxDigits = Number(digits.value);
        save();
      });
      row.append(label, digits);
      details.append(row);
    }
    return details;
  }

  function home() {
    const homeLink = el("a", "button-link", "Home");
    homeLink.href = "/children-contents/";
    toolbar.replaceChildren(homeLink);
    if (round && !round.finished && (prefs.includeDivision || !round.config.includeDivision))
      toolbar.append(
        button("Continue", () => {
          screen = "play";
          notice = "";
          render();
        })
      );
    const available = E.reviewedTypes({ includeDivision: prefs.includeDivision });
    const reviewing = reviewedMode && available.length > 0;
    const card = el("section", "card setup");
    const header = el("div", "setup-heading");
    header.append(el("h1", "", reviewing ? "Puzzles" : "Problems"));
    if (reviewing && E.reviewedBankIsFixture) header.append(fixtureNote());
    card.append(header);
    const countRow = el("div", "setup-row");
    countRow.append(el("span", "label", "Questions"));
    const counts = el("div", "count-grid");
    counts.setAttribute("role", "group");
    counts.setAttribute("aria-label", "Round length");
    for (const count of [10, 15, 20, "custom", "unlimited"]) {
      const label = count === "custom" ? "Custom" : count === "unlimited" ? "∞" : String(count);
      const b = button(
        label,
        () => {
          prefs.count = count;
          notice = "";
          save();
          render();
        },
        prefs.count === count ? "selected" : "",
        count === "unlimited" ? "Unlimited" : count === "custom" ? "Custom question count" : count + " questions"
      );
      b.setAttribute("aria-pressed", String(prefs.count === count));
      counts.append(b);
    }
    countRow.append(counts);
    if (prefs.count === "custom") {
      const custom = el("div", "custom-count");
      const input = el("input");
      input.type = "text";
      input.inputMode = "numeric";
      input.maxLength = 3;
      input.value = String(prefs.customCount);
      input.setAttribute("aria-label", "Number of questions");
      input.addEventListener("input", () => {
        prefs.customCount = /^\d+$/.test(input.value) ? Number(input.value) : null;
      });
      custom.append(input, el("span", "", "1–999"));
      countRow.append(custom);
    }
    const difficultyRow = el("div", "setup-row");
    difficultyRow.append(el("span", "label", "Difficulty"));
    const levels = el("div", "difficulty-grid");
    levels.setAttribute("role", "group");
    levels.setAttribute("aria-label", "Difficulty");
    for (const [level, label] of [
      ["practice", "Practice"],
      ["challenge", "Challenge"],
    ]) {
      const selected = prefs.difficulty === level;
      const choice = button(
        label,
        () => {
          prefs.difficulty = level;
          bankDraft = "adaptive";
          notice = "";
          save();
          render();
          app.querySelector('.difficulty-grid [aria-pressed="true"]').focus({ preventScroll: true });
        },
        selected ? "selected" : ""
      );
      choice.setAttribute("aria-pressed", String(selected));
      levels.append(choice);
    }
    const divisionLabel = el("label", "division-setting");
    const division = el("input");
    division.type = "checkbox";
    division.checked = prefs.includeDivision;
    division.addEventListener("change", () => {
      prefs.includeDivision = division.checked;
      bankDraft = "adaptive";
      notice = "";
      save();
      render();
      app.querySelector(".division-setting input").focus({ preventScroll: true });
    });
    divisionLabel.append(division, el("span", "", "Include division"));
    difficultyRow.append(levels, divisionLabel);
    card.append(countRow);
    if (reviewing) reviewedPicker(card, available);
    else card.append(difficultyRow);
    const seedRow = el("div", "setup-row");
    seedRow.append(el("label", "label", "Date (optional)"));
    const bankRow = el("div", "problem-bank");
    const bankLabel = el("label", "", "Question bank");
    bankLabel.htmlFor = "question-bank";
    const bank = el("select");
    bank.id = "question-bank";
    for (const [key, name] of Object.entries(ROUND_BANKS)) {
      const option = new Option(name, key);
      option.disabled = key !== "adaptive" && !prefs.includeDivision;
      bank.append(option);
    }
    const archiveHelp = el("p", "notice", "Turn on Include division to replay earlier sets.");
    const earlier = el("div");
    function updateDateControls() {
      let hasDate = false;
      try {
        hasDate = /^\d{8}$/.test(seedDraft.trim()) && Boolean(E.normalizeSeed(seedDraft));
      } catch {}
      bankRow.hidden = reviewing || !hasDate;
      if (!seedDraft.trim() || !prefs.includeDivision) bankDraft = "adaptive";
      bank.value = bankDraft;
      archiveHelp.hidden = bankRow.hidden || prefs.includeDivision;
      earlier.hidden = bankRow.hidden || !prefs.includeDivision || !legacyBanks.has(bankDraft);
      if (!earlier.hidden && !earlier.firstChild) earlier.append(archiveControls());
    }
    bank.addEventListener("change", () => {
      bankDraft = bank.value;
      updateDateControls();
    });
    bankRow.append(bankLabel, bank);
    updateDateControls();
    const seedControls = el("div", "seed-controls"),
      seedInput = el("input");
    seedInput.id = "seed-date";
    seedRow.firstChild.htmlFor = "seed-date";
    seedInput.type = "text";
    seedInput.inputMode = "numeric";
    seedInput.maxLength = 8;
    seedInput.placeholder = "YYYYMMDD";
    seedInput.value = seedDraft;
    seedInput.setAttribute("aria-label", "Date YYYYMMDD");
    seedInput.addEventListener("input", () => {
      seedDraft = seedInput.value;
      updateDateControls();
      notice = "";
      card.querySelector('[role="alert"]')?.remove();
    });
    seedControls.append(
      seedInput,
      button("Random", () => {
        seedDraft = "";
        bankDraft = "adaptive";
        notice = "";
        render();
      })
    );
    seedRow.append(seedControls, bankRow, archiveHelp, earlier);
    card.append(
      seedRow,
      button(
        "Start",
        () =>
          start({
            ...prefs,
            seed: seedDraft,
            bank: reviewing ? "reviewed" : bankDraft,
            reviewedFamily: reviewedFamilyDraft,
          }),
        "primary start"
      )
    );
    if (!E) {
      card.lastChild.disabled = true;
      card.append(el("p", "notice", "Questions are unavailable."));
    }
    if (notice) {
      const n = el("p", "notice", notice);
      n.setAttribute("role", "alert");
      card.append(n);
    }
    if (available.length)
      card.append(
        button(
          reviewing ? "Daily practice" : "Puzzles",
          () => {
            reviewedMode = !reviewing;
            if (!available.some((item) => item.typeId === reviewedFamilyDraft)) reviewedFamilyDraft = "all";
            notice = "";
            render();
          },
          "start"
        )
      );
    if (!reviewing) card.append(conceptLink("generator", "How problems are made", "setup-generator"));
    app.append(card);
  }
  function visual(q, parent) {
    const v = q.visual;
    if (v?.kind === "large_split") {
      const fmt = (value) => value.toLocaleString("en-US");
      const split = el("div", "hundred-split");
      const equation = el("p", "split-equation");
      equation.append(el("span", "", `${fmt(v.base)} − ${v.take} = `), el("span", "", `${fmt(v.keep)} + (${fmt(v.work)} − ${v.take})`));
      split.append(equation);
      const parts = el("div", "split-parts");
      const kept = el("div", "split-part");
      kept.append(el("strong", "", `Keep ${fmt(v.keep)}`));
      const blocks = el("div", "split-hundreds split-places");
      for (const place of [10000, 1000, 100]) {
        const count = Math.floor(v.keep / place) % 10;
        if (count) blocks.append(el("span", "", `${count} × ${fmt(place)}`));
      }
      kept.append(blocks);
      const work = el("div", "split-part");
      work.append(el("strong", "", `Regroup ${fmt(v.work)}`));
      if (v.trade) work.append(el("p", "split-trade", "900 + 90 + 10"));
      else if (v.work > 100) work.append(el("p", "split-trade", `100 + ${v.work - 100}`));
      const ones = v.work - v.trade;
      const grid = el("div", "split-grid");
      grid.setAttribute("role", "img");
      grid.setAttribute("aria-label", `${ones} ones with ${v.take} crossed out`);
      for (let n = 0; n < ones; n++) grid.append(el("span", n >= ones - v.take ? "split-crossed" : ""));
      work.append(grid, el("p", "split-trade", `Cross out ${v.take} ones.`));
      parts.append(kept, work);
      split.append(parts);
      parent.append(split);
      return;
    }
    if (v?.kind === "worked_solution") {
      const lines = el("div", "worked-lines");
      lines.setAttribute("role", "group");
      lines.setAttribute("aria-label", "Worked solution");
      v.lines.forEach((line, index) => {
        const number = index + 1,
          text = `${line.a} ${line.op} ${line.b} = ${line.value}`;
        const b = button(
          `${number}. ${text}`,
          () => {
            if (round.grade?.correct) return;
            round.response.Line = String(number);
            round.activeField = 1;
            notice = "";
            render();
          },
          "worked-line" + (Number(round.response.Line) === number ? " selected" : ""),
          `Line ${number}: ${text}`
        );
        b.setAttribute("aria-pressed", String(Number(round.response.Line) === number));
        b.disabled = Boolean(round.grade?.correct);
        lines.append(b);
      });
      parent.append(lines);
      return;
    }
    if (v?.kind === "hundred_split") {
      const split = el("div", "hundred-split");
      if (q.typeId === "counting_sense_guess") {
        const equation = el("p", "split-equation");
        equation.append(el("span", "", `${v.base} − ${v.take} = `), el("span", "", `${v.kept} + (100 − ${v.take})`));
        split.append(equation);
        const parts = el("div", "split-parts");
        const kept = el("div", "split-part");
        const hundreds = el("div", "split-hundreds");
        hundreds.setAttribute("aria-hidden", "true");
        for (let n = 0; n < v.kept / 100; n++) hundreds.append(el("span", "", "100"));
        kept.append(el("strong", "", `Keep ${v.kept}`), hundreds);
        const work = el("div", "split-part");
        const grid = el("div", "split-grid");
        grid.setAttribute("role", "img");
        grid.setAttribute("aria-label", `100 ones with ${v.take} crossed out`);
        for (let n = 0; n < 100; n++) grid.append(el("span", n >= 100 - v.take ? "split-crossed" : ""));
        work.append(el("strong", "", `Subtract ${v.take} from 100`), grid);
        parts.append(kept, work);
        split.append(parts);
      } else {
        split.append(el("p", "", `${v.base} = ${v.kept} + 100`), el("p", "", `Keep ${v.kept}. Work on 100 − ${v.take}.`));
      }
      parent.append(split);
      return;
    }
    if (v?.kind === "data_table") {
      const table = el("table", "problem-data");
      const head = el("thead"),
        labels = el("tr");
      for (const label of v.headers) {
        const th = el("th", "", label);
        th.scope = "col";
        labels.append(th);
      }
      head.append(labels);
      const body = el("tbody");
      for (const values of v.rows) {
        const row = el("tr");
        for (const value of values) row.append(el("td", "", value));
        body.append(row);
      }
      table.append(el("caption", "", v.caption), head, body);
      parent.append(table);
      return;
    }
    if (v?.kind === "tile_frame") {
      const grid = el("div", "problem-frame");
      grid.setAttribute("role", "img");
      grid.setAttribute("aria-label", `${v.rows} rows and ${v.cols} columns with just the outside tiles colored`);
      grid.style.setProperty("--columns", v.cols);
      for (let y = 0; y < v.rows; y++) {
        for (let x = 0; x < v.cols; x++) grid.append(el("i", y === 0 || x === 0 || y === v.rows - 1 || x === v.cols - 1 ? "frame-tile" : ""));
      }
      parent.append(grid);
      return;
    }
    if (
      !v ||
      !["perimeter", "ruler", "rectangle", "clock", "coins", "angle", "lines", "symmetry", "partition", "composite", "bar_model"].includes(v.kind)
    )
      return;
    const ns = "http://www.w3.org/2000/svg",
      svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "math-visual" + (v.kind === "ruler" ? " ruler-visual" : ""));
    svg.setAttribute("role", "img");
    const node = (tag, attrs) => {
      const n = document.createElementNS(ns, tag);
      for (const [key, value] of Object.entries(attrs)) n.setAttribute(key, String(value));
      svg.append(n);
      return n;
    };
    const text = (content, x, y, anchor = "middle") => {
      if (content === undefined || content === null || content === "") return;
      const t = node("text", { x, y, "text-anchor": anchor, "font-size": 15, fill: "#173e43" });
      t.textContent = String(content);
      return t;
    };
    if (v.kind === "bar_model") {
      svg.classList.add("bar-visual");
      svg.setAttribute("viewBox", `0 0 360 ${v.rows.length * 76}`);
      svg.setAttribute(
        "aria-label",
        "Bar model. " + v.rows.map((row) => row.label + ": " + row.segments.map((part) => part.text).join(", ")).join(". ")
      );
      const maxSegments = Math.max(...v.rows.map((row) => row.segments.length));
      const width = (336 - (maxSegments - 1) * 4) / maxSegments;
      v.rows.forEach((row, index) => {
        const top = index * 76;
        text(row.label, 12, top + 20, "start");
        row.segments.forEach((part, i) => {
          const left = 12 + i * (width + 4);
          node("rect", {
            x: left,
            y: top + 30,
            width,
            height: 32,
            rx: 3,
            fill: part.role === "extra" ? "#f4d8a5" : part.role === "known" ? "#c3e2dc" : "#edf4f0",
            stroke: "#267c74",
            "stroke-width": 1.5,
          });
          text(part.text, left + width / 2, top + 52);
        });
      });
      parent.append(svg);
      if (v.note) parent.append(el("p", "diagram-note", v.note));
      return;
    }
    if (v.kind === "clock") {
      svg.setAttribute("viewBox", "0 0 230 230");
      svg.setAttribute("aria-label", "Analog clock");
      node("circle", { cx: 115, cy: 115, r: 94, fill: "#fffefa", stroke: "#267c74", "stroke-width": 3 });
      const point = (degrees, r) => ({ x: 115 + r * Math.sin((degrees * Math.PI) / 180), y: 115 - r * Math.cos((degrees * Math.PI) / 180) });
      for (let i = 0; i < 60; i++) {
        const a = point(i * 6, i % 5 === 0 ? 84 : 90),
          b = point(i * 6, 94);
        node("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: "#173e43", "stroke-width": i % 5 === 0 ? 2 : 1 });
      }
      for (let n = 1; n <= 12; n++) {
        const p = point(n * 30, 71);
        const t = text(n, p.x, p.y + 5);
        t.setAttribute("font-size", "17");
      }
      const hour = point((v.hour % 12) * 30 + v.minute * 0.5, 54),
        minute = point(v.minute * 6, 79);
      node("line", { x1: 115, y1: 115, x2: hour.x, y2: hour.y, stroke: "#173e43", "stroke-width": 6, "stroke-linecap": "round" });
      node("line", { x1: 115, y1: 115, x2: minute.x, y2: minute.y, stroke: "#19776e", "stroke-width": 3.5, "stroke-linecap": "round" });
      node("circle", { cx: 115, cy: 115, r: 5, fill: "#173e43" });
      parent.append(svg);
      return;
    }
    if (v.kind === "coins") {
      svg.setAttribute("aria-label", "Coin groups with each coin denomination labeled");
      let y = 25;
      for (const group of v.groups || []) {
        text(group.name, 15, y, "start");
        y += 30;
        const count = group.count === null ? 1 : group.count;
        if (!Number.isInteger(count) || count < 0 || count > 40) return;
        if (group.count === null) text("? ×", 18, y + 5, "start");
        if (count === 0) text("0", 30, y + 5);
        for (let i = 0; i < count; i++) {
          const cx = (group.count === null ? 90 : 30) + (i % 6) * 44,
            cy = y + Math.floor(i / 6) * 44;
          node("circle", { cx, cy, r: 18, fill: group.value === 5 ? "#e0e7e5" : "#e8f0ef", stroke: "#728b87", "stroke-width": 1.5 });
          const t = text(group.value + "¢", cx, cy + 5);
          t.setAttribute("font-size", "14");
        }
        y += Math.max(1, Math.ceil(count / 6)) * 44 + 15;
      }
      svg.setAttribute("viewBox", `0 0 280 ${y}`);
      svg.setAttribute("class", "math-visual coins-visual");
      parent.append(svg);
      return;
    }
    if (v.kind === "angle") {
      svg.setAttribute("viewBox", "0 0 240 200");
      svg.setAttribute("aria-label", "Angle formed by two rays");
      const theta = (v.degrees * Math.PI) / 180,
        x = 120 + 85 * Math.cos(theta),
        y = 155 - 85 * Math.sin(theta);
      node("path", { d: `M 205 155 L 120 155 L ${x} ${y}`, fill: "none", stroke: "#267c74", "stroke-width": 4, "stroke-linecap": "round" });
      node("path", {
        d: `M 145 155 A 25 25 0 0 0 ${120 + 25 * Math.cos(theta)} ${155 - 25 * Math.sin(theta)}`,
        fill: "none",
        stroke: "#7eaaa0",
        "stroke-width": 2,
      });
      parent.append(svg);
      return;
    }
    if (v.kind === "lines") {
      svg.setAttribute("viewBox", "0 0 200 200");
      svg.setAttribute("aria-label", "Two line segments");
      for (const segment of v.segments || []) node("line", { ...segment, stroke: "#267c74", "stroke-width": 3.5, "stroke-linecap": "round" });
      parent.append(svg);
      return;
    }
    if (v.kind === "symmetry") {
      svg.setAttribute("viewBox", "0 0 230 190");
      svg.setAttribute("aria-label", v.shape + " shape");
      const points = {
        square: "55,25 175,25 175,145 55,145",
        rectangle: "40,40 190,40 190,130 40,130",
        equilateral: `35,155 195,155 115,${155 - 80 * Math.sqrt(3)}`,
        isosceles: "40,155 190,155 115,40",
        scalene: "40,155 195,155 80,35",
      }[v.shape];
      if (!points) return;
      node("polygon", { points, fill: "#edf4ea", stroke: "#267c74", "stroke-width": 3 });
      parent.append(svg);
      return;
    }
    if (v.kind === "partition") {
      svg.setAttribute("viewBox", "0 0 230 140");
      svg.setAttribute("aria-label", "Whole divided into equal parts with one part shaded");
      const width = 180 / v.cols,
        height = 80 / v.rows;
      for (let row = 0; row < v.rows; row++)
        for (let col = 0; col < v.cols; col++)
          node("rect", {
            x: 25 + col * width,
            y: 25 + row * height,
            width,
            height,
            fill: row * v.cols + col < v.shaded ? "#8ebbad" : "#fffefa",
            stroke: "#267c74",
            "stroke-width": 2,
          });
      parent.append(svg);
      return;
    }
    if (v.kind === "composite") {
      const rects = v.rectangles || [];
      if (rects.length !== 2) return;
      const minX = Math.min(...rects.map((r) => r.x)),
        minY = Math.min(...rects.map((r) => r.y));
      const width = Math.max(...rects.map((r) => r.x + r.width)) - minX,
        height = Math.max(...rects.map((r) => r.y + r.height)) - minY,
        scale = Math.min(190 / width, 110 / height);
      svg.setAttribute("viewBox", "0 0 260 220");
      svg.setAttribute("class", "math-visual composite-visual");
      svg.setAttribute("aria-label", "Two adjoining rectangles with labeled dimensions");
      rects.forEach((r, i) => {
        const x = 30 + (r.x - minX) * scale,
          y = 25 + (r.y - minY) * scale,
          w = r.width * scale,
          h = r.height * scale;
        node("rect", { x, y, width: w, height: h, fill: i ? "#deece6" : "#eff4e9", stroke: "#267c74", "stroke-width": 2 });
        text(i + 1, x + w / 2, y + h / 2 + 5);
        text(i + 1 + ": " + r.widthLabel + " × " + r.heightLabel, 130, 165 + i * 25);
      });
      parent.append(svg);
      return;
    }
    if (v.kind === "ruler") {
      if (
        !Number.isInteger(v.max) ||
        v.max < 1 ||
        v.max > 50 ||
        !Number.isInteger(v.start) ||
        !Number.isInteger(v.end) ||
        v.start < 0 ||
        v.end <= v.start ||
        v.end > v.max
      )
        return;
      svg.setAttribute("viewBox", "0 0 330 175");
      svg.setAttribute("aria-label", `Ruler in ${v.unit}. Object starts at ${v.start} and ends at ${v.end}.`);
      const x = (value) => 20 + (290 * value) / v.max;
      node("line", { x1: 20, y1: 105, x2: 310, y2: 105, stroke: "#173e43", "stroke-width": 2 });
      for (let i = 0; i <= v.max; i++) {
        node("line", { x1: x(i), y1: 105, x2: x(i), y2: i % 5 === 0 ? 123 : 116, stroke: "#173e43", "stroke-width": 1.5 });
        if (v.max <= 15 || i % 2 === 0 || i === v.max) text(i, x(i), 143);
      }
      node("line", { x1: x(v.start), y1: 72, x2: x(v.end), y2: 72, stroke: "#19776e", "stroke-width": 10, "stroke-linecap": "butt" });
      for (const value of [v.start, v.end]) node("line", { x1: x(value), y1: 64, x2: x(value), y2: 105, stroke: "#19776e", "stroke-width": 2 });
      text("Start: " + v.start, x(v.start), 32, v.start < v.max / 4 ? "start" : "middle");
      text("End: " + v.end, x(v.end), 53, v.end > (v.max * 3) / 4 ? "end" : "middle");
      text(v.unit, 165, 169);
      parent.append(svg);
      return;
    }
    svg.setAttribute("viewBox", "0 0 230 220");
    if (v.kind === "rectangle") {
      svg.setAttribute("aria-label", `Rectangle. Width ${v.widthLabel}. Height ${v.heightLabel}. Not to scale.`);
      node("rect", { x: 25, y: 25, width: 165, height: 100, fill: "#edf4ea", stroke: "#267c74", "stroke-width": 3 });
      text(v.widthLabel, 107, 151);
      const heightLabel = text(v.heightLabel, 210, 75);
      if (heightLabel) heightLabel.setAttribute("transform", "rotate(90 210 75)");
    } else {
      if (!["square", "triangle"].includes(v.shape)) return;
      svg.setAttribute("aria-label", v.shape + " perimeter diagram");
      node("polygon", {
        points: v.shape === "square" ? "55,20 175,20 175,140 55,140" : "115,15 40,140 190,140",
        fill: "#edf4ea",
        stroke: "#267c74",
        "stroke-width": 3,
      });
      text(v.sideLabel, 115, 166);
      text(v.totalLabel, 115, 190);
    }
    parent.append(svg);
    if (v.notToScale) parent.append(el("p", "diagram-note", "Not to scale"));
  }
  function prompt(q, parent) {
    const box = el("div", "prompt");
    const paragraphs = Array.isArray(q.prompt) ? q.prompt : String(q.prompt).split("\n").filter(Boolean);
    for (const text of paragraphs) box.append(el("p", "", text));
    parent.append(box, studyLinks(q));
    if (!countingQuestion(q)) visual(q, parent);
  }
  function renderFields(q, parent) {
    const fields = el("div", "response-fields" + (q.response.kind === "pair" ? " pair-fields" : ""));
    q.response.fields.forEach((field, index) => {
      const wrapper = el("div", q.response.kind === "matching" ? "matching-field" : "numeric-field");
      const label = el("label", "", field.label);
      label.htmlFor = "answer-" + index;
      wrapper.append(label);
      if (q.response.kind === "choice") {
        label.removeAttribute("for");
        const choices = el("div", "choice-options");
        choices.setAttribute("role", "group");
        choices.setAttribute("aria-label", field.label);
        for (const option of field.options || []) {
          const b = button(
            option,
            () => {
              round.response[field.key] = option;
              notice = "";
              render();
            },
            round.response[field.key] === option ? "selected" : ""
          );
          b.setAttribute("aria-pressed", String(round.response[field.key] === option));
          b.disabled = Boolean(round.grade?.correct);
          choices.append(b);
        }
        wrapper.append(choices);
      } else if (q.response.kind === "matching") {
        const select = el("select");
        select.id = "answer-" + index;
        select.setAttribute("aria-label", field.label);
        select.append(new Option("Choose…", ""));
        for (const option of field.options || []) {
          const value = typeof option === "object" ? option.value : option;
          const title = typeof option === "object" ? option.label : option;
          select.append(new Option(String(title), String(value)));
        }
        select.value = round.response[field.key] || "";
        select.disabled = Boolean(round.grade?.correct);
        select.addEventListener("change", () => {
          round.response[field.key] = select.value;
          notice = "";
        });
        wrapper.append(select);
      } else {
        const value = round.response[field.key] ?? "";
        const b = button(
          "",
          () => {
            round.activeField = index;
            notice = "";
            render();
          },
          "field-value" + (round.activeField === index ? " active-field" : ""),
          field.label + " answer"
        );
        b.id = "answer-" + index;
        b.setAttribute("aria-pressed", String(round.activeField === index));
        b.append(el("span", "", value === "" ? "?" : value));
        if (field.unit) b.append(el("small", "", field.unit));
        b.disabled = Boolean(round.grade?.correct);
        wrapper.append(b);
      }
      fields.append(wrapper);
    });
    parent.append(fields);
  }
  function digit(key) {
    if (screen !== "play" || round.grade?.correct) return;
    const field = round.current.response.fields[round.activeField],
      current = String(round.response[field.key] ?? "");
    if (key === ".") {
      if (round.current.response.kind !== "decimal" || current.includes(".")) return;
    }
    round.response[field.key] = key === "delete" ? current.slice(0, -1) : current.length < (field.maxDigits ?? 3) ? current + key : current;
    notice = "";
    render();
  }
  function check() {
    if (screen !== "play" || round.grade?.correct) return;
    const q = round.current,
      response = {};
    for (let i = 0; i < q.response.fields.length; i++) {
      const f = q.response.fields[i],
        raw = String(round.response[f.key] ?? "").trim();
      if (!raw) {
        round.activeField = i;
        notice = "Complete each answer.";
        return render();
      }
      if (q.response.kind === "decimal") {
        if (E.parseDecimal(raw) === null) {
          notice = "Use a number with up to two decimal places.";
          return render();
        }
        response[f.key] = raw;
      } else if (["matching", "choice"].includes(q.response.kind)) response[f.key] = raw;
      else if (/^\d+$/.test(raw)) response[f.key] = Number(raw);
      else {
        notice = "Enter a whole number.";
        return render();
      }
    }
    let result;
    try {
      result = E.gradeAnswer(q, response);
    } catch {
      notice = "Please check your answers.";
      return render();
    }
    if (!result.valid) {
      notice = "Please check your answers.";
      return render();
    }
    const revealSplit = countingQuestion(q) && !round.first;
    round.response = { ...response };
    round.grade = result;
    notice = "";
    if (!round.first) {
      round.first = { response: { ...response }, correct: Boolean(result.correct) };
      round.skipped.delete(round.index);
      round.answered++;
      if (result.correct) round.correct++;
      else round.mistakes.push({ question: q, response: { ...response } });
    }
    render();
    if (revealSplit) app.querySelector(".hundred-split")?.scrollIntoView({ block: "nearest" });
  }
  function previous() {
    if (!round || round.index === 0) return;
    rememberQuestion();
    restoreQuestion(round.index - 1);
    notice = "";
    render();
    window.scrollTo(0, 0);
  }
  function next() {
    if (!round) return;
    const prior = round.index;
    if (round.visited[prior + 1]) {
      rememberQuestion();
      restoreQuestion(prior + 1);
      notice = "";
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (!round.first && !round.skipped.has(prior)) return;
    if (round.total !== null && prior + 1 >= round.total) return finish();
    rememberQuestion();
    round.index = prior + 1;
    try {
      resetQuestion(fetchQuestion());
      rememberQuestion();
      notice = "";
      render();
      window.scrollTo(0, 0);
    } catch {
      restoreQuestion(prior);
      notice = "Could not load the next question.";
      render();
    }
  }
  function pass() {
    if (!round || round.finished || round.first) return;
    const index = round.index;
    const hadPassed = round.skipped.has(index);
    round.skipped.add(index);
    next();
    if (round.index === index && !round.finished && !hadPassed) {
      round.skipped.delete(index);
      render();
    }
  }
  function finish() {
    if (!round || round.finished) return;
    round.finished = true;
    summaries.push({ section: round.config.section, answered: round.answered, correct: round.correct, date: new Date().toISOString() });
    summaries = summaries.slice(-12);
    save();
    screen = "summary";
    notice = "";
    render();
    window.scrollTo(0, 0);
  }
  function play() {
    toolbar.replaceChildren(
      button("Home", () => {
        screen = "home";
        notice = "";
        render();
      }),
      button("Finish", finish)
    );
    const box = el("section", "card problem");
    const counting = countingQuestion(round.current);
    const topic =
      round.config.bank === "reviewed"
        ? puzzleTitle(catalogById.get(round.current.typeId))
        : counting
          ? "Counting Sense"
          : TOPICS[round.current.section];
    const bar = el("div", "round-bar");
    bar.append(el("span", "counter", round.index + 1 + " / " + (round.total === null ? "∞" : round.total)), el("span", "", topic));
    if (round.config.bank === "reviewed") {
      if (E.reviewedBankIsFixture) bar.append(el("span", "seed-badge", "Preview"));
      else bar.append(el("span", "seed-badge", "Puzzles"));
      if (round.config.seed) bar.append(el("span", "seed-badge", round.config.seed));
    } else if (round.config.seed) {
      const bankName = round.config.bank === "challenge" ? "" : ` · ${ROUND_BANKS[round.config.bank]}`;
      bar.append(el("span", "seed-badge", round.config.seed + bankName));
    }
    box.append(bar);
    prompt(round.current, box);
    renderFields(round.current, box);
    if (["matching", "choice"].includes(round.current.response.kind)) {
      const b = button("Check", check, "primary match-check");
      b.disabled = Boolean(round.grade?.correct);
      box.append(b);
    } else {
      const pad = el("div", "pad");
      pad.setAttribute("role", "group");
      pad.setAttribute("aria-label", "Answer keypad");
      for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
        const b = button(String(n), () => digit(String(n)), "", String(n));
        b.disabled = Boolean(round.grade?.correct);
        pad.append(b);
      }
      pad.append(
        button("⌫", () => digit("delete"), "", "Delete"),
        button("0", () => digit("0"), "", "0"),
        round.current.response.kind === "decimal"
          ? button(".", () => digit("."), "", "Decimal point")
          : button(
              "Clear",
              () => {
                const f = round.current.response.fields[round.activeField];
                if (round.grade?.correct) return;
                round.response[f.key] = "";
                notice = "";
                render();
              },
              "",
              "Clear answer"
            )
      );
      const b = button("Check", check, "primary check");
      b.disabled = Boolean(round.grade?.correct);
      pad.append(b);
      box.append(pad);
    }
    if (notice) {
      const n = el("p", "notice", notice);
      n.setAttribute("role", "alert");
      box.append(n);
    }
    if (round.grade) {
      const result = el("div", "result " + (round.grade.correct ? "correct" : "wrong"), round.grade.correct ? "Correct!" : "Try again.");
      result.setAttribute("role", "status");
      box.append(result);
      if (round.grade.parts && !round.grade.correct) {
        const parts = el("ul", "check-parts");
        for (const item of round.grade.parts)
          parts.append(el("li", item.correct ? "part-correct" : "", `${item.label}: ${item.correct ? "Correct" : "Try again"}`));
        box.append(parts);
      }
      if (counting) visual(round.current, box);
      const follow = el("div", "followup");
      follow.append(
        button("Hint", () => {
          round.hintShown = !round.hintShown;
          render();
        })
      );
      if (round.current.section !== "findfix")
        follow.append(
          button("Answer", () => {
            round.answerShown = !round.answerShown;
            render();
          })
        );
      box.append(follow);
      if (round.hintShown) box.append(el("div", "help", round.current.hint));
      if (round.answerShown) box.append(el("div", "help", E.formatAnswer(round.current) + "\n" + round.current.explanation));
      if (round.current.section === "findfix" && round.grade.correct) {
        const work = el("div", "help corrected-work");
        work.append(el("strong", "", "Corrected work"));
        for (const text of round.current.explanation.split("\n")) work.append(el("p", "", text));
        box.append(work);
      }
    }
    const navigation = el("div", "question-navigation");
    const back = button("Previous", previous);
    back.disabled = round.index === 0;
    const forward = round.first ? button("Next", next, "primary") : button("Pass", pass);
    navigation.append(back, forward);
    box.append(navigation);
    app.append(box);
  }
  function summary() {
    toolbar.replaceChildren(
      button("Home", () => {
        screen = "home";
        notice = "";
        render();
      })
    );
    const box = el("section", "card summary"),
      top = el("div", "summary-top");
    if (round.config.bank === "reviewed" && E.reviewedBankIsFixture) top.append(fixtureNote());
    const seen = round.visited.filter(Boolean).length;
    if (round.answered > 0 && round.correct === round.answered && seen === round.answered && !round.skipped.size)
      top.append(el("div", "master", "Master!"));
    const score = el("div", "score", round.correct);
    score.append(el("small", "", " / " + round.answered));
    top.append(score, el("p", "summary-subtitle", round.answered ? "First answers" : "No answers yet."));
    top.append(el("p", "summary-subtitle", `Answered: ${round.answered} · Skipped: ${round.skipped.size}`));
    const actions = el("div", "summary-actions");
    if (round.mistakes.length)
      actions.append(
        button(
          "Practice mistakes",
          () => {
            const qs = round.mistakes.map((m) => m.question).filter(valid);
            if (qs.length) start({ ...round.config }, qs);
            else {
              notice = "Those questions are unavailable.";
              render();
            }
          },
          "primary"
        )
      );
    actions.append(button(round.config.seed ? "Replay set" : "New round", () => start({ ...round.config }), round.mistakes.length ? "" : "primary"));
    top.append(actions);
    box.append(top);
    if (round.mistakes.length) {
      const notebook = el("section", "notebook");
      notebook.append(el("span", "label", "Mistakes · " + round.mistakes.length));
      for (const m of round.mistakes) {
        const row = el("article", "mistake");
        const p = Array.isArray(m.question.prompt) ? m.question.prompt.join(" ") : m.question.prompt;
        row.append(el("p", "", p));
        const answers = el("div", "answers");
        answers.append(
          el("span", "given", "Your answer: " + E.formatAnswer(m.question, m.response)),
          el("span", "expected", "Answer: " + E.formatAnswer(m.question))
        );
        row.append(answers);
        notebook.append(row);
      }
      box.append(notebook);
    }
    if (notice) box.append(el("p", "notice", notice));
    app.append(box);
  }
  const CONCEPTS = {
    operations: {
      title: "Order of operations",
      idea: "Do the work inside parentheses first. Multiply before adding or subtracting at the same level.",
      example: ["36 − (4 × 5 + 2)", "Inside: 4 × 5 + 2 = 22. Then 36 − 22 = 14.", "Check: 14 + 22 = 36."],
    },
    multiplication: {
      title: "Multiplication",
      idea: "Multiply to add equal groups. Split a large factor into parts if that makes each product easier.",
      example: ["37 × 6", "30 × 6 = 180. 7 × 6 = 42. Add 180 and 42 to get 222."],
    },
    division: {
      title: "Division",
      idea: "Divide to share equally or find how many equal groups fit in a quantity. Multiply to check the result.",
      example: ["42 tiles in 7 equal rows: 42 ÷ 7 = 6 tiles per row.", "Check: 7 × 6 = 42."],
    },
    decimals: {
      title: "Decimals",
      idea: "The first place after the decimal point counts tenths. The next counts hundredths. One whole equals 10 tenths or 100 hundredths.",
      example: [
        "In 1.24, 2 counts tenths and 4 counts hundredths.",
        "1.24 = 1 + 0.2 + 0.04.",
        "Compare 4.7 and 4.68 by writing 4.7 as 4.70. 70 hundredths is more than 68 hundredths.",
      ],
    },
    "fact-families": {
      title: "Linked addition and subtraction",
      idea: "Addition and subtraction undo each other. Solve the blank you have enough facts to find, then use that value in the next equation.",
      example: ["18 + 27 = 45, so 45 − 27 = 18.", "Use 45 in the next family: 45 + 16 = 61, so 61 − 16 = 45."],
    },
    regrouping: {
      title: "Subtracting across zeros",
      idea: "Keep the part you do not need to change. Regroup enough of the other part to subtract, then add the kept part back.",
      example: ["2,004 − 17", "Subtract 4 to reach 2,000. Then subtract the remaining 13 to get 1,987.", "Check: 1,987 + 17 = 2,004."],
    },
    "find-the-error": {
      title: "Find the first error",
      idea: "Check each printed line against its own starting number. After the first wrong line, use your fixed value in every remaining step.",
      example: [
        "Printed work: 6 × 4 = 24 → 24 − 6 = 16 → 16 + 7 = 23.",
        "The first error is 24 − 6. Fix it to 18. Then 18 + 7 = 25.",
        "Check backward: 25 − 7 = 18 and 18 + 6 = 24.",
      ],
    },
    measurement: {
      title: "Measuring and comparing",
      idea: "Read the unit with each number. Compare values in the same unit and count the distance between the marks you use.",
      example: ["A ribbon reaches from the 3-cm mark to the 11-cm mark.", "Its length is 11 − 3 = 8 cm."],
    },
    time: {
      title: "Elapsed time",
      idea: "Count from the start to the end. For times across an hour, first count to the next whole hour.",
      example: ["From 2:48 to 3:13: 12 minutes to 3:00 and 13 more to 3:13.", "12 + 13 = 25 minutes."],
    },
    money: {
      title: "Coin values",
      idea: "Count how many coins of each kind you have. Multiply by the value per coin and add the amounts.",
      example: ["2 quarters and 3 dimes: 2 × 25¢ + 3 × 10¢ = 80¢.", "There are 5 coins. Their value is 80¢."],
    },
    geometry: {
      title: "Area and perimeter",
      idea: "Area counts square units inside a shape. Perimeter measures the distance around its outside boundary.",
      example: ["A 4-by-6 rectangle has area 4 × 6 = 24 square units.", "Its perimeter is 4 + 6 + 4 + 6 = 20 units."],
    },
    angles: {
      title: "Angles and turns",
      idea: "An angle measures how far one line turns to meet another. A quarter turn is 90°, a half turn is 180°, and a full turn is 360°.",
      example: [
        "A 60° turn followed by a 30° turn gives a 90° right angle.",
        "Parallel lines stay the same distance apart. Perpendicular lines meet at 90°.",
      ],
    },
    "shape-patterns": {
      title: "Shapes and equal parts",
      idea: "Compare shapes by their sides and parts. A line of symmetry folds a shape into matching halves. Equal areas must cover the same amount.",
      example: [
        "A square cut through its center from top to bottom makes two matching rectangles.",
        "If it has area 36, each rectangle has area 18.",
      ],
    },
    "story-clues": {
      title: "Reading story clues",
      idea: "Say what the question asks you to count. Mark who or what is included, and when each rule applies.",
      example: [
        "5 children each make 2 flags. A sixth child then joins. Everyone makes 1 more flag.",
        "The first count is 5 × 2 = 10. The second is 6 × 1 = 6. Together they make 16 flags.",
      ],
    },
    fees: {
      title: "Starting fees and repeated costs",
      idea: "Count a one-time fee once. Multiply the per-use cost only by the uses it applies to.",
      example: [
        "A games pass costs $10 and includes the first 3 games. Extra games cost $3 each.",
        "After 5 games, 2 games cost extra. The total is $10 + 2 × $3 = $16.",
      ],
    },
    "cube-stacks": {
      title: "Cube stack clues",
      idea: "Each stack belongs to one row and one column. Its height cannot exceed either clue. Check that every row and column reaches its tallest height.",
      example: [
        "The front-left stack is 5 high. The back row and the right column must each reach 2.",
        "For the fewest cubes, put 2 in back-right to meet both clues. Leave the other spots empty. Total: 5 + 2 = 7.",
        "For the most, put 2 in each of the other three spots. Check both direction clues. Total: 5 + 2 + 2 + 2 = 11.",
      ],
    },
    "grid-routes": {
      title: "Counting grid routes",
      idea: "A route that moves right or up can reach a point only from its left or below. A blocked point gets zero routes.",
      example: [
        "Move two steps right and one step up. The point one step right from the start is blocked.",
        "Your first move must be up. Then take two steps right. There is one route.",
      ],
    },
    patterns: {
      title: "Patterns and clues",
      idea: "Write down what each clue says. Look for a choice that meets all the clues, then check them one by one.",
      example: [
        "Choose a number from 10, 12 and 14. It is a multiple of 3 and is greater than 11.",
        "12 meets both clues. 10 and 14 fail the multiple-of-3 clue.",
      ],
    },
  };
  function countingQuestion(q) {
    return ["counting_sense_guess", "challenge_counting_zeros", "adaptive_counting_place"].includes(q.typeId);
  }
  function questionConcepts(q) {
    if (q.typeId === "reviewed_cube_silhouette") return ["cube-stacks"];
    if (q.typeId === "reviewed_blocked_grid_routes") return ["grid-routes"];
    if (countingQuestion(q) || q.typeId === "counting_one_hundred_split") return ["regrouping"];
    const hasDivision = catalogById.get(q.typeId)?.requiredSkills.includes("division");
    const legacyBank = !["adaptive", "reviewed"].includes(round.config.bank);
    if (q.section === "decimal") return legacyBank || hasDivision ? ["decimals", "division"] : ["decimals"];
    if (q.section === "findfix") return hasDivision ? ["find-the-error", "division"] : ["find-the-error", "operations"];
    if (q.section === "addsub") return ["fact-families"];
    if (q.section === "narrative") {
      if (hasDivision) return ["story-clues", "division"];
      return ["equal_plan_price", "narrative_pass_included_rides", "adaptive_narrative_refund"].includes(q.typeId)
        ? ["fees", "story-clues"]
        : ["story-clues"];
    }
    if (q.section === "brain") return ["patterns"];
    const type = q.typeId;
    if (q.section === "measurement") {
      if (/coin|shopping|cost/.test(type)) return ["money"];
      if (/clock|hour|minute|time|schedule|duration/.test(type)) return ["time"];
      return ["measurement"];
    }
    if (q.section === "geometry") {
      if (/angle|perpendicular|parallel|line_relation|turn_path/.test(type)) return ["angles"];
      if (/symmetry|partition/.test(type)) return ["shape-patterns"];
      return ["geometry"];
    }
    const text = Array.isArray(q.prompt) ? q.prompt.join(" ") : q.prompt;
    if (hasDivision || (legacyBank && /÷|quotient|divisor|divide/i.test(text))) return ["operations", "division"];
    if (/×|multiply|product/i.test(text)) return ["operations", "multiplication"];
    return ["operations", "fact-families"];
  }
  function activeConcept() {
    const id = new URLSearchParams(location.search).get("concept");
    return id === "generator" || Object.hasOwn(CONCEPTS, id) ? id : null;
  }
  function conceptHref(id) {
    const url = new URL(location.href);
    if (id) url.searchParams.set("concept", id);
    else url.searchParams.delete("concept");
    return url.pathname + url.search + url.hash;
  }
  const plainClick = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
  let problemScroll = 0;
  function conceptLink(id, text, cls = "") {
    const link = el("a", cls, text);
    link.href = conceptHref(id);
    link.addEventListener("click", (event) => {
      if (!plainClick(event)) return;
      event.preventDefault();
      problemScroll = window.scrollY;
      history.pushState({ mathLabConcept: true }, "", link.href);
      render();
      window.scrollTo(0, 0);
      app.querySelector("h1")?.focus({ preventScroll: true });
    });
    return link;
  }
  function studyLinks(q) {
    const links = el("nav", "concept-links");
    links.setAttribute("aria-label", "Learn the concepts");
    for (const id of questionConcepts(q)) links.append(conceptLink(id, `Learn: ${CONCEPTS[id].title}`));
    return links;
  }
  const GENERATOR_SOURCES = [
    {
      id: "im",
      title: "Illustrative Mathematics",
      topic: "Place value, measurement, and visual models",
      links: [
        ["K–5 curriculum", "https://illustrativemathematics.org/math-curriculum/k-5-math/"],
        ["Grade 2", "https://cms-assets.illustrativemathematics.org/zpaxlix3onjj3or6y1dnj37672o1#page=9"],
        ["Grade 3", "https://cms-assets.illustrativemathematics.org/b0evstg1rwgmt10wsvgfgdw4lej1#page=4"],
      ],
    },
    {
      id: "hwangso",
      title: "Think-Bull (생각하는 황소)",
      topic: "Linked clues, successive changes, and checking work",
      links: [
        ["Grade 2–3 program", "https://www.thinking-bull.com/student1"],
        ["Public examples", "https://www.thinking-bull.com/youtube"],
        ["2018 sample exam", "https://drive.google.com/file/d/1BPa4LUeelzAswgaBzV8r43ZCkABR-Sf1/view"],
      ],
    },
    {
      id: "nrich",
      title: "NRICH, University of Cambridge",
      topic: "Number constraints, shape composition, and systematic counting",
      links: [
        ["Primary number tasks", "https://nrich.maths.org/number-primary-students"],
        ["Primary interactive tasks", "https://nrich.maths.org/primary-interactive-resources"],
        ["Shape task", "https://nrich.maths.org/problems/one-big-triangle"],
        ["Number clues", "https://nrich.maths.org/problems/our-numbers"],
      ],
    },
    {
      id: "kangaroo",
      title: "Math Kangaroo",
      topic: "Short puzzles about shapes, positions, and choices",
      links: [
        ["Public sample questions", "https://mathkangaroo.org/mks/practice/free-question-samples/"],
        ["Public practice papers", "https://mathkangaroo.org/mks/practice/pdf-exams/"],
      ],
    },
    {
      id: "open-middle",
      title: "Open Middle",
      topic: "Regrouping, linked equations, and place-value constraints",
      links: [
        ["Create an equation", "https://www.openmiddle.com/create-an-equation/"],
        ["Three-digit addition", "https://www.openmiddle.com/adding-3-digit-numbers/"],
        ["Subtract with regrouping", "https://www.openmiddle.com/subtraction-with-regrouping-2/"],
      ],
    },
    {
      id: "mlc",
      title: "The Math Learning Center",
      topic: "Reading clocks, rulers, and coin values",
      links: [
        ["Practice books", "https://www.mathlearningcenter.org/educators/free-resources/lessons-publications/practice-books"],
        ["Grade 2 practice", "https://mathathome.mathlearningcenter.org/grade/2/set-4"],
      ],
    },
    {
      id: "math-for-love",
      title: "Math for Love",
      topic: "Multiplication strategies and patterns",
      links: [
        ["Target Number", "https://mathforlove.com/lesson/target-number/"],
        ["Multiplication Table Sums", "https://mathforlove.com/lesson/multiplication-table-sums/"],
        ["Square Building", "https://mathforlove.com/lesson/square-building/"],
      ],
    },
  ];
  function generatorDetails(card) {
    const newCount = catalog.filter((item) => item.isNew).length;
    card.append(el("p", "", `${catalog.length} problem types across eight topics, including ${newCount} new types.`));
    const steps = el("ol", "generator-steps");
    for (const text of [
      "Pick a problem type for your difficulty and rotate through the topics.",
      "Choose numbers that fit the rules. Check that the problem and its answer agree.",
      "Skip repeats. Use the same Date and settings to get the same sequence again.",
    ])
      steps.append(el("li", "", text));
    card.append(
      steps,
      el("p", "", "Practice includes whole-number division only when you turn it on. Challenge can then include decimal division too.")
    );

    const sample = E.generateQuestion("arithmetic", { bank: "adaptive", difficulty: "practice", seed: "20240226" });
    const example = el("section", "concept-example");
    example.append(el("h2", "", "Sample generated problem"));
    for (const line of Array.isArray(sample.prompt) ? sample.prompt : [sample.prompt]) example.append(el("p", "", line));
    card.append(example);

    const sourcesById = new Map(GENERATOR_SOURCES.map((source) => [source.id, source.title]));
    const bank = el("details", "generator-section");
    bank.append(el("summary", "", "Browse problem types"));
    for (const topic of E.SELECTABLE_DOMAINS) {
      const category = el("section", "generator-topic");
      category.append(el("h2", "", TOPICS[topic]));
      const list = el("ul");
      for (const item of catalog.filter(({ section }) => section === topic)) {
        const row = el("li");
        const level = item.level === "both" ? "Both levels" : item.level === "challenge" ? "Challenge" : "Practice";
        const origin = sourcesById.get(item.source) ?? "Existing Math Lab";
        row.append(
          el("strong", "", item.title),
          el("small", "", [level, item.requiredSkills.length ? "Requires division" : "", origin].filter(Boolean).join(" · "))
        );
        list.append(row);
      }
      category.append(list);
      bank.append(category);
    }
    const references = el("details", "generator-section");
    references.append(
      el("summary", "", "Curriculum and public examples"),
      el("p", "", "Math Lab writes its own questions. These resources informed the skills and types of reasoning.")
    );
    for (const source of GENERATOR_SOURCES) {
      const section = el("section", "generator-topic");
      section.append(el("h2", "", source.title), el("p", "", source.topic));
      const links = el("div", "generator-references");
      for (const [title, url] of source.links) {
        const link = el("a", "", title);
        link.href = url;
        links.append(link);
      }
      section.append(links);
      references.append(section);
    }
    card.append(bank, references);
  }
  function concept(id) {
    toolbar.replaceChildren();
    const info = CONCEPTS[id];
    const card = el("article", id === "generator" ? "card concept generator" : "card concept");
    const title = el("h1", "", info?.title ?? "How problems are made");
    title.tabIndex = -1;
    card.append(title);
    if (id === "generator") generatorDetails(card);
    else {
      card.append(el("p", "", info.idea));
      const example = el("section", "concept-example");
      example.append(el("h2", "", "Worked example"));
      for (const line of info.example) example.append(el("p", "", line));
      card.append(example);
      if (id === "division" || id === "decimals") {
        const visualLesson = el("a", "button-link visual-lesson", "Try the visual lesson ↗");
        visualLesson.href = "/children-math/groups-lab/" + (id === "decimals" ? "?lesson=decimals" : "");
        visualLesson.target = "_blank";
        visualLesson.rel = "noopener";
        card.append(visualLesson);
      }
    }
    const inRound = screen === "play" && round;
    const back = el("a", "button-link primary", inRound ? "Back to problem" : "Back to Problems");
    back.href = conceptHref(null);
    back.addEventListener("click", (event) => {
      if (!plainClick(event)) return;
      event.preventDefault();
      if (history.state?.mathLabConcept) return history.back();
      history.replaceState(null, "", back.href);
      render();
      window.scrollTo(0, 0);
    });
    card.append(back);
    app.append(card);
  }
  function render() {
    app.replaceChildren();
    const id = activeConcept();
    if (id) concept(id);
    else if (screen === "home") home();
    else if (screen === "summary") summary();
    else play();
  }
  window.addEventListener("popstate", () => {
    render();
    window.scrollTo(0, !activeConcept() && screen === "play" ? problemScroll : 0);
  });
  document.addEventListener("keydown", (event) => {
    if (activeConcept() || screen !== "play" || ["matching", "choice"].includes(round.current.response.kind) || event.target.closest("select,input"))
      return;
    if (/^\d$/.test(event.key) || (event.key === "." && round.current.response.kind === "decimal")) {
      event.preventDefault();
      digit(event.key);
    } else if (event.key === "Backspace") {
      event.preventDefault();
      digit("delete");
    } else if (event.key === "Enter" && !event.target.closest("button,a")) {
      event.preventDefault();
      check();
    }
  });
  document.querySelector(".brand").addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (activeConcept()) history.replaceState(null, "", conceptHref(null));
    screen = "home";
    notice = "";
    render();
    window.scrollTo(0, 0);
  });
  render();
})();
