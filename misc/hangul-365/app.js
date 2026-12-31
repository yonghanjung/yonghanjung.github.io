(() => {
  "use strict";
  const { lessons, clips, times } = window.HANGUL;
  const $ = (id) => document.getElementById(id);
  const ui = $("page"),
    modal = $("modal");
  const path = {
    calm: "M3 10q8-6 18 0M3 15q8-6 18 0",
    ear: "M3 9v6h4l5 4V5L7 9H3Zm13-1q4 4 0 8m3-11q6 7 0 14",
    stop: "M6 6h12v12H6z",
    back: "M15 5l-7 7 7 7",
    next: "M9 5l7 7-7 7",
    tick: "M4 12l5 5L20 6",
    days: "M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3Zm2-2v4m8-4v4M3 10h18M8 14h1m5 0h1m-7 3h1m5 0h1",
    review: "M4 11a8 8 0 1 1 1 6M4 5v6h6m2-3v5l3 1",
    parent: "M14 9a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21q1-6 8-6l2 .2m7 1a2.6 2.6 0 1 1 0-5.2A2.6 2.6 0 0 1 19 16ZM14 21q.5-3.5 4-3.5t4 3.5",
    book: "M12 7Q7 4 2 5v13q5-1 10 2 5-3 10-2V5q-5-1-10 2Zm0 0v13",
    close: "M5 5l14 14M19 5L5 19",
    pen: "M4 16L17 3l4 4L8 20l-5 1 1-5ZM14 6l4 4M4 16l4 4",
    play: "M6 4v16l13-8L6 4Z",
    star: "M12 3l3 6 7 .8-5 5 1.5 6.2-6.5-3-6.5 3L7 14.8l-5-5L9 9Z",
  };
  function ic(id) {
    return `<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="${path[id]}"${
      ["play", "stop"].includes(id) ? ' fill="currentColor"' : ""
    }/></svg>`;
  }
  function btn(a, label, cl = "pill", extra = "") {
    return `<button type="button" data-act="${a}" class="${cl}" ${extra}>${label}</button>`;
  }
  const next = (a, label) => btn(a, label + ic("next"), "pill main");
  const chip = (txt) => `<span class="tag">${txt}</span>`;
  const num = (n) => String(n).padStart(2, "0");
  let messageId;
  function say(msg) {
    clearTimeout(messageId);
    const node = modal.open ? $("notice") : $("msg");
    if (!node) return;
    node.textContent = msg;
    messageId = setTimeout(() => {
      node.textContent = "";
    }, 4200);
  }
  function dateCode() {
    let d = new Date();
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  }
  function label(d) {
    let t = new Date(d * 86400000);
    return `${t.getUTCMonth() + 1}월 ${t.getUTCDate()}일`;
  }
  const size = lessons.length,
    saveKey = "hangul.grow.year.1";
  let db = { days: {}, cards: {}, order: [], rounds: {}, seed: 0 };
  function readDB() {
    try {
      const a = JSON.parse(localStorage.getItem(saveKey));
      if (
        a?.days &&
        a.cards &&
        a.rounds &&
        a.order?.length === size &&
        new Set(a.order).size === size &&
        a.order.every((k) => Number.isInteger(k) && k >= 1 && k <= size)
      )
        return a;
    } catch (e) {
      $("storage").hidden = false;
    }
  }
  db = readDB() || db;
  function plan() {
    const latest = readDB();
    if (latest) {
      db = latest;
      return;
    }
    if (db.first !== undefined) return;
    const integer = (n) => Math.floor(Math.random() * n);
    db.first = dateCode();
    db.seed = 1 + integer(0x3ffffffe);
    db.order = lessons.map((a) => a.id);
    for (let i = size - 1; i > 0; i--) {
      const k = integer(i + 1);
      [db.order[i], db.order[k]] = [db.order[k], db.order[i]];
    }
  }
  const age = () => (db.first === undefined ? 0 : Math.max(1, dateCode() - db.first + 1));
  const today = () => Math.min(size, Math.max(1, age()));
  const byDay = (id, preview = false) => lessons[(preview ? id : db.order[id - 1]) - 1];
  function blank() {
    return { step: 0, page: 0, qi: 0, vi: 0, picks: {}, hint: 0, write: "", parent: "", read: false };
  }
  let url = new URL(location.href),
    arg = Number(url.searchParams.get("day"));
  if (!Number.isInteger(arg) || arg < 1 || arg > size) arg = 0;
  let day = arg || today(),
    demo = !!arg || !age(),
    d = byDay(day, demo),
    s = demo ? blank() : db.days[day] || blank();
  let slow = false,
    writing = false,
    reviewing = null,
    epoch = dateCode();
  const cards = () => Object.values(db.cards);
  function priority(c) {
    const late = Math.max(0, dateCode() - c.due);
    return late * 3 + Math.min(6, c.misses) * 2 - c.stage;
  }
  const dueSort = (a, b) => priority(b) - priority(a) || a.due - b.due || a.id - b.id || a.key.localeCompare(b.key);
  const ready = () =>
    cards()
      .filter((c) => c.due <= dateCode())
      .sort(dueSort);
  function save() {
    if (demo) return;
    db.days[day] = s;
    try {
      localStorage.setItem(saveKey, JSON.stringify(db));
    } catch (e) {
      $("storage").hidden = false;
    }
  }
  function pick(id, preview, focusStep) {
    closeDialog();
    stop();
    day = id;
    d = byDay(day, preview);
    demo = preview;
    s = demo ? blank() : db.days[id] || blank();
    if (focusStep !== undefined) s.step = focusStep;
    writing = false;
    epoch = dateCode();
    try {
      let u = new URL(location.href);
      u.search = demo ? "?day=" + id : "";
      history.replaceState(null, "", u);
    } catch (e) {}
    draw(true);
    if (!demo) {
      save();
      offer();
    }
  }
  function start() {
    plan();
    pick(today(), false);
    say("오늘의 글을 골랐어요. 매일 다른 글이 한 편씩 열려요.");
  }
  function jump(n) {
    closeDialog();
    stop();
    writing = false;
    s.step = n;
    save();
    draw(true);
  }
  function updateDate() {
    if (epoch !== dateCode()) {
      epoch = dateCode();
      header();
    }
  }
  window.addEventListener("storage", (ev) => {
    if (ev.key !== saveKey) return;
    const a = readDB();
    if (!a) return;
    db = a;
    if (!demo) {
      d = byDay(day);
      s = db.days[day] || blank();
      closeDialog();
      draw();
    } else header();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else updateDate();
  });
  window.addEventListener("pageshow", updateDate);
  setInterval(updateDate, 45000);
  function header() {
    const count = demo ? Object.values(s.picks).filter((v) => v.tries > 1 || !v.solved).length : ready().length;
    $("tools").innerHTML =
      btn("calendar", ic("days") + '365편<span class="long"> 책장</span>', "tool") +
      btn("review", ic("review") + `복습${count ? `<span class="counter">${count}</span>` : ""}`, "tool") +
      btn("parent", ic("parent") + "보호자", "tool");
    let banner = "";
    if (demo)
      banner = `<span><strong>${day}번 미리보기</strong><span class="wide">시작하면 다른 순서로 매일 한 편씩 열려요.</span></span>${btn(
        age() ? "today" : "start",
        age() ? (age() > size ? "복습으로" : "오늘 수업으로") : "오늘부터 시작",
        "pill small"
      )}`;
    else if (age() > size)
      banner = `<span><strong>365일 뒤 복습</strong>언제든 좋아하는 글을 다시 읽어요.</span>${btn("calendar", "다른 글", "pill small")}`;
    else if (day !== today())
      banner = `<span><strong>${day}일차</strong>오늘은 ${today()}일차예요.</span>${btn("today", "오늘 수업으로", "pill small")}`;
    else if (count) banner = `<strong>다시 풀어 볼 문제가 ${count}개 있어요.</strong>${btn("review", "복습하기", "pill small")}`;
    else
      banner = `<strong>${label(dateCode())} · ${day}일차</strong><span>365편 중 ${
        Object.values(db.days).filter((x) => x.read).length
      }편 읽었어요.</span>`;
    $("date").innerHTML = banner ? `<div class="note">${banner}</div>` : "";
    const finished = [s.read, [0, 1, 2].every((i) => right("q" + i)), [0, 1, 2, 3, 4].every((i) => right("v" + i)), s.write, checked()];
    $("steps").innerHTML = ["글 읽기", "내용 이해", "낱말·맞춤법", "공책 쓰기", "함께 확인"]
      .map((v, i) =>
        btn(
          "step:" + i,
          `<span class="num">${finished[i] ? ic("tick") : i + 1}</span>${v}`,
          `step ${s.step === i ? "on" : finished[i] ? "done" : ""}`,
          s.step === i ? 'aria-current="step"' : ""
        )
      )
      .join('<span class="join"></span>');
  }
  function pageTop() {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function draw(top = false) {
    stop();
    document.title = `${d.title} · ${day}${demo ? "번 미리보기" : "일차"} 한글쑥쑥`;
    header();
    ui.innerHTML = [read, comprehend, vocabulary, paper, summary][s.step]();
    if (top) pageTop();
  }
  const player = new Audio();
  player.preload = "auto";
  let ticket = 0,
    raf = 0,
    active = null,
    playingAll = false,
    hold = null,
    previous = null;
  function clearPlay() {
    if (active) {
      active.classList.remove("play");
      active.innerHTML = active.dataset.original || ic("ear");
      active = null;
    }
    if (previous) {
      previous.classList.remove("now");
      previous = null;
    }
    const all = $("all");
    if (all) {
      all.classList.remove("play");
      all.innerHTML = ic("play") + "모두 듣기";
    }
  }
  function stop() {
    ticket++;
    cancelAnimationFrame(raf);
    clearTimeout(hold);
    player.onended = player.onerror = player.onplaying = null;
    player.pause();
    playingAll = false;
    clearPlay();
  }
  function speaker(t) {
    return btn("clip:" + t, ic("ear"), "speaker", `aria-label="${t} 듣기" data-voice="${t}"`);
  }
  function tokens(t, em = "") {
    return t
      .split(" ")
      .map((part, i) => {
        const k = part.replace(/[^가-힣]/g, "");
        return btn("speak:" + k, part, `word ${em && k.startsWith(em) ? "clue" : ""}`, `aria-label="${k} 듣기" data-pos="${i}"`);
      })
      .join(" ");
  }
  function line(t, em = "") {
    return `<div class="sentence" data-line="${t}">${speaker(t)}<div>${tokens(t, em)}</div></div>`;
  }
  function speak(t, source, whole = false, index = 0, onEnd = null) {
    stop();
    const job = ticket;
    playingAll = whole;
    const onProblem = () => {
      if (ticket === job) {
        stop();
        say("소리를 열지 못했어요. 음원 폴더가 있는지 확인하고 다시 눌러 주세요.");
      }
    };
    if (!clips[t]) {
      onProblem();
      return;
    }
    if (whole && $("all")) {
      $("all").innerHTML = ic("stop") + "멈추기";
      $("all").classList.add("play");
    }
    let row = source?.closest("[data-line]");
    if (whole) row = Array.from(document.querySelectorAll("#page [data-line]")).find((v) => v.dataset.line === t);
    let stamps = times[t],
      words = [];
    if (source?.classList.contains("word")) {
      previous = source;
      previous.classList.add("now");
      stamps = null;
    } else {
      active = whole ? row?.querySelector(".speaker") : source;
      if (active) {
        active.dataset.original = active.innerHTML;
        active.classList.add("play");
        active.innerHTML = ic("stop");
      }
      if (row) words = [...row.querySelectorAll(".word")];
    }
    function sync() {
      if (ticket !== job) return;
      if (times[t] && stamps && words.length) {
        let k = 0;
        while (k + 1 < stamps.length && stamps[k + 1] <= player.currentTime) k++;
        if (previous !== words[k]) {
          previous?.classList.remove("now");
          previous = words[k];
          previous?.classList.add("now");
        }
      }
      raf = requestAnimationFrame(sync);
    }
    player.onerror = onProblem;
    player.onended = () => {
      if (job !== ticket) return;
      if (onEnd) {
        hold = setTimeout(() => {
          if (job === ticket) onEnd();
        }, 280);
        return;
      }
      if (!whole || index === d.text.length - 1) {
        stop();
        return;
      }
      const i = index + 1;
      hold = setTimeout(() => {
        if (ticket !== job) return;
        if (i === cut()) {
          s.page = 1;
          save();
          ui.innerHTML = read();
        }
        speak(d.text[i], null, true, i);
      }, 380);
    };
    player.src = "audio/" + clips[t] + ".mp3";
    player.preservesPitch = true;
    player.defaultPlaybackRate = slow ? 0.84 : 1;
    player.playbackRate = slow ? 0.84 : 1;
    player.onplaying = () => {
      if (whole && row && matchMedia("(max-width:760px)").matches && row.getBoundingClientRect().bottom > innerHeight - 25)
        row.scrollIntoView({ block: "center" });
    };
    sync();
    player.play().catch(onProblem);
  }
  function scene() {
    return `<div class="art"><img src="art/${d.id}.svg" alt="${d.title} 그림">${chip(`${num(day)}${demo ? "번" : "일차"} · ${d.genre}`)}</div>`;
  }
  const cut = () => Math.ceil(d.text.length / 2);
  function read() {
    const focus = d.v[0][0].replace(/했어요|었어요|어요|습니다|웠어요/g, "");
    return `<section class="sheet story"><aside>${scene()}
 <div class="listenBar">${btn("all", ic("play") + "모두 듣기", "pill yellow", 'id="all"')}
 <div class="rate" aria-label="읽기 속도">${["보통", "느리게"]
   .map((l, k) => btn("rate:" + k, l, "", `aria-pressed="${!!k === slow}"`))
   .join("")}</div></div>
 <p class="tiny">낱말을 누르면 소리가 나요. <span class="wide">한 번 더 누르면 다시 들어요.</span></p>
 </aside>
 <div class="readStage"><div class="kicker">${demo ? "미리보기" : age() <= size && day === today() ? "오늘의 글" : `${day}일차 글`} · 읽기 4분</div>
 <div class="topic" data-line="${d.title}"><h1>${tokens(d.title)}</h1>${speaker(d.title)}</div>
 ${d.text
   .slice(s.page ? cut() : 0, s.page ? undefined : cut())
   .map((t) => line(t, focus))
   .join("")}
 <div class="pager">${btn("previous", ic("back") + "앞쪽", "pageButton", s.page ? "" : "disabled")}<b>${s.page + 1} / 2 쪽</b>${next(
   "advance",
   s.page ? "문제 풀기" : "다음 쪽"
 )}</div></div></section>`;
  }
  function openDialog(title, html, large = false) {
    stop();
    modal.className = large ? "large" : "";
    modal.innerHTML = `<div class="between"><h2>${title}</h2>${btn(
      "close",
      ic("close"),
      "close",
      'aria-label="닫기"'
    )}</div><p id="notice" role="status"></p>${html}`;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  function closeDialog() {
    stop();
    if (modal.open) modal.close();
    reviewing = null;
  }
  modal.addEventListener("cancel", () => {
    stop();
    reviewing = null;
  });
  modal.addEventListener("click", (ev) => {
    if (ev.target === modal) {
      let r = modal.getBoundingClientRect();
      if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) closeDialog();
    }
  });
  let shelf;
  function calendar(preview = demo) {
    const study = !!age() && !preview;
    const initial = study ? (demo ? today() : day) : d.id || 1;
    shelf = { study, page: Math.floor((initial - 1) / 20) };
    openDialog(
      "365편 책장",
      `<div class="between">
 <div class="rate">${btn("calendar:preview", "미리보기", "", `aria-pressed="${!study}"`)}${btn(
   "calendar:study",
   "내 진도",
   "",
   `aria-pressed="${study}" ${!age() ? "disabled" : ""}`
 )}</div>
 ${age() ? btn("today", age() > size ? "마지막 글" : "오늘 수업", "pill small") : btn("start", "오늘부터 시작", "pill small main")}</div>
 <p class="tiny">${
   !study ? "글 번호는 항상 같아요. 미리 풀어도 진도와 시작 날짜는 바뀌지 않아요." : "오늘까지 열린 글이에요. 쉬었던 날의 글도 골라 볼 수 있어요."
 }</p>
 <div class="filters"><input type="search" id="search" autocomplete="off" placeholder="${
   study ? "제목, 일차, 날짜" : "제목 또는 글 번호"
 }" aria-label="글 찾기"><select id="genre" aria-label="글 종류"><option value="">모든 글</option>${[...new Set(lessons.map((a) => a.genre))]
   .sort((a, b) => a.localeCompare(b, "ko"))
   .map((g) => `<option>${g}</option>`)
   .join("")}</select></div>
 <div id="bookcase"></div>`,
      true
    );
    $("search").oninput = $("genre").onchange = () => {
      shelf.page = 0;
      renderShelf();
    };
    renderShelf();
  }
  function renderShelf() {
    const { study } = shelf,
      q = $("search").value.trim().replaceAll(" ", ""),
      g = $("genre").value;
    const match = (name, what) => name.replaceAll(" ", "").includes(what);
    const list = Array.from({ length: study ? today() : size }, (_, i) => [i + 1, byDay(i + 1, !study)]).filter(
      ([n, a]) => (!g || a.genre === g) && (!q || match(a.title, q) || n === +q || match(a.genre, q) || (study && match(label(db.first + n - 1), q)))
    );
    const pages = Math.ceil(list.length / 20);
    shelf.page = Math.min(Math.max(0, pages - 1), Math.max(0, shelf.page));
    const offset = shelf.page * 20;
    const nav = `<div class="pagination">${btn("turn:-1", ic("back") + "앞", "pageButton", shelf.page === 0 ? "disabled" : "")}<span>${
      list.length
    }편 · ${shelf.page + 1} / ${pages}쪽</span>${btn("turn:1", "뒤" + ic("next"), "pageButton", shelf.page >= pages - 1 ? "disabled" : "")}</div>`;
    $("bookcase").innerHTML = list.length
      ? nav +
        `<div class="catalog">${list
          .slice(offset, offset + 20)
          .map(([id, a]) => {
            const h = db.days[id],
              state = !study
                ? ""
                : h?.parent && h.parent !== "later"
                  ? " · 확인"
                  : h?.write
                    ? " · 공책"
                    : h
                      ? " · 이어서"
                      : id === today() && age() <= size
                        ? " · 오늘"
                        : "";
            const date = study ? `${label(db.first + id - 1)} · ` : "";
            return btn(
              (study ? "study:" : "preview:") + id,
              `<img alt="" src="art/${a.id}.svg"><b>${study ? id + "일차" : num(id) + "번"}${state}</b><span>${a.title}</span><small>${date}${
                a.genre
              }</small>`,
              a.id === d.id ? "here" : ""
            );
          })
          .join("")}</div>` +
        (pages > 1 ? nav : "")
      : '<div class="callout">찾는 글이 없어요. 다른 말로 찾아보세요.</div>';
  }

  const cardKey = (id, key) => `${id}-${key}`;
  function shape(entry, key) {
    const i = +key[1],
      a = entry.v[i];
    if (key[0] === "q") {
      const [t, yes, b, c, hints, note] = entry.q[i];
      return { type: "글 속 단서", t, options: [yes, b, c], note, evidence: hints.split(",").map((k) => entry.text[Number(k) - 1]) };
    }
    if (i === 4) {
      const [yes, b, sentence, note] = entry.spell;
      return { type: "맞춤법", t: entry.blank || sentence.replace(yes, "___"), options: [yes, b], note, example: sentence, spelling: true };
    }
    const [word, meaning, sentence] = a;
    if (entry.refs) {
      const k = i % 2,
        [target, gloss, sample] = entry.v[k],
        alt = entry.v.filter((v, j) => j !== k);
      const options = i < 2 ? [gloss, ...(i === 0 && entry.meanings ? entry.meanings : alt.map((v) => v[1]))] : [target, ...alt.map((v) => v[0])];
      return {
        type: ["글 속 낱말", "다른 글의 낱말", "새 문장에 쓰기", "다른 말로 한 번 더"][i],
        t: i < 2 ? target : sample.replace(target, "___"),
        options,
        note: `<strong>${target}</strong><br>${gloss}`,
        example: sample,
        refs: i < 2 ? entry.refs[k] : null,
        gloss,
      };
    }
    const others = entry.v.filter((x, j) => j !== i);
    return {
      type: i < 2 ? "뜻 살피기" : "새 문장에 쓰기",
      t: i < 2 ? word : sentence.replace(word, "___"),
      options: i < 2 ? [meaning, ...others.map((x) => x[1])] : [word, ...others.map((x) => x[0])],
      note: `<strong>${word}</strong><br>${meaning}`,
      example: sentence,
      context: i < 2 ? entry.text.find((t) => t.includes(word.replace(/했어요|웠어요|어요$/, ""))) : null,
    };
  }
  function order(day, key, n, retry) {
    let seed = ((demo ? 0 : db.seed) + 17 * day + Number(key[1]) * 101 + (key[0] === "q" ? 7 : 37) + (retry ? 51 : 0)) >>> 0;
    const ar = Array.from({ length: n }, (_, i) => i);
    function rand() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      seed ^= seed >>> 15;
      return (seed >>> 0) / 2 ** 32;
    }
    rand();
    rand();
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [ar[i], ar[j]] = [ar[j], ar[i]];
    }
    return ar;
  }
  const right = (key) => s.picks[key]?.solved;
  const checked = () => !!s.parent && s.parent !== "later";
  function task(entry, key, progress, review = false) {
    const item = shape(entry, key),
      { type, t, options, note, evidence, example, context } = item;
    const done = progress?.solved,
      last = progress?.last,
      wrong = last > 0 && !done;
    let question = "",
      tip = "";
    if (evidence) {
      question = line(t);
      if (entry.cue && key === "q0" && entry.cue[0].length) question += '<div class="cue">' + entry.cue[0].map((e) => line(e)).join("") + "</div>";
      if (entry.cue && key === "q1") question += '<div class="lead">' + entry.cue[1].replace("___", '<span class="blank">?</span>') + "</div>";
      if (done || wrong) tip = `<b>${done ? "알맞은 답을 찾았어요!" : "단서를 보고 다시 골라요."}</b>${note}${evidence.map((e) => line(e)).join("")}`;
    } else {
      if (t.includes("___")) {
        question = `<h3>${item.spelling ? "바르게 쓴 말을 골라요." : "빈칸에 어울리는 말을 골라요."}</h3><div class="lead">${t.replace(
          "___",
          '<span class="blank">?</span>'
        )}</div>`;
        if (["19-v3", "21-v2", "24-v3", "28-v2"].includes(cardKey(entry.id, key)))
          question += '<div class="hintline">이런 뜻을 찾아요<br><strong>' + entry.v[+key[1]][1] + "</strong></div>";
        if (entry.refs && !item.spelling) question += '<div class="hintline">이런 뜻을 찾아요<br><strong>' + item.gloss + "</strong></div>";
        if (item.spelling) question += `<div class="group">${speaker(example)}<span class="tiny">문장을 듣고 써 볼까요?</span></div>`;
      } else {
        question = `<h3>이 말은 무슨 뜻일까요?</h3><div class="topic"><h2>${t}</h2>${speaker(t)}</div>${
          context ? `<div class="tiny">${context}</div>` : ""
        }`;
      }
      if (item.refs) question += '<div class="cue">' + item.refs.map((e) => line(e, t)).join("") + "</div>";
      if (done) tip = `<b>문장으로 읽어 봐요.</b>${note}${line(example)}`;
      else if (wrong) {
        let selected = options[last],
          pair = entry.v.find((v) => v.includes(selected));
        tip =
          `<b>한 번 더 생각해 봐요.</b>` +
          (item.spelling
            ? note
            : item.refs
              ? `앞뒤를 살펴보고 ‘${t}’에 알맞은 뜻을 찾아요.`
              : pair && t.includes("___")
                ? `<strong>${pair[0]}</strong><br>${pair[1]}<br>이 뜻이 문장에 어울릴까요?`
                : pair
                  ? `고른 뜻은 ‘${pair[0]}’에 어울려요. ${sentenceHint(example, t)}`
                  : note);
      }
    }
    const buttons = order(entry.id, key, options.length, review)
      .map((i, j) => {
        const ok = done && i === 0,
          bad = wrong && i === last;
        return `<div class="choice">${btn(
          (review ? "reviewPick:" : "pick:") + i,
          `<span class="letter">${ok ? ic("tick") : j + 1}</span><span>${options[i]}</span>`,
          `answer ${ok ? "right" : bad ? "wrong" : ""}`,
          `data-option="${i}" ${done ? "disabled" : ""}`
        )}${item.spelling ? "" : speaker(options[i])}</div>`;
      })
      .join("");
    return `<div class="ask">${question}</div><div class="choices">${buttons}</div>${
      tip ? `<div role="status" class="feedback ${wrong ? "try" : ""}">${tip}</div>` : ""
    }`;
  }
  function sentenceHint(t, w) {
    return `‘${t}’에서 ‘${w}’의 뜻을 짐작해 봐요.`;
  }
  function side(title, subtitle, mini = "") {
    return `<aside class="leftPane">${scene()}<div class="line"><strong class="kicker">${title}</strong>${btn(
      "passage",
      ic("book") + "글 보기",
      "pill small"
    )}</div><div class="tiny">${subtitle}</div>${mini}</aside>`;
  }
  function meter(step, total, topic) {
    return `<div class="between">${chip(topic)}<b class="sub">${step} / ${total}</b></div>`;
  }
  function qKey(i) {
    return "q" + (!demo && d.cue && i < 2 && ((Math.imul(d.id, 2654435761) ^ db.seed) >>> 7) & 1 ? 1 - i : i);
  }
  function comprehend() {
    const i = s.qi,
      key = qKey(i),
      p = s.picks[key],
      done = right(key);
    return `<section class="sheet">${side("내용 이해 · 3분", "궁금한 곳은 글을 다시 읽어도 좋아요. 답을 고른 까닭을 말해 보세요.")}
 <div>${i === 3 ? chip("한 번 더 도전") : meter(i + 1, 3, d.topic?.[+key[1]] || ["내용 살피기", "단서 찾기", "생각 잇기"][i])}
 ${task(d, key, p)}
 <div class="qfoot">${btn(i ? "qback" : "step:0", ic("back") + "이전", "pageButton")}
 ${
   done
     ? i < 2
       ? next("qnext", "다음 문제")
       : i === 2
         ? `<div class="group">${btn("bonus", "한 문제 더", "pill small outline")}${next("step:2", "낱말로")}</div>`
         : next("step:2", "낱말로")
     : ""
 }</div></div></section>`;
  }
  function vocabulary() {
    const i = s.vi,
      key = "v" + i;
    return `<section class="sheet">${side(
      "낱말과 맞춤법 · 3분",
      "앞의 두 문제에서는 뜻을 고르고, 다음 두 문제에서는 새 문장에 어울리는 말을 찾아요. 마지막은 맞춤법이에요."
    )}<div>
 ${meter(i + 1, 5, shape(d, key).type)}${task(d, key, s.picks[key])}
 <div class="qfoot">${btn(i ? "vback" : "step:1", ic("back") + "이전", "pageButton")}
 ${right(key) ? next(i === 4 ? "step:3" : "vnext", i === 4 ? "공책으로" : "다음 문제") : ""}</div></div></section>`;
  }
  function answer(key, i) {
    if (right(key)) return;
    let p = s.picks[key] || { tries: 0 };
    p.last = i;
    p.tries++;
    p.solved = i === 0;
    s.picks[key] = p;
    if (!demo && i > 0) recordMiss(day, key);
    save();
    const top = scrollY;
    draw();
    window.scrollTo(0, top);
    let feedback = ui.querySelector(".feedback");
    if (feedback && feedback.getBoundingClientRect().bottom > innerHeight - 16) {
      feedback.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }
  function passage(entry = d) {
    openDialog(
      entry.title,
      `<div class="passage">${entry.text.map((t) => line(t)).join("")}</div><div class="listFoot">${btn(
        "close",
        "문제로 돌아가기",
        "pill main"
      )}</div>`
    );
  }
  function paper() {
    const [prompt, lead, example] = d.write;
    const count = d.length ?? example.split(/(?<=[.?!])\s+/).length;
    const hint = btn("hint", ic("pen") + (s.hint ? "첫마디 보기" : "힌트 보기"), "pill small outline");
    return `<section class="sheet"><aside class="leftPane">${scene()}<div class="line"><strong class="kicker">공책 쓰기 · 4분</strong>${
      writing ? "" : btn("passage", ic("book") + "글 보기", "pill small")
    }</div><p class="tiny">연필과 공책을 준비해요. 소리 내어 말한 뒤 내 문장으로 적어요.</p></aside>
 <div>${chip(`나만의 ${count === 2 ? "두" : count === 3 ? "세" : "두세"} 문장`)}
 ${
   !writing
     ? `<div class="ask">${prompt.map((t) => line(t)).join("")}</div><p>어떤 말로 시작할지 먼저 말해 봐요.</p>
 <div class="qfoot">${btn("step:2", ic("back") + "낱말", "pageButton")}${next("write", s.write ? "다시 써 볼래요" : "쓰기 시작")}</div>${
   s.write ? `<div class="qfoot">${btn("step:4", "쓴 글 확인하기", "pill")}</div>` : ""
 }`
     : `<h2 style="margin-top:14px">공책에 적어 봐요.</h2><div class="group" style="margin-top:12px">${btn(
         "listenPrompt",
         ic("ear") + "과제 다시 듣기",
         "pill small outline"
       )}${s.hint < 2 ? hint : ""}</div>
 <div class="paper">${s.hint >= 1 ? prompt.join(" ") : "마침표와 띄어쓰기도 살펴봐요."}${
   s.hint >= 2 ? `<br><b>${lead}${/[.?]$/.test(lead) ? "" : "…"}</b>` : ""
 }</div>
 <div class="qfoot">${btn("together", "함께 써 볼래요", "pill outline")}${next("written", "다 썼어요")}</div>`
 }
 </div></section>`;
  }
  function counts(prefix, n) {
    const x = Array.from({ length: n }, (_, i) => s.picks[prefix + i]).filter(Boolean);
    return { first: x.filter((e) => e.solved && e.tries === 1).length, solved: x.filter((e) => e.solved).length, answered: x.length };
  }
  function summary() {
    const q = counts("q", 3),
      v = counts("v", 5),
      enough = q.solved === 3 && v.solved === 5 && s.read && s.write === "done";
    const parents = {
      solo: "혼자 썼어요",
      help: "도움을 받아 썼어요",
      copied: "보고 썼어요",
      retry: "다음에 다시 써요",
      later: "아직 확인 전이에요",
    };
    return `<div class="summary"><section class="sheet"><div class="center">${chip(`${day}${demo ? "번" : "일차"} · 함께 확인 1분`)}
 <h2 style="margin-top:14px">${
   enough ? "글을 읽고 내 문장까지 썼어요!" : s.write === "help" ? "함께 한 문장부터 시작해요." : "오늘 배운 것을 함께 살펴봐요."
 }</h2>
 <p>공책에 쓴 글을 가족에게 읽어 주세요.</p></div>
 <div class="stats"><span>독해 첫 시도<b>${q.first} / 3</b>지금까지 ${q.solved}개 해결</span><span>낱말·맞춤법 첫 시도<b>${v.first} / 5</b>지금까지 ${
   v.solved
 }개 해결</span><span>공책<b>${!s.write ? "쓰기 전" : s.write === "help" ? "함께 쓰기" : "썼어요"}</b>${
   ["힌트 없이", "과제 힌트 사용", "첫마디 힌트 사용"][s.hint]
 }</span></div>
 ${
   !s.read || q.solved < 3 || v.solved < 5 || s.write !== "done"
     ? `<div class="line">${!s.read ? btn("step:0", "글 읽기", "pill small") : ""}${
         q.solved < 3 ? btn("resumeQ", "독해 마저 풀기", "pill small") : ""
       }${v.solved < 5 ? btn("resumeV", "낱말 마저 풀기", "pill small") : ""}${
         s.write !== "done" ? btn("step:3", "공책으로", "pill small") : ""
       }</div>`
     : ""
 }
 <div class="callout"><h3>보호자와 확인해요</h3><p>${parents[s.parent] || "공책을 본 보호자가 아이가 어떻게 썼는지 남겨 주세요."}</p>
 <div class="group">${btn("check", checked() ? "확인 내용 바꾸기" : "보호자 확인", "pill main small")} ${
   !checked() && s.parent !== "later" ? btn("later", "나중에 보여 줄래요", "pill outline small") : ""
 }</div></div>
 ${
   s.write === "done"
     ? `<details><summary>${d.clues ? "내가 쓴 글 살피기" : "내 글과 비교할 예시"}</summary><p>${
         d.write[2]
       }</p><p class="tiny">내 생각을 내 말로 써도 좋아요.</p></details>`
     : ""
 }
 <div class="qfoot">${btn("bonus", "다른 문제에 도전", "pill small outline")}${btn("review", "틀린 문제 복습", "pill small")}${
   demo && day < size ? next("preview:" + (day + 1), "다음 글 미리보기") : next("calendar", "다른 글")
 }</div></section></div>`;
  }
  function assess() {
    openDialog(
      "공책을 함께 확인해요",
      `${chip(day + (demo ? "번 · " : "일차 · ") + d.title)}
 <h3 style="margin-top:15px">${d.write[0].join(" ")}</h3>
 <p>아이의 글을 소리 내어 들어 주세요. 글의 단서와 자기 생각이 이어지는지, 문장 끝과 띄어쓰기를 살펴봐 주세요.</p>
 <div class="callout"><b>${d.clues ? "글과 연결해 보기" : "한 가지 예시"}</b><p>${d.write[2]}</p>${
   d.clues ? d.clues.map((t) => line(t)).join("") : "<small>표현은 달라도 괜찮아요. 예시에 맞추어 고치지 않아도 돼요.</small>"
 }</div>
 <p>화면에서 쓴 힌트와 별도로 기록해요. 종이에 쓴 글은 자동으로 채점하지 않아요.</p>
 <div class="group">${["혼자 썼어요", "도움을 받았어요", "보고 썼어요", "다음에 다시 써요"]
   .map((v, i) => btn("assessment:" + ["solo", "help", "copied", "retry"][i], v, "pill small"))
   .join("")}</div>
 ${demo ? '<p class="tiny">미리보기에서는 기록을 저장하지 않아요.</p>' : ""}`
    );
  }
  function guide() {
    openDialog(
      "보호자 안내",
      `<p>한글쑥쑥은 미국과 한국의 일상에서 만나는 소재를 담은 초등 2학년용 365일 수업입니다.</p>
 <div class="callout"><b>처음 수업을 시작할 때</b><p>${
   age()
     ? `${label(db.first)}에 시작해 ${age() > size ? "365일이 지났습니다." : `오늘은 ${today()}일차입니다.`}`
     : "‘오늘부터 시작’을 누른 날이 첫날입니다."
 } 글 365편을 한 번 섞어 이 브라우저에 저장합니다. 같은 날에는 같은 글과 보기가 나옵니다. 기기의 날짜가 바뀌면 새로운 글이 열립니다. 빠뜨린 글은 ‘내 진도’에서 고를 수 있습니다. 365일 뒤에는 복습할 수 있습니다.</p></div>
 <p><b>미리보기</b>에서는 어떤 글이든 기록을 바꾸지 않고 둘러볼 수 있습니다. 학습 기록은 이 브라우저에만 남습니다. 브라우저 데이터를 지우거나 다른 기기로 옮기면 기록이 이어지지 않습니다.</p>
 <p><b>하루 15분</b>을 기준으로 글 읽기 4분, 독해 3분, 낱말과 맞춤법 3분, 공책 쓰기 4분, 함께 확인 1분을 권합니다. 읽는 속도에 따라 시간을 더 주세요.</p>
 <p><b>글 읽기</b>에서는 문장 옆의 소리 단추를 누르거나 낱말을 눌러 들어 보세요. AI가 읽는 한국어 음성입니다. 처음에는 천천히 따라 읽고 마지막에는 혼자 읽어 보세요.</p>
 <p><b>틀린 문제</b>는 다음 날 다시 나옵니다. 하루에 최대 두 문제를 먼저 보여 드립니다. 한 번 틀린 문제는 복습에서 맞히면 3일 뒤에, 두 번 틀리면 2일 뒤에, 세 번 이상 틀리면 바로 다음 날에 다시 나옵니다. 자주 틀리거나 오래 기다린 문제가 먼저 나옵니다. 새 글부터 읽어도 됩니다. 지금 미리 연습해도 다음 복습 날짜는 그대로입니다.</p>
 <div class="group">${btn("calendar:preview", "미리보기", "pill outline")}${
   age() ? btn("calendar:study", "내 진도", "pill") : btn("start", "오늘부터 시작", "pill main")
 }${btn("check", "공책 확인", "pill")}</div>`
    );
  }

  function recordMiss(day, key) {
    const hash = cardKey(day, key),
      c = db.cards[hash] || { id: day, key, misses: 0, stage: 0 };
    c.misses++;
    c.stage = 0;
    c.due = dateCode() + 1;
    c.last = dateCode();
    db.cards[hash] = c;
  }
  function offer() {
    if (demo || !age() || day !== today() || modal.open || db.rounds[dateCode()] || !ready().length) return;
    db.rounds[dateCode()] = true;
    save();
    const sequence = ready().slice(0, 2);
    beginReview(sequence[0], sequence.slice(1));
  }
  function review(offset = 0) {
    reviewing = null;
    const temp = Object.entries(s.picks)
      .filter(([k, v]) => v.tries > 1 || !v.solved)
      .map(([key, v]) => ({ id: day, key, due: 0, misses: v.tries - (v.solved ? 1 : 0), practice: true }));
    const list = demo
      ? temp
      : [
          ...ready(),
          ...cards()
            .filter((c) => c.due > dateCode())
            .sort((a, b) => a.due - b.due || dueSort(a, b)),
        ];
    openDialog(
      "틀린 문제 복습",
      `<p>${
        demo
          ? "미리보기에서는 지금 이 글에서 틀린 문제만 연습해요."
          : ready().length
            ? `오늘 복습할 문제가 ${ready().length}개 있어요. 자주 틀리거나 오래 기다린 문제부터 보여요.`
            : "다음 복습 날이 오기 전에 미리 연습할 수 있어요."
      }</p>` +
        (list.length
          ? list
              .slice(offset, offset + 12)
              .map((c) => {
                const a = byDay(c.id, demo),
                  item = shape(a, c.key);
                return `<div class="revitem"><div><span>${c.id}${demo ? "번" : "일차"} · ${a.title} · ${c.misses}번 틀림 · ${
                  c.practice ? "연습" : c.due <= dateCode() ? "오늘 복습" : label(c.due) + " 복습"
                }</span>${item.t}</div>${btn(
                  "redo:" + c.key + "-" + c.id,
                  !c.practice && c.due <= dateCode() ? "복습" : "연습",
                  "pill small"
                )}</div>`;
              })
              .join("") +
            `<div class="line">${offset ? btn("review:" + (offset - 12), "앞쪽", "pill small") : ""}${
              offset + 12 < list.length ? btn("review:" + (offset + 12), "뒤쪽", "pill small") : ""
            }${btn("close", "닫기", "pill small outline")}</div>`
          : `<div class="callout">아직 모아 둔 문제가 없어요. 도전 문제를 한 번 풀어 볼까요?</div>${btn("bonus", "도전 문제", "pill")}`)
    );
  }
  function beginReview(c, queue = null) {
    reviewing = { id: c.id, key: c.key, p: { tries: 0 }, queue, scheduled: !demo && c.due <= dateCode() };
    reviewTask();
  }
  function reviewTask() {
    const { id, key, p, queue } = reviewing,
      a = byDay(id, demo);
    const finish = queue ? "수업으로" : "마치기";
    openDialog(
      (queue ? "짧은 복습 · " : "") + id + (demo ? "번" : "일차") + " · " + a.title,
      `
 ${
   queue
     ? `<div class="between"><span class="tiny">지난 문제 ${queue.length + 1}개를 다시 만나 봐요.</span>${btn(
         "close",
         "새 글부터 볼래요",
         "pill small outline"
       )}</div>`
     : ""
 }
 <details><summary>원문 다시 보기</summary><div class="passage">${a.text.map((t) => line(t)).join("")}</div></details>${task(a, key, p, true)}
 <p>${reviewing.msg || ""}</p><div class="line">${btn("review", "복습 목록", "pill outline")}${
   p.solved ? (queue?.length ? btn("nextReview", "다음 복습", "pill main") : btn("close", finish, "pill main")) : ""
 }</div>`
    );
  }
  function reviewPick(i) {
    if (!reviewing || reviewing.p.solved) return;
    const { p, id, key, scheduled } = reviewing,
      hash = cardKey(id, key),
      c = db.cards[hash];
    p.last = i;
    p.tries++;
    p.solved = i === 0;
    if (!demo && c && scheduled) {
      if (i > 0) {
        recordMiss(id, key);
        reviewing.msg = "내일 한 번 더 살펴봐요.";
      } else if (p.tries > 1) {
        reviewing.msg = "다시 맞혔어요. 내일 한 번 더 만나요.";
      } else {
        const schedule = c.misses >= 3 ? [1, 2, 4, 7] : c.misses === 2 ? [2, 4, 7] : [3, 7];
        if (c.stage >= schedule.length) {
          delete db.cards[hash];
          reviewing.msg = "여러 날에 걸쳐 혼자 맞혔어요!";
        } else {
          const delay = schedule[c.stage++];
          c.due = dateCode() + delay;
          reviewing.msg = delay + "일 뒤에 한 번 더 만나요.";
        }
      }
      save();
      header();
    } else if (p.solved) reviewing.msg = demo ? "잘했어요. 미리보기라 기록을 남기지 않아요." : "연습을 마쳤어요. 다음 복습 날짜는 그대로예요.";
    reviewTask();
  }

  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-act]");
    if (!b || b.disabled) return;
    const [action, id] = b.dataset.act.split(":"),
      n = Number(id);
    if (action === "clip" || action === "speak") {
      if (b === active) stop();
      else speak(id, b);
      return;
    }
    if (action === "rate") {
      slow = !!n;
      player.defaultPlaybackRate = player.playbackRate = slow ? 0.84 : 1;
      document.querySelectorAll(".listenBar .rate button").forEach((el, i) => el.setAttribute("aria-pressed", String(i === n)));
      return;
    }
    if (action === "all") {
      if (playingAll) {
        stop();
        return;
      }
      if (s.page) {
        s.page = 0;
        save();
        draw();
      }
      speak(d.text[0], null, true, 0);
      return;
    }
    if (action === "listenPrompt") {
      if (active === b) {
        stop();
        return;
      }
      const speakPrompt = (i) => speak(d.write[0][i], b, false, 0, i + 1 < d.write[0].length ? () => speakPrompt(i + 1) : null);
      speakPrompt(0);
      return;
    }
    stop();
    switch (action) {
      case "close":
        closeDialog();
        break;
      case "calendar":
        calendar(id ? id === "preview" : demo);
        break;
      case "turn":
        shelf.page += n;
        renderShelf();
        modal.scrollTop = 0;
        break;
      case "start":
        start();
        break;
      case "today":
        pick(today(), false);
        break;
      case "study":
        if (age() && n <= today()) pick(n, false);
        break;
      case "preview":
        pick(n, true);
        break;
      case "parent":
        guide();
        break;
      case "passage":
        passage();
        break;
      case "step":
        jump(n);
        break;
      case "previous":
        s.page = 0;
        save();
        draw(true);
        break;
      case "advance":
        if (s.page) {
          s.read = true;
          jump(1);
        } else {
          s.page = 1;
          save();
          draw(true);
        }
        break;
      case "pick":
        answer(s.step === 1 ? qKey(s.qi) : "v" + s.vi, n);
        break;
      case "qnext":
        s.qi = Math.min(2, s.qi + 1);
        jump(1);
        break;
      case "qback":
        s.qi = Math.max(0, s.qi - 1);
        jump(1);
        break;
      case "vnext":
        s.vi = Math.min(4, s.vi + 1);
        jump(2);
        break;
      case "vback":
        s.vi = Math.max(0, s.vi - 1);
        jump(2);
        break;
      case "resumeQ":
        s.qi = [0, 1, 2].find((i) => !right(qKey(i))) || 0;
        jump(1);
        break;
      case "resumeV":
        s.vi = [0, 1, 2, 3, 4].find((i) => !right("v" + i)) || 0;
        jump(2);
        break;
      case "bonus":
        s.qi = 3;
        jump(1);
        break;
      case "write":
        writing = true;
        draw();
        break;
      case "hint":
        s.hint = Math.min(2, s.hint + 1);
        save();
        draw();
        break;
      case "together":
        s.write = "help";
        s.parent = "";
        jump(4);
        break;
      case "written":
        s.write = "done";
        s.parent = "";
        jump(4);
        break;
      case "check":
        assess();
        break;
      case "assessment":
        s.parent = id;
        if (id !== "retry") s.write = "done";
        else s.write = "help";
        jump(4);
        say(demo ? "미리보기라 저장하지 않았어요." : "보호자 확인을 기록했어요.");
        break;
      case "later":
        s.parent = "later";
        save();
        draw();
        break;
      case "review":
        review(n || 0);
        break;
      case "redo": {
        let [k, j] = id.split("-");
        beginReview(demo ? { id: +j, key: k } : db.cards[cardKey(+j, k)]);
        break;
      }
      case "nextReview":
        if (reviewing?.queue?.length) beginReview(reviewing.queue[0], reviewing.queue.slice(1));
        break;
      case "reviewPick":
        reviewPick(n);
        break;
    }
  });
  draw();
  offer();
})();
