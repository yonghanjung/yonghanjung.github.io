(function (root) {
  "use strict";
  const ITEMS = ["dots", "beads", "pencils", "cards"];
  const PAIRS = [];
  for (let groups = 2; groups <= 9; groups++)
    for (let each = groups + 1; each <= 9; each++) if (groups * each >= 12 && groups * each <= 72) PAIRS.push([groups, each]);
  const key = (g, e) => [Math.min(g, e), Math.max(g, e)].join(":");
  const pick = (a, rng) => a[Math.min(a.length - 1, Math.floor(rng() * a.length))];
  function question(stage, kind, groups, each, item = "dots") {
    const total = groups * each,
      unknown = kind === "build" ? "both" : kind === "share" ? "each" : kind === "pack" ? "groups" : "total";
    const container = item === "pencils" ? "tables" : item === "cards" ? "packs" : "bags";
    const label =
      unknown === "each"
        ? `${item} per ${container === "tables" ? "table" : container === "packs" ? "pack" : "bag"}`
        : unknown === "groups"
          ? container
          : item;
    let prompt =
      kind === "build"
        ? `Build ${groups} groups. Put ${each} ${item} in each.`
        : kind === "share"
          ? `Share all ${total} ${item} equally among ${groups} ${container}. How many ${item} are in each?`
          : kind === "pack"
            ? `Put all ${total} ${item} into ${container} of ${each}. How many full ${container} can you make?`
            : `There are ${groups} ${container} with ${each} ${item} in each. How many ${item} altogether?`;
    const answer = unknown === "both" ? { groups, each } : { value: unknown === "each" ? each : unknown === "groups" ? groups : total };
    const relation = unknown === "each" ? `${groups} × □ = ${total}` : unknown === "groups" ? `□ × ${each} = ${total}` : `${groups} × ${each} = □`;
    const hints =
      kind === "build"
        ? [`Count the groups, then the ${item} in each.`, `Every group needs the same number.`, `Groups × Each = Total.`]
        : [
            unknown === "each"
              ? `We need ${item} in ONE ${container === "tables" ? "table" : container === "packs" ? "pack" : "bag"}.`
              : unknown === "groups"
                ? `We need the NUMBER of ${container}.`
                : `We need ALL the ${item}.`,
            unknown === "each"
              ? `Give one to each group. Repeat.`
              : unknown === "groups"
                ? `Make one group of ${each}. Repeat.`
                : `Add equal groups of ${each}.`,
            relation,
          ];
    const values = [answer.value, groups, each, total, groups + each, Math.max(1, (answer.value || total) - 1), (answer.value || total) + 1];
    const options = [...new Set(values.filter((n) => Number.isInteger(n) && n > 0 && n <= 72))].slice(0, 4);
    for (let n = 1; options.length < 4; n++) if (!options.includes(n)) options.push(n);
    return {
      id: `${stage}-${kind}-${groups}-${each}-${item}`,
      stage,
      kind,
      groups,
      each,
      total,
      item,
      container,
      unknown,
      label,
      prompt,
      answer,
      hints,
      options,
      signature: key(groups, each),
    };
  }
  function generate(recent = [], rng = Math.random) {
    let pool = PAIRS.filter((p) => !recent.includes(key(...p)));
    if (pool.length < 6) pool = [...PAIRS];
    const types = [
      ["build", "build"],
      ["build", "build"],
      ["solve", "share"],
      ["solve", "pack"],
      ["story", "total"],
      ["story", rng() < 0.5 ? "share" : "pack"],
    ];
    return types.map(([stage, kind], i) => {
      const pair = pick(pool, rng);
      pool = pool.filter((p) => key(...p) !== key(...pair));
      const [g, e] = rng() < 0.5 ? pair : [pair[1], pair[0]];
      const q = question(stage, kind, g, e, stage === "story" ? (i === 4 ? "cards" : "beads") : ITEMS[i % ITEMS.length]);
      q.options = q.options
        .map((v) => ({ v, r: rng() }))
        .sort((a, b) => a.r - b.r)
        .map((x) => x.v);
      return q;
    });
  }
  function verify(q) {
    return !!(
      q &&
      ["build", "solve", "story"].includes(q.stage) &&
      ["build", "share", "pack", "total"].includes(q.kind) &&
      Number.isInteger(q.groups) &&
      q.groups >= 2 &&
      q.groups <= 9 &&
      Number.isInteger(q.each) &&
      q.each >= 2 &&
      q.each <= 9 &&
      q.total === q.groups * q.each &&
      q.total >= 12 &&
      q.total <= 72 &&
      q.total / q.groups === q.each &&
      q.total / q.each === q.groups &&
      q.signature === key(q.groups, q.each) &&
      q.unknown === (q.kind === "build" ? "both" : q.kind === "share" ? "each" : q.kind === "pack" ? "groups" : "total") &&
      JSON.stringify(q.answer) ===
        JSON.stringify(
          q.unknown === "both"
            ? { groups: q.groups, each: q.each }
            : { value: q.unknown === "each" ? q.each : q.unknown === "groups" ? q.groups : q.total }
        )
    );
  }
  function grade(q, draft) {
    if (!verify(q)) return { valid: false, correct: false };
    if (q.kind === "build") {
      const valid =
        Number.isInteger(draft.groups) && draft.groups > 0 && draft.groups <= 9 && Number.isInteger(draft.each) && draft.each > 0 && draft.each <= 9;
      return { valid, correct: valid && draft.groups === q.groups && draft.each === q.each };
    }
    const valid = Number.isInteger(draft.value) && draft.value > 0 && draft.value <= 72;
    return { valid, correct: valid && draft.value === q.answer.value };
  }
  function createRng(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }
  function summary(states) {
    const graded = states.filter((s) => s.first);
    return {
      total: graded.length,
      skipped: states.length - graded.length,
      correct: graded.filter((s) => s.first.correct).length,
      helped: graded.filter((s) => s.assisted).length,
      master: graded.length > 0 && graded.length === states.length && graded.every((s) => s.first.correct && !s.assisted),
    };
  }
  function shareCounters(total, groups, moved) {
    if (![total, groups, moved].every(Number.isInteger) || groups < 1 || moved < 0 || moved > total) {
      throw new RangeError("Invalid sharing model");
    }
    return {
      counts: Array.from({ length: groups }, (_, index) => Math.floor(moved / groups) + (index < moved % groups ? 1 : 0)),
      remaining: total - moved,
    };
  }
  function equalShare(total, groups, moved) {
    const quotient = Math.floor(total / groups);
    const remainder = total % groups;
    const movable = total - remainder;
    const { counts, remaining } = shareCounters(total, groups, moved);
    if (moved > movable) throw new RangeError("Keep the remainder out of the groups");
    return { counts, remaining, quotient, remainder, toShare: movable - moved };
  }
  function packCounters(total, each, packed) {
    if (![total, each, packed].every(Number.isInteger) || each < 1 || packed < 0 || packed * each > total) {
      throw new RangeError("Invalid grouping model");
    }
    return { counts: Array.from({ length: packed }, () => each), remaining: total - packed * each };
  }
  function dividePlaceValue(total, groups) {
    if (!Number.isInteger(total) || total < 10 || total > 99 || !Number.isInteger(groups) || groups < 2 || groups > 9) {
      throw new RangeError("Use a two-digit total and 2 to 9 groups");
    }
    const tens = Math.floor(total / 10);
    const ones = total % 10;
    const tensEach = Math.floor(tens / groups);
    const unsharedTens = tens % groups;
    const tradedOnes = 10 * unsharedTens;
    const onesToShare = ones + tradedOnes;
    const onesEach = Math.floor(onesToShare / groups);
    const remainder = onesToShare % groups;
    return {
      total,
      groups,
      tens,
      ones,
      tensEach,
      unsharedTens,
      tradedOnes,
      onesToShare,
      onesEach,
      quotient: 10 * tensEach + onesEach,
      remainder,
    };
  }
  function divisionProgress(total, groups, { tensMoved, tensTraded, onesMoved }) {
    const result = dividePlaceValue(total, groups);
    const tens = equalShare(result.tens, groups, tensMoved);
    const ones = equalShare(result.ones + tensTraded * 10, groups, onesMoved);
    if (
      tensTraded < 0 ||
      !Number.isInteger(tensTraded) ||
      tensTraded > result.unsharedTens ||
      (tens.toShare && tensTraded) ||
      ((tens.toShare || tens.remaining > tensTraded) && onesMoved)
    ) {
      throw new RangeError("Share tens, trade the extras, then share ones");
    }
    return { ...result, startingTens: result.tens, startingOnes: result.ones, tens, ones, waitingTens: tens.remaining - tensTraded };
  }
  function cakeSector(parts, index) {
    if (!Number.isInteger(parts) || parts < 1 || parts > 8 || !Number.isInteger(index) || index < 0 || index >= parts) {
      throw new RangeError("Use one whole or 2 to 8 equal pieces");
    }
    if (parts === 1) return { polygon: "", x: 50, y: 50 };
    const width = 360 / parts;
    const start = -90 + width * index;
    const middle = ((start + width / 2) * Math.PI) / 180;
    const number = (n) => Math.round(n * 1000) / 1000;
    const segments = Math.ceil(width / 8);
    const perimeter = Array.from({ length: segments + 1 }, (_, i) => {
      const radians = ((start + 0.7 + ((width - 1.4) * i) / segments) * Math.PI) / 180;
      return `${number(50 + 49.7 * Math.cos(radians))}% ${number(50 + 49.7 * Math.sin(radians))}%`;
    });
    return {
      polygon: `polygon(50% 50%,${perimeter.join(",")})`,
      x: number(50 + 30 * Math.cos(middle)),
      y: number(50 + 30 * Math.sin(middle)),
    };
  }
  function decimalParts(hundredths) {
    if (!Number.isInteger(hundredths) || hundredths < 0 || hundredths > 199) throw new RangeError("Use 0 to 199 hundredths");
    return {
      wholes: Math.floor(hundredths / 100),
      tenths: Math.floor(hundredths / 10) % 10,
      hundredths: hundredths % 10,
      fraction: hundredths % 100,
    };
  }
  function formatDecimalPlace(hundredths, places = 2) {
    const parts = decimalParts(hundredths);
    if (places === 2) return `${parts.wholes}.${parts.tenths}${parts.hundredths}`;
    if (places === 1 && parts.hundredths === 0) return `${parts.wholes}.${parts.tenths}`;
    throw new RangeError("The requested places must show the entire value");
  }
  const api = {
    generate,
    question,
    verify,
    grade,
    summary,
    createRng,
    PAIRS,
    key,
    shareCounters,
    equalShare,
    packCounters,
    dividePlaceValue,
    divisionProgress,
    cakeSector,
    decimalParts,
    formatDecimalPlace,
  };
  root.GroupsLab = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
