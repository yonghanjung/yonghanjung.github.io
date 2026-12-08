/* Hayden Math browser rule adapter.
 * Source: personal/family/education/hayden_math_generator/hwangso_problem_types.json v4;
 * hayden_math_generator.py sample_daily_equation_binding, sample_daily_story_binding,
 * sample_daily_multiplication_game_bindings, _sample_saved_problem_type_instance.
 * Interactive mode: no packet/date/history policy, PDF, API, or legacy CLI.
 */
(function (root) {
  "use strict";
  const BRAINS = [
    "multiplication_inequality_intersection",
    "mistaken_multiplier_correction",
    "dad_mom_total_difference",
    "square_or_equilateral_triangle_perimeter",
    "equilateral_triangle_perimeter_inverse",
    "five_person_surname_logic",
  ];
  const SHAPES = [
    "addition_result_blank",
    "addition_missing_addend",
    "subtraction_result_blank",
    "subtraction_missing_minuend",
    "subtraction_missing_subtrahend",
    "single_digit_multiplication_fact_family_product_blank",
    "two_digit_by_one_digit_product_blank",
    "two_digit_by_one_digit_missing_two_digit_factor",
    "two_digit_by_one_digit_missing_one_digit_factor",
    "mixed_multiply_add_subtract_result_blank",
    "mixed_multiply_add_subtract_missing_factor",
    "mixed_multiply_add_subtract_missing_addend",
    "mixed_multiply_add_subtract_missing_subtrahend",
    "division_quotient_blank",
    "division_dividend_blank",
    "division_divisor_blank",
  ];
  const FIRST = ["Avery", "Blake", "Casey", "Drew", "Emery", "Finley", "Harper", "Jamie", "Jordan", "Quinn", "Riley", "Rowan", "Sage", "Taylor"];
  const LAST = ["Brooks", "Carter", "Clark", "Ellis", "Foster", "Grant", "Hayes", "Lane", "Parker", "Reed", "Scott", "Turner", "Walker", "Young"];
  // 0 = person -> surname; 1 = surname -> person; roles preserve canonical patterns.
  const PATTERNS = [
    [
      [0, 1, 2],
      [0, 1, 4],
      [0, 3, 2],
      [1, 0, 3],
      [1, 3, 0],
      [1, 4, 1],
    ],
    [
      [0, 1, 3],
      [0, 3, 1],
      [1, 2, 0],
      [1, 2, 4],
      [1, 3, 0],
      [1, 4, 2],
    ],
    [
      [0, 0, 1],
      [0, 1, 0],
      [0, 3, 4],
      [0, 4, 3],
      [1, 1, 2],
      [1, 3, 2],
    ],
    [
      [0, 1, 2],
      [0, 2, 0],
      [0, 2, 1],
      [0, 3, 4],
      [0, 4, 3],
      [1, 3, 0],
    ],
    [
      [0, 1, 2],
      [0, 4, 3],
      [1, 0, 1],
      [1, 1, 0],
      [1, 3, 2],
      [1, 3, 4],
    ],
    [
      [0, 2, 0],
      [0, 2, 4],
      [0, 4, 2],
      [1, 1, 0],
      [1, 1, 3],
      [1, 3, 1],
    ],
    [
      [0, 3, 2],
      [1, 0, 4],
      [1, 1, 3],
      [1, 3, 1],
      [1, 4, 0],
      [1, 4, 2],
    ],
    [
      [0, 1, 3],
      [0, 2, 4],
      [1, 0, 2],
      [1, 2, 0],
      [1, 3, 1],
      [1, 3, 4],
    ],
    [
      [0, 4, 0],
      [0, 4, 2],
      [1, 0, 4],
      [1, 1, 3],
      [1, 3, 1],
      [1, 3, 2],
    ],
    [
      [0, 2, 1],
      [0, 3, 0],
      [1, 1, 0],
      [1, 1, 2],
      [1, 3, 4],
      [1, 4, 3],
    ],
    [
      [0, 3, 4],
      [0, 4, 3],
      [1, 1, 2],
      [1, 2, 0],
      [1, 2, 1],
      [1, 4, 0],
    ],
    [
      [0, 1, 0],
      [0, 1, 2],
      [0, 3, 2],
      [1, 0, 1],
      [1, 3, 4],
      [1, 4, 3],
    ],
  ];
  let rngContext = null;
  function questionId() {
    return rngContext ? "seed-pending" : "q-" + Array.from(root.crypto.getRandomValues(new Uint32Array(2)), (n) => n.toString(36)).join("-");
  }
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const int = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
  function rand(a, b) {
    if (!int(a, 0, 1000000) || !int(b, a, 1000000)) throw Error("Invalid random range");
    const n = b - a + 1,
      limit = Math.floor(4294967296 / n) * n,
      buf = new Uint32Array(1);
    for (let i = 0; i < 128; i++) {
      if (rngContext) buf[0] = rngContext();
      else root.crypto.getRandomValues(buf);
      if (buf[0] < limit) return a + (buf[0] % n);
    }
    throw Error("Random source exhausted");
  }
  function shuffle(xs) {
    const a = [...xs];
    for (let i = a.length - 1; i > 0; i--) {
      const j = rand(0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const pick = (xs) => xs[rand(0, xs.length - 1)];
  function bounded(factory, predicate, max = 5000) {
    for (let i = 0; i < max; i++) {
      const p = factory();
      if (predicate(p)) return p;
    }
    throw Error("Valid problem capacity exhausted");
  }
  function carry(a, b) {
    let c = 0,
      any = false;
    for (let i = 0; i < 3; i++) {
      const t = (a % 10) + (b % 10) + c;
      c = t >= 10 ? 1 : 0;
      any = any || !!c;
      a = Math.floor(a / 10);
      b = Math.floor(b / 10);
    }
    return any;
  }
  function borrow(a, b) {
    let c = 0,
      any = false;
    for (let i = 0; i < 3; i++) {
      const t = (a % 10) - c - (b % 10);
      c = t < 0 ? 1 : 0;
      any = any || !!c;
      a = Math.floor(a / 10);
      b = Math.floor(b / 10);
    }
    return any;
  }
  function permutations(a) {
    if (!a.length) return [[]];
    return a.flatMap((v, i) => permutations(a.filter((_, j) => j !== i)).map((t) => [v, ...t]));
  }
  function matchingHolds(assignment, p, clue) {
    return clue.orientation === 0
      ? clue.options.includes(assignment[p.first.indexOf(clue.subject)])
      : clue.options.includes(p.first[assignment.indexOf(clue.subject)]);
  }
  function survivors(p, removed = -1) {
    return permutations(p.last).filter((a) => p.clues.every((c, i) => i === removed || matchingHolds(a, p, c)));
  }
  function eliminate(p) {
    const domains = Object.fromEntries(p.first.map((f) => [f, new Set(p.last)]));
    for (const c of p.clues) {
      if (c.orientation === 0) domains[c.subject] = new Set([...domains[c.subject]].filter((s) => c.options.includes(s)));
      else for (const f of p.first) if (!c.options.includes(f)) domains[f].delete(c.subject);
    }
    for (let step = 0; step < 30; step++) {
      let changed = false;
      const fixed = p.first.filter((f) => domains[f].size === 1).map((f) => [...domains[f]][0]);
      if (new Set(fixed).size !== fixed.length) throw Error("Inconsistent matching");
      for (const f of p.first) if (domains[f].size > 1) for (const s of fixed) if (domains[f].delete(s)) changed = true;
      for (const s of p.last) {
        const owners = p.first.filter((f) => domains[f].has(s));
        if (owners.length === 1 && domains[owners[0]].size !== 1) {
          domains[owners[0]] = new Set([s]);
          changed = true;
        }
      }
      if (p.first.some((f) => !domains[f].size)) throw Error("Empty matching domain");
      if (!changed) break;
    }
    if (p.first.some((f) => domains[f].size !== 1)) throw Error("Matching not solved");
    return Object.fromEntries(p.first.map((f) => [f, [...domains[f]][0]]));
  }
  function equationParams(shape, width) {
    if (shape.startsWith("division_")) {
      const divisor = rand(2, 9),
        quotient = rand(1, 9);
      return {
        kind: "divide",
        terms: [divisor * quotient, divisor, quotient],
        blank: shape === "division_dividend_blank" ? 0 : shape === "division_divisor_blank" ? 1 : 2,
      };
    }
    if (shape.startsWith("addition_") || shape.startsWith("subtraction_")) {
      const w = width ?? pick([2, 3]);
      if (![2, 3].includes(w)) throw Error("Width must be 2 or 3");
      const lo = 10 ** (w - 1),
        hi = 10 ** w - 1;
      const p = bounded(
        () => ({ a: rand(lo, hi), b: rand(lo, hi) }),
        (p) => p.a !== p.b && p.a + p.b <= hi && carry(p.a, p.b),
        1000
      );
      const add = shape.startsWith("addition_");
      const terms = add
        ? [p.a, p.b, p.a + p.b]
        : pick([
            [p.a + p.b, p.a, p.b],
            [p.a + p.b, p.b, p.a],
          ]);
      const blank = shape.endsWith("result_blank") ? 2 : add ? pick([0, 1]) : shape.endsWith("missing_minuend") ? 0 : 1;
      return { kind: "addsub", width: w, op: add ? "+" : "−", terms, blank };
    }
    if (shape.startsWith("mixed_")) {
      const p = bounded(
        () => {
          const [a, b] = shuffle(range(2, 9)).slice(0, 2),
            c = rand(10, 899),
            after = a * b + c,
            d = rand(10, after - 1);
          return { a, b, c, d, z: after - d };
        },
        (p) => carry(p.a * p.b, p.c) && borrow(p.a * p.b + p.c, p.d) && Math.max(p.c, p.d, p.a * p.b + p.c, p.z) >= 100
      );
      const role = shape.endsWith("result_blank") ? "z" : shape.endsWith("missing_factor") ? "a" : shape.endsWith("missing_addend") ? "c" : "d";
      return { kind: "mixed", ...p, role };
    }
    const fact = shape === "single_digit_multiplication_fact_family_product_blank";
    const p = fact
      ? (() => {
          const [a, b] = shuffle(range(2, 9)).slice(0, 2);
          return { a, b };
        })()
      : shape === "two_digit_by_one_digit_product_blank"
        ? { a: rand(10, 99), b: rand(2, 9) }
        : bounded(
            () => ({ a: rand(10, 99), b: rand(2, 9) }),
            (p) => (p.a % 10) * p.b >= 10 || Math.floor(p.a / 10) * p.b + Math.floor(((p.a % 10) * p.b) / 10) >= 10,
            1000
          );
    const blank = shape.endsWith("missing_two_digit_factor") ? 0 : shape.endsWith("missing_one_digit_factor") ? 1 : 2;
    return { kind: "multiply", fact, distinct: fact, terms: [p.a, p.b, p.a * p.b], blank };
  }
  function brainParams(type) {
    if (type === BRAINS[0]) {
      const x = rand(3, 8),
        [a, b, c] = shuffle(range(3, 9)).slice(0, 3),
        floor = rand(2, x - 1);
      return {
        clues: shuffle([
          { factor: a, op: ">", bound: rand(a * (x - 1), a * x - 1) },
          { factor: b, op: "<", bound: rand(b * x + 1, b * (x + 1)) },
          { factor: c, op: ">", bound: rand(c * (floor - 1), c * floor - 1) },
        ]),
      };
    }
    if (type === BRAINS[1]) {
      const n = rand(2, 9),
        [intended, mistaken] = shuffle(range(2, 9)).slice(0, 2);
      return { intended, mistaken, observed: n * mistaken, context: pick(["a practice card", "a score sheet", "a number puzzle"]) };
    }
    if (type === BRAINS[2])
      return bounded(
        () => ({
          total: rand(180, 500),
          difference: rand(20, 160),
          context: pick(["a family movie night", "a neighborhood picnic", "a birthday party"]),
        }),
        (p) => p.total > p.difference && (p.total + p.difference) % 2 === 0,
        200
      );
    if (type === BRAINS[3]) return { shape: pick(["square", "triangle"]), side: rand(3, 20), unit: pick(["cm", "in"]) };
    if (type === BRAINS[4])
      return { perimeter: 3 * rand(2, 9), unit: pick(["cm", "in"]), context: pick(["a ribbon border", "a garden sign", "an art frame"]) };
    const roles = shuffle(FIRST).slice(0, 5),
      surnameRoles = shuffle(LAST).slice(0, 5),
      pattern = pick(PATTERNS),
      dual = rand(0, 1);
    return {
      first: shuffle(roles),
      last: shuffle(surnameRoles),
      clues: shuffle(
        pattern.map(([o, t, d]) => {
          const orientation = o ^ dual;
          return {
            orientation,
            subject: orientation === 0 ? roles[t] : surnameRoles[t],
            options: shuffle(orientation === 0 ? [surnameRoles[t], surnameRoles[d]] : [roles[t], roles[d]]),
          };
        })
      ),
    };
  }
  function equationText(p, blank = true) {
    if (p.kind === "mixed") {
      const value = (k) => (blank && p.role === k ? "□" : p[k]);
      return `(${value("a")} × ${p.b}) + ${value("c")} − ${value("d")} = ${value("z")}`;
    }
    const t = p.terms.map((v, i) => (blank && i === p.blank ? "□" : v));
    return `${t[0]} ${p.kind === "addsub" ? p.op : p.kind === "divide" ? "÷" : "×"} ${t[1]} = ${t[2]}`;
  }
  function equationDomain(p) {
    if (p.kind === "divide") return p.blank === 0 ? range(2, 81) : p.blank === 1 ? range(2, 9) : range(1, 9);
    return p.kind === "mixed"
      ? p.role === "a"
        ? range(2, 9)
        : p.role === "z"
          ? range(1, 999)
          : range(10, 999)
      : p.kind === "addsub"
        ? range(0, 10 ** p.width - 1)
        : p.blank === 0
          ? p.fact
            ? range(2, 9)
            : range(10, 99)
          : p.blank === 1
            ? range(2, 9)
            : range(1, p.fact ? 81 : 999);
  }
  function equationHolds(p, x) {
    if (p.kind === "mixed")
      return (p.role === "a" ? x : p.a) * p.b + (p.role === "c" ? x : p.c) - (p.role === "d" ? x : p.d) === (p.role === "z" ? x : p.z);
    const t = p.terms.map((v, i) => (i === p.blank ? x : v));
    return p.kind === "addsub"
      ? (p.op === "+" ? t[0] + t[1] : t[0] - t[1]) === t[2]
      : p.kind === "divide"
        ? t[1] !== 0 && t[0] / t[1] === t[2]
        : t[0] * t[1] === t[2];
  }
  function expected(section, type, p) {
    if (section !== "brain") {
      const values = equationDomain(p).filter((x) => equationHolds(p, x));
      if (values.length !== 1) throw Error("Equation not unique");
      return { value: values[0] };
    }
    if (type === BRAINS[0]) {
      const xs = range(1, 9).filter((x) => p.clues.every((c) => (c.op === ">" ? x * c.factor > c.bound : x * c.factor < c.bound)));
      if (xs.length !== 1) throw Error("Inequality not unique");
      return { value: xs[0] };
    }
    if (type === BRAINS[1]) {
      const xs = range(1, 9).filter((x) => x * p.mistaken === p.observed);
      if (xs.length !== 1) throw Error("Number not unique");
      return { value: xs[0] * p.intended };
    }
    if (type === BRAINS[2]) {
      const xs = range(1, p.total - 1).filter((x) => x - (p.total - x) === p.difference);
      if (xs.length !== 1) throw Error("Pair not unique");
      return { Dad: xs[0], Mom: p.total - xs[0] };
    }
    if (type === BRAINS[3])
      return {
        value: Array(p.shape === "square" ? 4 : 3)
          .fill(p.side)
          .reduce((a, b) => a + b, 0),
      };
    if (type === BRAINS[4]) {
      const xs = range(2, 9).filter((x) => x + x + x === p.perimeter);
      if (xs.length !== 1) throw Error("Side not unique");
      return { value: xs[0] };
    }
    const xs = survivors(p);
    if (xs.length !== 1) throw Error("Matching not unique");
    return Object.fromEntries(p.first.map((f, i) => [f, xs[0][i]]));
  }
  function storyText(p) {
    const who = p.actor;
    if (p.kind === "mixed") {
      const pack = p.role === "a" ? `${who} filled some trays with ${p.b} cards each.` : `${who} filled ${p.a} trays with ${p.b} cards each.`;
      const add = p.role === "c" ? "A helper added some more cards." : `A helper added ${p.c} more cards.`;
      const take = p.role === "d" ? "Students used some cards." : `Students used ${p.d} cards.`;
      const end = p.role === "z" ? "" : `There were ${p.z} cards left.`;
      const ask = {
        a: "How many trays were filled?",
        c: "How many cards did the helper add?",
        d: "How many cards did students use?",
        z: "How many cards were left?",
      }[p.role];
      return `${pack} ${add} ${take} ${end} No other cards were added or removed. ${ask}`.replace(/  /g, " ");
    }
    const [a, b, z] = p.terms;
    if (p.kind === "divide")
      return p.blank === 0
        ? `${who} filled ${z} boxes with ${b} cards each. There were no loose cards. How many cards were in all the boxes?`
        : p.blank === 1
          ? `${who} shared ${a} cards equally among ${z} boxes, with no cards left over. How many cards were in each box?`
          : `${who} shared ${a} cards equally among ${b} boxes, with no cards left over. How many cards were in each box?`;
    if (p.kind === "multiply")
      return p.blank === 2
        ? `${who} filled ${a} boxes with ${b} cards each. There were no loose cards. How many cards were in all the boxes?`
        : p.blank === 0
          ? `${who} filled some boxes with ${b} cards each. There were ${z} cards in all, with no loose cards. How many boxes were filled?`
          : `${who} filled ${a} boxes equally. There were ${z} cards in all, with no loose cards. How many cards were in each box?`;
    if (p.op === "+")
      return p.blank === 2
        ? `${who} had ${a} stickers and got ${b} more. No stickers were removed. How many stickers did ${who} have then?`
        : p.blank === 0
          ? `${who} had some stickers and got ${b} more. There were ${z} stickers then. No stickers were removed. How many stickers did ${who} have at first?`
          : `${who} had ${a} stickers and got some more. There were ${z} stickers then. No stickers were removed. How many stickers did ${who} get?`;
    return p.blank === 2
      ? `${who} had ${a} cards and gave away ${b}. No cards were added or lost. How many cards were left?`
      : p.blank === 0
        ? `${who} gave away ${b} cards and had ${z} left. No cards were added or lost. How many cards did ${who} have at first?`
        : `${who} had ${a} cards and gave some away. There were ${z} left. No cards were added or lost. How many cards were given away?`;
  }
  function presentation(section, type, p) {
    const numeric = { kind: "integer", fields: [{ key: "value", label: "Answer" }] };
    if (section !== "brain")
      return {
        prompt: section === "story" ? storyText(p) : equationText(p),
        response: numeric,
        visual: null,
        hint:
          p.kind === "mixed"
            ? "Follow the multiply, add, and subtract steps. If a step is missing, work backward."
            : p.kind === "divide"
              ? "Division and multiplication undo each other. Use the known equal groups."
              : p.kind === "multiply"
                ? "Use equal groups. A missing factor can be found by sharing the total."
                : "Use the known amounts. Addition and subtraction can undo each other.",
        explanation: equationText(p, false),
      };
    if (type === BRAINS[0])
      return {
        prompt: "Choose a number from 1 to 9. All three clues must be true.\n" + p.clues.map((c) => `□ × ${c.factor} ${c.op} ${c.bound}`).join("\n"),
        response: numeric,
        visual: null,
        hint: "Try each number from 1 to 9. Keep only numbers that fit every clue.",
        explanation: "Check all three products for the same number.",
      };
    if (type === BRAINS[1])
      return {
        prompt: `On ${p.context}, Hayden should have multiplied a number by ${p.intended}. He used ${p.mistaken} instead and got ${p.observed}. What answer should he have gotten?`,
        response: numeric,
        visual: null,
        hint: "First find the original number. Then use the intended multiplier.",
        explanation: `${p.observed} ÷ ${p.mistaken} = ${p.observed / p.mistaken}; then multiply by ${p.intended}.`,
      };
    if (type === BRAINS[2])
      return {
        prompt: `For ${p.context}, Dad and Mom have ${p.total} candies together. Dad has ${p.difference} more than Mom. How many does each have?`,
        response: {
          kind: "pair",
          fields: [
            { key: "Dad", label: "Dad" },
            { key: "Mom", label: "Mom" },
          ],
        },
        visual: null,
        hint: "Set aside the extra candies first. Split the remaining candies equally.",
        explanation: `Remove the extra ${p.difference}, then split the remaining ${p.total - p.difference} equally. Dad gets the extra candies.`,
      };
    if (type === BRAINS[3])
      return {
        prompt: `All ${p.shape === "square" ? "four" : "three"} sides are ${p.side} ${p.unit} long. What is the distance around the ${
          p.shape === "square" ? "square" : "triangle"
        }?`,
        response: { kind: "integer", fields: [{ key: "value", label: "Distance", unit: p.unit }] },
        visual: { kind: "perimeter", shape: p.shape, sideLabel: `${p.side} ${p.unit}` },
        hint: "Add the length of every side.",
        explanation: Array(p.shape === "square" ? 4 : 3)
          .fill(p.side)
          .join(" + "),
      };
    if (type === BRAINS[4])
      return {
        prompt: `All three sides of this triangle have the same length. Its distance around is ${p.perimeter} ${p.unit}. How long is one side?`,
        response: { kind: "integer", fields: [{ key: "value", label: "Side", unit: p.unit }] },
        visual: { kind: "perimeter", shape: "triangle", totalLabel: `Around: ${p.perimeter} ${p.unit}` },
        hint: "Share the distance around equally among the three sides.",
        explanation: `${p.perimeter} ÷ 3`,
      };
    return {
      prompt:
        "Five friends have five different last names. Use each last name exactly once.\n" +
        p.clues
          .map((c) =>
            c.orientation === 0
              ? `${c.subject}’s last name is ${c.options[0]} or ${c.options[1]}.`
              : `${c.subject} is the last name of ${c.options[0]} or ${c.options[1]}.`
          )
          .join("\n"),
      response: { kind: "matching", fields: p.first.map((f) => ({ key: f, label: f, options: [...p.last] })) },
      visual: null,
      hint: "Combine clues about the same friend or last name. Once a last name is used, remove it from the other choices.",
      explanation: "Only one complete matching fits every clue. Each last name is used once.",
    };
  }
  function same(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
  }
  function bounds(section, type, p) {
    if (section !== "brain") {
      if (p.kind === "addsub") {
        const [a, b, z] = p.terms,
          lo = 10 ** (p.width - 1),
          hi = 10 ** p.width - 1;
        if (![2, 3].includes(p.width) || !p.terms.every((n) => int(n, lo, hi)) || ![0, 1, 2].includes(p.blank) || !["+", "−"].includes(p.op))
          return false;
        return p.op === "+" ? a !== b && a + b === z && carry(a, b) : b !== z && a - b === z && borrow(a, b);
      }
      if (p.kind === "mixed")
        return (
          int(p.a, 2, 9) &&
          int(p.b, 2, 9) &&
          p.a !== p.b &&
          int(p.c, 10, 899) &&
          int(p.d, 10, 999) &&
          int(p.z, 1, 999) &&
          p.a * p.b + p.c <= 999 &&
          p.a * p.b + p.c - p.d === p.z &&
          carry(p.a * p.b, p.c) &&
          borrow(p.a * p.b + p.c, p.d) &&
          Math.max(p.c, p.d, p.a * p.b + p.c, p.z) >= 100 &&
          ["a", "c", "d", "z"].includes(p.role)
        );
      if (p.kind === "divide") {
        const [dividend, divisor, quotient] = p.terms;
        return int(divisor, 2, 9) && int(quotient, 1, 9) && dividend === divisor * quotient && [0, 1, 2].includes(p.blank);
      }
      if (p.kind === "multiply") {
        const [a, b, z] = p.terms;
        return (
          int(a, p.fact ? 2 : 10, p.fact ? 9 : 99) &&
          int(b, 2, 9) &&
          int(z, 1, 999) &&
          a * b === z &&
          [0, 1, 2].includes(p.blank) &&
          (p.fact ? !p.distinct || a !== b : p.blank === 2 || (a % 10) * b >= 10 || Math.floor(a / 10) * b + Math.floor(((a % 10) * b) / 10) >= 10)
        );
      }
      return false;
    }
    if (type === BRAINS[0])
      return (
        p.clues.length === 3 &&
        new Set(p.clues.map((c) => c.factor)).size === 3 &&
        p.clues.every((c) => int(c.factor, 3, 9) && int(c.bound, 1, 90) && [">", "<"].includes(c.op)) &&
        p.clues.filter((c) => c.op === "<").length === 1
      );
    if (type === BRAINS[1]) return int(p.intended, 2, 9) && int(p.mistaken, 2, 9) && p.intended !== p.mistaken && int(p.observed / p.mistaken, 2, 9);
    if (type === BRAINS[2])
      return int(p.total, 180, 500) && int(p.difference, 20, 160) && p.total > p.difference && (p.total + p.difference) % 2 === 0;
    if (type === BRAINS[3]) return ["square", "triangle"].includes(p.shape) && int(p.side, 3, 20) && ["cm", "in"].includes(p.unit);
    if (type === BRAINS[4]) return int(p.perimeter / 3, 2, 9) && ["cm", "in"].includes(p.unit);
    return (
      p.first.length === 5 &&
      p.last.length === 5 &&
      new Set(p.first).size === 5 &&
      new Set(p.last).size === 5 &&
      p.first.every((f) => FIRST.includes(f)) &&
      p.last.every((f) => LAST.includes(f)) &&
      p.clues.length === 6 &&
      new Set(p.clues.map((c) => c.orientation)).size === 2 &&
      p.clues.every(
        (c) =>
          [0, 1].includes(c.orientation) &&
          (c.orientation === 0 ? p.first : p.last).includes(c.subject) &&
          c.options.length === 2 &&
          new Set(c.options).size === 2 &&
          c.options.every((v) => (c.orientation === 0 ? p.last : p.first).includes(v))
      )
    );
  }
  function shapeMatches(q) {
    const p = q.params,
      s = q.shapeId;
    if (q.section === "brain") return s === q.typeId;
    if (q.typeId !== s) return false;
    if (q.section === "multiplication")
      return (
        p.kind === "multiply" &&
        p.fact === true &&
        p.distinct === false &&
        (s === "multiplication_result_blank" ? p.blank === 2 : s === "multiplication_missing_factor" && [0, 1].includes(p.blank))
      );
    if (s.startsWith("addition_"))
      return p.kind === "addsub" && p.op === "+" && (s.endsWith("result_blank") ? p.blank === 2 : [0, 1].includes(p.blank));
    if (s.startsWith("subtraction_"))
      return p.kind === "addsub" && p.op === "−" && p.blank === (s.endsWith("result_blank") ? 2 : s.endsWith("missing_minuend") ? 0 : 1);
    if (s.startsWith("mixed_"))
      return (
        p.kind === "mixed" &&
        p.role === (s.endsWith("result_blank") ? "z" : s.endsWith("missing_factor") ? "a" : s.endsWith("missing_addend") ? "c" : "d")
      );
    if (s.startsWith("division_"))
      return p.kind === "divide" && p.blank === (s === "division_dividend_blank" ? 0 : s === "division_divisor_blank" ? 1 : 2);
    if (s.startsWith("two_digit_"))
      return (
        p.kind === "multiply" &&
        p.fact === false &&
        p.blank === (s.endsWith("missing_two_digit_factor") ? 0 : s.endsWith("missing_one_digit_factor") ? 1 : 2)
      );
    return (
      s === "single_digit_multiplication_fact_family_product_blank" &&
      p.kind === "multiply" &&
      p.fact === true &&
      p.distinct === true &&
      p.blank === 2
    );
  }
  function verifyLegacy(q) {
    const errors = [];
    try {
      if (!q || !["equation", "multiplication", "story", "brain"].includes(q.section)) throw Error("Unknown section");
      if (q.section === "brain" && !BRAINS.includes(q.typeId)) throw Error("Unknown family");
      if (
        q.section !== "brain" &&
        !SHAPES.includes(q.shapeId) &&
        q.shapeId !== "multiplication_result_blank" &&
        q.shapeId !== "multiplication_missing_factor"
      )
        throw Error("Unknown shape");
      if (!shapeMatches(q)) throw Error("Shape does not match rule");
      if (!bounds(q.section, q.typeId, q.params)) throw Error("Bounds or arithmetic failed");
      const want = expected(q.section, q.typeId, q.params);
      if (!same(q.answer, want)) throw Error("Answer differs from independent solution");
      const view = presentation(q.section, q.typeId, q.params);
      if (
        !same(q.response, view.response) ||
        q.prompt !== view.prompt ||
        !same(q.visual, view.visual) ||
        q.hint !== view.hint ||
        q.explanation !== view.explanation
      )
        throw Error("Displayed givens differ from rule");
      if (q.section === "brain" && q.typeId === BRAINS[0] && !int(want.value, 3, 8)) throw Error("Inequality solution outside canonical range");
      if (q.section === "brain" && q.typeId === BRAINS[5]) {
        for (let i = 0; i < 6; i++) if (survivors(q.params, i).length < 2) throw Error("Redundant matching clue");
        if (!same(eliminate(q.params), want)) throw Error("Elimination disagrees with enumeration");
      }
    } catch (e) {
      errors.push(e.message);
    }
    return { ok: errors.length === 0, errors };
  }
  function generateLegacy(section, options = {}) {
    if (section === "mix") return generateQuestion(pick(["equation", "multiplication", "story", "brain"]), options);
    if (!["equation", "multiplication", "story", "brain"].includes(section)) throw Error("Unknown section");
    let typeId, shapeId, params;
    if (section === "brain") {
      typeId = options.typeId ?? pick(BRAINS);
      if (!BRAINS.includes(typeId)) throw Error("Unknown family");
      params = brainParams(typeId);
      shapeId = typeId;
    } else if (section === "multiplication") {
      const a = rand(2, 9),
        b = rand(2, 9);
      const blank = rand(0, 3) === 0 ? pick([0, 1]) : 2;
      shapeId = blank === 2 ? "multiplication_result_blank" : "multiplication_missing_factor";
      typeId = shapeId;
      params = { kind: "multiply", fact: true, distinct: false, terms: [a, b, a * b], blank };
    } else {
      shapeId = options.shapeId ?? pick(SHAPES);
      if (!SHAPES.includes(shapeId)) throw Error("Unknown shape");
      typeId = shapeId;
      params = equationParams(shapeId, options.width);
      if (section === "story") params.actor = pick(["Maya", "Noah", "Eli", "Sofia", "Hayden"]);
    }
    const q = {
      id: questionId(),
      section,
      typeId,
      shapeId,
      params,
      ...presentation(section, typeId, params),
      answer: expected(section, typeId, params),
      signature: JSON.stringify([section, typeId, params]),
    };
    const result = verifyQuestion(q);
    if (!result.ok) throw Error(result.errors.join("; "));
    return q;
  }
  function generateLegacyRound({ section = "mix", count = 10, recentSignatures = [] } = {}) {
    if (!["mix", "equation", "multiplication", "story", "brain"].includes(section) || !int(count, 1, 20)) throw Error("Round count must be 1–20");
    const recent = new Set(recentSignatures.slice(-20)),
      used = new Set(),
      out = [];
    let requests = [];
    if (section === "mix") {
      const brain = shuffle(BRAINS)
        .slice(0, 5)
        .sort((a, b) => BRAINS.indexOf(a) - BRAINS.indexOf(b));
      requests = [
        ["equation", { shapeId: "addition_result_blank", width: 2 }],
        ["equation", { shapeId: "subtraction_missing_subtrahend", width: 2 }],
        ["multiplication", {}],
        ["brain", { typeId: BRAINS[3] }],
        ["story", { shapeId: pick(SHAPES.slice(0, 5)), width: 2 }],
        ["story", { shapeId: pick(SHAPES.slice(5)) }],
        ...brain.filter((t) => t !== BRAINS[3]).map((t) => ["brain", { typeId: t }]),
      ];
      if (!brain.includes(BRAINS[3])) requests.splice(3, 1);
      while (requests.length < count) requests.push(["brain", { typeId: pick(BRAINS) }]);
      requests = requests.slice(0, count);
    } else if (section === "brain") {
      let pool = [];
      for (let i = 0; i < count; i++) {
        if (!pool.length) pool = shuffle(BRAINS);
        requests.push(["brain", { typeId: pool.pop() }]);
      }
    } else requests = Array.from({ length: count }, () => [section, {}]);
    for (const [s, opt] of requests) {
      let made = false;
      for (let attempt = 0; attempt < 128; attempt++) {
        const q = generateQuestion(s, opt);
        if (!used.has(q.signature) && !recent.has(q.signature)) {
          out.push(q);
          used.add(q.signature);
          made = true;
          break;
        }
      }
      if (!made) throw Error("Fresh question capacity exhausted. Please start another round.");
    }
    return out;
  }
  function gradeAnswer(q, response) {
    if (!verifyQuestion(q).ok) return { valid: false, correct: false };
    if (!response || typeof response !== "object" || Array.isArray(response)) return { valid: false, correct: false };
    const parsed = {};
    for (const f of q.response.fields) {
      const raw = response[f.key];
      if (["matching", "choice"].includes(q.response.kind)) {
        if (typeof raw !== "string" || !f.options.includes(raw)) return { valid: false, correct: false };
        parsed[f.key] = raw;
      } else if (q.response.kind === "decimal") {
        parsed[f.key] = parseDecimal(raw);
        if (parsed[f.key] === null || String(raw).trim().length > f.maxDigits) return { valid: false, correct: false };
      } else {
        const text = String(raw ?? "").trim();
        if (!/^\d+$/.test(text) || text.length > (f.maxDigits ?? 3)) return { valid: false, correct: false };
        parsed[f.key] = Number(text);
      }
    }
    const correct = q.response.fields.every((f) => parsed[f.key] === q.answer[f.key]);
    if (q.typeId === "challenge_findfix_chain" || (q.section === "findfix" && Object.hasOwn(adaptiveFamilies, q.typeId))) {
      const parts = q.response.fields.map((f) => ({ label: f.label, correct: parsed[f.key] === q.answer[f.key] }));
      return { valid: true, correct, parts };
    }
    return { valid: true, correct };
  }
  function formatAnswer(q, answer = q.answer) {
    return q.response.fields
      .map((f) => {
        const value = answer[f.key];
        const display = q.response.kind === "decimal" && typeof value === "number" ? formatDecimal(value) : value;
        return `${q.response.fields.length > 1 ? f.label + ": " : ""}${display ?? "—"}${f.unit ? " " + f.unit : ""}`;
      })
      .join(" · ");
  }
  // Four-domain interactive extension. Narrative mechanisms also follow Standard-10
  // parameter profiles (unknown_start/change, mixed_groups/inverse_groups), not its packet contract.
  const DOMAINS = ["arithmetic", "measurement", "geometry", "narrative"];
  const MEASURES = ["ruler_length", "ruler_compare", "unit_compare", "elapsed_minutes"];
  const GEOMETRY = ["equal_side_perimeter", "inverse_perimeter", "rectangle_side", "perimeter_compare"];
  const NARRATIVE_EQUATIONS = {
    equal_shares: "division_quotient_blank",
    full_kit_supply: "division_dividend_blank",
    cards_per_kit: "division_divisor_blank",
    two_digit_card_total: "two_digit_by_one_digit_product_blank",
  };
  const NARRATIVES = ["changes_final", "changes_start", "changes_added", "inverse_groups", ...Object.keys(NARRATIVE_EQUATIONS)];
  const SCENES = [
    "a class visit to a science museum",
    "a school art display for families",
    "a nature club exhibition",
    "a classroom game at a family evening",
  ];
  const arithmeticShapes = [...SHAPES.slice(0, 5), "two_digit_by_one_digit_product_blank", ...SHAPES.slice(9)];
  const timeText = (m) => {
    const h = Math.floor(m / 60);
    return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
  };
  function domainParams(section, type) {
    if (section === "measurement") {
      if (type === "ruler_length" || type === "ruler_compare") {
        const start = rand(1, 8),
          end = start + rand(3, 12);
        return { start, end, max: 20, unit: "cm", other: type === "ruler_compare" ? rand(1, end - start - 1) : null };
      }
      if (type === "unit_compare")
        return bounded(
          () => ({ meters: rand(1, 4), centimeters: rand(1, 99), other: rand(100, 399), unit: "cm" }),
          (p) => p.meters * 100 + p.centimeters > p.other
        );
      const start = rand(7, 11) * 60 + pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]),
        elapsed = pick([15, 20, 25, 30, 35, 40, 45, 50, 55, 65, 70, 75, 80, 85, 90]);
      return { start, end: start + elapsed, unit: "minutes" };
    }
    if (section === "geometry") {
      if (type === "equal_side_perimeter" || type === "inverse_perimeter")
        return {
          shape: pick(["square", "triangle"]),
          side: rand(type === "inverse_perimeter" ? 2 : 3, type === "inverse_perimeter" ? 9 : 20),
          unit: pick(["cm", "in"]),
        };
      if (type === "rectangle_side") return { width: rand(5, 19), length: rand(20, 39), unit: "cm" };
      return bounded(
        () => ({ squareSide: rand(8, 20), triangleSide: rand(3, 20), unit: "cm" }),
        (p) => 4 * p.squareSide > 3 * p.triangleSide
      );
    }
    const actor = pick(["Hayden", "Maya", "Sofia", "Eli"]),
      scene = pick(SCENES);
    if (Object.hasOwn(NARRATIVE_EQUATIONS, type)) return { ...equationParams(NARRATIVE_EQUATIONS[type]), actor, scene };
    if (type === "inverse_groups")
      return bounded(
        () => ({ actor, scene, groups: rand(3, 9), size: rand(3, 9), added: rand(120, 300), used: rand(60, 190) }),
        (p) => p.groups * p.size + p.added - p.used > 0
      );
    return { actor, scene, start: rand(320, 650), added: rand(120, 290), used: rand(100, 280) };
  }
  function domainAnswer(section, type, p) {
    if (section === "narrative" && Object.hasOwn(NARRATIVE_EQUATIONS, type)) return expected("equation", type, p);
    if (section === "measurement")
      return {
        value:
          type === "ruler_length"
            ? p.end - p.start
            : type === "ruler_compare"
              ? p.end - p.start - p.other
              : type === "unit_compare"
                ? p.meters * 100 + p.centimeters - p.other
                : p.end - p.start,
      };
    if (section === "geometry")
      return {
        value:
          type === "equal_side_perimeter"
            ? (p.shape === "square" ? 4 : 3) * p.side
            : type === "inverse_perimeter"
              ? p.side
              : type === "rectangle_side"
                ? p.length
                : 4 * p.squareSide - 3 * p.triangleSide,
      };
    return {
      value:
        type === "changes_start" ? p.start : type === "changes_added" ? p.added : type === "inverse_groups" ? p.groups : p.start + p.added - p.used,
    };
  }
  function domainView(section, type, p) {
    const field = (label, unit) => ({ kind: "integer", fields: [{ key: "value", label, unit }] });
    let prompt,
      visual = null,
      hint,
      explanation,
      response;
    if (section === "measurement") {
      if (type === "ruler_length" || type === "ruler_compare") {
        visual = { kind: "ruler", start: p.start, end: p.end, max: p.max, unit: p.unit };
        prompt =
          type === "ruler_length"
            ? `A ribbon starts at the ${p.start} cm mark and ends at the ${p.end} cm mark on this ruler. How long is the ribbon?`
            : `A ribbon starts at the ${p.start} cm mark and ends at the ${p.end} cm mark. Another ribbon is ${p.other} cm long. How much longer is the ribbon on the ruler?`;
        hint = "Find the distance between the two marks. The end mark alone is not the length.";
        explanation =
          type === "ruler_length"
            ? `${p.end} − ${p.start} = ${p.end - p.start} cm`
            : `First ribbon: ${p.end} − ${p.start} = ${p.end - p.start} cm. Difference: ${p.end - p.start} − ${p.other} = ${
                p.end - p.start - p.other
              } cm.`;
        response = field(type === "ruler_length" ? "Length" : "Difference", "cm");
      } else if (type === "unit_compare") {
        prompt = `Ribbon A is ${p.meters} m ${p.centimeters} cm long. Ribbon B is ${p.other} cm long. Use 1 m = 100 cm. How much longer is Ribbon A?`;
        hint = "Put both lengths in centimeters before comparing them.";
        explanation = `Ribbon A: ${p.meters} × 100 + ${p.centimeters} = ${p.meters * 100 + p.centimeters} cm. Subtract ${p.other} cm.`;
        response = field("Difference", "cm");
      } else {
        prompt = `A class activity starts at ${timeText(p.start)} and ends at ${timeText(
          p.end
        )} on the same day. Use 1 hour = 60 minutes. How many minutes does the activity last?`;
        hint = "Count the minutes to the next hour, then the minutes after it.";
        explanation = `From ${timeText(p.start)} to ${timeText(p.end)}: ${p.end - p.start} minutes.`;
        response = field("Elapsed time", "minutes");
      }
    }
    if (section === "geometry") {
      const n = p.shape === "square" ? 4 : 3;
      if (type === "equal_side_perimeter") {
        prompt = `All ${n === 4 ? "four" : "three"} sides are ${p.side} ${p.unit} long. What is the distance around the ${p.shape}?`;
        visual = { kind: "perimeter", shape: p.shape, sideLabel: `${p.side} ${p.unit}`, notToScale: true };
        hint = "Add each outside side once.";
        explanation = `${n} × ${p.side} = ${n * p.side} ${p.unit}`;
        response = field("Perimeter", p.unit);
      } else if (type === "inverse_perimeter") {
        prompt = `A ${p.shape} has ${n} equal sides. Its distance around is ${n * p.side} ${p.unit}. How long is one side?`;
        visual = { kind: "perimeter", shape: p.shape, totalLabel: `Around: ${n * p.side} ${p.unit}`, notToScale: true };
        hint = "Share the entire perimeter equally among all the sides.";
        explanation = `${n * p.side} ÷ ${n} = ${p.side} ${p.unit}`;
        response = field("Side", p.unit);
      } else if (type === "rectangle_side") {
        const around = 2 * (p.width + p.length);
        prompt = `A rectangle has two equal short sides and two equal long sides. Each short side is ${p.width} cm. The distance around is ${around} cm. How long is one long side?`;
        visual = { kind: "rectangle", widthLabel: "□ cm", heightLabel: `${p.width} cm`, notToScale: true };
        hint = "Remove both short sides from the perimeter. Share the rest between the two long sides.";
        explanation = `(${around} − 2 × ${p.width}) ÷ 2 = ${p.length} cm`;
        response = field("Long side", "cm");
      } else {
        prompt = `A square has four sides of ${p.squareSide} cm each. A triangle has three sides of ${p.triangleSide} cm each. How much longer is the distance around the square than around the triangle?`;
        hint = "Find both perimeters, then compare them.";
        explanation = `Square: 4 × ${p.squareSide} = ${4 * p.squareSide} cm. Triangle: 3 × ${p.triangleSide} = ${
          3 * p.triangleSide
        } cm. Difference: ${4 * p.squareSide - 3 * p.triangleSide} cm.`;
        response = field("Difference", "cm");
      }
    }
    if (section === "narrative") {
      if (Object.hasOwn(NARRATIVE_EQUATIONS, type)) {
        const [a, b, z] = p.terms;
        const facts =
          type === "two_digit_card_total"
            ? [
                `There are ${a} empty boxes ready for the activity.`,
                `Each box will hold exactly ${b} cards when it is full.`,
                "How many cards are needed to fill all the boxes?",
              ]
            : type === "equal_shares"
              ? [
                  `The supply contains ${a} cards ready to be packed.`,
                  `${p.actor} shares them equally among ${b} kits for the activity.`,
                  "How many cards go into each kit?",
                ]
              : type === "full_kit_supply"
                ? [
                    `There are ${z} full kits ready for the activity.`,
                    `Each full kit contains exactly ${b} cards from the same supply.`,
                    "How many cards are in all the kits together?",
                  ]
                : [
                    `The supply contains ${a} cards ready to be packed.`,
                    `${p.actor} fills ${z} kits with the same number of cards in each.`,
                    "How many cards are in each kit?",
                  ];
        return {
          prompt: [
            `${p.actor} is preparing card kits for ${p.scene}.`,
            facts[0],
            facts[1],
            "Every card goes into exactly one full kit or box, and no cards are left over, added, or removed.",
            facts[2],
          ].join(" "),
          visual: null,
          response: field("Cards", "cards"),
          hint:
            p.kind === "divide"
              ? "Use equal groups. Division and multiplication undo each other."
              : "Split the two-digit number into tens and ones, then multiply each part.",
          explanation: equationText(p, false),
        };
      }
      let sentences;
      if (type === "inverse_groups") {
        const final = p.groups * p.size + p.added - p.used;
        sentences = [
          `${p.actor} is preparing card kits for ${p.scene}.`,
          `Each full kit holds ${p.size} cards, but the number of kits is not recorded.`,
          `A teacher adds ${p.added} loose cards to the same supply.`,
          `${p.actor} uses ${p.used} cards for the activity, leaving ${final} cards altogether.`,
          `Every original kit was full, and no other cards were added, used, or returned.`,
          `How many kits did ${p.actor} prepare?`,
        ];
        hint = "Undo the cards used and the cards added. Then find how many full kits made the original supply.";
        explanation = `Original supply: ${final} + ${p.used} − ${p.added} = ${p.groups * p.size}. Kits: ${p.groups * p.size} ÷ ${p.size} = ${
          p.groups
        }.`;
      } else {
        const final = p.start + p.added - p.used;
        sentences = [
          `${p.actor} is preparing cards for ${p.scene}.`,
          type === "changes_start"
            ? `The number of cards in the starting supply was not recorded.`
            : `The starting supply contains ${p.start} cards before the preparations begin.`,
          type === "changes_added"
            ? `A teacher brings some more cards, and they are put into the same supply.`
            : `A teacher brings ${p.added} more cards, and they are put into the same supply.`,
          `${p.actor} then uses ${p.used} cards to prepare displays for the activity.`,
          type === "changes_final"
            ? `Only those cards were added or used, and the used cards were not returned.`
            : `After the displays are prepared, ${final} cards remain, with no other cards added or removed.`,
          type === "changes_start"
            ? `How many cards were in the starting supply?`
            : type === "changes_added"
              ? `How many cards did the teacher bring?`
              : `How many cards remain in the supply?`,
        ];
        hint =
          type === "changes_final"
            ? "Follow the two changes in order."
            : type === "changes_start"
              ? "Start with the remaining cards and undo the changes in reverse order."
              : "Restore the cards used, then compare that amount with the starting supply.";
        explanation =
          type === "changes_final"
            ? `${p.start} + ${p.added} − ${p.used} = ${final}`
            : type === "changes_start"
              ? `${final} + ${p.used} − ${p.added} = ${p.start}`
              : `${final} + ${p.used} − ${p.start} = ${p.added}`;
      }
      prompt = sentences
        .map((s, i) => s + (i === 1 || i === 3 ? "\n" : ""))
        .join(" ")
        .replace(/\n /g, "\n");
      response = field(type === "inverse_groups" ? "Kits" : "Cards", type === "inverse_groups" ? "kits" : "cards");
    }
    return { prompt, visual, response, hint, explanation };
  }
  function domainBounds(section, type, p) {
    if (section === "measurement") {
      if (type === "ruler_length" || type === "ruler_compare")
        return (
          int(p.start, 1, 8) &&
          int(p.end - p.start, 3, 12) &&
          p.max === 20 &&
          p.end <= p.max &&
          p.unit === "cm" &&
          (type === "ruler_length" ? p.other === null : int(p.other, 1, p.end - p.start - 1))
        );
      if (type === "unit_compare")
        return (
          int(p.meters, 1, 4) && int(p.centimeters, 1, 99) && int(p.other, 100, 399) && p.meters * 100 + p.centimeters > p.other && p.unit === "cm"
        );
      return int(p.start, 420, 715) && p.start % 5 === 0 && int(p.end - p.start, 15, 90) && p.end <= 805 && p.end % 5 === 0 && p.unit === "minutes";
    }
    if (section === "geometry") {
      if (type === "equal_side_perimeter" || type === "inverse_perimeter")
        return (
          ["square", "triangle"].includes(p.shape) &&
          int(p.side, type === "inverse_perimeter" ? 2 : 3, type === "inverse_perimeter" ? 9 : 20) &&
          ["cm", "in"].includes(p.unit)
        );
      if (type === "rectangle_side") return int(p.width, 5, 19) && int(p.length, 20, 39) && p.unit === "cm";
      return int(p.squareSide, 8, 20) && int(p.triangleSide, 3, 20) && 4 * p.squareSide > 3 * p.triangleSide && p.unit === "cm";
    }
    if (!["Hayden", "Maya", "Sofia", "Eli"].includes(p.actor) || !SCENES.includes(p.scene)) return false;
    if (Object.hasOwn(NARRATIVE_EQUATIONS, type))
      return (
        bounds("equation", type, p) &&
        shapeMatches({ section: "equation", typeId: NARRATIVE_EQUATIONS[type], shapeId: NARRATIVE_EQUATIONS[type], params: p })
      );
    if (type === "inverse_groups")
      return int(p.groups, 3, 9) && int(p.size, 3, 9) && int(p.added, 120, 300) && int(p.used, 60, 190) && p.groups * p.size + p.added - p.used > 0;
    return int(p.start, 320, 650) && int(p.added, 120, 290) && int(p.used, 100, 280);
  }
  function verifyDomains(q) {
    if (!q || !DOMAINS.includes(q.section)) return verifyLegacy(q);
    if (q.section === "arithmetic") {
      const copy = { ...q, section: "equation" };
      if (!SHAPES.includes(q.shapeId)) return { ok: false, errors: ["Arithmetic shape not supported"] };
      return verifyLegacy(copy);
    }
    const errors = [];
    try {
      const types = q.section === "measurement" ? MEASURES : q.section === "geometry" ? GEOMETRY : NARRATIVES;
      if (!types.includes(q.typeId) || q.shapeId !== q.typeId) throw Error("Unknown domain family");
      if (!domainBounds(q.section, q.typeId, q.params)) throw Error("Invalid bounds or units");
      const computed = domainAnswer(q.section, q.typeId, q.params);
      if (!int(computed.value, 1, 999) || !same(computed, q.answer)) throw Error("Incorrect or noninteger answer");
      const view = domainView(q.section, q.typeId, q.params);
      if (
        q.prompt !== view.prompt ||
        !same(q.visual, view.visual) ||
        !same(q.response, view.response) ||
        q.hint !== view.hint ||
        q.explanation !== view.explanation
      )
        throw Error("Displayed givens or units differ");
      if (q.section === "narrative") {
        const count = q.prompt.trim().split(/\s+/).length,
          sentences = q.prompt.match(/[.!?](?=\s|$)/g) || [];
        if (count < 50 || count > 100 || sentences.length < 4 || sentences.length > 6) throw Error("Narrative length outside contract");
      }
    } catch (e) {
      errors.push(e.message);
    }
    return { ok: errors.length === 0, errors };
  }
  function generateDomain(section, options = {}) {
    if (section === "mix") section = pick(DOMAINS);
    if (!DOMAINS.includes(section)) return generateLegacy(section, options);
    if (section === "arithmetic") {
      const shapeId = options.shapeId ?? pick(arithmeticShapes);
      if (!SHAPES.includes(shapeId)) throw Error("Invalid arithmetic shape");
      const q = generateLegacy("equation", { shapeId, width: options.width });
      q.section = section;
      q.signature = JSON.stringify([section, q.typeId, q.params]);
      return q;
    }
    const types = section === "measurement" ? MEASURES : section === "geometry" ? GEOMETRY : NARRATIVES,
      typeId = options.typeId ?? pick(types);
    if (!types.includes(typeId)) throw Error("Unknown domain family");
    const params = domainParams(section, typeId),
      q = {
        id: questionId(),
        section,
        typeId,
        shapeId: typeId,
        params,
        ...domainView(section, typeId, params),
        answer: domainAnswer(section, typeId, params),
        signature: JSON.stringify([section, typeId, params]),
      };
    const result = verifyQuestion(q);
    if (!result.ok) throw Error(result.errors.join("; "));
    return q;
  }
  function generateDomainRound({ section = "mix", count = 10, recentSignatures = [] } = {}) {
    if (section !== "mix" && !DOMAINS.includes(section)) return generateLegacyRound({ section, count, recentSignatures });
    if (!int(count, 1, 20)) throw Error("Round count must be 1–20");
    let requests = [];
    const two = ["arithmetic", { shapeId: pick(SHAPES.slice(0, 5)), width: 2 }],
      three = ["arithmetic", { shapeId: pick(SHAPES.slice(0, 5)), width: 3 }];
    if (section === "mix") {
      requests = [
        two,
        three,
        ["measurement", {}],
        ["geometry", {}],
        ["narrative", {}],
        ["measurement", {}],
        ["geometry", {}],
        ["narrative", {}],
        ["arithmetic", { shapeId: pick(SHAPES.slice(9)) }],
        ["measurement", {}],
      ];
      while (requests.length < count) requests.push([DOMAINS[(requests.length - 10) % 4], {}]);
      requests = count < 10 ? shuffle(requests).slice(0, count) : shuffle(requests.slice(0, count));
    } else if (section === "arithmetic") {
      requests = [
        ["arithmetic", { shapeId: "addition_result_blank", width: 2 }],
        ["arithmetic", { shapeId: "subtraction_missing_subtrahend", width: 3 }],
        ["arithmetic", { shapeId: "subtraction_result_blank", width: 2 }],
        ["arithmetic", { shapeId: "addition_missing_addend", width: 3 }],
      ];
      while (requests.length < count) requests.push(["arithmetic", {}]);
      requests = shuffle(requests.slice(0, count));
    } else {
      const types = section === "measurement" ? MEASURES : section === "geometry" ? GEOMETRY : NARRATIVES;
      let pool = [];
      for (let i = 0; i < count; i++) {
        if (!pool.length) pool = shuffle(types);
        requests.push([section, { typeId: pool.pop() }]);
      }
    }
    const used = new Set(),
      recent = new Set(recentSignatures.slice(-20)),
      out = [];
    for (const [s, opt] of requests) {
      let made = false;
      for (let attempt = 0; attempt < 128; attempt++) {
        const q = generateQuestion(s, opt);
        if (!used.has(q.signature) && !recent.has(q.signature)) {
          out.push(q);
          used.add(q.signature);
          made = true;
          break;
        }
      }
      if (!made) throw Error("Fresh question capacity exhausted");
    }
    return out;
  }

  const NEW_FAMILIES = {
    measurement: ["clock_end", "clock_start", "clock_meridiem", "active_minutes", "duration_compare", "clock_error"],
    narrative: ["comparison_chain", "group_difference", "equalize_transfer", "fraction_whole", "shopping_change"],
    brain: [
      "intended_multiplier",
      "inequality_count",
      "three_shared_parts",
      "equal_perimeter_rectangle_square",
      "two_attribute_matching",
      "digit_constraints",
    ],
  };
  const newSection = (type) => Object.keys(NEW_FAMILIES).find((s) => NEW_FAMILIES[s].includes(type));
  const hourMinute = (m) => ({ Hour: Math.floor(m / 60) % 12 || 12, Minute: m % 60 });
  const clockVisual = (m) => {
    const { Hour: hour, Minute: minute } = hourMinute(m);
    return { kind: "clock", hour, minute, hourAngle: (hour % 12) * 30 + minute * 0.5, minuteAngle: minute * 6 };
  };
  const bars = (rows, note = "Each ? box stands for the same amount. Other labels are not to scale.") => ({ kind: "bar_model", rows, note });
  const unitRow = (label, count, extra = null) => ({
    label,
    segments: [
      ...Array.from({ length: count }, () => ({ text: "?", role: "unit" })),
      ...(extra === null ? [] : [{ text: String(extra), role: "extra" }]),
    ],
  });
  function newParams(type) {
    if (["clock_end", "clock_start"].includes(type))
      return { start: rand(7, 10) * 60 + rand(0, 11) * 5, duration: pick([15, 20, 25, 30, 40, 45, 50, 60, 75, 90]) };
    if (type === "clock_meridiem") {
      const period = pick(["morning", "afternoon", "noon", "midnight"]);
      return { hour: period === "morning" ? rand(7, 11) : period === "afternoon" ? rand(1, 5) : 12, minute: rand(0, 59), period };
    }
    if (type === "active_minutes") {
      const start = rand(8, 11) * 60 + rand(0, 11) * 5,
        duration = rand(6, 18) * 5,
        rest = rand(1, 4) * 5;
      return { start, duration, rest };
    }
    if (type === "duration_compare") {
      const startA = rand(7, 10) * 60 + rand(0, 11) * 5,
        startB = rand(12, 15) * 60 + rand(0, 11) * 5,
        durationA = rand(3, 12) * 5,
        extra = rand(1, 6) * 5;
      return { startA, startB, durationA, extra };
    }
    if (type === "clock_error") return { shown: rand(9, 13) * 60 + rand(0, 11) * 5, error: rand(1, 5) * 5, fast: Boolean(rand(0, 1)) };
    if (type === "comparison_chain") return { a: rand(20, 60), less: rand(2, 9), more: rand(2, 9) };
    if (type === "group_difference") {
      const small = rand(2, 5);
      return { small, large: rand(small + 2, 9), unit: rand(2, 9) };
    }
    if (type === "equalize_transfer") return { b: rand(10, 35), gap: rand(2, 9), transfer: rand(2, 9) };
    if (type === "fraction_whole") {
      const parts = rand(2, 7);
      return { parts, wholeParts: rand(parts + 1, 9), unit: rand(2, 9) };
    }
    if (type === "shopping_change") {
      const price = rand(15, 95),
        quantity = rand(2, 9),
        change = rand(1, 99);
      return { price, quantity, paid: price * quantity + change };
    }
    if (type === "intended_multiplier") {
      const wrong = rand(2, 7);
      return { original: rand(2, 9), wrong, right: rand(wrong + 1, 9) };
    }
    if (type === "inequality_count") {
      const lo = rand(2, 6),
        [left, right] = shuffle(range(2, 9));
      return { lo, hi: rand(lo + 1, 8), left, right, lowerSlack: rand(0, left - 1), upperSlack: rand(1, right) };
    }
    if (type === "three_shared_parts") return { unit: rand(2, 9), extra: rand(2, 30) };
    if (type === "equal_perimeter_rectangle_square") {
      const side = rand(3, 9);
      return { side, delta: rand(1, side - 2) };
    }
    if (type === "two_attribute_matching")
      return { names: shuffle(FIRST).slice(0, 3), colors: shuffle(["Red", "Blue", "Green"]), mirror: Boolean(rand(0, 1)) };
    if (type === "digit_constraints") {
      const tens = rand(1, 8);
      return { tens, gap: rand(1, 9 - tens) };
    }
    throw Error("Unknown reasoning family");
  }
  function matchingStates(p) {
    const out = [];
    for (const days of permutations([1, 2, 3]))
      for (const colors of permutations(p.colors)) {
        const red = colors.indexOf(p.colors[0]),
          blue = colors.indexOf(p.colors[1]);
        if (
          days[0] === days[red] + (p.mirror ? 1 : -1) &&
          days[1] === (p.mirror ? 1 : 3) &&
          days[blue] === (p.mirror ? 3 : 1) &&
          colors[2] !== p.colors[0]
        )
          out.push({ days, colors });
      }
    return out;
  }
  function newAnswer(type, p) {
    if (type === "clock_end") return hourMinute(p.start + p.duration);
    if (type === "clock_start") return hourMinute(p.start);
    if (type === "clock_meridiem")
      return { value: `${p.hour}:${String(p.minute).padStart(2, "0")} ${["morning", "midnight"].includes(p.period) ? "am" : "pm"}` };
    if (type === "active_minutes") return { value: p.duration - p.rest };
    if (type === "duration_compare") return { value: p.extra };
    if (type === "clock_error") return hourMinute(p.shown + (p.fast ? -p.error : p.error));
    if (type === "comparison_chain") return { value: p.a + (p.a - p.less) + (p.a - p.less + p.more) };
    if (type === "group_difference") {
      const difference = (p.large - p.small) * p.unit;
      const candidates = range(1, 9).filter((u) => (p.large - p.small) * u === difference);
      if (candidates.length !== 1) throw Error("Group unit not unique");
      return { value: candidates[0] };
    }
    if (type === "equalize_transfer") {
      const a = p.b + p.gap + 2 * p.transfer;
      const candidates = range(0, a).filter((x) => a - x - (p.b + x) === p.gap);
      if (candidates.length !== 1) throw Error("Transfer not unique");
      return { value: candidates[0] };
    }
    if (type === "fraction_whole") return { value: p.wholeParts * p.unit };
    if (type === "shopping_change") return { value: p.paid - p.price * p.quantity };
    if (type === "intended_multiplier") {
      const observed = p.original * p.wrong,
        extra = p.original * (p.right - p.wrong),
        candidates = range(2, 9).filter((r) => p.original * r === observed + extra);
      if (candidates.length !== 1) throw Error("Multiplier not unique");
      return { value: candidates[0] };
    }
    if (type === "inequality_count")
      return {
        value: range(1, 9).filter((n) => p.left * n > p.left * (p.lo - 1) + p.lowerSlack && p.right * n < p.right * p.hi + p.upperSlack).length,
      };
    if (type === "three_shared_parts") return { value: p.unit };
    if (type === "equal_perimeter_rectangle_square") return { value: p.side };
    if (type === "two_attribute_matching") {
      const states = matchingStates(p);
      if (states.length !== 1) throw Error("Matching assignment not unique");
      return { Day: ["Monday", "Tuesday", "Wednesday"][states[0].days[2] - 1], Color: states[0].colors[2] };
    }
    if (type === "digit_constraints") {
      const sum = 2 * p.tens + p.gap,
        candidates = range(10, 99).filter((n) => Math.floor(n / 10) + (n % 10) === sum && (n % 10) - Math.floor(n / 10) === p.gap);
      if (candidates.length !== 1) throw Error("Digits not unique");
      return { value: candidates[0] };
    }
    throw Error("Unknown reasoning answer");
  }
  function newBounds(type, p) {
    if (["clock_end", "clock_start"].includes(type))
      return (
        int(p.start, 420, 655) && p.start % 5 === 0 && [15, 20, 25, 30, 40, 45, 50, 60, 75, 90].includes(p.duration) && p.start + p.duration < 1440
      );
    if (type === "clock_meridiem")
      return (
        ["morning", "afternoon", "noon", "midnight"].includes(p.period) &&
        int(
          p.hour,
          p.period === "morning" ? 7 : p.period === "afternoon" ? 1 : 12,
          p.period === "morning" ? 11 : p.period === "afternoon" ? 5 : 12
        ) &&
        int(p.minute, 0, 59)
      );
    if (type === "active_minutes")
      return (
        int(p.start, 480, 715) &&
        p.start % 5 === 0 &&
        int(p.duration, 30, 90) &&
        p.duration % 5 === 0 &&
        int(p.rest, 5, 20) &&
        p.rest % 5 === 0 &&
        p.duration > p.rest
      );
    if (type === "duration_compare")
      return (
        int(p.startA, 420, 655) &&
        p.startA % 5 === 0 &&
        int(p.startB, 720, 955) &&
        p.startB % 5 === 0 &&
        int(p.durationA, 15, 60) &&
        p.durationA % 5 === 0 &&
        int(p.extra, 5, 30) &&
        p.extra % 5 === 0
      );
    if (type === "clock_error")
      return int(p.shown, 540, 835) && p.shown % 5 === 0 && int(p.error, 5, 25) && p.error % 5 === 0 && typeof p.fast === "boolean";
    if (type === "comparison_chain") return int(p.a, 20, 60) && int(p.less, 2, 9) && int(p.more, 2, 9);
    if (type === "group_difference") return int(p.small, 2, 5) && int(p.large, p.small + 2, 9) && int(p.unit, 2, 9);
    if (type === "equalize_transfer") return int(p.b, 10, 35) && int(p.gap, 2, 9) && int(p.transfer, 2, 9);
    if (type === "fraction_whole") return int(p.parts, 2, 7) && int(p.wholeParts, p.parts + 1, 9) && int(p.unit, 2, 9);
    if (type === "shopping_change")
      return int(p.price, 15, 95) && int(p.quantity, 2, 9) && int(p.paid - p.price * p.quantity, 1, 99) && p.paid <= 999;
    if (type === "intended_multiplier") return int(p.original, 2, 9) && int(p.wrong, 2, 7) && int(p.right, p.wrong + 1, 9);
    if (type === "inequality_count")
      return (
        int(p.lo, 2, 6) &&
        int(p.hi, p.lo + 1, 8) &&
        int(p.left, 2, 9) &&
        int(p.right, 2, 9) &&
        p.left !== p.right &&
        int(p.lowerSlack, 0, p.left - 1) &&
        int(p.upperSlack, 1, p.right)
      );
    if (type === "three_shared_parts") return int(p.unit, 2, 9) && int(p.extra, 2, 30);
    if (type === "equal_perimeter_rectangle_square") return int(p.side, 3, 9) && int(p.delta, 1, p.side - 2);
    if (type === "two_attribute_matching")
      return (
        Array.isArray(p.names) &&
        p.names.length === 3 &&
        new Set(p.names).size === 3 &&
        p.names.every((n) => FIRST.includes(n)) &&
        Array.isArray(p.colors) &&
        p.colors.length === 3 &&
        new Set(p.colors).size === 3 &&
        p.colors.every((c) => ["Red", "Blue", "Green"].includes(c)) &&
        typeof p.mirror === "boolean"
      );
    if (type === "digit_constraints") return int(p.tens, 1, 8) && int(p.gap, 1, 9 - p.tens);
    return false;
  }
  function newView(type, p) {
    const scalar = (label, unit) => ({ kind: "integer", fields: [{ key: "value", label, ...(unit ? { unit } : {}) }] }),
      pair = {
        kind: "pair",
        fields: [
          { key: "Hour", label: "Hour" },
          { key: "Minute", label: "Minute" },
        ],
      };
    let prompt,
      visual = null,
      response,
      hint,
      explanation;
    if (type === "clock_end" || type === "clock_start") {
      const end = p.start + p.duration,
        given = type === "clock_end" ? p.start : end;
      prompt =
        type === "clock_end"
          ? `An activity starts at the time on this clock (${given < 720 ? "am" : "pm"}). It lasts ${
              p.duration
            } minutes. What time does it end? Enter the hour and minute.`
          : `An activity ends at the time on this clock (${given < 720 ? "am" : "pm"}). It lasted ${
              p.duration
            } minutes. What time did it start? Enter the hour and minute.`;
      visual = clockVisual(given);
      response = pair;
      hint =
        type === "clock_end" ? "Move forward by the duration. Each hour has 60 minutes." : "Move backward by the duration. Each hour has 60 minutes.";
      explanation =
        type === "clock_end"
          ? `${timeText(p.start)} + ${p.duration} minutes = ${timeText(end)}.`
          : `${timeText(end)} − ${p.duration} minutes = ${timeText(p.start)}.`;
    } else if (type === "clock_meridiem") {
      const suffix = ["morning", "midnight"].includes(p.period) ? "am" : "pm",
        format = (h, m, s) => `${h}:${String(m).padStart(2, "0")} ${s}`,
        options = [
          format(p.hour, p.minute, "am"),
          format(p.hour, p.minute, "pm"),
          format((p.hour % 12) + 1, p.minute, suffix),
          format(p.hour, (p.minute + 5) % 60, suffix),
        ],
        rotate = (p.hour + p.minute) % 4;
      const context = ["noon", "midnight"].includes(p.period)
        ? p.minute === 0
          ? `It is ${p.period}.`
          : `It is less than one hour after ${p.period}.`
        : `It is ${p.period}.`;
      prompt = `${context} Which time matches this clock? Noon uses pm; midnight uses am.`;
      visual = clockVisual((p.hour % 12) * 60 + p.minute);
      response = { kind: "choice", fields: [{ key: "value", label: "Time", options: [...options.slice(rotate), ...options.slice(0, rotate)] }] };
      hint = "Read both hands, then use the stated part of the day.";
      explanation = `The hands show ${p.hour}:${String(p.minute).padStart(2, "0")}. ${context} The time is ${format(p.hour, p.minute, suffix)}.`;
    } else if (type === "active_minutes") {
      const end = p.start + p.duration;
      prompt = `A workshop runs from ${timeText(p.start)} to ${timeText(end)} on the same day. That time includes a ${
        p.rest
      }-minute break. How many minutes are spent working?`;
      response = scalar("Working time", "minutes");
      hint = "Find the entire interval, then remove the break.";
      explanation = `The interval is ${p.duration} minutes. ${p.duration} − ${p.rest} = ${p.duration - p.rest} working minutes.`;
    } else if (type === "duration_compare") {
      prompt = `Activity A runs from ${timeText(p.startA)} to ${timeText(p.startA + p.durationA)}. Activity B runs from ${timeText(
        p.startB
      )} to ${timeText(p.startB + p.durationA + p.extra)} on the same day. How many minutes longer is B?`;
      response = scalar("Longer by", "minutes");
      hint = "Find each duration before comparing them.";
      explanation = `A lasts ${p.durationA} minutes; B lasts ${p.durationA + p.extra} minutes. ${p.durationA + p.extra} − ${p.durationA} = ${
        p.extra
      } minutes.`;
    } else if (type === "clock_error") {
      const actual = p.shown + (p.fast ? -p.error : p.error);
      prompt = `This clock shows ${p.shown < 720 ? "an am" : "a pm"} time. It is ${p.error} minutes ${
        p.fast ? "fast" : "slow"
      }. What is the actual time? Enter the hour and minute.`;
      visual = clockVisual(p.shown);
      response = pair;
      hint = p.fast
        ? "A fast clock is ahead. Move backward to find the actual time."
        : "A slow clock is behind. Move forward to find the actual time.";
      explanation = `Shown: ${timeText(p.shown)}. ${p.fast ? "Subtract" : "Add"} ${p.error} minutes: ${timeText(actual)}.`;
    } else if (type === "comparison_chain") {
      const b = p.a - p.less,
        c = b + p.more;
      prompt = `A box holds ${p.a} red beads. There are ${p.less} fewer blue beads than red beads, and ${p.more} more green beads than blue beads. How many beads are there altogether?`;
      response = scalar("Total", "beads");
      visual = bars([unitRow(`Red total: ${p.a}`, 1, p.less), unitRow("Blue", 1), unitRow("Green", 1, p.more)]);
      hint = "Find blue first, then green. Add all three colors.";
      explanation = `Blue: ${p.a} − ${p.less} = ${b}. Green: ${b} + ${p.more} = ${c}. Total: ${p.a} + ${b} + ${c} = ${p.a + b + c}.`;
    } else if (type === "group_difference") {
      const difference = (p.large - p.small) * p.unit;
      prompt = `Each packet holds the same number of cards. Mia has ${p.small} packets. Leo has ${p.large} packets and ${difference} more cards than Mia. How many cards are in one packet?`;
      visual = bars([unitRow("Mia", p.small), unitRow("Leo", p.large)]);
      response = scalar("One packet", "cards");
      hint = "The extra packets account for the difference in cards.";
      explanation = `Extra packets: ${p.large} − ${p.small} = ${p.large - p.small}. Each packet: ${difference} ÷ ${p.large - p.small} = ${
        p.unit
      } cards.`;
    } else if (type === "equalize_transfer") {
      const a = p.b + p.gap + 2 * p.transfer;
      prompt = `Ava has ${a} cards and Ben has ${p.b}. Ava gives some cards to Ben. Ava then has ${p.gap} more cards than Ben. How many cards did she give him?`;
      response = scalar("Cards given", "cards");
      visual = bars(
        [
          { label: "Ava before", segments: [{ text: String(a), role: "known" }] },
          { label: "Ben before", segments: [{ text: String(p.b), role: "known" }] },
        ],
        `After the transfer, Ava has ${p.gap} more. Not to scale.`
      );
      hint = "Each transferred card reduces their difference by two.";
      explanation = `The original difference is ${a} − ${p.b} = ${a - p.b}. It decreases by ${a - p.b} − ${p.gap} = ${2 * p.transfer}. Cards given: ${
        2 * p.transfer
      } ÷ 2 = ${p.transfer}.`;
    } else if (type === "fraction_whole") {
      prompt = `${p.parts}/${p.wholeParts} of a collection is ${
        p.parts * p.unit
      } cards. The fraction describes equal parts. How many cards are in the whole collection?`;
      visual = bars(
        [{ label: "Whole", segments: Array.from({ length: p.wholeParts }, (_, i) => ({ text: "?", role: i < p.parts ? "known" : "unit" })) }],
        `${p.parts} equal parts together = ${p.parts * p.unit} cards.`
      );
      response = scalar("Whole", "cards");
      hint = "Find one equal part first, then all the parts.";
      explanation = `One part: ${p.parts * p.unit} ÷ ${p.parts} = ${p.unit}. Whole: ${p.wholeParts} × ${p.unit} = ${p.wholeParts * p.unit} cards.`;
    } else if (type === "shopping_change") {
      prompt = `One notebook costs ${p.price}¢. Sam buys ${p.quantity} notebooks and pays ${p.paid}¢. How much change should Sam receive?`;
      response = scalar("Change", "¢");
      hint = "Find the total cost, then subtract it from the amount paid.";
      explanation = `Cost: ${p.price} × ${p.quantity} = ${p.price * p.quantity}¢. Change: ${p.paid} − ${p.price * p.quantity} = ${
        p.paid - p.price * p.quantity
      }¢.`;
    } else if (type === "intended_multiplier") {
      const observed = p.original * p.wrong,
        extra = p.original * (p.right - p.wrong);
      prompt = `A number was multiplied by ${p.wrong}, giving ${observed}. The multiplier should have been another whole number from 2 to 9. The correct product is ${extra} greater. What multiplier was intended?`;
      response = scalar("Multiplier");
      hint = "Find the starting number, then the correct product.";
      explanation = `Starting number: ${observed} ÷ ${p.wrong} = ${p.original}. Correct product: ${observed} + ${extra} = ${
        p.original * p.right
      }. Intended multiplier: ${p.original * p.right} ÷ ${p.original} = ${p.right}.`;
    } else if (type === "inequality_count") {
      const lower = p.left * (p.lo - 1) + p.lowerSlack,
        upper = p.right * p.hi + p.upperSlack,
        candidates = range(1, 9).filter((n) => p.left * n > lower && p.right * n < upper);
      prompt = `Choose a whole number from 1 to 9. Both clues must hold: ${p.left} × □ > ${lower}, and ${p.right} × □ < ${upper}. How many numbers work?`;
      response = scalar("How many");
      hint = "Check the candidates 1 through 9 and keep those satisfying both clues.";
      explanation = `The working numbers are ${candidates.join(", ")}. There are ${candidates.length}.`;
    } else if (type === "three_shared_parts") {
      const total = 3 * p.unit + p.extra;
      prompt = `Ana and Bo have the same number of cards. Cam has ${p.extra} more cards than Ana. Together they have ${total} cards. How many cards does Ana have?`;
      visual = bars([unitRow("Ana", 1), unitRow("Bo", 1), unitRow("Cam", 1, p.extra)]);
      response = scalar("Ana", "cards");
      hint = "Remove Cam's extra cards. The rest makes three equal parts.";
      explanation = `Equal parts total: ${total} − ${p.extra} = ${3 * p.unit}. Ana: ${3 * p.unit} ÷ 3 = ${p.unit} cards.`;
    } else if (type === "equal_perimeter_rectangle_square") {
      const w = p.side - p.delta,
        h = p.side + p.delta;
      prompt = `A rectangle is ${w} cm wide and ${h} cm long. A square has the same perimeter as the rectangle. How long is one side of the square?`;
      response = scalar("Square side", "cm");
      visual = { kind: "rectangle", widthLabel: `${w} cm`, heightLabel: `${h} cm`, notToScale: true };
      hint = "Find the rectangle's perimeter, then share it among four equal sides.";
      explanation = `Perimeter: 2 × (${w} + ${h}) = ${4 * p.side} cm. Square side: ${4 * p.side} ÷ 4 = ${p.side} cm.`;
    } else if (type === "two_attribute_matching") {
      const [a, b, c] = p.names,
        [red, blue] = p.colors,
        days = ["Monday", "Tuesday", "Wednesday"],
        fixedB = days[p.mirror ? 0 : 2],
        fixedBlue = days[p.mirror ? 2 : 0];
      prompt = `${a}, ${b}, and ${c} each read on a different day: Monday, Tuesday, or Wednesday. Each used a different card: Red, Blue, or Green.\n${a} read exactly one day ${
        p.mirror ? "after" : "before"
      } the child with ${red}. ${b} read on ${fixedB}. The ${blue} card was used on ${fixedBlue}. ${c} did not use ${red}.\nOn which day did ${c} read, and which card did ${c} use?`;
      response = {
        kind: "choice",
        fields: [
          { key: "Day", label: "Day", options: days },
          { key: "Color", label: "Card", options: ["Red", "Blue", "Green"] },
        ],
      };
      hint = "Place the fixed day and card, then use the one-day clue. Each day and card is used once.";
      const s = matchingStates(p)[0];
      explanation = p.names.map((name, i) => `${name}: ${days[s.days[i] - 1]}, ${s.colors[i]}`).join(". ") + ".";
    } else if (type === "digit_constraints") {
      const ones = p.tens + p.gap,
        sum = p.tens + ones;
      prompt = `A two-digit number has digits with sum ${sum}. Its ones digit is ${p.gap} greater than its tens digit. What is the number?`;
      response = scalar("Number");
      hint = "List digit pairs with the stated sum, then check their difference.";
      explanation = `Digits ${p.tens} and ${ones} have sum ${sum} and difference ${p.gap}. The number is ${10 * p.tens + ones}.`;
    }
    if (newSection(type) === "narrative") {
      const contexts = {
        comparison_chain:
          "The box contains only these three groups of beads, counted once each. Every bead belongs to exactly one of the three color groups.",
        group_difference:
          "All packets are completely full for both children, and there are no loose cards anywhere. Both children use the same kind of packet.",
        equalize_transfer: "No cards are added or removed during the transfer. The total number of cards stays the same for both children together.",
        fraction_whole:
          "The whole collection is split into equal-sized parts before counting starts at the school activity. Every part has the same number of cards, including the parts outside the stated fraction.",
        shopping_change:
          "Sam is buying useful school supplies for a class project with several classmates at the school shop. All notebooks have exactly the same price, with no discounts, taxes, delivery costs, or other extra charges.",
      };
      const questionAt = prompt.lastIndexOf("How ");
      prompt = prompt.slice(0, questionAt) + contexts[type] + " " + prompt.slice(questionAt);
    }
    return { prompt, visual, response, hint, explanation };
  }
  function verifyNew(q) {
    const errors = [];
    try {
      if (q.section !== newSection(q.typeId) || q.shapeId !== q.typeId || !newBounds(q.typeId, q.params))
        throw Error("Invalid reasoning family bounds");
      const answer = newAnswer(q.typeId, q.params),
        view = newView(q.typeId, q.params);
      if (!same(answer, q.answer)) throw Error("Reasoning answer differs");
      for (const f of view.response.fields)
        if (view.response.kind === "choice" ? !f.options.includes(answer[f.key]) : !int(answer[f.key], 0, 999))
          throw Error("Reasoning answer outside response domain");
      if (
        !same(q.response, view.response) ||
        !same(q.visual, view.visual) ||
        q.prompt !== view.prompt ||
        q.hint !== view.hint ||
        q.explanation !== view.explanation
      )
        throw Error("Reasoning displayed facts differ");
    } catch (e) {
      errors.push(e.message);
    }
    return { ok: !errors.length, errors };
  }
  function makeNew(section, typeId) {
    if (section !== newSection(typeId)) throw Error("Reasoning section mismatch");
    const params = newParams(typeId),
      q = {
        id: questionId(),
        section,
        typeId,
        shapeId: typeId,
        params,
        ...newView(typeId, params),
        answer: newAnswer(typeId, params),
        signature: JSON.stringify([section, typeId, params]),
      };
    const result = verifyNew(q);
    if (!result.ok) throw Error(result.errors.join("; "));
    return q;
  }

  // HM6-v1 extends original rule families; seeded replay is versioned, not eternal.
  const VERSION = "HM6-v6",
    TOPICS = [...DOMAINS, "brain"];
  const EXTRA_MEASURES = ["clock_read", "coin_total", "coin_missing"];
  const EXTRA_GEOMETRY = ["rectangle_area", "inverse_area", "equal_partition", "line_relation", "angle_type", "symmetry"];
  const EXTRA_BRAINS = ["alternating_moves", "two_marker_path"];
  MEASURES.push(...EXTRA_MEASURES);
  GEOMETRY.push(...EXTRA_GEOMETRY);
  MEASURES.push(...NEW_FAMILIES.measurement);
  NARRATIVES.push(...NEW_FAMILIES.narrative);
  EXTRA_BRAINS.push(...NEW_FAMILIES.brain);
  function normalizeSeed(value) {
    const s = String(value ?? "").trim();
    if (!s) return null;
    if (!/^\d{8}$/.test(s)) throw Error("Use a valid YYYYMMDD date");
    const y = +s.slice(0, 4),
      m = +s.slice(4, 6),
      d = +s.slice(6),
      date = new Date(Date.UTC(y, m - 1, d));
    if (y < 1000 || date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) throw Error("Use a valid YYYYMMDD date");
    return s;
  }
  function seededWords(key) {
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) {
      h ^= key.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const hash = () => {
      h += 0x9e3779b9;
      let z = h;
      z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
      z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
      return (z ^ (z >>> 15)) >>> 0;
    };
    let a = hash(),
      b = hash(),
      c = hash(),
      d = hash();
    return () => {
      a >>>= 0;
      b >>>= 0;
      c >>>= 0;
      d >>>= 0;
      let t = (a + b) | 0;
      a = b ^ (b >>> 9);
      b = (c + (c << 3)) | 0;
      c = (c << 21) | (c >>> 11);
      d = (d + 1) | 0;
      t = (t + d) | 0;
      c = (c + t) | 0;
      return t >>> 0;
    };
  }
  function withSeed(key, fn) {
    const previous = rngContext;
    rngContext = seededWords(key);
    try {
      return fn();
    } finally {
      rngContext = previous;
    }
  }
  // A Date selects one versioned problem for each lesson, independently of open order.
  const LESSON_VERSION = "HM6-lessons-v1";
  const lessonFactories = {
    exchange() {
      const hundreds = rand(2, 9);
      if (rand(0, 2) === 0) return { from: hundreds * 100, take: rand(1, 9) };
      const ones = rand(0, 8);
      const from = rand(0, 1) ? hundreds * 100 + ones : rand(1, 4) * 1000 + rand(0, 5) * 10 + ones;
      const take = rand(6, 9) * 10 + rand(ones + 1, 9) + (from < 1000 ? rand(0, hundreds - 1) * 100 : 0);
      return { from, take };
    },
    area: () => ({ rows: rand(11, 19), cols: rand(11, 19) }),
    fractions() {
      const base = pick([2, 3, 4, 5, 6]);
      return { base, shaded: rand(1, base - 1), factor: rand(2, Math.floor(18 / base)) };
    },
    remainder() {
      const capacity = rand(3, 8);
      return { full: rand(9, 18), capacity, left: rand(1, capacity - 1) };
    },
    measure() {
      const start = rand(2, 9);
      return { start, end: start + rand(3, 9), hour: rand(1, 11), before: rand(1, 5) * 5, after: rand(1, 5) * 5 };
    },
    transfer: () => ({ rows: rand(3, 8), cols: rand(11, 29), groups: rand(3, 9), each: rand(11, 29) }),
    tape: () => ({ tiles: pick([12, 16, 18, 20, 24, 28, 30, 32, 36]) }),
    trays: () => ({ reds: rand(2, 4), blues: rand(2, 4), base: rand(5, 17), extra: rand(3, 9) }),
    garden() {
      const half = rand(21, 32),
        gap = rand(4, 8),
        maxShort = Math.floor((half - gap) / 2);
      const edge = maxShort - rand(2, 4);
      return { half, gap, area: edge * (half - edge) + rand(0, 2) };
    },
    decimal(mode = pick(["share", "whole", "measure"])) {
      if (mode === "measure") {
        const part = rand(2, 9) * pick([1, 10]);
        return { mode, total: part * rand(3, 8), part };
      }
      if (mode === "whole") {
        const groups = pick([2, 4, 5]);
        return { mode, total: 100 * (groups * rand(0, 2) + rand(1, groups - 1)), groups };
      }
      const groups = rand(2, 5),
        unit = pick([1, 10]);
      const each = 100 * rand(0, 1) + unit * rand(unit === 1 ? 4 : 1, 9);
      return { mode, total: each * groups, groups };
    },
  };
  function generateLesson(id, { date = null, nonce = null, exclude = [] } = {}) {
    if (!Object.hasOwn(lessonFactories, id)) throw Error("Unknown lesson");
    date = normalizeSeed(date);
    const replay = date || nonce;
    for (let attempt = 0; attempt < (replay ? 1 : 64); attempt++) {
      const token = date || nonce || Array.from(root.crypto.getRandomValues(new Uint32Array(2)), (n) => n.toString(36)).join("-");
      const p = withSeed(`${LESSON_VERSION}|${id}|${date ? "date" : "random"}|${token}`, lessonFactories[id]);
      const visible = id === "decimal" ? [p.mode === "measure" ? "measure" : "share", p.total, p.part ?? p.groups] : p;
      const signature = JSON.stringify(visible);
      if (replay || !exclude.includes(signature)) return { date, nonce: date ? null : token, signature, p };
    }
    throw Error("Could not find a new example");
  }
  function parseDecimal(text) {
    const match = /^(\d+)(?:\.(\d{0,2}))?$|^\.(\d{1,2})$/.exec(String(text ?? "").trim());
    if (!match) return null;
    const value = Number(match[1] ?? 0) * 100 + Number((match[2] ?? match[3] ?? "").padEnd(2, "0"));
    return Number.isSafeInteger(value) ? value : null;
  }
  function formatDecimal(minor) {
    const whole = Math.floor(minor / 100),
      fraction = (minor % 100).toString().padStart(2, "0").replace(/0+$/, "");
    return fraction ? `${whole}.${fraction}` : String(whole);
  }
  function decimalQuotient({ mode, total, part, groups }) {
    return mode === "measure" ? (total / part) * 100 : total / groups;
  }
  function makeDecimalQuestion(p) {
    const { mode, total, part, groups } = p,
      quotient = decimalQuotient(p);
    if (
      !["share", "whole", "measure"].includes(mode) ||
      !int(total, 1, 1600) ||
      !int(quotient, 1, 800) ||
      (mode === "measure" ? !int(part, 2, 90) || total % part : !int(groups, 2, 5) || total % groups || (mode === "whole" && total % 100))
    )
      throw Error("Invalid decimal division");
    const dividend = formatDecimal(total),
      divisor = mode === "measure" ? formatDecimal(part) : groups;
    const check = `${divisor} × ${formatDecimal(quotient)} = ${dividend}`;
    const prompt =
      mode === "measure"
        ? `A ribbon is ${dividend} m long. Each piece is ${divisor} m. How many pieces can you cut?`
        : `Share ${dividend} liters equally among ${divisor} containers. How many liters go in each?`;
    return {
      id: questionId(),
      section: "decimal",
      typeId: "decimal_division",
      shapeId: "decimal_division",
      params: p,
      prompt,
      response: { kind: "decimal", fields: [{ key: "value", label: mode === "measure" ? "Pieces" : "Liters in each", maxDigits: 6 }] },
      visual: null,
      answer: { value: quotient },
      hint:
        mode === "measure" ? "Count equal lengths of the given size." : "Share the whole units, then trade any leftovers into tenths or hundredths.",
      explanation: `${dividend} ÷ ${divisor} = ${formatDecimal(quotient)}. Check: ${check}.`,
      signature: JSON.stringify(["decimal", mode, total, part ?? groups]),
    };
  }
  // Each family has one set of givens, one response contract, and one worked check.
  const problemTask = (prompt, answer, hint, explanation, response, visual = null) => ({ prompt, answer, hint, explanation, response, visual });
  const wholeField = (key, label, unit, maxDigits = 3) => ({ key, label, unit, maxDigits });
  const wholeResponse = (label, unit, maxDigits) => ({ kind: "integer", fields: [wholeField("value", label, unit, maxDigits)] });
  const decimalResponse = (...fields) => ({ kind: "decimal", fields });
  const pairResponse = (first, second) => ({ kind: "pair", fields: [first, second] });
  const choiceResponse = (label, options) => ({ kind: "choice", fields: [{ key: "value", label, options }] });
  const resultValue = (value) => ({ value });
  const shownTable = (caption, headers, rows) => ({ kind: "data_table", caption, headers, rows });
  const expandedFamilies = {
    compensated_difference: [
      "arithmetic",
      () => [rand(80, 850), rand(15, 65), rand(3, 25)],
      (a, b, shift) =>
        problemTask(
          `Fill the box so both differences are equal: ${a} − ${b} = ${a + shift} − □.`,
          resultValue(b + shift),
          "If both numbers move up by the same amount, the gap stays the same.",
          `The first number increased by ${shift}. Increase ${b} by ${shift}, to ${b + shift}. Both differences are ${a - b}.`,
          wholeResponse("Missing number")
        ),
    ],
    compare_product_groups: [
      "arithmetic",
      () => {
        const a = rand(3, 12),
          b = rand(4, 15);
        return rand(0, 3) === 0 ? [a, b, b, a] : [a, b, rand(3, 13), rand(4, 16)];
      },
      (a, b, c, d) =>
        problemTask(
          `A has ${a} rows of ${b}. B has ${c} rows of ${d}. Which array has more tiles?`,
          resultValue(a * b === c * d ? "Same number" : a * b > c * d ? "A" : "B"),
          "Compare the total tiles, or see if one array is a turned copy.",
          `A: ${a} × ${b} = ${a * b}. B: ${c} × ${d} = ${c * d}.`,
          choiceResponse("More tiles", ["A", "Same number", "B"])
        ),
    ],
    four_partial_products: [
      "arithmetic",
      () => [10 * rand(1, 5) + rand(2, 9), 10 * rand(1, 3) + rand(2, 9)],
      (a, b) => {
        const at = a - (a % 10),
          ao = a - at,
          bt = b - (b % 10),
          bo = b - bt;
        return problemTask(
          `Find ${a} × ${b}. Split both numbers into tens and ones to fill the whole rectangle.`,
          resultValue(a * b),
          "Find the product in each of the four boxes. Then add them.",
          `${at * bt} + ${at * bo} + ${ao * bt} + ${ao * bo} = ${a * b}. Check: ${a} × ${bt} + ${a} × ${bo} = ${a * bt} + ${a * bo}.`,
          wholeResponse("Product", undefined, 4),
          shownTable(
            "Tens and ones",
            ["Rows × columns", bt, bo],
            [
              [at, "?", "?"],
              [ao, "?", "?"],
            ]
          )
        );
      },
    ],
    minimum_coin_count: [
      "measurement",
      () => [5 * rand(8, 24)],
      (cents) => {
        const quarters = Math.floor(cents / 25),
          rest = cents % 25,
          dimes = Math.floor(rest / 10),
          nickels = (rest % 10) / 5;
        return problemTask(
          `Use only quarters, dimes and nickels to make ${cents}¢. What is the fewest number of coins?`,
          resultValue(quarters + dimes + nickels),
          "Try a quarter, then see what is left. Quarters are 25¢, dimes are 10¢, and nickels are 5¢.",
          `Use ${quarters} quarters, ${dimes} dimes and ${nickels} nickels. That is ${quarters * 25}¢ + ${dimes * 10}¢ + ${
            nickels * 5
          }¢ = ${cents}¢. Using fewer quarters requires more smaller coins.`,
          wholeResponse("Fewest coins")
        );
      },
    ],
    mixed_length_difference: [
      "measurement",
      () => [rand(2, 7), rand(5, 45), rand(55, 95)],
      (meters, cm, cut) =>
        problemTask(
          `A ribbon is ${meters} m ${cm} cm long. Cut off ${cut} cm. How many centimeters remain?`,
          resultValue(meters * 100 + cm - cut),
          "First write the entire length in centimeters. One meter is 100 centimeters.",
          `${meters} m ${cm} cm = ${meters * 100 + cm} cm. Subtract ${cut} cm to get ${meters * 100 + cm - cut} cm.`,
          wholeResponse("Remaining", "cm")
        ),
    ],
    latest_schedule_start: [
      "measurement",
      () => [rand(9, 11) * 60 + rand(0, 11) * 5, rand(4, 9) * 5, rand(2, 5) * 5, rand(1, 5) * 5],
      (end, travel, setup, breakTime) => {
        const start = end - travel - setup - breakTime,
          result = hourMinute(start);
        return problemTask(
          `A school presentation starts at ${timeText(
            end
          )}. Before it, Sam needs ${travel} minutes to travel, ${setup} minutes to set up, and a ${breakTime}-minute break. What is the latest time Sam can leave? Enter the hour and minute.`,
          result,
          "Add the three durations. Count backward from the presentation time.",
          `Allow ${travel} + ${setup} + ${breakTime} = ${travel + setup + breakTime} minutes. Leaving at ${timeText(
            start
          )} gives exactly that much time.`,
          pairResponse(wholeField("Hour", "Hour"), wholeField("Minute", "Minute"))
        );
      },
    ],
    water_cup_capacity: [
      "measurement",
      () => [rand(1, 2), rand(1, 9) * 100, pick([150, 200, 250, 300])],
      (liters, extra, cup) => {
        const total = 1000 * liters + extra,
          full = Math.floor(total / cup),
          left = total % cup;
        return problemTask(
          `A jug has ${liters} L plus ${extra} mL of water. A cup holds ${cup} mL. How many cups can you fill completely, and how much water is left?`,
          { full, left },
          "Use 1,000 mL for each liter. Then pack the milliliters into full cups.",
          `Start with ${total} mL. ${full} × ${cup} + ${left} = ${total}. The ${left} mL left is less than one cup.`,
          pairResponse(wholeField("full", "Full cups"), wholeField("left", "Water left", "mL"))
        );
      },
    ],
    largest_rectangle_with_border: [
      "geometry",
      () => [rand(9, 24)],
      (half) => {
        const short = Math.floor(half / 2),
          long = half - short;
        return problemTask(
          `Build a rectangle using exactly ${
            2 * half
          } m of fence. Each side is a whole number of meters. What is the greatest possible area? A square is allowed.`,
          resultValue(short * long),
          `The two neighboring sides add to ${half}. Try pairs with that sum.`,
          `Bringing the two sides closer together makes the area larger. The closest pair is ${short} m and ${long} m. ${short} × ${long} = ${
            short * long
          } m².`,
          wholeResponse("Greatest area", "m²")
        );
      },
    ],
    floor_plan_area: [
      "geometry",
      () => {
        const width = rand(7, 14);
        return [width, rand(4, 9), rand(3, width - 2), rand(2, 7)];
      },
      (a, b, c, d) =>
        problemTask(
          "The two rooms share an edge and do not overlap. What is the total floor area?",
          resultValue(a * b + c * d),
          "Find each room’s area. Add the two areas.",
          `Room 1: ${a} × ${b} = ${a * b}. Room 2: ${c} × ${d} = ${c * d}. Together: ${a * b + c * d} m².`,
          wholeResponse("Floor area", "m²"),
          {
            kind: "composite",
            rectangles: [
              { x: 0, y: 0, width: a, height: b, widthLabel: `${a} m`, heightLabel: `${b} m` },
              { x: 0, y: b, width: c, height: d, widthLabel: `${c} m`, heightLabel: `${d} m` },
            ],
          }
        ),
    ],
    full_turn_missing_angle: [
      "geometry",
      () => [rand(5, 15) * 10, rand(5, 15) * 10],
      (a, b) =>
        problemTask(
          `Three angles fit around a point with no gaps or overlaps. Two measure ${a}° and ${b}°. How many degrees is the third?`,
          resultValue(360 - a - b),
          "A full turn around a point is 360 degrees.",
          `${a} + ${b} = ${a + b}. Take that from 360 to get ${360 - a - b}°. Check that all three add to 360°.`,
          wholeResponse("Third angle", "°")
        ),
    ],
    single_tile_frame: [
      "geometry",
      () => [rand(5, 18), rand(5, 19)],
      (a, b) =>
        problemTask(
          `A ${a} by ${b} tile rectangle has a colored frame just one tile wide. The rest is plain. How many tiles are in the frame?`,
          resultValue(a * b - (a - 2) * (b - 2)),
          "Remove one border tile from each end of both dimensions to find the plain rectangle.",
          `All tiles: ${a} × ${b} = ${a * b}. Inside: ${a - 2} × ${b - 2} = ${(a - 2) * (b - 2)}. Subtract to get ${
            a * b - (a - 2) * (b - 2)
          } colored tiles.`,
          wholeResponse("Colored tiles"),
          { kind: "tile_frame", rows: b, cols: a }
        ),
    ],
    leftover_inventory_backwards: [
      "narrative",
      () => [rand(3, 7), rand(6, 13), rand(5, 28), rand(2, 15)],
      (tables, each, late, left) =>
        problemTask(
          `A school fair brings some prizes. At opening, ${tables} tables get ${each} prizes each. Later, the helpers bring ${late} more. After that, ${
            left + late
          } prizes are still in the supply box. How many prizes came to the fair at opening?`,
          resultValue(tables * each + left),
          "Work backward. Take away the late delivery, then put back what went to the tables.",
          `${left + late} − ${late} = ${left} left before the delivery. The tables got ${tables} × ${each} = ${tables * each}. Opening stock: ${
            tables * each
          } + ${left} = ${tables * each + left}.`,
          wholeResponse("Opening prizes")
        ),
    ],
    equal_plan_price: [
      "narrative",
      () => [rand(2, 9), rand(2, 8), rand(1, 5)],
      (perRide, rides, savings) =>
        problemTask(
          `Two bike rental plans are available. Plan A has no starting fee and costs $${perRide + savings} per ride. Plan B charges $${
            savings * rides
          } to sign up, then $${perRide} per ride. How many rides make the plans cost the same?`,
          resultValue(rides),
          "Each Plan B ride saves the same amount. How many of those savings pay the signup fee?",
          `Plan B saves $${savings} per ride. $${savings * rides} ÷ $${savings} = ${rides} rides. Both plans then cost $${
            rides * (perRide + savings)
          }.`,
          wholeResponse("Rides")
        ),
    ],
    fraction_of_remaining_items: [
      "narrative",
      () => [rand(2, 5), rand(2, 5), rand(2, 6)],
      (first, second, k) => {
        const total = first * second * k,
          used = total / first,
          remaining = total - used;
        return problemTask(
          `A library has ${total} craft sheets. It uses 1/${first} of the sheets on Monday, then 1/${second} of what is left on Tuesday. How many sheets are left after Tuesday?`,
          resultValue(remaining - remaining / second),
          "Find Monday’s leftover first. Tuesday’s fraction refers to that smaller pile.",
          `Monday uses ${used}, leaving ${remaining}. Tuesday uses ${remaining} ÷ ${second} = ${remaining / second}. The new leftover is ${
            remaining - remaining / second
          }.`,
          wholeResponse("Sheets left")
        );
      },
    ],
    scale_recipe_batches: [
      "narrative",
      () => [rand(2, 5), rand(2, 5), rand(3, 9), rand(1, 4)],
      (first, second, batches, extra) =>
        problemTask(
          `One trail-mix batch uses ${first} scoops of oats and ${second} scoops of raisins. Nina makes only full batches and uses exactly ${
            first * batches
          } scoops of oats. She has ${second * batches + extra} scoops of raisins. How many scoops of raisins are left?`,
          resultValue(extra),
          "Count the batches using oats. Use the same number of batches for raisins.",
          `${first * batches} ÷ ${first} = ${batches} batches. They use ${batches} × ${second} = ${
            batches * second
          } scoops of raisins, leaving ${extra}.`,
          wholeResponse("Raisin scoops left"),
          shownTable(
            "Trail mix",
            ["Ingredient", "1 batch", "All batches"],
            [
              ["Oats", first, first * batches],
              ["Raisins", second, "?"],
            ]
          )
        ),
    ],
    consecutive_three_total: [
      "brain",
      () => [rand(8, 95)],
      (mid) =>
        problemTask(
          `Three consecutive whole numbers add to ${3 * mid}. What is the smallest number? Consecutive numbers are one apart.`,
          resultValue(mid - 1),
          "The smallest is one below the middle, and the largest is one above it.",
          `Move 1 from the largest to the smallest. All three become equal. ${3 * mid} ÷ 3 = ${mid}, so the smallest is ${mid - 1}.`,
          wholeResponse("Smallest number")
        ),
    ],
    age_difference_invariant: [
      "brain",
      () => {
        const younger = rand(6, 12);
        return [younger, rand(1, 6)];
      },
      (young, years) =>
        problemTask(
          `Ari is ${young} years old. In ${years} years, Bea will be twice as old as Ari. How old is Bea now?`,
          resultValue(2 * young + years),
          "Advance both ages by the same number of years. Then move back to today.",
          `Then Ari is ${young + years}, and Bea is ${2 * (young + years)}. Today Bea is ${2 * (young + years)} − ${years} = ${2 * young + years}.`,
          wholeResponse("Bea’s age now", "years")
        ),
    ],
    two_balance_weights: [
      "brain",
      () => [rand(3, 14), rand(2, 12), rand(2, 4)],
      (cube, ball, n) =>
        problemTask(
          `All cubes have the same weight. All balls have the same weight. Use both scale readings to find one of each.`,
          { cube, ball },
          "Take away the weight that appears on both scales. Then use what is left.",
          `The second scale adds two balls: ${n * cube + 3 * ball} − ${n * cube + ball} = ${
            2 * ball
          }. Each ball is ${ball} g. Then the ${n} cubes weigh ${n * cube} g, or ${cube} g each.`,
          pairResponse(wholeField("cube", "One cube", "g"), wholeField("ball", "One ball", "g")),
          shownTable(
            "Scale readings",
            ["Cubes", "Balls", "Total weight"],
            [
              [n, 1, `${n * cube + ball} g`],
              [n, 3, `${n * cube + 3 * ball} g`],
            ]
          )
        ),
    ],
    decimal_compare_shares: [
      "decimal",
      () => [rand(12, 89), rand(2, 6), rand(0, 8)],
      (each, groups, change) => {
        const other = each + change - 4;
        return problemTask(
          `Share A (${formatDecimal(each * groups)} L) and B (${formatDecimal(
            other * (groups + 1)
          )} L). A is divided among ${groups} cups. B is divided among ${groups + 1} cups. Which plan gives more per cup?`,
          resultValue(each === other ? "Same amount" : each > other ? "A" : "B"),
          "Compare the amount in one cup. The two plans use different numbers of cups.",
          `A gives ${formatDecimal(each)} L per cup. B gives ${formatDecimal(other)} L per cup. Multiplying by each cup count checks both totals.`,
          choiceResponse("More per cup", ["A", "Same amount", "B"])
        );
      },
    ],
    decimal_missing_dividend: [
      "decimal",
      () => [rand(15, 120), rand(3, 9)],
      (each, groups) =>
        problemTask(
          `Fill the box: □ ÷ ${groups} = ${formatDecimal(each)}. What is the starting amount?`,
          resultValue(each * groups),
          "Put the same amount in every group. Add the groups back together.",
          `${groups} × ${formatDecimal(each)} = ${formatDecimal(each * groups)}. Dividing back into the same number of groups gives ${formatDecimal(
            each
          )} in each.`,
          decimalResponse(wholeField("value", "Starting amount", undefined, 6))
        ),
    ],
    decimal_missing_divisor: [
      "decimal",
      () => [rand(18, 89), rand(2, 7)],
      (quotient, divisor) =>
        problemTask(
          `Fill the box: ${formatDecimal(quotient * divisor)} ÷ □ = ${formatDecimal(quotient)}. How many equal groups were made?`,
          resultValue(divisor),
          "Count how many copies of the amount in one group make the starting amount.",
          `${divisor} × ${formatDecimal(quotient)} = ${formatDecimal(quotient * divisor)}. So divide among ${divisor} equal groups.`,
          wholeResponse("Number of groups")
        ),
    ],
    decimal_cut_with_remainder: [
      "decimal",
      () => {
        const piece = rand(12, 76);
        return [piece, rand(2, 9), rand(1, piece - 1)];
      },
      (piece, groups, left) => {
        const total = piece * groups + left;
        return problemTask(
          `A ${formatDecimal(total)} m cord is cut into pieces of ${formatDecimal(
            piece
          )} m. How many complete pieces can you cut, and how much cord is left?`,
          { full: groups * 100, left },
          "Compare the lengths in hundredths of a meter. The leftover must be shorter than one piece.",
          `${groups} × ${formatDecimal(piece)} = ${formatDecimal(groups * piece)} m. Add ${formatDecimal(left)} m of leftover to get ${formatDecimal(
            total
          )} m.`,
          decimalResponse(wholeField("full", "Complete pieces", undefined, 6), wholeField("left", "Cord left", "m", 6))
        );
      },
    ],
  };
  // These stories depend on when a rule applies, what a count includes, or how two quantities differ.
  const contextualFamilies = {
    narrative_breaks_between_batches: [
      "narrative",
      () => {
        const batch = rand(2, 4);
        return [batch * rand(2, 5) + rand(0, batch - 1), batch, rand(2, 5), rand(2, 6)];
      },
      (plants, batch, minutes, rest) => {
        const breaks = Math.floor((plants - 1) / batch);
        const total = plants * minutes + breaks * rest;
        return problemTask(
          `Mina waters ${plants} plants. Each plant takes ${minutes} minutes. After every ${batch} plants, she takes a ${rest}-minute break if she still has plants to water. How many minutes pass from when she starts until she finishes the last plant?`,
          resultValue(total),
          "Mark where a break happens. At each mark, check whether any plants are still left.",
          `Watering takes ${plants} × ${minutes} = ${plants * minutes} minutes. ${
            breaks === 1 ? "There is one break" : `There are ${breaks} breaks`
          } before the last plant is done, for ${breaks * rest} more minutes. Total: ${total} minutes.`,
          wholeResponse("Total time", "min")
        );
      },
    ],
    narrative_both_activities: [
      "narrative",
      () => [rand(3, 9), rand(3, 9), rand(2, 7)],
      (drawOnly, braceletOnly, both) => {
        const total = drawOnly + braceletOnly + both;
        const drew = drawOnly + both;
        const made = braceletOnly + both;
        return problemTask(
          `Every one of the ${total} children drew a picture, made a bracelet, or did both. ${drew} children drew a picture. ${made} children made a bracelet. How many children did both?`,
          resultValue(both),
          "Think about where a child who did both appears when you count the two activities.",
          `${drew} + ${made} = ${drew + made} activity counts. The ${total} children each appear at least once. The extra ${
            drew + made
          } − ${total} = ${both} counts are the children who appear twice.`,
          wholeResponse("Children who did both")
        );
      },
    ],
    narrative_group_must_fit: [
      "narrative",
      () => {
        const capacity = rand(7, 11);
        const inside = rand(3, capacity - 1);
        const space = capacity - inside;
        return [capacity, inside, rand(Math.max(1, space - 2), space + 3), rand(1, inside - 1), rand(2, capacity - 1)];
      },
      (capacity, inside, first, leave, second) => {
        const firstFits = inside + first <= capacity;
        const afterFirst = inside + (firstFits ? first : 0);
        const waiting = afterFirst - leave;
        const secondFits = waiting + second <= capacity;
        const total = waiting + (secondFits ? second : 0);
        return problemTask(
          `A tent can hold up to ${capacity} people. There are ${inside} people inside. If everyone in a group fits, the whole group enters. Otherwise the whole group walks away without entering. A group of ${first} tries to enter. Then ${
            leave === 1 ? "one person leaves" : `${leave} people leave`
          } the tent, and a group of ${second} tries to enter. How many people are inside after the second group tries?`,
          resultValue(total),
          "For each group, count the empty places just before the group tries to enter. A group that cannot fit adds zero people.",
          `The first group ${firstFits ? "fits" : "does not fit"}, so there are ${afterFirst} people inside. After ${
            leave === 1 ? "one person leaves" : `${leave} people leave`
          }, the count is ${waiting}. The second group ${secondFits ? "fits" : "does not fit"}, so the final count is ${total}.`,
          wholeResponse("People inside")
        );
      },
    ],
    narrative_departure_boundary: [
      "narrative",
      () => [rand(9, 33), rand(4, 9), rand(1, 4), rand(0, 4), rand(3, 8), rand(0, 2), rand(0, 2)],
      (start, walk, gap, wait, spacing, missed, rotation) => {
        const time = (m) => `3:${String(m).padStart(2, "0")}`;
        const ready = start + walk;
        const next = ready + wait;
        const departures = [
          [next, next + gap, next + gap + spacing],
          [ready - gap, next, next + spacing],
          [ready - gap - spacing, ready - gap, next],
        ][missed].map(time);
        const choices = [...departures.slice(rotation), ...departures.slice(0, rotation)];
        return problemTask(
          `Lena leaves the library at ${time(start)} p.m. It takes ${walk} minutes to walk to the bus stop. Buses leave at ${departures.join(
            ", "
          )} p.m. She can get on a bus if she reaches the stop before it leaves or right when it leaves. What is the first bus she can take?`,
          resultValue(time(next)),
          "Work out when Lena gets to the stop. Then check the departure times in order.",
          `Lena gets there at ${time(ready)} p.m. ${
            missed ? `The ${departures.slice(0, missed).join(" and ")} ${missed === 1 ? "bus has" : "buses have"} already left. ` : ""
          }She gets there ${wait ? "before" : "right at"} ${time(next)}, so the first bus she can take is the ${time(next)} bus.`,
          choiceResponse("First bus", choices)
        );
      },
    ],
    narrative_tower_clues: [
      "narrative",
      () => [rand(6, 19), rand(2, 5), rand(0, 3)],
      (base, step, rotation) => {
        const heights = range(0, 3).map((index) => base + step * index);
        const listed = [...heights.slice(rotation), ...heights.slice(0, rotation)];
        return problemTask(
          `Four children built one tower each. Their towers are ${listed.join(", ")} cm tall. Each tower has a different height. Maya's tower is ${
            step * 2
          } cm taller than Ben's tower. Ben's tower is taller than Nia's tower. How tall is Omar's tower?`,
          resultValue(heights[2]),
          "Check which heights could be Ben's. There must be a tower below his and another far enough above his.",
          `A tower ${step * 2} cm taller than Ben's is possible only if Ben is at ${heights[0]} or ${
            heights[1]
          } cm. Ben cannot have the shortest tower, so Ben has ${heights[1]} cm, Maya has ${heights[3]} cm, and Nia has ${
            heights[0]
          } cm. Omar has the remaining height, ${heights[2]} cm.`,
          wholeResponse("Omar's tower", "cm")
        );
      },
    ],
    narrative_count_at_opening: [
      "narrative",
      () => {
        const before = rand(4, 10);
        return [before, rand(before + 3, 22), rand(2, 5), rand(2, 6)];
      },
      (before, opening, helpers, each) => {
        const added = helpers * each;
        const total = opening + added;
        return problemTask(
          `Before the library opened, Jo put ${before} books on a cart. At opening time the cart held ${opening} books. Later ${helpers} helpers each put ${each} more books on the cart. No one took any books off. How many books are on the cart now?`,
          resultValue(total),
          "Which count tells you how many books were already on the cart when the library opened? Which books were added after that count?",
          `The count of ${opening} books at opening already includes the earlier ${before}. Only ${helpers} × ${each} = ${added} books are added after that. The cart now has ${total} books.`,
          wholeResponse("Books on the cart")
        );
      },
    ],
    narrative_only_inside_scores: [
      "narrative",
      () => [rand(3, 7), rand(1, 4), rand(1, 4), rand(2, 5)],
      (inside, bounced, missed, points) => {
        const throws = inside + bounced + missed;
        return problemTask(
          `Noah throws ${throws} beanbags at a bucket. ${
            bounced === 1 ? "One lands in the bucket but bounces out" : `${bounced} land in the bucket but bounce out`
          }. ${
            missed === 1 ? "One misses the bucket" : `${missed} miss the bucket`
          }. The rest stay in the bucket. Only beanbags that stay in the bucket earn points, at ${points} points each. How many points does Noah earn?`,
          resultValue(inside * points),
          "Sort the beanbags into ones that score and ones that do not. Check the rule for the bags that bounce out.",
          `${throws} − ${bounced} − ${missed} = ${inside} beanbags stay inside. Each earns ${points} points, so Noah earns ${inside} × ${points} = ${
            inside * points
          } points.`,
          wholeResponse("Points")
        );
      },
    ],
    narrative_joiners_second_round: [
      "narrative",
      () => [rand(3, 8), rand(2, 4), rand(1, 4), rand(1, 3)],
      (first, eachFirst, joined, eachSecond) => {
        const firstCount = first * eachFirst;
        const secondCount = (first + joined) * eachSecond;
        return problemTask(
          `In round one, ${first} children each make ${eachFirst} paper flowers for a display. Then ${
            joined === 1 ? "one more child joins" : `${joined} more children join`
          } the group. In the next round, everyone in the group makes ${
            eachSecond === 1 ? "one flower" : `${eachSecond} flowers`
          }. How many flowers did the children make in the two rounds?`,
          resultValue(firstCount + secondCount),
          "Count how many children are there in each round. The children who join only take part in the second round.",
          `In round one, ${first} × ${eachFirst} = ${firstCount} flowers. In round two, ${
            first + joined
          } children make ${secondCount} flowers. In all, they make ${firstCount + secondCount} flowers.`,
          wholeResponse("Flowers in all")
        );
      },
    ],
    narrative_coins_and_value: [
      "narrative",
      () => {
        const dimes = rand(3, 5);
        const nickels = rand(1, 2);
        const pennies = rand(7, 9);
        const quarters = rand(1, 2);
        return [dimes, nickels, pennies, quarters, rand(0, 1), rand(0, 1)];
      },
      (dimes, nickels, pennies, quarters, swap, reverse) => {
        const [first, second] = swap ? ["Leo", "Ada"] : ["Ada", "Leo"];
        const firstCount = dimes + nickels;
        const secondCount = quarters + pennies;
        const firstValue = 10 * dimes + 5 * nickels;
        const secondValue = 25 * quarters + pennies;
        const coinWinner = firstCount > secondCount ? first : second;
        const valueWinner = firstValue > secondValue ? first : second;
        const label = (coins, money) => `More coins: ${coins}. More money: ${money}.`;
        const facts = [
          `${first} has ${dimes} dimes and ${nickels} ${nickels === 1 ? "nickel" : "nickels"}.`,
          `${second} has ${quarters} ${quarters === 1 ? "quarter" : "quarters"} and ${pennies} pennies.`,
        ];
        if (reverse) facts.reverse();
        return problemTask(
          `${facts.join(" ")} A dime is worth 10¢, a nickel 5¢, a quarter 25¢, and a penny 1¢. Who has more coins? Who has more money?`,
          resultValue(label(coinWinner, valueWinner)),
          "Count the coins first. Then make a separate count of how many cents the coins are worth.",
          `${first} has ${firstCount} coins worth ${firstValue}¢. ${second} has ${secondCount} coins worth ${secondValue}¢. ${coinWinner} has more coins, and ${valueWinner} has more money.`,
          choiceResponse("More coins and more money", [label("Ada", "Ada"), label("Ada", "Leo"), label("Leo", "Ada"), label("Leo", "Leo")])
        );
      },
    ],
    narrative_pass_included_rides: [
      "narrative",
      () => {
        const perRide = rand(3, 6);
        const included = rand(2, 4);
        return [perRide, included, rand(perRide * included - 4, perRide * included + 5), rand(2, 5), rand(1, included + 5)];
      },
      (perRide, included, pass, extra, rides) => {
        const over = Math.max(0, rides - included);
        const a = rides * perRide;
        const b = pass + over * extra;
        return problemTask(
          `At a bike shop, Plan A charges $${perRide} for each ride with no starting fee. Plan B charges $${pass} for a pass that includes the first ${included} rides. After that, each extra ride costs $${extra}. For ${rides} ${
            rides === 1 ? "ride" : "rides"
          }, which plan costs less in total, or do they cost the same?`,
          resultValue(a === b ? "Same total" : a < b ? "Plan A" : "Plan B"),
          "For Plan B, check how many of the rides are already covered by the pass.",
          `Plan A costs ${rides} × $${perRide} = $${a}. ${
            over === 0 ? "The pass covers every ride." : over === 1 ? "One ride costs extra." : `${over} rides cost extra.`
          } Plan B costs $${pass} + $${over * extra} = $${b}. ${a === b ? "The plans cost the same." : `${a < b ? "Plan A" : "Plan B"} costs less.`}`,
          choiceResponse("Less expensive plan", ["Plan A", "Same total", "Plan B"])
        );
      },
    ],
  };
  const challengeAuditPatterns = [
    ["+", "−", "×", "+"],
    ["−", "+", "×", "−"],
    ["×", "−", "+", "−"],
    ["+", "−", "×", "+", "−"],
    ["−", "+", "−", "×", "+"],
    ["+", "×", "−", "−", "+"],
    ["−", "+", "×", "−", "+", "−"],
    ["+", "−", "+", "×", "−", "+"],
    ["×", "−", "+", "−", "+", "−"],
  ];
  const challengeAuditDrifts = [-100, -90, -20, -9, 9, 10, 20, 90, 100];
  const challengeFamilies = {
    challenge_findfix_chain: [
      "findfix",
      () => {
        const pattern = rand(0, challengeAuditPatterns.length - 1);
        return [
          rand(2100, 2890),
          pattern,
          rand(1, challengeAuditPatterns[pattern].length - 2),
          rand(0, challengeAuditDrifts.length - 1),
          ...Array.from({ length: 6 }, () => rand(235, 849)),
        ];
      },
      (start, pattern, error, drift, first, second, third, fourth, fifth, sixth) => {
        const operations = challengeAuditPatterns[pattern];
        const delta = challengeAuditDrifts[drift];
        if (!operations || !int(start, 2100, 2890) || !int(error, 1, operations.length - 2) || !delta) throw Error("Invalid worked-chain settings");
        const inputs = [first, second, third, fourth, fifth, sixth];
        if (!inputs.every((n) => int(n, 235, 849))) throw Error("Invalid worked-chain operands");
        const steps = operations.map((op, i) => [op, op === "×" ? 2 + (inputs[i] % 4) : inputs[i]]);
        const trace = (corrupt) => {
          let value = start;
          return steps.map(([op, b], i) => {
            const a = value;
            value = arithmeticValue(a, op, b) + (corrupt && i === error ? delta : 0);
            return { a, op, b, value };
          });
        };
        const lines = trace(true),
          clean = trace(false);
        if (!validLines(lines, 99999) || !validLines(clean, 99999)) throw Error("Worked chain outside question range");
        const wrong = lines.flatMap((row, i) => (arithmeticValue(row.a, row.op, row.b) === row.value ? [] : [i]));
        if (wrong.length !== 1 || wrong[0] !== error) throw Error("A worked chain must have exactly one first error");
        const final = clean.at(-1).value;
        let recovered = final;
        const backward = [...steps].reverse().map(([op, b]) => {
          const inverse = { "+": "−", "−": "+", "×": "÷" }[op];
          recovered = arithmeticValue(recovered, inverse, b);
          return recovered;
        });
        if (recovered !== start) throw Error("Backward check must recover the start");
        return problemTask(
          `Start at ${start}. Follow the operations in order. Tap the first wrong line, fix its result, then find the corrected final total.`,
          { Line: error + 1, Fix: clean[error].value, Final: final },
          "Check each line using its printed starting number. After you find the first wrong result, carry the corrected number through every remaining operation.",
          clean.map((row, i) => `${i + 1}. ${lineText(row)}`).join("\n") +
            `\nCheck backward by undoing each operation from the end: ${[final, ...backward].join(" → ")}. This returns to ${start}.`,
          {
            kind: "pair",
            fields: [
              wholeField("Line", "First wrong line", undefined, 1),
              wholeField("Fix", "Corrected line result", undefined, 5),
              wholeField("Final", "Corrected final total", undefined, 5),
            ],
          },
          { kind: "worked_solution", lines }
        );
      },
    ],
    challenge_addsub_linked_equations: [
      "addsub",
      () => [rand(1130, 2590), rand(1250, 2486), rand(1040, 1675), rand(1030, 1950)],
      (a, x, y, z) => {
        const total = a + x;
        const b = a + z + y;
        return problemTask(
          `Find A and B. Use the value of A from the first equation in the second.\nA + ${x} = ${total}\nB − ${y} = A + ${z}`,
          { A: a, B: b },
          `Undo the addition of ${x} first. Then find the value on the right side of the second equation.`,
          `${total} − ${x} = ${a}. Then ${a} + ${z} = ${a + z}, so ${
            a + z
          } + ${y} = ${b}. Check in the other direction: ${a} + ${x} = ${total}, and ${b} − ${y} = ${a} + ${z} = ${a + z}.`,
          pairResponse(wholeField("A", "A", undefined, 4), wholeField("B", "B", undefined, 4))
        );
      },
    ],
    challenge_addsub_reverse_chain: [
      "addsub",
      () => [rand(1725, 2985), rand(1120, 2165), rand(1040, 1675), rand(970, 1530)],
      (start, plus, minus, last) => {
        const middle = start + plus - minus;
        const total = middle + last;
        return problemTask(
          `Find two missing numbers. Start at A. Add ${plus}, then subtract ${minus} to reach B. Next add ${last} to B to reach ${total}. What are A and B?`,
          { A: start, B: middle },
          "Work from the end toward the start. Undo the last addition to find B, then undo the first two changes in reverse order.",
          `${total} − ${last} = ${middle} for B. Undo subtracting ${minus}, then undo adding ${plus}: ${middle} + ${minus} − ${plus} = ${start} for A. Forward check: ${start} + ${plus} − ${minus} = ${middle}; ${middle} + ${last} = ${total}.`,
          pairResponse(wholeField("A", "Starting number A", undefined, 4), wholeField("B", "Middle number B", undefined, 4))
        );
      },
    ],
    challenge_addsub_three_families: [
      "addsub",
      () => [rand(1210, 2480), rand(2080, 2980), rand(1120, 2050), rand(820, 1275)],
      (a, b, remaining, change) => {
        const total = a + remaining;
        const sum = a + b;
        const c = b - change;
        return problemTask(
          `Find A, B and C. Each blank keeps the same value wherever its letter appears.\n${total} − A = ${remaining}\nA + B = ${sum}\nC + ${change} = B`,
          { A: a, B: b, C: c },
          "Use the equation with only one unknown first. Carry that value into the next fact family.",
          `${total} − ${remaining} = ${a} for A. ${sum} − ${a} = ${b} for B. ${b} − ${change} = ${c} for C. Check with the linked facts: ${a} + ${remaining} = ${total}, ${a} + ${b} = ${sum}, and ${c} + ${change} = ${b}.`,
          { kind: "pair", fields: [wholeField("A", "A", undefined, 4), wholeField("B", "B", undefined, 4), wholeField("C", "C", undefined, 4)] }
        );
      },
    ],
    challenge_arithmetic_products: [
      "arithmetic",
      () => [rand(38, 64), rand(24, 47), rand(14, 23), rand(24, 36), rand(27, 79)],
      (a, b, c, d, extra) => {
        const left = a * b;
        const right = c * d + extra;
        const total = left - right;
        return problemTask(
          `Solve ${a} × ${b} − (${c} × ${d} + ${extra}). Find the value inside the parentheses, then the whole expression.`,
          { inside: right, final: total },
          "Complete the parentheses first, doing their multiplication before their addition. Then subtract the whole group from the other product.",
          `${c} × ${d} = ${
            c * d
          }; adding ${extra} gives ${right}. ${a} × ${b} = ${left}. ${left} − ${right} = ${total}. Check: ${total} + ${right} = ${left}.`,
          pairResponse(wholeField("inside", "Inside parentheses", undefined, 4), wholeField("final", "Final difference", undefined, 4))
        );
      },
    ],
    challenge_arithmetic_reverse_total: [
      "arithmetic",
      () => [rand(19, 47), rand(4, 9), rand(34, 145), rand(17, 72)],
      (start, factor, extra, loss) => {
        const product = start * factor;
        const total = product + extra - loss;
        return problemTask(
          `Fill both blanks.\nA × ${factor} = B\nB + ${extra} − ${loss} = ${total}`,
          { A: start, B: product },
          "Begin with the final total. Undo the subtraction and addition before undoing the multiplication.",
          `${total} + ${loss} − ${extra} = ${product} for B. Then ${product} ÷ ${factor} = ${start} for A. Check forward: ${start} × ${factor} + ${extra} − ${loss} = ${total}.`,
          pairResponse(wholeField("A", "A"), wholeField("B", "B"))
        );
      },
    ],
    challenge_arithmetic_exact_quotient: [
      "arithmetic",
      () => [rand(28, 88), rand(3, 9), rand(11, 87), rand(12, 44), rand(2, 6)],
      (quotient, divisor, extra, a, b) => {
        const before = quotient * divisor + extra;
        const total = quotient + a * b;
        return problemTask(
          `Solve (${before} − ${extra}) ÷ ${divisor} + (${a} × ${b}). Find the quotient and the final total.`,
          { quotient, final: total },
          "Do the work inside each pair of parentheses, then divide and add.",
          `${before} − ${extra} = ${quotient * divisor}. The quotient is ${quotient}, because ${quotient} × ${divisor} = ${
            quotient * divisor
          }. The other part is ${a * b}. Add ${quotient} + ${a * b} to get ${total}.`,
          pairResponse(wholeField("quotient", "Quotient"), wholeField("final", "Final total"))
        );
      },
    ],
    challenge_arithmetic_adjusted_product: [
      "arithmetic",
      () => [rand(3, 8), rand(3, 8), rand(16, 29), rand(2, 10), rand(12, 30)],
      (unit, groups, each, removed, extra) => {
        const size = unit * groups;
        const take = unit * removed;
        const quotient = groups * each - removed;
        const total = quotient - extra;
        return problemTask(
          `Solve (${size} × ${each} − ${take}) ÷ ${unit} − ${extra}. Find the quotient before the last subtraction and the final result.`,
          { quotient, final: total },
          "Keep the product and the first subtraction inside the same parentheses. Divide their whole result before subtracting again.",
          `${size} × ${each} − ${take} = ${
            quotient * unit
          }. Divide by ${unit} to get ${quotient}, then subtract ${extra} to get ${total}. Check the quotient: ${quotient} × ${unit} = ${
            quotient * unit
          }.`,
          pairResponse(wholeField("quotient", "Quotient"), wholeField("final", "Final result"))
        );
      },
    ],
    challenge_counting_zeros: [
      "arithmetic",
      () => {
        const thousands = rand(0, 1) === 0 ? rand(2, 9) : rand(10, 98);
        const kind = rand(0, 3);
        const ones = kind === 0 ? 0 : kind === 2 ? rand(0, 9) : rand(1, 9);
        const bands = [
          [1, 9],
          [10, 29],
          [30, 59],
          [60, 99],
        ];
        const [low, high] = bands[kind];
        return [thousands, ones, rand(low, high)];
      },
      (thousands, ones, take) => {
        if (!int(thousands, 2, 98) || !int(ones, 0, 9) || !int(take, 1, 99) || take <= ones) throw Error("Counting Sense must cross zeros");
        const base = thousands * 1000 + ones;
        const work = (take < 10 ? 1000 : 100) + ones;
        const keep = base - work;
        const trade = take < 10 ? 990 : 0;
        const remaining = work - take;
        const total = keep + remaining;
        return problemTask(
          `${base} − ${take} = ?`,
          resultValue(total),
          `Keep ${keep}. Regroup ${work}, then subtract ${take} from that part.`,
          `${base} = ${keep} + ${work}. ${work} − ${take} = ${remaining}; adding the kept part gives ${total}. Check by addition: ${total} + ${take} = ${base}.`,
          wholeResponse("Your answer", undefined, 5),
          { kind: "large_split", base, take, keep, work, trade }
        );
      },
    ],
  };
  // The active curriculum declares shape, level, teaching source and prerequisites independently of display wording.
  const teaching = (section, level, title, source, sample, solve, requiredSkills = []) => ({
    section,
    level,
    title,
    source,
    sample,
    solve,
    requiredSkills,
  });
  const cityTime = (minutes) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
  const compare = (a, b, labels) => (a > b ? labels[0] : b > a ? labels[1] : "Same");
  const twoWhole = (a, b, labelA, labelB, unitA, unitB, digits = 4) =>
    pairResponse(wholeField(a, labelA, unitA, digits), wholeField(b, labelB, unitB, digits));
  function auditWithPropagation(start, steps, at, shift) {
    const run = (broken) => {
      let value = start;
      return steps.map(([op, b], i) => {
        const a = value;
        value = arithmeticValue(a, op, b) + (broken && i === at ? shift : 0);
        return { a, op, b, value };
      });
    };
    const lines = run(true),
      fixed = run(false);
    if (!validLines(lines, 99999) || !validLines(fixed, 99999)) throw Error("Audit sequence outside range");
    const localErrors = lines.flatMap((row, i) => (arithmeticValue(row.a, row.op, row.b) !== row.value ? [i] : []));
    if (localErrors.length !== 1 || localErrors[0] !== at) throw Error("Audit requires one local error");
    const corrected = fixed.at(-1).value;
    const multiplier = steps.slice(at + 1).reduce((scale, [op, b]) => (op === "×" ? scale * b : scale), 1);
    const propagated = shift * multiplier;
    if (corrected + propagated !== lines.at(-1).value) throw Error("Independent propagation check failed");
    const remove = propagated > 0 ? "subtract" : "add";
    return problemTask(
      `Start at ${start}. Tap the first wrong line. Fix it and find the corrected final total.`,
      { Line: at + 1, Fix: fixed[at].value, Final: corrected },
      "Check each printed calculation in order. When you fix the first error, carry the new result forward.",
      fixed.map((row, i) => `${i + 1}. ${lineText(row)}`).join("\n") +
        `\nCheck the difference: the wrong line is ${Math.abs(shift)} ${
          shift > 0 ? "too high" : "too low"
        }. Later additions and subtractions preserve that difference${
          multiplier > 1 ? `, and multiplication scales it to ${Math.abs(propagated)}` : ""
        }. To fix the printed total ${lines.at(-1).value}, ${remove} ${Math.abs(propagated)}: ${corrected}.`,
      {
        kind: "pair",
        fields: [
          wholeField("Line", "First wrong line", undefined, 1),
          wholeField("Fix", "Corrected line result", undefined, 5),
          wholeField("Final", "Corrected final total", undefined, 5),
        ],
      },
      { kind: "worked_solution", lines }
    );
  }
  const adaptiveFamilies = {
    adaptive_arithmetic_near_ten: teaching(
      "arithmetic",
      "practice",
      "Multiply near a ten",
      "math-for-love",
      () => [rand(2, 5), rand(1, 3), rand(4, 8), rand(13, 39)],
      (tens, below, groups, extra) => {
        const round = tens * 10,
          each = round - below,
          product = each * groups,
          total = product + extra;
        return problemTask(
          `Find ${each} × ${groups}, then add ${extra}. Give the product and the final total.`,
          { product, total },
          `Start with ${round} × ${groups}. Remove the extra amount from each group.`,
          `${round} × ${groups} = ${round * groups}. Take away ${below} × ${groups} = ${
            below * groups
          } to get ${product}. Then ${product} + ${extra} = ${total}.`,
          twoWhole("product", "total", "Product", "Final total")
        );
      }
    ),
    adaptive_arithmetic_combined_packages: teaching(
      "arithmetic",
      "practice",
      "Compare two multi-step totals",
      "nrich",
      () => [rand(14, 25), rand(3, 6), rand(13, 22), rand(21, 33), rand(2, 4)],
      (a, b, lost, c, d) => {
        const x = a * b - lost,
          y = c * d;
        return problemTask(
          `Compare A and B.\nA = ${a} × ${b} − ${lost}\nB = ${c} × ${d}\nHow far apart are the two results?`,
          resultValue(Math.abs(x - y)),
          "Find both results. Subtract the smaller from the larger.",
          `A is ${x}. B is ${y}. Their difference is ${Math.max(x, y)} − ${Math.min(x, y)} = ${Math.abs(x - y)}.`,
          wholeResponse("Difference")
        );
      }
    ),
    adaptive_arithmetic_nested: teaching(
      "arithmetic",
      "challenge",
      "Track an inner subtotal and an outer adjustment",
      "hwangso",
      () => [rand(34, 56), rand(6, 9), rand(19, 29), rand(3, 5), rand(14, 35), rand(2, 4)],
      (a, b, c, d, extra, scale) => {
        const inner = c * d + extra,
          difference = a * b - inner,
          total = difference * scale;
        return problemTask(
          `Solve [${a} × ${b} − (${c} × ${d} + ${extra})] × ${scale}. Give the value inside the square brackets and the final product.`,
          { difference, total },
          "Do the parentheses first, then finish the square brackets. Multiply by the outside number last.",
          `The parentheses give ${inner}. ${a * b} − ${inner} = ${difference}. Multiply the bracket value by ${scale} to get ${total}.`,
          twoWhole("difference", "total", "Square brackets", "Final product")
        );
      }
    ),
    adaptive_arithmetic_equal_shares: teaching(
      "arithmetic",
      "both",
      "Adjust a total then share equally",
      "im",
      () => [rand(12, 33), rand(4, 8), rand(13, 27), rand(2, 5)],
      (each, groups, extra, deduct) => {
        const start = each * groups + extra,
          after = each - deduct;
        return problemTask(
          `There are ${start} tiles. Set aside ${extra}. Share the rest among ${groups} trays. Then take away ${deduct} tiles from each tray. How many tiles remain on one tray?`,
          resultValue(after),
          "Set aside the extra pieces before sharing. Subtract from one tray after finding its share.",
          `${start} − ${extra} = ${each * groups}. ${each * groups} ÷ ${groups} = ${each} on each tray. ${each} − ${deduct} = ${after}.`,
          wholeResponse("Tiles on one tray")
        );
      },
      ["division"]
    ),
    adaptive_addsub_linked_parts: teaching(
      "addsub",
      "practice",
      "Connect two addition–subtraction families",
      "im",
      () => [rand(185, 459), rand(176, 390), rand(132, 347)],
      (a, x, y) => {
        const sum = a + x,
          b = sum - y;
        return problemTask(
          `Find A and B.\nA + ${x} = ${sum}\n${sum} − B = ${y}`,
          { A: a, B: b },
          "The two equations share a total. Find each missing part from its known part.",
          `${sum} − ${x} = ${a}, so A is ${a}. ${sum} − ${y} = ${b}, so B is ${b}. Check: ${a} + ${x} = ${sum} and ${b} + ${y} = ${sum}.`,
          twoWhole("A", "B", "A", "B")
        );
      }
    ),
    adaptive_addsub_same_compensation: teaching(
      "addsub",
      "practice",
      "Keep a sum constant while moving an amount",
      "open-middle",
      () => [rand(286, 638), rand(189, 359), rand(23, 108)],
      (a, b, move) => {
        const left = a + move,
          right = b - move,
          total = a + b;
        return problemTask(
          `Fill in B and T.\n${a} + ${b} = T\n${left} + B = T\nThe total T stays the same.`,
          { B: right, T: total },
          "The first addend increased. The second addend must change by the same amount in the other direction.",
          `${left} − ${a} = ${move}. Subtract ${move} from ${b} to get ${right}. Either pair adds to ${total}.`,
          twoWhole("B", "T", "B", "Total T")
        );
      }
    ),
    adaptive_addsub_linked_differences: teaching(
      "addsub",
      "challenge",
      "Derive linked differences from two known totals",
      "open-middle",
      () => [rand(1250, 2350), rand(1175, 2160), rand(1020, 1805), rand(215, 685)],
      (a, b, c, shift) => {
        const left = a + b,
          right = b + c,
          adjusted = right - shift;
        return problemTask(
          `Find B and C.\n${a} + B = ${left}\nB + C − ${shift} = ${adjusted}`,
          { B: b, C: c },
          "Solve the equation with one blank first. Then restore the amount that was taken from the second total.",
          `${left} − ${a} = ${b}. ${adjusted} + ${shift} = ${right}, and ${right} − ${b} = ${c}. Check ${b} + ${c} − ${shift} = ${adjusted}.`,
          twoWhole("B", "C", "B", "C")
        );
      }
    ),
    adaptive_addsub_diff_of_sums: teaching(
      "addsub",
      "challenge",
      "Compare two totals after a transfer",
      "nrich",
      () => [rand(1335, 2310), rand(1165, 1760), rand(1220, 2130), rand(1150, 2360), rand(225, 575)],
      (a, b, c, d, move) => {
        const from = a + b - move,
          to = c + d + move;
        return problemTask(
          `Two totals are ${a} + ${b} and ${c} + ${d}. Move ${move} from the first total to the second. Find the first new total and the difference between the two new totals.`,
          { first: from, difference: Math.abs(from - to) },
          "Subtract the transfer from one total and add it to the other before comparing them.",
          `The first becomes ${from}. The second becomes ${to}. They differ by ${Math.abs(from - to)}. Check that their combined total stays ${
            a + b + c + d
          }.`,
          twoWhole("first", "difference", "First new total", "Difference")
        );
      }
    ),
    adaptive_findfix_running_practice: teaching(
      "findfix",
      "practice",
      "Find a local error and trace the repair",
      "im",
      () => [rand(135, 268), rand(76, 148), rand(38, 82), rand(2, 4), rand(25, 83), rand(1, 2), rand(0, 1)],
      (start, a, b, k, c, at, d) =>
        auditWithPropagation(
          start,
          [
            ["+", a],
            ["−", b],
            ["×", k],
            ["+", c],
          ],
          at,
          d === 0 ? -9 : 10
        )
    ),
    adaptive_findfix_running_challenge: teaching(
      "findfix",
      "challenge",
      "Track the first error through six mixed steps",
      "hwangso",
      () => [rand(1150, 2340), rand(520, 974), rand(297, 539), rand(2, 4), rand(148, 497), rand(125, 278), rand(63, 137), rand(1, 4), rand(0, 2)],
      (start, a, b, k, c, d, e, at, drift) =>
        auditWithPropagation(
          start,
          [
            ["+", a],
            ["−", b],
            ["×", k],
            ["−", c],
            ["+", d],
            ["−", e],
          ],
          at,
          [-100, -20, 90][drift]
        )
    ),
    adaptive_findfix_place_value: teaching(
      "findfix",
      "both",
      "Audit the tens and ones in a product",
      "im",
      () => [rand(2, 6), rand(3, 9), rand(3, 8), rand(0, 1), rand(12, 24)],
      (tens, ones, k, variant, extra) => {
        const a = tens * 10,
          x = a * k,
          y = ones * k,
          total = x + y + extra;
        const error = variant === 0 ? 0 : 1,
          wrong = (error === 0 ? x : y) + k;
        const u = error === 0 ? wrong : x,
          v = error === 1 ? wrong : y;
        const numbers = [
          { a, op: "×", b: k, value: u },
          { a: ones, op: "×", b: k, value: v },
          { a: u, op: "+", b: v, value: u + v },
          { a: u + v, op: "+", b: extra, value: u + v + extra },
        ];
        return problemTask(
          `The work splits ${
            a + ones
          } into ${a} and ${ones}. It adds ${extra} to the product. Tap the first wrong line, fix it, and give the corrected final total.`,
          { Line: error + 1, Fix: error === 0 ? x : y, Final: total },
          "Check each smaller product. Combine the tens and ones before adding the extra amount.",
          `${a} × ${k} = ${x}. ${ones} × ${k} = ${y}. Together they make ${
            x + y
          }. Add ${extra} to get ${total}. Check: the fixed total is ${k} less than the printed ${u + v + extra}.`,
          {
            kind: "pair",
            fields: [
              wholeField("Line", "First wrong line", undefined, 1),
              wholeField("Fix", "Corrected line result", undefined, 4),
              wholeField("Final", "Corrected final total", undefined, 4),
            ],
          },
          { kind: "worked_solution", lines: numbers }
        );
      }
    ),
    adaptive_findfix_exact_sharing: teaching(
      "findfix",
      "both",
      "Check a quotient and carry the correction forward",
      "im",
      () => [rand(3, 8), rand(3, 9), rand(2, 8), rand(4, 8), rand(2, 9)],
      (quotient, divisor, join, multiplier, remove) =>
        auditWithPropagation(
          quotient * divisor - join,
          [
            ["+", join],
            ["÷", divisor],
            ["×", multiplier],
            ["−", remove],
          ],
          1,
          1
        ),
      ["division"]
    ),
    adaptive_measurement_timeline: teaching(
      "measurement",
      "practice",
      "Combine elapsed times across an hour",
      "mlc",
      () => [rand(8, 11) * 60 + rand(42, 57), rand(14, 23), rand(5, 12), rand(11, 27)],
      (start, first, breakTime, last) => {
        const elapsed = first + breakTime + last,
          end = start + elapsed;
        return problemTask(
          `A workshop starts at ${cityTime(
            start
          )}. It has ${first} minutes of building, a ${breakTime}-minute break, then ${last} minutes of testing. How many minutes pass by the end, including the break?`,
          resultValue(elapsed),
          "Count both activities and the break as part of elapsed time.",
          `${first} + ${breakTime} + ${last} = ${elapsed} minutes. From ${cityTime(start)}, the end time is ${cityTime(end)}.`,
          wholeResponse("Elapsed time", "min")
        );
      }
    ),
    adaptive_measurement_gap: teaching(
      "measurement",
      "practice",
      "Find a missing length on a ruler",
      "mlc",
      () => [rand(3, 12), rand(10, 21), rand(15, 22), rand(23, 39)],
      (start, a, gap, b) => {
        const firstEnd = start + a,
          secondStart = firstEnd + gap,
          end = secondStart + b;
        return problemTask(
          `One ribbon runs from the ${start} cm mark to the ${firstEnd} cm mark. A second ribbon runs from ${secondStart} cm to ${end} cm. Find the length of the gap, then the total length of ribbon.`,
          { gap, total: a + b },
          "Subtract the near edges for the gap. The total ribbon length leaves the gap out.",
          `${secondStart} − ${firstEnd} = ${gap} cm. The ribbons measure ${a} cm and ${b} cm. Their total is ${a + b} cm.`,
          twoWhole("gap", "total", "Gap", "Ribbon total", "cm", "cm")
        );
      }
    ),
    adaptive_measurement_coin_spend: teaching(
      "measurement",
      "practice",
      "Count coins then compare change",
      "mlc",
      () => [rand(3, 6), rand(4, 7), rand(2, 7), rand(24, 49), rand(12, 23)],
      (quarters, dimes, nickels, first, second) => {
        const total = 25 * quarters + 10 * dimes + 5 * nickels,
          left = total - first - second;
        return problemTask(
          `You have ${quarters} quarters, ${dimes} dimes and ${nickels} nickels. You spend ${first}¢, then ${second}¢. How many cents did you have first, and how many are left?`,
          { total, left },
          "Find the coin value first. Subtract both purchases.",
          `${quarters} × 25 + ${dimes} × 10 + ${nickels} × 5 = ${total} cents. ${total} − ${first} − ${second} = ${left} cents.`,
          twoWhole("total", "left", "Starting amount", "Amount left", "¢", "¢")
        );
      }
    ),
    adaptive_measurement_fill_and_check: teaching(
      "measurement",
      "challenge",
      "Track two volumes against a marked capacity",
      "nrich",
      () => [rand(114, 189), rand(3, 6), rand(100, 244), rand(22, 88)],
      (ml, bottles, extra, headroom) => {
        const total = ml * bottles + extra,
          cap = total + headroom;
        return problemTask(
          `A jug holds ${cap} mL. Pour in ${bottles} bottles of ${ml} mL each, then add ${extra} mL. How much is in the jug, and how much room is left?`,
          { total, headroom },
          "Find the total poured. Subtract it from the jug capacity.",
          `${bottles} × ${ml} + ${extra} = ${total} mL. ${cap} − ${total} = ${headroom} mL. Check: the amount and room add to ${cap} mL.`,
          twoWhole("total", "headroom", "Water", "Room left", "mL", "mL")
        );
      }
    ),
    adaptive_geometry_joined: teaching(
      "geometry",
      "practice",
      "Account for a shared side",
      "im",
      () => [rand(3, 7), rand(5, 9), rand(3, 7)],
      (a, b, h) => {
        const boundary = 2 * (a + b + h),
          area = (a + b) * h;
        return problemTask(
          `A ${a}-by-${h} rectangle and a ${b}-by-${h} rectangle are joined along a side of length ${h}. The result is one large rectangle. Find the outer perimeter and area.`,
          { boundary, area },
          "The shared side is inside. Use the length and width of the larger rectangle.",
          `The large rectangle is ${a + b} by ${h}. The outer perimeter is ${boundary}, and the area is ${area}.`,
          twoWhole("boundary", "area", "Perimeter", "Area", "units", "square units")
        );
      }
    ),
    adaptive_geometry_wall_gap: teaching(
      "geometry",
      "practice",
      "Exclude a gate from the fence length",
      "im",
      () => [rand(9, 18), rand(4, 8), rand(2, 4)],
      (width, height, gate) => {
        const perimeter = 2 * (width + height),
          fence = perimeter - gate;
        return problemTask(
          `A garden is ${width} m long and ${height} m wide. A ${gate} m gate replaces part of one side. How long is the whole boundary, and how much fencing is needed?`,
          { perimeter, fence },
          "The gate is part of the boundary but does not need fencing.",
          `The boundary is ${width} + ${height} + ${width} + ${height} = ${perimeter} m. Take off the ${gate} m gate to get ${fence} m of fencing.`,
          twoWhole("perimeter", "fence", "Boundary", "Fencing", "m", "m")
        );
      }
    ),
    adaptive_geometry_notch: teaching(
      "geometry",
      "challenge",
      "Trace how a notch changes outside edges",
      "nrich",
      () => [rand(11, 19), rand(7, 13), rand(3, 6), rand(2, 5)],
      (width, height, notch, deep) => {
        const area = width * height - notch * deep,
          perimeter = 2 * (width + height + deep);
        return problemTask(
          `Cut a notch ${notch} cm wide and ${deep} cm deep from the middle of one long edge of a ${width} cm by ${height} cm rectangle. Find its new area and perimeter.`,
          { area, perimeter },
          "Take away the area of the cutout. Trace the boundary: the inside edge of the notch replaces an equal length on the old edge, and two short sides are added.",
          `Area: ${width * height} − ${notch * deep} = ${area} square cm. The perimeter grows by ${deep} + ${deep}, so it is ${
            2 * (width + height)
          } + ${2 * deep} = ${perimeter} cm.`,
          twoWhole("area", "perimeter", "Area", "Perimeter", "square cm", "cm")
        );
      }
    ),
    adaptive_geometry_turn_path: teaching(
      "geometry",
      "both",
      "Follow and undo quarter turns",
      "kangaroo",
      () => [rand(0, 3), rand(1, 2), rand(1, 3), rand(1, 3)],
      (id, first, left, last) => {
        const compass = ["North", "East", "South", "West"],
          at = (id + first - left + last + 4) % 4;
        return problemTask(
          `You face ${compass[id]}. Turn right ${first} quarter turn${first > 1 ? "s" : ""}, left ${left} quarter turn${
            left > 1 ? "s" : ""
          }, then right ${last} quarter turn${last > 1 ? "s" : ""}. Which way do you face?`,
          resultValue(compass[at]),
          "Draw the four directions. Every quarter turn moves one direction.",
          `The right turns add to ${first + last} and the left turns undo ${left}. Following those moves from ${compass[id]} lands at ${
            compass[at]
          }.`,
          choiceResponse("Final direction", compass)
        );
      }
    ),
    adaptive_narrative_refund: teaching(
      "narrative",
      "practice",
      "Separate a refundable deposit from the amount paid",
      "hwangso",
      () => [rand(11, 26), rand(5, 12), rand(3, 6), rand(2, 8)],
      (deposit, rate, uses, fee) => {
        const upfront = deposit + rate * uses + fee,
          final = rate * uses + fee;
        return problemTask(
          `At a skating rink, a group pays a refundable deposit of $${deposit}, $${rate} for each of ${uses} tickets, and one $${fee} booking fee. All payments are made together. The deposit is returned in full at the end. How much is paid at first, and how much is spent after the refund?`,
          { upfront, final },
          "Build the first payment from the three charges. Then take back only the refunded deposit.",
          `Tickets cost $${rate * uses}. The first payment is $${deposit} + $${
            rate * uses
          } + $${fee} = $${upfront}. Subtract the returned $${deposit} to get $${final}.`,
          twoWhole("upfront", "final", "First payment", "Amount spent", "dollars", "dollars")
        );
      }
    ),
    adaptive_narrative_match: teaching(
      "narrative",
      "challenge",
      "Apply a matching offer to eligible donations only",
      "hwangso",
      () => [rand(105, 210), rand(27, 64), rand(18, 59), rand(2, 4)],
      (total, excluded, newGifts, match) => {
        const eligible = total - excluded,
          grant = eligible * match,
          final = total + newGifts + grant;
        return problemTask(
          `A club raises $${total}. Only donations made in person count for the matching offer, and $${excluded} of that first total was given online. The sponsor gives $${match} for each eligible dollar. After the offer closes, the club gets $${newGifts} more. What is the sponsor's amount and the club's final total?`,
          { grant, final },
          "The sponsor matches in-person gifts from the first total. The club still keeps online and later gifts.",
          `$${total} − $${excluded} = $${eligible} eligible. The sponsor gives $${eligible} × ${match} = $${grant}. The final total is $${total} + $${newGifts} + $${grant} = $${final}.`,
          twoWhole("grant", "final", "Sponsor amount", "Final amount", "dollars", "dollars")
        );
      }
    ),
    adaptive_narrative_reservations: teaching(
      "narrative",
      "practice",
      "Distinguish held places from filled places",
      "hwangso",
      () => [rand(29, 46), rand(14, 19), rand(4, 7), rand(5, 9)],
      (capacity, booked, canceled, walkIn) => {
        const held = booked - canceled,
          filled = held + walkIn,
          left = capacity - filled;
        return problemTask(
          `A class has ${capacity} places. At first ${booked} places are booked. Then ${canceled} bookings are canceled and ${walkIn} new children sign up. All children with a current booking attend. How many attend and how many places stay empty?`,
          { filled, left },
          "A cancellation makes a place available again. The new children count after that change.",
          `${booked} − ${canceled} + ${walkIn} = ${filled} children. ${capacity} − ${filled} = ${left} empty places.`,
          twoWhole("filled", "left", "Children attending", "Empty places")
        );
      }
    ),
    adaptive_narrative_supplies: teaching(
      "narrative",
      "challenge",
      "Track non-interchangeable supplies",
      "hwangso",
      () => [rand(4, 9), rand(3, 7), rand(4, 9), rand(2, 8), rand(2, 8)],
      (kits, red, blue, extraRed, extraBlue) => {
        const redStart = kits * red + extraRed,
          blueStart = kits * blue + extraBlue;
        return problemTask(
          `There are ${redStart} red beads and ${blueStart} blue beads. Make exactly ${kits} kits. Each kit must have ${red} red beads and ${blue} blue beads. Colors cannot replace each other. How many beads of each color are left?`,
          { red: extraRed, blue: extraBlue },
          "Use the number of planned kits to find how many beads of each color they use. Keep the two colors separate.",
          `The kits use ${kits * red} red and ${
            kits * blue
          } blue beads. Subtract from each starting amount to leave ${extraRed} red and ${extraBlue} blue.`,
          twoWhole("red", "blue", "Red beads left", "Blue beads left")
        );
      }
    ),
    adaptive_brain_digit_candidates: teaching(
      "brain",
      "practice",
      "Check two number clues against candidates",
      "nrich",
      () => [rand(2, 6), rand(1, 3), rand(0, 3)],
      (tens, more, turn) => {
        const ones = tens + more;
        const answer = 10 * tens + ones;
        const values = [answer, answer + 10, 10 * ones + tens, 10 * (tens - 1) + ones + 1];
        const choices = [...values.slice(turn), ...values.slice(0, turn)].map(String);
        return problemTask(
          `Which number fits both clues? Its digits add to ${tens + ones}. The ones digit is ${more} more than the tens digit.`,
          resultValue(String(answer)),
          "Read the tens and ones for each choice. Check the sum and compare the two digits.",
          `${answer} has ${tens} tens and ${ones} ones. ${tens} + ${ones} = ${
            tens + ones
          }, and ${ones} − ${tens} = ${more}. Each other choice fails at least one clue.`,
          choiceResponse("Number", choices)
        );
      }
    ),
    adaptive_brain_staircase: teaching(
      "brain",
      "both",
      "Extend an alternating pattern reliably",
      "math-for-love",
      () => [rand(5, 16), rand(3, 7), rand(8, 11), rand(2, 5)],
      (start, small, big, repeats) => {
        const total = start + repeats * (small + big);
        return problemTask(
          `Start at ${start}. One move adds ${small} and the next move adds ${big}. Repeat that pair of moves ${repeats} times. What number do you reach?`,
          resultValue(total),
          "Find how much one whole pair adds. Use the given number of pairs.",
          `One pair adds ${small + big}. ${repeats} pairs add ${repeats * (small + big)}. Starting from ${start} gives ${total}.`,
          wholeResponse("Final number")
        );
      }
    ),
    adaptive_brain_pairing: teaching(
      "brain",
      "challenge",
      "Choose the pairing with the largest total product",
      "kangaroo",
      () => [rand(2, 5), rand(6, 8), rand(9, 12), rand(13, 17), rand(0, 2)],
      (a, b, c, d, rotate) => {
        const expressions = [
          [a, b, c, d],
          [a, c, b, d],
          [a, d, b, c],
        ];
        const text = ([w, x, y, z]) => `${w} × ${x} + ${y} × ${z}`;
        const labels = expressions.map(text),
          totals = expressions.map(([w, x, y, z]) => w * x + y * z);
        return problemTask(
          `Use each of ${a}, ${b}, ${c} and ${d} once. Which pairing gives the largest sum of two products?`,
          resultValue(labels[0]),
          "Compare all three totals or see which pairing puts the two largest numbers together.",
          `The three totals are ${totals.join(", ")}. The greatest is ${totals[0]}, from ${labels[0]}.`,
          choiceResponse("Largest sum", [...labels.slice(rotate), ...labels.slice(0, rotate)])
        );
      }
    ),
    adaptive_decimal_place: teaching(
      "decimal",
      "practice",
      "Name the place value of a decimal digit",
      "im",
      () => [rand(1, 7), rand(1, 9), rand(1, 9), rand(0, 1)],
      (whole, tenths, hundredths, position) => {
        const target = position === 0 ? tenths : hundredths;
        return problemTask(
          `The number is ${whole}.${tenths}${hundredths}. Which digit is in the ${position === 0 ? "tenths" : "hundredths"} place?`,
          resultValue(target),
          "Count places to the right of the point. The first place counts tenths. The next counts hundredths.",
          `${whole}.${tenths}${hundredths} has ${whole} ones, ${tenths} tenths, and ${hundredths} hundredths. The requested digit is ${target}.`,
          wholeResponse("Digit"),
          shownTable("Decimal place value", ["Ones", "Tenths", "Hundredths"], [[whole, tenths, hundredths]])
        );
      }
    ),
    adaptive_decimal_compare: teaching(
      "decimal",
      "practice",
      "Compare tenths and hundredths at the same scale",
      "im",
      () => [rand(1, 5), rand(2, 8), rand(2, 7), rand(0, 1)],
      (whole, tenths, extra, flip) => {
        const x = (whole * 10 + tenths) * 10,
          y = x + extra;
        const a = flip ? y : x,
          b = flip ? x : y;
        return problemTask(
          `Which is greater, A = ${formatDecimal(a)} or B = ${formatDecimal(b)}?`,
          resultValue(a > b ? "A" : "B"),
          "Write both numbers to the hundredths place before comparing.",
          `A is ${a} hundredths and B is ${b} hundredths. ${a > b ? "A" : "B"} is greater.`,
          choiceResponse("Greater number", ["A", "B"]),
          shownTable(
            "Place values",
            ["Number", "Ones", "Tenths", "Hundredths"],
            [
              ["A", whole, Math.floor(a / 10) % 10, a % 10],
              ["B", whole, Math.floor(b / 10) % 10, b % 10],
            ]
          )
        );
      }
    ),
    adaptive_decimal_cents: teaching(
      "decimal",
      "challenge",
      "Combine decimal amounts by counting hundredths",
      "im",
      () => [rand(88, 238), rand(42, 189), rand(28, 73)],
      (a, b, c) => {
        const total = a + b - c;
        return problemTask(
          `Start with $${formatDecimal(a)}. Add $${formatDecimal(b)} and spend $${formatDecimal(c)}. How many dollars are left?`,
          resultValue(total),
          "Treat each dollar as 100 cents. Do the changes in cents before writing the amount in dollars.",
          `${a} + ${b} − ${c} = ${total} cents. That is $${formatDecimal(total)}.`,
          decimalResponse(wholeField("value", "Amount left", "dollars", 5))
        );
      }
    ),
    adaptive_decimal_share: teaching(
      "decimal",
      "challenge",
      "Share decimal tenths in equal groups",
      "im",
      () => [rand(3, 8), rand(4, 11)],
      (groups, per) => {
        const amount = groups * per * 10;
        return problemTask(
          `Share ${formatDecimal(amount)} L equally among ${groups} bottles. How many liters go in one bottle?`,
          resultValue(per * 10),
          "Think in tenths of a liter. Share the tenths equally, then rename the share as a decimal.",
          `${groups * per} tenths ÷ ${groups} = ${per} tenths. Each bottle gets ${formatDecimal(per * 10)} L. Check: ${groups} × ${formatDecimal(
            per * 10
          )} = ${formatDecimal(amount)}.`,
          decimalResponse(wholeField("value", "Amount in one bottle", "L", 5))
        );
      },
      ["division"]
    ),
    adaptive_counting_place: teaching(
      "arithmetic",
      "practice",
      "Keep hundreds or thousands while subtracting across zeros",
      "im",
      () => [rand(3, 9), rand(0, 1), rand(2, 8), rand(1, 9)],
      (n, large, ones, extra) => {
        const base = n * (large ? 1000 : 100) + ones,
          work = 100 + ones,
          keep = base - work,
          take = ones + extra + 10;
        const remaining = work - take,
          total = keep + remaining;
        return problemTask(
          `${base} − ${take} = ?`,
          resultValue(total),
          `Keep ${keep}. Subtract ${take} from the regrouped ${work}.`,
          `${base} = ${keep} + ${work}. ${work} − ${take} = ${remaining}, so the result is ${total}. Check: ${total} + ${take} = ${base}.`,
          wholeResponse("Your answer", undefined, 5),
          { kind: "large_split", base, take, keep, work, trade: 0 }
        );
      }
    ),
  };
  const HAYDEN_REVIEWED_BANK_SCHEMA = 1;
  function readReviewedBank() {
    const empty = { families: [], previewFixture: false };
    const payload = root.HaydenReviewedBank;
    if (payload?.schemaVersion !== HAYDEN_REVIEWED_BANK_SCHEMA || !Array.isArray(payload.families)) return empty;
    const fixture = payload.previewFixture === true;
    const loopback = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(root.location?.hostname);
    if (
      (payload.mode !== undefined && payload.mode !== (fixture ? "verification" : "production")) ||
      (payload.previewFixture !== undefined && typeof payload.previewFixture !== "boolean") ||
      (payload.version !== undefined && !/^[a-f0-9]{64}$/.test(payload.version)) ||
      (fixture && !loopback)
    )
      return empty;

    const text = (value, limit) => typeof value === "string" && value.length <= limit && Boolean(value.trim());
    const fields = new Set();
    const prompts = new Set();
    const names = new Set();
    for (const family of payload.families) {
      if (
        !family ||
        !/^reviewed_[a-z0-9_]{3,60}$/.test(family.typeId) ||
        names.has(family.typeId) ||
        !/^[a-f0-9]{64}$/.test(family.reviewedDigest) ||
        !text(family.title, 100) ||
        ![...TOPICS, "addsub", "findfix", "decimal"].includes(family.section) ||
        !["practice", "challenge", "both"].includes(family.level) ||
        !text(family.source, 80) ||
        !Array.isArray(family.requiredSkills) ||
        family.requiredSkills.some((skill) => skill !== "division") ||
        !Array.isArray(family.variants) ||
        !int(family.variants.length, 20, 3001)
      )
        return empty;
      names.add(family.typeId);
      for (const variant of family.variants) {
        if (
          !variant ||
          !text(variant.prompt, 4000) ||
          !text(variant.hint, 4000) ||
          !text(variant.explanation, 6000) ||
          variant.visual !== null ||
          !variant.answer ||
          typeof variant.answer !== "object" ||
          Array.isArray(variant.answer)
        )
          return empty;
        const response = variant.response;
        const expectedFields = { integer: 1, pair: 2 };
        if (
          !response ||
          !Object.hasOwn(expectedFields, response.kind) ||
          !Array.isArray(response.fields) ||
          response.fields.length !== expectedFields[response.kind] ||
          Object.keys(variant.answer).length !== response.fields.length
        )
          return empty;
        fields.clear();
        for (const field of response.fields) {
          if (
            !field ||
            !text(field.key, 80) ||
            fields.has(field.key) ||
            !text(field.label, 120) ||
            (field.unit !== undefined && field.unit !== null && !text(field.unit, 70)) ||
            !int(field.maxDigits, 1, 7) ||
            !Object.hasOwn(variant.answer, field.key) ||
            !int(variant.answer[field.key], 0, 10 ** field.maxDigits - 1)
          )
            return empty;
          fields.add(field.key);
        }
        const prompt = variant.prompt.trim().replace(/\s+/g, " ");
        if (prompts.has(prompt)) return empty;
        prompts.add(prompt);
      }
    }
    return { families: payload.families, previewFixture: fixture };
  }
  const reviewedBank = readReviewedBank();
  const reviewedFamilies = Object.fromEntries(
    reviewedBank.families.map((family) => [
      family.typeId,
      [
        family.section,
        () => [rand(0, family.variants.length - 1)],
        (index) => {
          const variant = family.variants[index];
          if (!variant) throw Error("Invalid reviewed variant");
          return problemTask(variant.prompt, variant.answer, variant.hint, variant.explanation, variant.response, variant.visual);
        },
      ],
    ])
  );
  function eligibleReviewedTypes(includeDivision) {
    return reviewedBank.families.filter((family) => includeDivision === true || !family.requiredSkills.includes("division"));
  }
  function reviewedTypes({ includeDivision = false } = {}) {
    return eligibleReviewedTypes(includeDivision).map(({ typeId, title, section, level, source, requiredSkills, reviewedDigest, variants }) => ({
      typeId,
      title,
      section,
      level,
      source,
      requiredSkills: [...requiredSkills],
      reviewedDigest,
      variantCount: variants.length,
    }));
  }
  const questionProfiles = {
    ...reviewedFamilies,
    ...expandedFamilies,
    ...contextualFamilies,
    ...challengeFamilies,
    ...Object.fromEntries(Object.entries(adaptiveFamilies).map(([id, profile]) => [id, [profile.section, profile.sample, profile.solve]])),
  };
  function makeProfileQuestion(typeId, params = questionProfiles[typeId][1]()) {
    const [section, , solve] = questionProfiles[typeId];
    if (!Array.isArray(params) || params.length !== solve.length || !params.every((n) => int(n, 0, 3000))) throw Error("Invalid problem values");
    const view = solve(...params);
    for (const f of view.response.fields) {
      const value = view.answer[f.key];
      const valid = view.response.kind === "choice" ? f.options.includes(value) : int(value, 0, 10 ** f.maxDigits - 1);
      if (!valid) throw Error("Problem answer outside input range");
    }
    return { id: questionId(), section, typeId, shapeId: typeId, params, ...view, signature: JSON.stringify([section, typeId, params]) };
  }
  function verifyProfileQuestion(q) {
    try {
      const built = makeProfileQuestion(q.typeId, q.params);
      const errors = Object.keys(built).filter((key) => key !== "id" && !same(q[key], built[key]));
      return { ok: !errors.length, errors };
    } catch (error) {
      return { ok: false, errors: [error.message] };
    }
  }
  function rotateSegments(segs, turn) {
    return segs.map((s) => {
      const point = (x, y) => {
        x -= 100;
        y -= 100;
        for (let i = 0; i < turn; i++) [x, y] = [-y, x];
        return [x + 100, y + 100];
      };
      const [a, b] = point(s.x1, s.y1),
        [c, d] = point(s.x2, s.y2);
      return { x1: a, y1: b, x2: c, y2: d };
    });
  }
  function extraParams(section, type) {
    if (type === "clock_read") return { hour: rand(1, 12), minute: rand(0, 59) };
    if (type === "coin_total" || type === "coin_missing") return { nickels: rand(1, 8), dimes: rand(1, 8) };
    if (type === "rectangle_area")
      return rand(0, 1)
        ? { mode: "rectangle", width: rand(2, 20), height: rand(2, 20) }
        : { mode: "composite", w1: rand(3, 9), h1: rand(3, 9), w2: rand(3, 9), h2: rand(3, 9) };
    if (type === "inverse_area") return { width: rand(2, 20), height: rand(2, 20) };
    if (type === "equal_partition") return { rows: rand(1, 2), cols: rand(2, 4) };
    if (type === "line_relation") return { relation: pick(["parallel", "perpendicular", "neither"]), rotation: rand(0, 3) };
    if (type === "angle_type") return { degrees: pick([20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160]) };
    if (type === "symmetry") return { shape: pick(["square", "rectangle", "equilateral", "isosceles", "scalene"]) };
    if (type === "alternating_moves") return { start: rand(5, 25), first: rand(2, 7), second: rand(3, 9), moves: rand(6, 16) };
    return bounded(
      () => ({ blue: rand(2, 5), right: rand(2, 4), back: rand(1, 2), gold: rand(6, 8), left: rand(2, 4), forward: rand(1, 2) }),
      (p) => p.blue + p.right <= 10 && p.gold - p.left >= 1 && p.blue + p.right - p.back >= 1 && p.gold - p.left + p.forward <= 10
    );
  }
  function extraAnswer(type, p) {
    if (type === "clock_read") return { Hour: p.hour, Minute: p.minute };
    if (type === "coin_total") return { value: p.nickels * 5 + p.dimes * 10 };
    if (type === "coin_missing") return { value: p.nickels };
    if (type === "rectangle_area") return { value: p.mode === "rectangle" ? p.width * p.height : p.w1 * p.h1 + p.w2 * p.h2 };
    if (type === "inverse_area") return { value: p.height };
    if (type === "equal_partition") return { value: p.rows * p.cols };
    if (type === "line_relation")
      return { value: p.relation === "parallel" ? "Parallel" : p.relation === "perpendicular" ? "Perpendicular" : "Neither" };
    if (type === "angle_type") return { value: p.degrees < 90 ? "Acute" : p.degrees === 90 ? "Right" : "Obtuse" };
    if (type === "symmetry") return { value: { square: 4, rectangle: 2, equilateral: 3, isosceles: 1, scalene: 0 }[p.shape] };
    if (type === "alternating_moves") return { value: p.start + Math.floor(p.moves / 2) * (p.first + p.second) + (p.moves % 2 ? p.first : 0) };
    const firstBlue = range(p.blue, p.blue + p.right),
      firstGold = range(p.gold - p.left, p.gold);
    return {
      Overlap: firstBlue.filter((n) => firstGold.includes(n)).length,
      Gap: Math.abs(p.blue + p.right - p.back - (p.gold - p.left + p.forward)),
    };
  }
  function extraView(type, p) {
    const scalar = (label, unit) => ({ kind: "integer", fields: [{ key: "value", label, ...(unit ? { unit } : {}) }] });
    let prompt,
      visual = null,
      response,
      hint,
      explanation;
    if (type === "clock_read") {
      prompt = "What time does this clock show? Enter the hour and minute. The clock alone does not tell am or pm.";
      visual = { kind: "clock", hour: p.hour, minute: p.minute, hourAngle: (p.hour % 12) * 30 + p.minute * 0.5, minuteAngle: p.minute * 6 };
      response = {
        kind: "pair",
        fields: [
          { key: "Hour", label: "Hour" },
          { key: "Minute", label: "Minute" },
        ],
      };
      hint = "The short hand shows the hour. The long hand shows the minutes after the hour.";
      explanation = `The short hand is ${p.minute ? "past" : "on"} ${p.hour}. The minute hand shows ${p.minute} minutes. Time: ${p.hour}:${String(
        p.minute
      ).padStart(2, "0")}.`;
    } else if (type === "coin_total" || type === "coin_missing") {
      const total = p.nickels * 5 + p.dimes * 10;
      prompt =
        type === "coin_total"
          ? "Each nickel is worth 5¢ and each dime is worth 10¢. What is the total value of these coins?"
          : `The coins in a jar are worth ${total}¢ altogether. The jar contains ${p.dimes} dimes and the rest are nickels. Each dime is worth 10¢ and each nickel is worth 5¢. How many nickels are in the jar?`;
      visual = {
        kind: "coins",
        groups: [
          { name: "Nickel", value: 5, count: type === "coin_total" ? p.nickels : null },
          { name: "Dime", value: 10, count: p.dimes },
        ],
        unit: "¢",
      };
      response = scalar(type === "coin_total" ? "Value" : "Nickels", type === "coin_total" ? "¢" : null);
      hint =
        type === "coin_total"
          ? "Find the value of each kind of coin, then add."
          : "Remove the value of the dimes first. Share the remaining cents into groups of five.";
      explanation = type === "coin_total" ? `${p.nickels} × 5 + ${p.dimes} × 10 = ${total}¢` : `(${total} − ${p.dimes} × 10) ÷ 5 = ${p.nickels}`;
    } else if (type === "rectangle_area") {
      response = scalar("Area", "cm²");
      hint = "Area counts square units covering the inside. Multiply length by width for each rectangle.";
      if (p.mode === "rectangle") {
        prompt = `A rectangle is ${p.width} cm wide and ${p.height} cm tall. What is its area in square centimeters?`;
        visual = { kind: "rectangle", widthLabel: `${p.width} cm`, heightLabel: `${p.height} cm`, notToScale: true };
        explanation = `${p.width} × ${p.height} = ${p.width * p.height} cm²`;
      } else {
        prompt = `This shape is made from two rectangles joined without overlap. The left rectangle is ${p.w1} cm wide and ${p.h1} cm tall. The right rectangle is ${p.w2} cm wide and ${p.h2} cm tall. What is the area of the whole shape?`;
        visual = {
          kind: "composite",
          rectangles: [
            { x: 0, y: 0, width: p.w1, height: p.h1, widthLabel: `${p.w1} cm`, heightLabel: `${p.h1} cm` },
            { x: p.w1, y: 0, width: p.w2, height: p.h2, widthLabel: `${p.w2} cm`, heightLabel: `${p.h2} cm` },
          ],
        };
        explanation = `${p.w1} × ${p.h1} + ${p.w2} × ${p.h2} = ${p.w1 * p.h1 + p.w2 * p.h2} cm²`;
      }
    } else if (type === "inverse_area") {
      const area = p.width * p.height;
      prompt = `A rectangle has area ${area} cm² and width ${p.width} cm. How tall is the rectangle?`;
      visual = { kind: "rectangle", widthLabel: `${p.width} cm`, heightLabel: "□ cm", notToScale: true };
      response = scalar("Height", "cm");
      hint = "Find how many rows of the known width cover the total area.";
      explanation = `${area} ÷ ${p.width} = ${p.height} cm`;
    } else if (type === "equal_partition") {
      prompt =
        "This rectangle is divided into parts with equal areas. One part is shaded. The shaded part is 1/□ of the whole. What number belongs in the box?";
      visual = { kind: "partition", rows: p.rows, cols: p.cols, shaded: 1 };
      response = scalar("Number");
      hint = "Count all the equal parts, including the shaded part.";
      explanation = `There are ${p.rows * p.cols} equal parts. One part is 1/${p.rows * p.cols} of the whole.`;
    } else if (type === "line_relation") {
      let segs =
        p.relation === "parallel"
          ? [
              { x1: 30, y1: 50, x2: 170, y2: 50 },
              { x1: 30, y1: 130, x2: 170, y2: 130 },
            ]
          : p.relation === "perpendicular"
            ? [
                { x1: 100, y1: 20, x2: 100, y2: 180 },
                { x1: 20, y1: 100, x2: 180, y2: 100 },
              ]
            : [
                { x1: 25, y1: 50, x2: 175, y2: 150 },
                { x1: 25, y1: 150, x2: 175, y2: 50 },
              ];
      visual = { kind: "lines", relation: p.relation, rotation: p.rotation * 90, segments: rotateSegments(segs, p.rotation) };
      prompt = "How are the two lines related? Parallel lines never meet. Perpendicular lines meet at a right angle.";
      response = { kind: "choice", fields: [{ key: "value", label: "Lines", options: ["Parallel", "Perpendicular", "Neither"] }] };
      hint = "Check whether the directions are the same or whether the lines form a square corner.";
      explanation =
        p.relation === "parallel"
          ? "The lines have the same direction and do not meet."
          : p.relation === "perpendicular"
            ? "The lines meet at a right angle."
            : "The lines meet, but their angle is not a right angle.";
    } else if (type === "angle_type") {
      prompt = "What kind of angle is shown? A right angle is a square corner. An acute angle is smaller; an obtuse angle is larger.";
      visual = { kind: "angle", degrees: p.degrees, showMeasure: false };
      response = { kind: "choice", fields: [{ key: "value", label: "Angle", options: ["Acute", "Right", "Obtuse"] }] };
      hint = "Compare the opening between the rays with a square corner.";
      explanation = `This angle is ${p.degrees}°, so it is ${p.degrees < 90 ? "acute" : p.degrees === 90 ? "right" : "obtuse"}.`;
    } else if (type === "symmetry") {
      const points = {
        square: [
          [40, 40],
          [160, 40],
          [160, 160],
          [40, 160],
        ],
        rectangle: [
          [20, 55],
          [180, 55],
          [180, 145],
          [20, 145],
        ],
        equilateral: [
          [100, 30],
          [25, 159.903810568],
          [175, 159.903810568],
        ],
        isosceles: [
          [100, 20],
          [35, 160],
          [165, 160],
        ],
        scalene: [
          [35, 20],
          [160, 80],
          [60, 160],
        ],
      };
      visual = { kind: "symmetry", shape: p.shape, points: points[p.shape] };
      const name = p.shape === "rectangle" ? "rectangle with unequal adjacent sides" : p.shape === "square" ? "square" : `${p.shape} triangle`;
      prompt = `The shape shown is a ${name}. How many lines of symmetry does it have? A line of symmetry folds the whole shape into matching halves.`;
      response = scalar("Lines");
      hint = "Look for folds that make the two halves match exactly.";
      explanation = `This ${name} has ${extraAnswer(type, p).value} lines of symmetry.`;
    } else if (type === "alternating_moves") {
      prompt = `A marker starts at ${p.start} on a number path. On its first move it goes right ${p.first} spaces; on its second move it goes right ${p.second} spaces. Those two moves repeat in the same order. Which number is the marker on after ${p.moves} moves?`;
      response = scalar("Number");
      hint = "Group the moves in pairs. Check whether one first move is left over.";
      explanation = `There are ${Math.floor(p.moves / 2)} full pairs${p.moves % 2 ? " and one first move" : ""}. Start at ${
        p.start
      } and add ${Math.floor(p.moves / 2)} × (${p.first} + ${p.second})${p.moves % 2 ? " + " + p.first : ""} = ${extraAnswer(type, p).value}.`;
    } else {
      prompt = `A path has cells numbered 1 through 10 from left to right. Blue starts on ${p.blue}, moves right ${p.right} cells, then moves left ${
        p.back
      } ${p.back === 1 ? "cell" : "cells"}. Gold starts on ${p.gold}, moves left ${p.left} cells, then moves right ${p.forward} ${
        p.forward === 1 ? "cell" : "cells"
      }. Count every cell visited on each first move, including its starting and ending cells. How many cells did both first moves visit, and how many one-cell moves separate the final positions?`;
      response = {
        kind: "pair",
        fields: [
          { key: "Overlap", label: "Shared cells" },
          { key: "Gap", label: "Final gap" },
        ],
      };
      hint = "List each first path, then find the shared cells. Track the second moves separately.";
      const a = extraAnswer(type, p);
      explanation = `Blue first visits ${range(p.blue, p.blue + p.right).join(", ")}. Gold first visits ${range(p.gold - p.left, p.gold).join(
        ", "
      )}. Shared cells: ${a.Overlap}. Final positions: ${p.blue + p.right - p.back} and ${p.gold - p.left + p.forward}; gap ${a.Gap}.`;
    }
    return { prompt, visual, response, hint, explanation };
  }
  function extraBounds(type, p) {
    if (type === "clock_read") return int(p.hour, 1, 12) && int(p.minute, 0, 59);
    if (type === "coin_total" || type === "coin_missing") return int(p.nickels, 1, 8) && int(p.dimes, 1, 8);
    if (type === "rectangle_area")
      return p.mode === "rectangle"
        ? int(p.width, 2, 20) && int(p.height, 2, 20)
        : p.mode === "composite" && ["w1", "h1", "w2", "h2"].every((k) => int(p[k], 3, 9));
    if (type === "inverse_area") return int(p.width, 2, 20) && int(p.height, 2, 20);
    if (type === "equal_partition") return int(p.rows, 1, 2) && int(p.cols, 2, 4);
    if (type === "line_relation") return ["parallel", "perpendicular", "neither"].includes(p.relation) && int(p.rotation, 0, 3);
    if (type === "angle_type") return int(p.degrees, 15, 165);
    if (type === "symmetry") return ["square", "rectangle", "equilateral", "isosceles", "scalene"].includes(p.shape);
    if (type === "alternating_moves") return int(p.start, 5, 25) && int(p.first, 2, 7) && int(p.second, 3, 9) && int(p.moves, 6, 16);
    return (
      int(p.blue, 2, 5) &&
      int(p.right, 2, 4) &&
      int(p.back, 1, 2) &&
      int(p.gold, 6, 8) &&
      int(p.left, 2, 4) &&
      int(p.forward, 1, 2) &&
      p.blue + p.right <= 10 &&
      p.gold - p.left >= 1 &&
      p.blue + p.right - p.back >= 1 &&
      p.gold - p.left + p.forward <= 10
    );
  }
  const PRACTICE_SECTIONS = ["addsub", "findfix"];
  const PRACTICE_OPS = ["+", "−", "×", "÷"];
  function normalizePractice(section, ops, maxDigits = 4) {
    const allowed = section === "addsub" ? PRACTICE_OPS.slice(0, 2) : PRACTICE_OPS;
    const selected = ops == null ? allowed : Array.isArray(ops) ? allowed.filter((op) => ops.includes(op)) : [];
    if (!selected.length || !int(maxDigits, 1, 4)) throw Error("Choose operations and 1–4 digits");
    return { ops: selected, maxDigits };
  }
  function borrowing(a, b) {
    const digits = String(a).split("").reverse().map(Number),
      sub = String(b).split("").reverse().map(Number);
    let borrowed = false,
      acrossZero = false;
    for (let i = 0; i < digits.length; i++) {
      if (digits[i] < (sub[i] || 0)) {
        borrowed = true;
        let donor = i + 1;
        while (donor < digits.length && digits[donor] === 0) donor++;
        if (donor >= digits.length) throw Error("Invalid subtraction");
        if (donor > i + 1) acrossZero = true;
        digits[donor]--;
        for (let j = donor - 1; j > i; j--) digits[j] = 9;
        digits[i] += 10;
      }
      digits[i] -= sub[i] || 0;
    }
    return { borrowed, acrossZero };
  }
  function hasCarry(a, b) {
    let carry = 0,
      any = false;
    while (a || b) {
      carry = (a % 10) + (b % 10) + carry >= 10 ? 1 : 0;
      any ||= Boolean(carry);
      a = Math.floor(a / 10);
      b = Math.floor(b / 10);
    }
    return any;
  }
  function arithmeticValue(a, op, b) {
    if (op === "+") return a + b;
    if (op === "−") return a - b;
    if (op === "×") return a * b;
    if (op === "÷" && b && a % b === 0) return a / b;
    throw Error("Not an integer arithmetic step");
  }
  const lineText = (line) => `${line.a} ${line.op} ${line.b} = ${line.value}`;
  function practiceLines(p, inject = true) {
    if (p.workVersion === "audit-v2") return auditLines(p, inject);
    const rows = [];
    const add = (a, op, b) => {
      const correct = arithmeticValue(a, op, b);
      const value = inject && rows.length === p.errorIndex ? p.wrongValue : correct;
      rows.push({ a, op, b, value });
      return value;
    };
    if (p.family === "counting") {
      const subtotal = add(100, "−", p.b),
        kept = add(p.a, "−", 100);
      add(kept, "+", subtotal);
    } else if (["+", "−"].includes(p.op)) {
      const first = add(p.a, p.op, p.split),
        total = add(first, p.op, p.b - p.split);
      add(total, p.op === "+" ? "−" : "+", p.b);
    } else if (p.op === "×") {
      const first = add(p.split, "×", p.b),
        second = add(p.a - p.split, "×", p.b);
      add(first, "+", second);
    } else {
      const q = p.a / p.b,
        extra = q < 9;
      const adjusted = add(p.a, extra ? "+" : "−", p.b),
        groups = add(adjusted, "÷", p.b);
      add(groups, extra ? "−" : "+", 1);
    }
    return rows;
  }
  function validLines(rows, cap) {
    return rows.every((row) => {
      if (![row.a, row.b, row.value].every((n) => int(n, 0, cap))) return false;
      try {
        const result = arithmeticValue(row.a, row.op, row.b);
        return int(result, 0, cap) && (row.op !== "÷" || (int(row.b, 2, 9) && int(result, 1, 9)));
      } catch {
        return false;
      }
    });
  }
  function practiceCheck(p, total) {
    if (p.op === "+") return `Check: ${total} − ${p.b} = ${p.a}.`;
    if (p.op === "−") return `Check: ${total} + ${p.b} = ${p.a}.`;
    if (p.op === "÷") return `Check: ${total} × ${p.b} = ${p.a}.`;
    return `Check one group: ${total} − ${p.a * (p.b - 1)} = ${p.a}.`;
  }
  function auditLines(p, inject = true) {
    const rows = [];
    const add = (a, op, b) => {
      const correct = arithmeticValue(a, op, b),
        value = inject && rows.length === p.errorIndex ? p.wrongValue : correct;
      rows.push({ a, op, b, value });
      return value;
    };
    if (p.family === "counting") {
      const kept = add(p.a, "−", 100),
        subtotal = add(100, "−", p.b),
        total = add(kept, "+", subtotal);
      add(total, "+", p.b);
    } else if (["+", "−"].includes(p.op)) {
      let total = p.a;
      for (const part of p.parts) total = add(total, p.op, part);
      add(total, p.op === "+" ? "−" : "+", p.b);
    } else if (p.op === "×") {
      const tens = add(p.split, "×", p.b),
        ones = add(p.a - p.split, "×", p.b),
        total = add(tens, "+", ones),
        otherGroups = add(p.a, "×", p.b - 1);
      add(total, "−", otherGroups);
    } else {
      const rest = add(p.a, "−", p.split),
        first = add(p.split, "÷", p.b),
        second = add(rest, "÷", p.b),
        total = add(first, "+", second);
      add(total, "×", p.b);
    }
    return rows;
  }
  function regroupPlaces(a, op, b) {
    const places = [];
    let carry = 0,
      place = 10;
    while (a || b) {
      const raw = op === "+" ? (a % 10) + (b % 10) + carry : (a % 10) - (b % 10) - carry;
      carry = op === "+" ? Number(raw >= 10) : Number(raw < 0);
      if (carry) places.push(place);
      a = Math.floor(a / 10);
      b = Math.floor(b / 10);
      place *= 10;
    }
    return places;
  }
  function auditErrorCandidates(row, p) {
    const correct = arithmeticValue(row.a, row.op, row.b),
      cap = ["+", "−"].includes(p.op) ? 10 ** p.maxDigits - 1 : 9999;
    let candidates = [];
    if (p.op === "÷" && p.errorIndex === 0) {
      candidates = [correct - p.b, correct + p.b];
    } else if (["+", "−"].includes(row.op)) {
      const places = regroupPlaces(row.a, row.op, row.b);
      candidates = places.flatMap((place) => [correct - place, correct + place]);
      // A local fact error stays local; never turn 3 + 2 into 105.
      if (!candidates.length) candidates = [correct - 1, correct + 1];
    } else if (row.op === "×") {
      candidates = [row.a * (row.b - 1), row.a * (row.b + 1)];
      if (row.a % 10) candidates.push((row.a - 1) * row.b, (row.a + 1) * row.b);
    } else candidates = [correct - 1, correct + 1];
    return [...new Set(candidates)].filter((value) => {
      if (!int(value, 1, cap) || value === correct || String(value).length !== String(correct).length) return false;
      if (row.op === "+" && value <= Math.max(row.a, row.b)) return false;
      if (row.op === "−" && value >= row.a) return false;
      if (row.op === "÷" && !int(value, 1, 9)) return false;
      if (p.op === "÷" && p.errorIndex === 0 && (value % p.b || !int(value / p.b, 1, 8))) return false;
      if (p.op === "÷" && p.errorIndex === 3 && !int(value, 1, 9)) return false;
      return true;
    });
  }
  function makeAuditQuestion(p, common, total, cap) {
    if (p.workVersion !== "audit-v2" || !int(p.errorIndex, 0, p.op === "÷" ? 3 : 2)) throw Error("Invalid audit version or error position");
    if (["+", "−"].includes(p.op) && p.family !== "counting") {
      if (!Array.isArray(p.parts) || p.parts.length !== 3 || !p.parts.every((n) => int(n, 1, p.b)) || p.parts.reduce((a, b) => a + b, 0) !== p.b)
        throw Error("Invalid place-value parts");
    } else if (p.op === "×") {
      if (!int(p.split, 1, p.a - 1)) throw Error("Invalid multiplication split");
    } else if (p.op === "÷" && (!int(p.split, p.b, p.a - p.b) || p.split % p.b)) throw Error("Invalid division split");
    const corrected = auditLines(p, false),
      target = corrected[p.errorIndex];
    if (p.family === "counting" && p.errorIndex !== 1) throw Error("Audit the hundred subtotal");
    if (["+", "−"].includes(p.op) && p.maxDigits >= 2 && !regroupPlaces(target.a, target.op, target.b).length)
      throw Error("The wrong step must require regrouping");
    if (!auditErrorCandidates(target, p).includes(p.wrongValue)) throw Error("Implausible audit error");
    const lines = auditLines(p);
    if (!validLines(lines, cap) || !validLines(corrected, cap)) throw Error("Invalid audit steps");
    const wrong = lines.map((row, i) => (arithmeticValue(row.a, row.op, row.b) !== row.value ? i : -1)).filter((i) => i >= 0);
    if (wrong.length !== 1 || wrong[0] !== p.errorIndex) throw Error("Exactly one false audit line is required");
    const stem = `${p.a} ${p.op} ${p.b}`;
    return {
      ...common,
      prompt: `${stem}\nTap the first wrong line. Fix its last number.`,
      visual: { kind: "worked_solution", lines },
      response: {
        kind: "pair",
        fields: [
          { key: "Line", label: "First wrong line", maxDigits: 1 },
          { key: "Fix", label: "Correct number", maxDigits: 4 },
        ],
      },
      answer: { Line: p.errorIndex + 1, Fix: target.value },
      hint: "Check each step in order. Watch place value and regrouping. Later lines may carry the first mistake.",
      explanation: corrected.map((row, i) => `${i + 1}. ${lineText(row)}`).join("\n") + `\nAnswer: ${stem} = ${total}.\n` + practiceCheck(p, total),
    };
  }
  function makePracticeQuestion(section, params) {
    const p = { ...params },
      cap = ["+", "−"].includes(p.op) ? 10 ** p.maxDigits - 1 : 9999;
    if (
      !PRACTICE_SECTIONS.includes(section) ||
      !int(p.maxDigits, 1, 4) ||
      !PRACTICE_OPS.includes(p.op) ||
      (section === "addsub" && !["+", "−"].includes(p.op))
    )
      throw Error("Invalid practice mode");
    if (![p.a, p.b].every((n) => int(n, 1, cap))) throw Error("Invalid practice operands");
    const total = arithmeticValue(p.a, p.op, p.b);
    if (!int(total, 1, cap)) throw Error("Practice result outside range");
    if (p.op === "×" && (!int(p.a, 2, 99) || !int(p.b, 2, 9))) throw Error("Multiplication range");
    if (p.op === "÷" && (!int(p.b, 2, 9) || !int(total, 1, 9))) throw Error("Division range");
    if (!["plain", "carry", "borrow", "zerochain", "counting", "partial", "division"].includes(p.family)) throw Error("Unknown practice family");
    if ((p.op === "×") !== (p.family === "partial") || (p.op === "÷") !== (p.family === "division")) throw Error("Operation and family mismatch");
    if (p.family === "carry" && (p.op !== "+" || !hasCarry(p.a, p.b))) throw Error("Carry required");
    if (p.family === "borrow" && (p.op !== "−" || !borrowing(p.a, p.b).borrowed)) throw Error("Borrow required");
    if (p.family === "zerochain" && (p.op !== "−" || !borrowing(p.a, p.b).acrossZero)) throw Error("Borrow across zero required");
    if (p.family === "counting" && (p.op !== "−" || p.a < 200 || p.a % 100 || !countingEngine().TAKES.includes(p.b)))
      throw Error("Hundred split required");
    const stem = `${p.a} ${p.op} ${p.b}`;
    const common = {
      id: questionId(),
      section,
      typeId: section === "addsub" ? "practice_direct" : "practice_findfix",
      shapeId: p.family,
      params: p,
      signature: JSON.stringify([section, p]),
    };
    if (section === "findfix" && p.workVersion != null) return makeAuditQuestion(p, common, total, cap);
    if (section === "addsub") {
      const method =
        p.family === "counting"
          ? `${p.a} = ${p.a - 100} + 100. 100 − ${p.b} = ${100 - p.b}. ${p.a - 100} + ${100 - p.b} = ${total}.`
          : `${stem} = ${total}.`;
      return {
        ...common,
        prompt: `${stem} = ?`,
        visual: null,
        response: { kind: "integer", fields: [{ key: "value", label: "Answer", maxDigits: 4 }] },
        answer: { value: total },
        hint:
          p.family === "counting"
            ? "Keep the other hundreds. Work on one hundred first."
            : p.family === "zerochain"
              ? "Regroup through each zero. Keep the value of every place."
              : "Work by place value, then check with the inverse operation.",
        explanation: method + "\n" + practiceCheck(p, total),
      };
    }
    if (!int(p.errorIndex, 0, 2)) throw Error("Invalid error position");
    if (["+", "−", "×"].includes(p.op) && p.family !== "counting" && !int(p.split, 1, p.op === "×" ? p.a - 1 : p.b - 1))
      throw Error("Invalid positive split");
    const lines = practiceLines(p),
      corrected = practiceLines(p, false);
    if (!validLines(lines, cap) || !validLines(corrected, cap)) throw Error("Invalid worked steps");
    const wrong = lines.map((row, i) => (arithmeticValue(row.a, row.op, row.b) !== row.value ? i : -1)).filter((i) => i >= 0);
    if (wrong.length !== 1 || wrong[0] !== p.errorIndex) throw Error("Exactly one false line is required");
    const correction = arithmeticValue(lines[p.errorIndex].a, lines[p.errorIndex].op, lines[p.errorIndex].b);
    return {
      ...common,
      prompt: `${stem}\nTap the first wrong line. Fix its last number.`,
      visual: { kind: "worked_solution", lines },
      response: {
        kind: "pair",
        fields: [
          { key: "Line", label: "First wrong line", maxDigits: 1 },
          { key: "Fix", label: "Correct number", maxDigits: 4 },
        ],
      },
      answer: { Line: p.errorIndex + 1, Fix: correction },
      hint: "Check top to bottom. Later lines may use the wrong number.",
      explanation:
        corrected.map((row, i) => `${i + 1}. ${lineText(row)}`).join("\n") +
        `\n${stem} = ${total}.` +
        (["+", "−"].includes(p.op) && p.family !== "counting" ? "" : "\n" + practiceCheck(p, total)),
    };
  }
  function verifyPracticeQuestion(q) {
    const errors = [];
    try {
      const expected = makePracticeQuestion(q.section, q.params);
      for (const key of ["typeId", "shapeId", "prompt", "visual", "response", "answer", "hint", "explanation", "signature"])
        if (JSON.stringify(q[key]) !== JSON.stringify(expected[key])) errors.push("Invalid practice " + key);
    } catch (error) {
      errors.push(error.message);
    }
    return { ok: !errors.length, errors };
  }
  function practiceSchedule(section, config) {
    if (section === "findfix") {
      const counts = Object.fromEntries(config.ops.map((op) => [op, 0])),
        bag = shuffle(config.ops),
        ops = Array.from({ length: 20 }, (_, i) => bag[i % bag.length]),
        totals = Object.fromEntries(config.ops.map((op) => [op, ops.filter((x) => x === op).length])),
        errorBags = Object.fromEntries(config.ops.map((op) => [op, shuffle(Array.from({ length: totals[op] }, (_, i) => i % (op === "÷" ? 4 : 3)))]));
      return ops.map((op) => {
        const occurrence = counts[op]++,
          width = config.maxDigits === 1 ? 1 : Math.max(2, config.maxDigits - Number(occurrence % 3 === 0));
        let family =
          op === "+" ? (width > 1 ? "carry" : "plain") : op === "−" ? (width > 1 ? "borrow" : "plain") : op === "×" ? "partial" : "division";
        if (op === "−" && width >= 3) family = ["zerochain", "borrow", "counting"][occurrence % 3];
        return [
          section,
          {
            op,
            width,
            family,
            maxDigits: config.maxDigits,
            errorIndex: family === "counting" ? 1 : errorBags[op][occurrence],
            occurrence,
            workVersion: "audit-v2",
          },
        ];
      });
    }
    const counts = Object.fromEntries(config.ops.map((op) => [op, 0]));
    const ops = Array.from({ length: 20 }, (_, i) => config.ops[i % config.ops.length]);
    const totals = Object.fromEntries(config.ops.map((op) => [op, ops.filter((x) => x === op).length]));
    const errorBags = Object.fromEntries(config.ops.map((op) => [op, shuffle(Array.from({ length: totals[op] }, (_, i) => i % 3))]));
    return ops.map((op, i) => {
      const occurrence = counts[op]++,
        n = totals[op];
      const width = Math.max(1, Math.ceil(((occurrence + 1) * config.maxDigits) / n));
      let family = op === "+" ? (width > 1 ? "carry" : "plain") : op === "−" ? (width > 1 ? "borrow" : "plain") : op === "×" ? "partial" : "division";
      if (op === "−" && width >= 3) family = occurrence % 2 ? "counting" : "zerochain";
      return [section, { op, width, family, maxDigits: config.maxDigits, errorIndex: errorBags[op][occurrence], occurrence, totalOccurrences: n }];
    });
  }
  function generatePracticeQuestion(section, opt) {
    if (section === "findfix" && opt.workVersion === "audit-v2") return generateAuditQuestion(opt);
    for (let attempt = 0; attempt < 256; attempt++) {
      const maxDigits = opt.maxDigits,
        width = opt.width,
        cap = 10 ** maxDigits - 1,
        op = opt.op;
      let a, b;
      if (opt.family === "counting") {
        a = 100 * rand(width >= 4 ? 10 : 2, width >= 4 ? 99 : 9);
        b = pick(countingEngine().TAKES);
      } else if (opt.family === "zerochain") {
        a = width >= 4 ? rand(1, 9) * 1000 + rand(0, 98) : rand(2, 9) * 100 + rand(0, 9);
        b = rand(Math.max(2, (a % (width >= 4 ? 1000 : 100)) + 1), 99);
      } else if (op === "+") {
        a = rand(width === 1 ? 1 : 10 ** (width - 1), Math.min(10 ** width - 1, cap - 2));
        const top = Math.min(10 ** width - 1, cap - a, width === 1 ? 9 - a : cap);
        if (top < (section === "findfix" ? 2 : 1)) continue;
        b = rand(section === "findfix" ? 2 : 1, top);
        if (opt.family === "carry" && !hasCarry(a, b)) continue;
      } else if (op === "−") {
        a = rand(width === 1 ? (section === "findfix" ? 3 : 2) : 10 ** (width - 1), 10 ** width - 1);
        b = rand(section === "findfix" ? 2 : 1, a - 1);
        if (opt.family === "borrow" && !borrowing(a, b).borrowed) continue;
      } else if (op === "×") {
        a = opt.occurrence < Math.ceil(opt.totalOccurrences / 2) ? rand(2, 9) : rand(10, 99);
        b = rand(2, 9);
      } else {
        b = rand(2, 9);
        a = b * rand(1, 9);
      }
      const p = { a, b, op, family: opt.family, maxDigits };
      if (section === "addsub") {
        try {
          return makePracticeQuestion(section, p);
        } catch {
          continue;
        }
      }
      p.errorIndex = opt.errorIndex;
      if (["+", "−", "×"].includes(op) && p.family !== "counting") {
        const value = op === "×" ? a : b;
        p.split = value % 10 || Math.min(10, value - 1);
        if (p.split >= value) p.split = Math.floor(value / 2);
      }
      const correct = practiceLines({ ...p, errorIndex: -1 }, false)[p.errorIndex].value;
      let candidates;
      if (op === "÷") {
        const extra = a / b < 9;
        candidates =
          p.errorIndex === 0
            ? range(extra ? 2 : 1, extra ? 9 : 8).map((n) => b * n)
            : p.errorIndex === 1
              ? range(extra ? 2 : 1, extra ? 9 : 8)
              : range(1, 9);
      } else candidates = [correct + 1, correct - 1, correct + 10, correct - 10, correct + 100, correct - 100];
      for (const wrongValue of shuffle(candidates.filter((v) => v !== correct))) {
        try {
          return makePracticeQuestion(section, { ...p, wrongValue });
        } catch {}
      }
    }
    throw Error("Could not generate a bounded practice question");
  }
  function auditParts(value) {
    if (value < 3) throw Error("Three positive parts required");
    const place = 10 ** (String(value).length - 1),
      first = value >= 10 && value % place >= 2 ? Math.floor(value / place) * place : rand(1, value - 2),
      rest = value - first,
      second = rest >= 10 && rest % 10 ? Math.floor(rest / 10) * 10 : rand(1, rest - 1);
    return [first, second, rest - second];
  }
  function generateAuditQuestion(opt) {
    const { op, width, maxDigits, family, errorIndex } = opt,
      cap = 10 ** maxDigits - 1;
    for (let attempt = 0; attempt < 512; attempt++) {
      let a, b;
      if (family === "counting") {
        a = 100 * rand(width >= 4 ? 10 : 2, width >= 4 ? 99 : 9);
        b = pick(countingEngine().TAKES);
      } else if (family === "zerochain") {
        a = width >= 4 ? rand(1, 9) * 1000 + rand(0, 98) : rand(2, 9) * 100 + rand(0, 9);
        b = rand(Math.max(3, (a % (width >= 4 ? 1000 : 100)) + 1), 99);
      } else if (op === "+") {
        a = rand(width === 1 ? 1 : 10 ** (width - 1), Math.min(10 ** width - 1, cap - 3));
        const top = Math.min(10 ** width - 1, cap - a);
        if (top < 3) continue;
        b = rand(3, top);
        if (family === "carry" && !hasCarry(a, b)) continue;
      } else if (op === "−") {
        a = rand(width === 1 ? 4 : 10 ** (width - 1), 10 ** width - 1);
        b = rand(3, a - 1);
        if (family === "borrow" && !borrowing(a, b).borrowed) continue;
      } else if (op === "×") {
        a = opt.occurrence % 5 === 4 ? rand(6, 9) : rand(4, 9) * 10 + rand(6, 9);
        b = rand(6, 9);
      } else {
        b = rand(4, 9);
        a = b * rand(4, 9);
      }
      const p = { a, b, op, family, maxDigits, workVersion: "audit-v2", errorIndex };
      if (["+", "−"].includes(op) && family !== "counting") p.parts = auditParts(b);
      else if (op === "×") p.split = a >= 10 ? a - (a % 10) : Math.floor(a / 2);
      else if (op === "÷") p.split = b * rand(1, a / b - 1);
      const row = auditLines(p, false)[errorIndex];
      if (["+", "−"].includes(op) && maxDigits >= 2 && !regroupPlaces(row.a, row.op, row.b).length) continue;
      for (const wrongValue of shuffle(auditErrorCandidates(row, p))) {
        try {
          return makePracticeQuestion("findfix", { ...p, wrongValue });
        } catch {}
      }
    }
    throw Error("Could not generate a challenging audit question");
  }

  const countingEngine = () => root.CountingSense || (typeof module !== "undefined" ? require("../../children-math/counting-sense/engine.js") : null);
  function makeCountingQuestion(base, take) {
    if (!countingEngine().isPracticePair(base, take)) throw new RangeError("Outside Counting Sense practice range");
    const m = countingEngine().decompose(base, take);
    return {
      id: `counting-${base}-${take}`,
      section: "arithmetic",
      typeId: "counting_one_hundred_split",
      shapeId: "counting_one_hundred_split",
      params: { base, take },
      prompt: `${base} − ${take} = ${m.kept} + (100 − ${take}). Find the subtotal, then the final answer.`,
      visual: { kind: "hundred_split", base, kept: m.kept, take },
      response: {
        kind: "pair",
        fields: [
          { key: "Subtotal", label: `100 − ${take}` },
          { key: "Final", label: `${m.kept} + your subtotal` },
        ],
      },
      hint: `Keep ${m.kept}. Work on 100 − ${take} first.`,
      explanation: `${base} = ${m.kept} + 100. First: 100 − ${take} = ${m.subtotal}. Then: ${m.kept} + ${m.subtotal} = ${m.total}.`,
      answer: { Subtotal: m.subtotal, Final: m.total },
      signature: JSON.stringify(["arithmetic", "counting_one_hundred_split", { base, take }]),
    };
  }
  function makeCountingGuess(base, take) {
    const split = makeCountingQuestion(base, take);
    const typeId = "counting_sense_guess";
    return {
      ...split,
      typeId,
      shapeId: typeId,
      prompt: `${base} − ${take} = ?`,
      response: wholeResponse("Your answer"),
      answer: resultValue(split.answer.Final),
      signature: JSON.stringify(["arithmetic", typeId, split.params]),
    };
  }
  function verifyCountingQuestion(q) {
    const errors = [];
    try {
      const build = q.typeId === "counting_sense_guess" ? makeCountingGuess : makeCountingQuestion;
      const expected = build(q.params.base, q.params.take);
      for (const key of ["section", "shapeId", "params", "prompt", "visual", "response", "hint", "explanation", "answer", "signature"])
        if (JSON.stringify(q[key]) !== JSON.stringify(expected[key])) errors.push("Invalid Counting Sense " + key);
    } catch {
      errors.push("Invalid Counting Sense parameters");
    }
    return { ok: !errors.length, errors };
  }
  function verifyQuestion(q) {
    if (Object.hasOwn(questionProfiles, q?.typeId)) return verifyProfileQuestion(q);
    if (q?.section === "decimal") {
      try {
        const expected = makeDecimalQuestion(q.params);
        const errors = Object.keys(expected).filter((key) => key !== "id" && !same(q[key], expected[key]));
        return { ok: errors.length === 0, errors };
      } catch (error) {
        return { ok: false, errors: [error.message] };
      }
    }
    if (PRACTICE_SECTIONS.includes(q?.section)) return verifyPracticeQuestion(q);
    if (["counting_one_hundred_split", "counting_sense_guess"].includes(q?.typeId)) return verifyCountingQuestion(q);
    if (newSection(q?.typeId)) return verifyNew(q);
    const extras =
      q?.section === "measurement" ? EXTRA_MEASURES : q?.section === "geometry" ? EXTRA_GEOMETRY : q?.section === "brain" ? EXTRA_BRAINS : [];
    if (!extras.includes(q?.typeId)) return q?.section === "brain" ? verifyLegacy(q) : verifyDomains(q);
    const errors = [];
    try {
      if (q.shapeId !== q.typeId || !extraBounds(q.typeId, q.params)) throw Error("Invalid extended family bounds");
      const want = extraAnswer(q.typeId, q.params),
        view = extraView(q.typeId, q.params);
      if (!same(want, q.answer)) throw Error("Answer differs from solution");
      for (const f of view.response.fields) {
        const v = want[f.key];
        if (view.response.kind === "choice" ? !f.options.includes(v) : !int(v, 0, 999)) throw Error("Response outside bounds");
      }
      if (
        q.prompt !== view.prompt ||
        q.hint !== view.hint ||
        q.explanation !== view.explanation ||
        !same(q.response, view.response) ||
        !same(q.visual, view.visual)
      )
        throw Error("Displayed facts or solution differ");
    } catch (e) {
      errors.push(e.message);
    }
    return { ok: !errors.length, errors };
  }
  function makeQuestion(section, options = {}) {
    if (Object.hasOwn(questionProfiles, options.typeId)) {
      const q = makeProfileQuestion(options.typeId);
      if (q.section !== section) throw Error("Problem section mismatch");
      return q;
    }
    if (section === "decimal") return makeDecimalQuestion(lessonFactories.decimal(options.mode));
    if (PRACTICE_SECTIONS.includes(section)) return generatePracticeQuestion(section, options);
    if (section === "arithmetic" && ["counting_one_hundred_split", "counting_sense_guess"].includes(options.typeId)) {
      const m = countingEngine().next([], (length) => rand(0, length - 1));
      const build = options.typeId === "counting_sense_guess" ? makeCountingGuess : makeCountingQuestion;
      return build(m.base, m.take);
    }
    const extras = section === "measurement" ? EXTRA_MEASURES : section === "geometry" ? EXTRA_GEOMETRY : section === "brain" ? EXTRA_BRAINS : [],
      all =
        section === "measurement"
          ? MEASURES
          : section === "geometry"
            ? GEOMETRY
            : section === "brain"
              ? [...BRAINS, ...EXTRA_BRAINS]
              : section === "narrative"
                ? NARRATIVES
                : [];
    const typeId = options.typeId ?? (all.length ? pick(all) : null);
    if (newSection(typeId)) return makeNew(section, typeId);
    if (!extras.includes(typeId))
      return section === "brain"
        ? generateLegacy("brain", { ...options, typeId })
        : generateDomain(section, { ...options, ...(typeId ? { typeId } : {}) });
    const params = extraParams(section, typeId),
      q = {
        id: questionId(),
        section,
        typeId,
        shapeId: typeId,
        params,
        ...extraView(typeId, params),
        answer: extraAnswer(typeId, params),
        signature: JSON.stringify([section, typeId, params]),
      };
    const r = verifyQuestion(q);
    if (!r.ok) throw Error(r.errors.join("; "));
    return q;
  }
  function schedule(section, practice) {
    if (section === "decimal") return Array.from({ length: 10 }, () => ["decimal", {}]);
    if (PRACTICE_SECTIONS.includes(section)) return practiceSchedule(section, practice);
    if (section === "mix")
      return shuffle([
        ["arithmetic", { typeId: "counting_one_hundred_split" }],
        ["arithmetic", { shapeId: pick(arithmeticShapes) }],
        ...["measurement", "geometry", "narrative", "brain"].flatMap((s) => [
          [s, {}],
          [s, {}],
        ]),
      ]);
    if (section === "arithmetic") {
      const a = [
        ["arithmetic", { shapeId: "addition_result_blank", width: 2 }],
        ["arithmetic", { shapeId: "subtraction_result_blank", width: 2 }],
        ["arithmetic", { shapeId: "addition_missing_addend", width: 3 }],
        ["arithmetic", { shapeId: "subtraction_missing_subtrahend", width: 3 }],
        ["arithmetic", { shapeId: "two_digit_by_one_digit_product_blank" }],
        ["arithmetic", { shapeId: "division_quotient_blank" }],
        ["arithmetic", { shapeId: "division_dividend_blank" }],
        ["arithmetic", { shapeId: "division_divisor_blank" }],
        ["arithmetic", { typeId: "counting_one_hundred_split" }],
      ];
      while (a.length < 10) a.push(["arithmetic", {}]);
      return shuffle(a);
    }
    const types =
      section === "measurement" ? MEASURES : section === "geometry" ? GEOMETRY : section === "narrative" ? NARRATIVES : [...BRAINS, ...EXTRA_BRAINS];
    const a = shuffle(types).map((t) => [section, { typeId: t }]);
    while (a.length < 10) a.push([section, { typeId: pick(types) }]);
    return shuffle(a);
  }
  // Identity follows child-visible givens, not factory provenance or hidden answers.
  function questionFingerprint(q, ignoreChoiceOrder = false) {
    const text = Array.isArray(q.prompt) ? q.prompt.join(" ") : String(q.prompt),
      v = q.visual;
    let diagram = null;
    if (v) {
      if (v.kind === "data_table" || v.kind === "tile_frame") diagram = v;
      else if (v.kind === "worked_solution") diagram = { kind: v.kind, lines: v.lines };
      else if (v.kind === "bar_model") diagram = { kind: v.kind, rows: v.rows, note: v.note };
      else if (v.kind === "symmetry") diagram = { kind: v.kind, shape: v.shape };
      else if (v.kind === "lines") {
        const segments = v.segments
          .map((s) =>
            [
              [s.x1, s.y1],
              [s.x2, s.y2],
            ].sort((a, b) => a[0] - b[0] || a[1] - b[1])
          )
          .sort((a, b) => {
            const x = JSON.stringify(a),
              y = JSON.stringify(b);
            return x < y ? -1 : x > y ? 1 : 0;
          });
        diagram = { kind: v.kind, segments };
      } else if (v.kind === "clock") diagram = { kind: v.kind, hourAngle: (v.hour % 12) * 30 + v.minute * 0.5, minuteAngle: v.minute * 6 };
      else if (v.kind === "coins")
        diagram = { kind: v.kind, groups: v.groups.map((g) => ({ name: g.name, value: g.value, count: g.count })), unit: v.unit };
      else if (v.kind === "angle") diagram = { kind: v.kind, degrees: v.degrees };
      else if (v.kind === "partition") diagram = { kind: v.kind, rows: v.rows, cols: v.cols, shaded: v.shaded };
      else if (v.kind === "composite")
        diagram = {
          kind: v.kind,
          rectangles: v.rectangles.map((r) => ({
            x: r.x,
            y: r.y,
            width: r.width,
            height: r.height,
            widthLabel: r.widthLabel,
            heightLabel: r.heightLabel,
          })),
        };
      else if (v.kind === "ruler") diagram = { kind: v.kind, start: v.start, end: v.end, max: v.max, unit: v.unit };
      else if (v.kind === "rectangle")
        diagram = { kind: v.kind, widthLabel: v.widthLabel, heightLabel: v.heightLabel, notToScale: Boolean(v.notToScale) };
      else if (v.kind === "perimeter") diagram = { kind: v.kind, shape: v.shape, sideLabel: v.sideLabel, totalLabel: v.totalLabel };
    }
    const fields = q.response.fields.map((f) => {
      const options = f.options?.map((o) => (typeof o === "object" ? o.label : String(o)));
      if (ignoreChoiceOrder) options?.sort();
      return { label: f.label, unit: f.unit, options };
    });
    return JSON.stringify([text.replace(/\s+/g, " ").trim(), diagram, q.response.kind, fields]);
  }
  function alternateRequests(section, opt) {
    if (section === "decimal" || PRACTICE_SECTIONS.includes(section)) return [opt];
    if (section === "arithmetic") {
      const types = opt.width ? [...SHAPES.slice(0, 5)] : arithmeticShapes;
      return shuffle(types.filter((t) => t !== opt.shapeId)).map((shapeId) => ({ ...opt, shapeId }));
    }
    const types =
      section === "measurement" ? MEASURES : section === "geometry" ? GEOMETRY : section === "narrative" ? NARRATIVES : [...BRAINS, ...EXTRA_BRAINS];
    return shuffle(types.filter((t) => t !== opt.typeId)).map((typeId) => ({ ...opt, typeId }));
  }
  const SELECTABLE_DOMAINS = Object.freeze([...TOPICS, ...PRACTICE_SECTIONS, "decimal"]);
  function normalizeDomains(domains) {
    if (!Array.isArray(domains) || !domains.length || domains.some((s) => !SELECTABLE_DOMAINS.includes(s))) throw Error("Choose at least one topic");
    return SELECTABLE_DOMAINS.filter((s) => domains.includes(s));
  }
  function selectedPractice(section, options) {
    if (!PRACTICE_SECTIONS.includes(section)) return null;
    return normalizePractice(
      section,
      section === "addsub" ? options.addsubOps ?? options.ops : options.findfixOps ?? options.ops,
      options.maxDigits ?? 4
    );
  }
  const coreRequests = {
    arithmetic: [...SHAPES.map((shapeId) => ({ shapeId })), { typeId: "counting_one_hundred_split" }],
    measurement: MEASURES.map((typeId) => ({ typeId })),
    geometry: GEOMETRY.map((typeId) => ({ typeId })),
    narrative: NARRATIVES.map((typeId) => ({ typeId })),
    brain: [...BRAINS, ...EXTRA_BRAINS].map((typeId) => ({ typeId })),
    decimal: ["share", "whole", "measure"].map((mode) => ({ mode })),
  };
  const newRequests = Object.fromEntries(
    Object.keys(coreRequests).map((section) => [
      section,
      Object.entries(expandedFamilies)
        .filter(([, profile]) => profile[0] === section)
        .map(([typeId]) => ({ typeId })),
    ])
  );
  function expandedSchedule(section, practice, requests = coreRequests[section]) {
    if (practice) return schedule(section, practice);
    const base = shuffle(requests),
      newer = shuffle(newRequests[section]);
    const count = base.length + newer.length,
      ratio = count / newer.length;
    let nextNew = 0;
    return Array.from({ length: count }, (_, i) => {
      if (newer.length && i >= Math.floor(nextNew * ratio)) {
        nextNew++;
        return [section, newer.pop()];
      }
      return [section, base.pop()];
    });
  }
  const contextRequests = Object.keys(contextualFamilies).map((typeId) => ({ typeId }));
  const dailyArithmeticRequests = coreRequests.arithmetic.filter(({ typeId }) => typeId !== "counting_one_hundred_split");
  const dailyBlockSize = 10;
  const countingSlotIndex = 4;
  const countingRequest = { typeId: "counting_sense_guess" };
  const countingChallengeRequest = { typeId: "challenge_counting_zeros" };
  const challengeRequests = Object.fromEntries(
    ["arithmetic", "addsub", "findfix"].map((section) => [
      section,
      Object.entries(challengeFamilies)
        .filter(([typeId, profile]) => profile[0] === section && typeId !== countingChallengeRequest.typeId)
        .map(([typeId]) => ({ typeId })),
    ])
  );
  const retainedCatalog = [
    ["clock_read", "measurement", "both", "Read both hands of an analog clock", [], "mlc"],
    ["coin_total", "measurement", "both", "Count the value of nickels and dimes", [], "mlc"],
    ["rectangle_area", "geometry", "both", "Find the area of a rectangle or joined shape", [], "im"],
    ["angle_type", "geometry", "both", "Classify a drawn angle", [], "im"],
    ["challenge_arithmetic_products", "arithmetic", "challenge", "Compare products with parentheses", []],
    ["challenge_arithmetic_exact_quotient", "arithmetic", "challenge", "Combine an exact quotient with a product", ["division"]],
    ["challenge_addsub_linked_equations", "addsub", "challenge", "Connect two linked equations", []],
    ["challenge_addsub_three_families", "addsub", "challenge", "Connect three fact families", []],
    ["narrative_both_activities", "narrative", "both", "Count overlapping groups", []],
    ["narrative_group_must_fit", "narrative", "both", "Include only groups that fit", []],
    ["narrative_departure_boundary", "narrative", "both", "Read an exact departure-time rule", []],
    ["narrative_tower_clues", "narrative", "both", "Match short clues to tower heights", []],
    ["narrative_count_at_opening", "narrative", "both", "Count what changed after opening", []],
    ["narrative_only_inside_scores", "narrative", "both", "Score only throws that count", []],
    ["narrative_joiners_second_round", "narrative", "both", "Track who joined during a story", []],
    ["narrative_coins_and_value", "narrative", "both", "Distinguish coin count from value", []],
    ["narrative_pass_included_rides", "narrative", "both", "Track what a pass covers", []],
    ["narrative_breaks_between_batches", "narrative", "both", "Work out the number of completed batches", ["division"]],
    ["decimal_division", "decimal", "challenge", "Read two equal-sharing situations", ["division"]],
    ["challenge_counting_zeros", "arithmetic", "challenge", "Trade a hundred or thousand across four or five digits", []],
  ].map(([id, section, level, title, requiredSkills, source = "existing"]) => ({ id, section, level, title, source, requiredSkills, isNew: false }));
  const reservedCountingByLevel = { practice: "adaptive_counting_place", challenge: "challenge_counting_zeros" };
  const curriculumCatalog = [
    ...Object.entries(adaptiveFamilies).map(([id, { section, level, title, source, requiredSkills }]) => ({
      id,
      section,
      level,
      title,
      source,
      requiredSkills,
      isNew: true,
    })),
    ...retainedCatalog,
  ];
  function problemCatalog() {
    return curriculumCatalog.map(({ requiredSkills, ...entry }) => ({ ...entry, requiredSkills: [...requiredSkills] }));
  }
  function curriculumPlan(section, level, includeDivision) {
    const eligible = curriculumCatalog.filter(
      (item) =>
        item.section === section &&
        (item.level === level || item.level === "both") &&
        (includeDivision || !item.requiredSkills.includes("division")) &&
        !Object.values(reservedCountingByLevel).includes(item.id)
    );
    if (!eligible.length) throw Error("No suitable curriculum profiles for this topic");
    return eligible;
  }

  function generateAdaptiveRound(options) {
    const domains = normalizeDomains(options.domains);
    const count = options.count ?? 10;
    const offset = options.offset ?? 0;
    const date = normalizeSeed(options.seed);
    if (!int(count, 1, 20) || !Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(offset + count))
      throw Error("Invalid round count or offset");

    const level = options.difficulty === "challenge" ? "challenge" : "practice";
    const includeDivision = options.includeDivision === true;
    const version = "HM6-adaptive-v1";
    const randomKey = date ? null : options.roundKey ?? Array.from(root.crypto.getRandomValues(new Uint32Array(2))).join("-");
    const key = [version, date || randomKey, domains.join("-"), level, Number(includeDivision)].join("|");
    const rolling = date ? [] : [...(options.baselineFingerprints || []), ...(options.recentFingerprints || [])].slice(-20);
    const includesCounting = domains.includes("arithmetic");
    const narrativePhase = withSeed(`${key}|narrative-phase`, () => rand(0, 1));
    const topics = Object.fromEntries(domains.map((section) => [section, curriculumPlan(section, level, includeDivision)]));
    const counting = curriculumCatalog.find((entry) => entry.id === reservedCountingByLevel[level]);
    const out = [];
    let cycle = -1,
      domainBag;
    for (let index = date ? 0 : offset; index < offset + count; index++) {
      const countingSlot = includesCounting && index % dailyBlockSize === countingSlotIndex;
      // Reserve a slot without using the arithmetic slot in the topic rotation.
      const reserved = includesCounting ? Math.floor((index + dailyBlockSize - countingSlotIndex - 1) / dailyBlockSize) : 0;
      const regularIndex = index - reserved;
      const nextCycle = Math.floor(regularIndex / domains.length);
      if (cycle !== nextCycle) {
        cycle = nextCycle;
        domainBag = withSeed(`${key}|domains|${cycle}`, () => shuffle(domains));
      }
      const section = countingSlot ? "arithmetic" : domainBag[regularIndex % domains.length];
      const pool = countingSlot ? [counting] : topics[section];
      const divide = pool.filter((entry) => entry.requiredSkills.includes("division"));
      const rest = pool.filter((entry) => !entry.requiredSkills.includes("division"));
      let priority = rest;
      let slot = cycle;
      if (divide.length && cycle % 3 === 0) {
        priority = divide;
        slot = Math.floor(cycle / 3);
      } else if (section === "narrative") {
        // Interleave original application stories and the contextual-language series.
        const existing = rest.filter((entry) => !entry.isNew);
        const original = rest.filter((entry) => entry.isNew);
        priority = (cycle + narrativePhase) % 2 === 0 ? existing : original;
        slot = Math.floor(cycle / 2);
      } else if (divide.length) {
        slot = cycle - Math.floor(cycle / 3) - 1;
      }
      if (!priority.length) priority = pool;
      const block = Math.floor(slot / priority.length);
      const order = withSeed(`${key}|plan|${section}|${priority[0].id}|${block}`, () => shuffle(priority));
      const preferred = order[slot % order.length];
      const alternatives = withSeed(`${key}|alternates|${index}`, () => shuffle(pool.filter((entry) => entry !== preferred)));
      const excluded = new Set(rolling);
      let accepted;
      for (const entry of [preferred, ...alternatives]) {
        for (let attempt = 0; attempt < 128; attempt++) {
          const q = withSeed(`${key}|question|${index}|${entry.id}|${attempt}`, () =>
            makeQuestion(section, entry.id === "decimal_division" ? { mode: "measure" } : { typeId: entry.id })
          );
          const fingerprint = questionFingerprint(q, true);
          if (!excluded.has(fingerprint)) {
            accepted = { q, fingerprint };
            break;
          }
        }
        if (accepted) break;
      }
      if (!accepted) throw Error("Fresh visible question capacity exhausted");
      const { q, fingerprint } = accepted;
      q.id = `${version}-${date || randomKey}-${level}-${Number(includeDivision)}-${domains.join("-")}-${index}`;
      rolling.push(fingerprint);
      if (rolling.length > 20) rolling.shift();
      if (index >= offset) out.push(q);
    }
    return out;
  }

  function generateSelectedRound(options) {
    if (options.bank === "reviewed") return generateReviewedRound(options);
    if (options.bank === "adaptive") return generateAdaptiveRound(options);
    const domains = normalizeDomains(options.domains);
    const challenge = options.bank === "challenge";
    const daily = challenge || options.bank === "daily";
    const counting = challenge ? countingChallengeRequest : countingRequest;
    const includesCounting = daily && domains.includes("arithmetic");
    const contextual = (daily || options.bank === "contextual") && domains.includes("narrative");
    const expanded = daily || ["expanded", "contextual"].includes(options.bank);
    if (domains.length === 1 && (!expanded || (!challenge && PRACTICE_SECTIONS.includes(domains[0])))) {
      const s = domains[0],
        practice = selectedPractice(s, options);
      return generateRound({ ...options, bank: "original", domains: null, section: s, ops: practice?.ops });
    }
    if (!expanded && same(domains, TOPICS)) return generateRound({ ...options, domains: null, section: "mix" });
    const count = options.count ?? 10,
      offset = options.offset ?? 0,
      date = normalizeSeed(options.seed);
    if (!int(count, 1, 20) || !Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(offset + count))
      throw Error("Invalid round count or offset");
    const settings = Object.fromEntries(domains.map((s) => [s, selectedPractice(s, options)]));
    const config = JSON.stringify(domains.map((s) => [s, settings[s]]));
    const randomKey = date ? null : options.roundKey ?? Array.from(root.crypto.getRandomValues(new Uint32Array(2)), (n) => n.toString(36)).join("-");
    const archivedVersion = contextual
      ? "HM6-context-v1"
      : expanded
        ? "HM6-expanded-v1"
        : domains.includes("findfix")
          ? "HM6-selected-v2"
          : "HM6-selected-v1";
    const version = challenge ? "HM6-challenge-v1" : daily ? "HM6-daily-v1" : archivedVersion;
    const key = `${version}|${date || randomKey}|${config}`;
    const rolling = date ? [] : [...(options.baselineFingerprints || []), ...(options.recentFingerprints || [])].slice(-20);
    const out = [],
      plans = new Map();
    let cycle = -1,
      domainBag;
    for (let i = date ? 0 : offset; i < offset + count; i++) {
      const countingSlot = includesCounting && i % dailyBlockSize === countingSlotIndex;
      // Counting Sense is an extra slot. It must not consume one of the eight topic slots.
      const reserved = includesCounting ? Math.floor((i + dailyBlockSize - countingSlotIndex - 1) / dailyBlockSize) : 0;
      const regularIndex = i - reserved;
      const nextCycle = Math.floor(regularIndex / domains.length);
      if (nextCycle !== cycle) {
        cycle = nextCycle;
        domainBag = withSeed(`${key}|domains|${cycle}`, () => shuffle(domains));
      }
      const s = countingSlot ? "arithmetic" : domainBag[regularIndex % domains.length],
        practice = settings[s],
        alternating = contextual && s === "narrative",
        contextSlot = alternating && cycle % 2 === 0,
        slot = alternating ? Math.floor(cycle / 2) : cycle,
        requests = daily && s === "arithmetic" ? dailyArithmeticRequests : coreRequests[s],
        harder = challenge ? challengeRequests[s] : null,
        size = harder
          ? harder.length
          : contextSlot
            ? contextRequests.length
            : practice
              ? 20
              : expanded
                ? requests.length + newRequests[s].length
                : 10,
        block = Math.floor(slot / size),
        planKey = `${contextSlot ? "context" : s}|${block}`;
      if (!countingSlot && !plans.has(planKey))
        plans.set(
          planKey,
          withSeed(`${key}|plan|${planKey}`, () => {
            if (harder || contextSlot) return shuffle(harder || contextRequests).map((request) => [s, request]);
            return expanded ? expandedSchedule(s, practice, requests) : schedule(s, practice);
          })
        );
      const opt = countingSlot ? counting : plans.get(planKey)[slot % size][1];
      const excluded = new Set(rolling);
      let accepted;
      const attempt = (request, family, budget) => {
        for (let n = 0; n < budget; n++) {
          const q = withSeed(`${key}|question|${i}|${family}|${n}`, () => makeQuestion(s, request)),
            fingerprint = questionFingerprint(q);
          if (!excluded.has(fingerprint)) {
            accepted = { q, fingerprint };
            return true;
          }
        }
        return false;
      };
      if (!attempt(opt, "primary", 128)) {
        const alternatives = withSeed(`${key}|alternates|${i}`, () => {
          if (countingSlot) return [counting];
          if (harder || contextSlot) return shuffle(harder || contextRequests);
          return expanded && !practice ? shuffle([...requests, ...newRequests[s]]) : alternateRequests(s, opt);
        });
        for (let j = 0; j < alternatives.length && !accepted; j++) attempt(alternatives[j], `alternate-${j}`, 64);
      }
      if (!accepted) throw Error("Fresh visible question capacity exhausted");
      const { q, fingerprint } = accepted;
      q.id = `${version}-${date || randomKey}-${domains.join("-")}-${i}`;
      rolling.push(fingerprint);
      if (rolling.length > 20) rolling.shift();
      if (i >= offset) out.push(q);
    }
    return out;
  }

  function generateReviewedRound({ seed, count = 10, offset = 0, reviewedFamily = "all", includeDivision = false, roundKey }) {
    const date = normalizeSeed(seed);
    if (!int(count, 1, 20) || !Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(offset + count))
      throw Error("Invalid round count or offset");
    const eligible = eligibleReviewedTypes(includeDivision);
    const families = reviewedFamily === "all" ? eligible : eligible.filter((family) => family.typeId === reviewedFamily);
    if (!families.length) throw Error("No reviewed problems for this setting");
    const version = "HM6-reviewed-v1";
    const bankIds = families.map(({ typeId, reviewedDigest }) => [typeId, reviewedDigest]);
    const key = JSON.stringify([version, date || roundKey || questionId(), bankIds]);
    const groups = withSeed(`${key}|families`, () => shuffle(families)).map((family) => ({
      typeId: family.typeId,
      indexes: withSeed(`${key}|${family.typeId}`, () => shuffle(range(0, family.variants.length - 1))),
    }));
    // Interleave the families that still have items. The complete deck is a stable permutation.
    const deck = [];
    const longest = Math.max(...groups.map(({ indexes }) => indexes.length));
    for (let index = 0; index < longest; index++) {
      for (const { typeId, indexes } of groups) {
        if (index < indexes.length) deck.push([typeId, indexes[index]]);
      }
    }
    return Array.from({ length: count }, (_, step) => {
      const absolute = offset + step;
      const [typeId, index] = deck[absolute % deck.length];
      const q = withSeed(`${key}|question|${absolute}`, () => makeProfileQuestion(typeId, [index]));
      q.id = `${key}|${absolute}`;
      return q;
    });
  }

  function generateRound({
    section = "mix",
    count = 10,
    recentSignatures = [],
    baselineFingerprints = [],
    recentFingerprints = [],
    seed = null,
    offset = 0,
    ops = null,
    maxDigits = 4,
    domains = null,
    addsubOps = null,
    findfixOps = null,
    roundKey = null,
    bank = "original",
    difficulty = "practice",
    includeDivision = false,
    reviewedFamily = "all",
  } = {}) {
    if (bank === "reviewed") return generateReviewedRound({ seed, count, offset, reviewedFamily, includeDivision, roundKey });
    if (domains != null || ["adaptive", "challenge", "daily", "expanded", "contextual"].includes(bank))
      return generateSelectedRound({
        domains: domains ?? (section === "mix" ? (["adaptive", "challenge", "daily"].includes(bank) ? SELECTABLE_DOMAINS : TOPICS) : [section]),
        bank,
        difficulty,
        includeDivision,
        count,
        offset,
        seed,
        ops,
        maxDigits,
        addsubOps,
        findfixOps,
        roundKey,
        baselineFingerprints,
        recentFingerprints,
        recentSignatures,
      });
    if (section !== "mix" && !SELECTABLE_DOMAINS.includes(section)) return generateLegacyRound({ section, count, recentSignatures });
    if (!int(count, 1, 20) || !Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(offset + count))
      throw Error("Invalid round count or offset");
    const practice = PRACTICE_SECTIONS.includes(section) ? normalizePractice(section, ops, maxDigits) : null;
    const blockSize = practice ? 20 : 10;
    const streamVersion = section === "decimal" ? "HM6-decimal-v1" : section === "findfix" ? "HM6-findfix-v2" : practice ? VERSION : "HM6-v5";
    const configKey = practice ? `|${practice.ops.join("")}|${practice.maxDigits}` : "";
    const date = normalizeSeed(seed),
      out = [],
      baseline = new Set(date || practice ? [] : baselineFingerprints.slice(-20)),
      rolling = date ? [] : (practice ? [...baselineFingerprints, ...recentFingerprints] : recentFingerprints).slice(-20),
      rawRecent = new Set(date ? [] : recentSignatures.slice(-20));
    let block = -1,
      plan = null;
    // Reconstruct Date's accepted prefix so offsets/chunks cannot alter exclusions.
    for (let i = date ? 0 : offset; i < offset + count; i++) {
      const nextBlock = Math.floor(i / blockSize);
      if (nextBlock !== block) {
        block = nextBlock;
        plan = date
          ? withSeed(`${streamVersion}|${date}|${section}${configKey}|block|${block}`, () => schedule(section, practice))
          : schedule(section, practice);
      }
      const [s, opt] = plan[i % blockSize],
        excluded = new Set([...baseline, ...rolling]);
      let accepted = null;
      const attempt = (options, family, budget) => {
        for (let n = 0; n < budget; n++) {
          const q = date
            ? withSeed(`${streamVersion}|${date}|${section}${configKey}|question|${i}|${family}|${n}`, () => makeQuestion(s, options))
            : makeQuestion(s, options);
          const key = questionFingerprint(q);
          if (!excluded.has(key) && !rawRecent.has(q.signature)) {
            accepted = { q, key };
            return true;
          }
        }
        return false;
      };
      if (!attempt(opt, "primary", 128)) {
        const alternatives = date
          ? withSeed(`${streamVersion}|${date}|${section}${configKey}|alternates|${i}`, () => alternateRequests(s, opt))
          : alternateRequests(s, opt);
        for (let family = 0; family < alternatives.length && !accepted; family++) attempt(alternatives[family], "alternate-" + family, 64);
      }
      if (!accepted) throw Error("Fresh visible question capacity exhausted");
      const { q, key } = accepted;
      if (date) q.id = `${streamVersion}-${date}-${section}-${i}`;
      rolling.push(key);
      if (rolling.length > 20) rolling.shift();
      if (i >= offset) out.push(q);
    }
    return out;
  }
  function generateQuestion(section, options = {}) {
    if (options.domains != null || ["reviewed", "adaptive", "challenge", "daily", "expanded", "contextual"].includes(options.bank))
      return generateRound({ ...options, section, count: 1, offset: options.index ?? 0 })[0];
    if (PRACTICE_SECTIONS.includes(section))
      return generateRound({
        section,
        count: 1,
        seed: options.seed ?? null,
        offset: options.index ?? 0,
        ops: options.ops ?? null,
        maxDigits: options.maxDigits ?? 4,
      })[0];
    if (options.seed !== undefined && normalizeSeed(options.seed))
      return generateRound({ section, seed: options.seed, offset: options.index ?? 0, count: 1 })[0];
    return section === "mix" ? makeQuestion(pick(TOPICS), options) : makeQuestion(section, options);
  }

  const api = {
    VERSION,
    SELECTABLE_DOMAINS,
    normalizeDomains,
    generateSelectedRound,
    problemCatalog,
    reviewedTypes,
    reviewedBankIsFixture: reviewedBank.previewFixture,
    NEW_FAMILIES,
    makeCountingQuestion,
    makePracticeQuestion,
    normalizePractice,
    borrowing,
    arithmeticValue,
    practiceLines,
    normalizeSeed,
    generateLesson,
    parseDecimal,
    formatDecimal,
    decimalQuotient,
    questionFingerprint,
    DOMAINS: TOPICS,
    EXTRA_BRAINS,
    MEASURES,
    GEOMETRY,
    NARRATIVES,
    BRAINS,
    SHAPES,
    generateQuestion,
    generateRound,
    verifyQuestion,
    gradeAnswer,
    formatAnswer,
  };
  root.HaydenMath = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
