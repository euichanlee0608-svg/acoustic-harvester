(function () {
  "use strict";
  var H = window.HARV; if (!H) return;
  var reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var FREQ = H.freq, ENVS = H.envs, NB = FREQ.length, NENV = ENVS.length;

  /* ================= i18n ================= */
  var EN = {
    title: "Power from noise", nav_detail: "About",
    where: "Sound source", wave_l: "wave", life_l: "lives", low: "low pitch", high: "high pitch",
    c_long: "Long", c_short: "Short", c_gather: "Gather", c_spread: "Spread",
    g_start: "Start challenge", lb_view: "Rankings",
    g_note: "An educational simulation built on 11 real measured noise spectra and a simplified piezoelectric-cantilever model.",
    lb_h: "Rankings", lb_lead: "Ranked by waves survived. Ties go to the higher total harvest.",
    ex_h: "Why spread them out?",
    ex_p1: "Put every wire on one pitch and you harvest a lot from that noise, then almost nothing once it changes. Spread them out and you harvest evenly in every environment. That is the heart of this research.",
    ex_p2: "A real harvester wire absorbs only <b>a very narrow band</b>. So the wire lengths are spread out to give many resonant frequencies covering a wide band, a <b>broadband array</b>, verified across 11 measured noise environments.",
    tline: "Technical detail", tb_cmp: "Compare", tb_how: "Method", tb_fd: "Findings", tb_env: "Noise",
    res_h: "Broadband vs narrowband",
    res_sub: "The two designs compared across 11 measured noise environments. Narrowband is high only in its own environment and collapses elsewhere, and it is fragile to fabrication error. Broadband harvests evenly everywhere.",
    n1t: "Even means robust", n1: "The broadband array averages 104 fW across 11 environments, at <b>93.1%</b> uniformity, and is about <b>10×</b> more robust to fabrication error than narrowband.",
    n2t: "The narrowband limit", n2: "A single resonance has a 3-dB bandwidth of about 12 Hz. If fabrication error shifts the frequency even that much, most wires miss their target and the output drops sharply.",
    how_h: "How it works",
    how_sub: "Power is integrated from the resonance and damping of a cylindrical piezoelectric cantilever wire, then evaluated across many noise environments.",
    m_phys_t: "The resonant harvester", m_phys: "Each wire's length and diameter set its resonant frequency f<sub>n</sub>, and it absorbs noise energy only in a narrow band around it. Power comes out through electromechanical coupling.",
    m_des_t: "Length-distributed array", m_des: "Spreading the lengths of 300 wires over a normal distribution gives them different f<sub>n</sub> values, so the array as a whole covers a wide frequency band.",
    m_eval_t: "Cross-environment robustness", m_eval: "With an SDOF electromechanical model and bootstrap confidence intervals, both the mean and the spread of performance are measured across 11 real noise environments.",
    m_game_t: "This simulator", m_game: "The game above is a simplified version of that idea. It uses 12 wire lengths, and each length is drawn as a row of four wires running front to back. Wave height is the measured loudness at that pitch, and the drop after the wires is what they caught.",
    fd_h: "What the study showed",
    fd1t: "Narrowband is strong only in its own environment.", fd1: "An ideal single-resonance design gives high output in its design environment but drops sharply in others.",
    fd2t: "With fabrication error, broadband wins.", fd2: "Once realistic process error is included, narrowband falls behind broadband even in its own design environment, because a frequency shift larger than the bandwidth breaks the output.",
    fd3t: "Broadband harvests evenly across 11 environments.", fd3: "The length-distributed array held 93.1% uniform, stable performance across 11 different noise environments. The mean power is similar, but the spread is far smaller.",
    fd4t: "The numbers came from measurement and verification.", fd4: "The noise is real measured spectra, the physics is a standard piezoelectric-cantilever model (PZT-5A, 70 dB SPL), and the results are checked with bootstrap confidence intervals.",
    env_h: "The 11 measured noises", env_sub: "Low pitch (40&nbsp;Hz) is on the left, high pitch (1200&nbsp;Hz) on the right. Each place is loud at a different pitch. Heights are scaled to each place's own maximum.",
    ft_desc: "An interactive simulator of research on broadband piezoelectric harvester arrays that capture energy from noise. It is built on real measured noise spectra and a standard piezoelectric-cantilever model; the game at the top simplifies the principle so you can operate it directly. Personal research portfolio.",
    ft_back: "More in the Workshop →",
    // aria labels
    prev: "Previous place", next: "Next place", close: "Close", a_len: "Wire length, long on the left, short on the right", a_spr: "Spread of lengths, gathered on the left, spread on the right",
    // runtime
    r_score: "harvest", over_t: "Blackout",
    lb_ph: "Your name", lb_sub: "Submit", lb_sending: "Submitting…",
    lb_slow: "Taking longer than usual. No need to press again.",
    lb_ok: "Submitted", lb_fail: "Could not submit (invalid run)",
    lb_net: "Could not reach the server. Please try again.", lb_fast: "Too quick. Wait a moment and try again.",
    lb_cap: "You have reached today's submission limit. Try again tomorrow.", lb_busy: "The server is busy. Try again in a moment.",
    lb_empty: "No scores yet. Be the first.", lb_off: "Could not load the rankings. Close this and open it again in a moment.",
    lb_loading: "Loading…", again: "Play again", practice: "Practice",
    no3d: "This device could not open the 3D view. The controls below still work.",
    co_intro: "Sound is rolling in. Only wires of the right length sway, and swaying makes power.",
    co_match: "The lengths match, so power flows. Now change the place with the arrows.",
    co_lost: "The sound changed and most of it slips past. Try spreading them out.",
    co_seek: "Slide the wires to where the waves are tall.",
    co_more: "Close. Spread a little more, or slide toward the tall waves.",
    co_even: "Mixed lengths keep the power on in every place. Ready for the challenge?",
    ru_start: "Keep the power above the white line. The place keeps changing.",
    ru_new: "New place. Slide the wires toward the tall waves.",
    ru_up: "Good. The white line rises a little with every wave.",
  };
  var KO_ENV = { "Cafe A": "카페 A", "Traffic": "교통", "Transit": "대중교통", "Cafe B": "카페 B", "Kitchen": "주방", "Office": "사무실", "Crowd": "인파", "Street": "거리", "Workshop": "작업장", "Machinery": "기계", "Cafe C": "카페 C" };
  var lang = "ko";
  function T(k, ko) { return lang === "en" ? (EN[k] != null ? EN[k] : ko) : ko; }
  function rankTxt(n) { return lang === "en" ? "#" + n : n + "위"; }
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-k]").forEach(function (el) {
      if (el.dataset.ko == null) el.dataset.ko = el.innerHTML;
      var v = (lang === "en") ? EN[el.dataset.k] : null;
      el.innerHTML = (v != null) ? v : el.dataset.ko;
    });
    document.querySelectorAll("[data-al]").forEach(function (el) {
      if (el.dataset.alko == null) el.dataset.alko = el.getAttribute("aria-label");
      el.setAttribute("aria-label", T(el.dataset.al, el.dataset.alko));
    });
    if (GAME) GAME.refresh();
    drawEnvs();
  }
  document.querySelectorAll(".langtog button").forEach(function (b) {
    b.addEventListener("click", function () {
      lang = b.dataset.lang;
      document.querySelectorAll(".langtog button").forEach(function (x) { x.classList.toggle("on", x === b); });
      applyLang();
    });
  });
  function envName(i) { var n = ENVS[i].name; return lang === "en" ? n : (KO_ENV[n] || n); }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }

  /* ================= LEADERBOARD ================= */
  var LB_URL = "https://kjlknxwzpmdzawwrurva.supabase.co/functions/v1/harvester-leaderboard";
  function lbPost(body) {
    var o = { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) };
    try { if (window.AbortSignal && AbortSignal.timeout) o.signal = AbortSignal.timeout(12000); } catch (_) {}
    return fetch(LB_URL, o).then(function (r) { return r.json(); });
  }
  function lbSubmit(name, st) { return lbPost({ action: "submit", name: name, waves: st.waves, score: st.score }); }
  // server err codes -> what the visitor can do next (rule 12)
  function lbErr(r) {
    var e = r && r.err;
    if (e === "too_fast") return T("lb_fast", "너무 빨리 눌렀습니다. 잠시 뒤 다시 눌러 주세요.");
    if (e === "daily_cap") return T("lb_cap", "오늘 등록할 수 있는 횟수를 다 썼습니다. 내일 다시 등록해 주세요.");
    if (!e || e === "insert") return T("lb_busy", "서버가 잠시 바쁩니다. 잠시 뒤 다시 눌러 주세요.");
    return T("lb_fail", "등록 실패 (기록이 유효하지 않습니다)");
  }
  function lbRow(rank, name, big, small) {
    return '<li><span class="lb-rank">' + rank + '</span><span class="lb-name">' + esc(name) +
      '</span><span class="lb-val">' + big + '</span><span class="lb-sm">' + small + '</span></li>';
  }
  function renderLB(d) {
    var el = document.getElementById("lb-list"); if (!el) return;
    var empty = '<li class="lb-empty">' + T("lb_empty", "아직 기록이 없습니다. 첫 주자가 되어보세요.") + '</li>';
    if (!d || !d.ok) { el.innerHTML = '<li class="lb-empty">' + T("lb_off", "순위표를 불러오지 못했습니다. 닫고 잠시 뒤 다시 열어 주세요.") + '</li>'; return; }
    el.innerHTML = d.scores.length ? d.scores.map(function (r, i) {
      return lbRow(i + 1, r.name, lang === "en" ? r.waves + (r.waves == 1 ? " wave" : " waves") : r.waves + " 웨이브", T("r_score", "수확") + " " + Math.round(r.score)); }).join("") : empty;
  }
  function lbFetch() {
    lbPost({ action: "top" }).then(renderLB)
      .catch(function (e) { console.warn("leaderboard load failed", e); var el = document.getElementById("lb-list"); if (el) el.innerHTML = '<li class="lb-empty">' + T("lb_off", "순위표를 불러오지 못했습니다. 닫고 잠시 뒤 다시 열어 주세요.") + '</li>'; });
  }
  var lbmodal = document.getElementById("lbmodal");
  var lbFrom = null;
  function openLB() {
    if (!lbmodal) return;
    var el = document.getElementById("lb-list"); el.innerHTML = '<li class="lb-empty">' + T("lb_loading", "불러오는 중…") + '</li>';
    var wait = el.firstChild; setTimeout(function () { if (wait.parentNode) wait.textContent = T("lb_slow", "평소보다 오래 걸립니다. 다시 누르지 않아도 됩니다."); }, 4000);
    lbFrom = document.activeElement; lbmodal.classList.add("on"); lbmodal.setAttribute("aria-hidden", "false"); document.getElementById("lbclose").focus(); lbFetch();
  }
  function closeLB() {
    if (!lbmodal || !lbmodal.classList.contains("on")) return;
    if (lbFrom && lbFrom.focus) lbFrom.focus({ preventScroll: true });
    lbmodal.classList.remove("on"); lbmodal.setAttribute("aria-hidden", "true");
  }
  if (lbmodal) {
    document.getElementById("lbclose").onclick = closeLB;
    lbmodal.addEventListener("click", function (e) { if (e.target === lbmodal) closeLB(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLB(); });
    document.addEventListener("click", function (e) { if (e.target.closest("[data-lb]")) openLB(); });
    if (/[?&]lb/.test(location.search)) setTimeout(openLB, 400);
  }

  /* ================= GAME ================= */
  var GAME = (function () {
    var $ = function (id) { return document.getElementById(id); };
    var stage = $("stage"), cv = $("scene"), view = $("view"), banner = $("gbanner"), startBtn = $("startbtn"), coach = $("coach");
    // Rules (NW, HW, MORPH, SCORE_RATE, BROWN_LIMIT, waveDur, thresh, coverage, step) decide what a leaderboard entry means.
    // They are the same as the version archived in archive/2026-12: do not change them without resetting the board.
    // HW 1.6: an even spread captures ~0.60-0.65, a tuned robust layout ~0.77 (was 2.3 -> even 0.85, never lost)
    var NW = 12, HW = 1.6;
    var wp = [], S = new Float64Array(NB), tgt = 0, prevTgt = 0;
    var state = "ready";                                    // ready (free practice) | run | over
    var wave, lives, score, capNow, waveTimer, brownTimer;
    var MORPH = 2.6, SCORE_RATE = 150, BROWN_LIMIT = 2.2;
    function waveDur() { return Math.max(3.0, 6.2 - wave * 0.26); }
    function thresh() { return Math.min(0.95, 0.40 + wave * 0.022); }   // keeps rising, so every run ends

    /* The two controls move the same 12 wire positions the old game dragged one by one:
       mid = centre of the row, half = half its width, wires evenly spaced in between. */
    var mid, half, HALF_MIN = 3.5, HALF_MAX = (NB - 1) / 2;
    function place(m, h) {
      mid = Math.max(0, Math.min(NB - 1, m)); half = Math.max(HALF_MIN, Math.min(HALF_MAX, h));
      var lo = Math.max(0, mid - half), hi = Math.min(NB - 1, mid + half);
      for (var i = 0; i < NW; i++) wp[i] = lo + (i + 0.5) / NW * (hi - lo);
      sync("len", mid / (NB - 1)); sync("spr", (half - HALF_MIN) / (HALF_MAX - HALF_MIN)); dirty = true;
    }
    function sync(id, v) { var el = $(id); el.value = Math.round(v * 1000); el.parentNode.style.setProperty("--v", v); }

    function reset() {
      place(HALF_MAX, HALF_MAX);                            // even spread, the same opening layout as before
      tgt = 3; prevTgt = 3; for (var j = 0; j < NB; j++) S[j] = ENVS[tgt].psd[j];
      wave = 1; lives = 3; score = 0; capNow = 1; waveTimer = waveDur(); brownTimer = 0; dark = 0;
    }
    function start() {
      demo = null; reset(); setState("run"); sinceEnv = 0; showEnv();
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      $("len").focus({ preventScroll: true });
    }
    function practice() { reset(); place(39.5, HALF_MIN); setState("ready"); showEnv(); }
    function setState(s) { state = s; stage.classList.toggle("run", s === "run"); stage.classList.toggle("over", s === "over"); banner.hidden = s !== "over"; dirty = true; }

    function coverage() {
      var c = new Float64Array(NB);
      for (var i = 0; i < NW; i++) { var p = wp[i], lo = Math.max(0, (p - 8) | 0), hi = Math.min(NB, (p + 9) | 0);
        for (var j = lo; j < hi; j++) { var u = (j - p) / HW; c[j] += 1 / (1 + u * u); } }
      for (var j = 0; j < NB; j++) if (c[j] > 1) c[j] = 1;
      return c;
    }
    function listen(dt) {                                   // sound settles toward the current place, then measure the caught share
      var e = ENVS[tgt].psd, a = Math.min(1, dt * MORPH), st = 0;
      for (var j = 0; j < NB; j++) { S[j] += (e[j] - S[j]) * a; st += S[j]; }
      return st;
    }
    function step(dt) {
      var st = listen(dt);
      // wave change
      waveTimer -= dt;
      if (waveTimer <= 0) { prevTgt = tgt; do { tgt = (Math.random() * NENV) | 0; } while (tgt === prevTgt); wave++; waveTimer = waveDur(); showEnv(); }
      // capture
      var c = coverage(), cap = 0; for (var j = 0; j < NB; j++) cap += S[j] * c[j];
      capNow = st > 0 ? cap / st : 0;
      score += capNow * dt * SCORE_RATE;
      // blackout logic
      var th = thresh();
      if (capNow < th) brownTimer += dt; else brownTimer = Math.max(0, brownTimer - dt * 1.7);
      if (brownTimer >= BROWN_LIMIT) { lives--; brownTimer = 0; dark = 1.1; if (lives <= 0) return over(); }
    }
    function rest(dt) {                                     // practice: same physics, no clock
      var st = listen(reduce ? 1 : dt), c = coverage(), cap = 0;
      for (var j = 0; j < NB; j++) cap += S[j] * c[j];
      capNow = st > 0 ? cap / st : 0;
    }

    function over() {
      setState("over");
      var stats = { waves: wave, score: Math.round(score) }, got = Math.floor(capNow * 100), need = Math.ceil(thresh() * 100), where = tgt;
      function text() {
        return lang === "en"
          ? ["You lasted <b>" + stats.waves + "</b> " + (stats.waves === 1 ? "wave" : "waves") + " and harvested <b>" + stats.score + "</b>.",
            "The last place was " + envName(where) + ". Your wires caught " + got + "% of the sound, and " + need + "% was needed."]
          : ["<span><b>" + stats.waves + "</b>웨이브까지</span> 버티고 <span><b>" + stats.score + "</b>만큼</span> 거뒀습니다.",
            "마지막 장소는 " + envName(where) + ". 소리의 <span>" + need + "%를</span> 거둬야 했는데 <span>" + got + "%에</span> 그쳤습니다."];
      }
      var tx = text();
      banner.innerHTML =
        '<h2 tabindex="-1">' + T("over_t", "정전") + '</h2><p class="sum">' + tx[0] + '</p><p>' + tx[1] + '</p>' +
        '<form class="lbform" id="lbform"><input id="lbname" maxlength="16" autocomplete="off" spellcheck="false" aria-label="' + T("lb_ph", "순위에 남길 이름") + '" placeholder="' +
        T("lb_ph", "순위에 남길 이름") + '"><button class="btn" type="submit">' + T("lb_sub", "등록") + '</button></form>' +
        '<div class="lbmsg" id="lbmsg" role="status"></div>' +
        '<button class="btn" type="button" id="again">' + T("again", "다시 하기") + '</button>' +
        '<div class="btnrow"><button class="btn ghost" type="button" id="practice">' + T("practice", "연습하기") + '</button>' +
        '<button class="btn ghost" type="button" data-lb>' + T("lb_view", "순위보기") + '</button></div>';
      $("again").onclick = start; $("practice").onclick = practice;
      banner.querySelector("h2").focus({ preventScroll: true });
      var form = $("lbform"), msg = $("lbmsg");
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var nmEl = $("lbname"), nm = nmEl.value.trim();
        if (!nm) { nmEl.focus(); return; }
        form.querySelector("button").disabled = true; msg.className = "lbmsg"; msg.textContent = T("lb_sending", "등록 중…");
        var slow = setTimeout(function () { msg.textContent = T("lb_slow", "평소보다 오래 걸립니다. 다시 누르지 않아도 됩니다."); }, 4000);
        lbSubmit(nm, stats).then(function (r) {
          clearTimeout(slow);
          if (r && r.ok) { msg.innerHTML = T("lb_ok", "등록 완료") + ' · <b>' + rankTxt(r.rank) + '</b>'; form.style.display = "none"; lbFetch(); }
          else { console.warn("leaderboard submit rejected", r && r.err); msg.className = "lbmsg err"; msg.textContent = lbErr(r); form.querySelector("button").disabled = false; }
        }).catch(function (e) { clearTimeout(slow); console.warn("leaderboard submit failed", e); msg.className = "lbmsg err"; msg.textContent = T("lb_net", "연결이 불안정해 등록하지 못했습니다. 다시 눌러 주세요."); form.querySelector("button").disabled = false; });
      });
    }

    /* ---- words and gauge ---- */
    var dark = 0, sinceEnv = 0, travelled = false;
    function put(el, t) { if (el.textContent !== t) el.textContent = t; }
    function showEnv() {
      var w = $("env").parentNode; put($("env"), envName(tgt)); sinceEnv = 0; dirty = true;
      w.classList.remove("swap"); void w.offsetWidth; w.classList.add("swap");
    }
    function line() {
      if (state === "run") {
        if (dark > 0) return lang === "en" ? "Blackout. " + lives + (lives === 1 ? " life left." : " lives left.") : "정전됐습니다. 목숨이 " + lives + "개 남았습니다.";
        if (capNow < thresh() && brownTimer > .35) { var s = (BROWN_LIMIT - brownTimer).toFixed(1); return lang === "en" ? "Too little power. Blackout in " + s + " s" : "전기가 모자랍니다. " + s + "초 뒤 정전"; }
        if (wave === 1) return T("ru_start", "전기를 흰 선 위로 지키세요. 장소는 계속 바뀝니다.");
        return sinceEnv < 2.2 ? T("ru_new", "장소가 바뀌었습니다. 물결이 높은 쪽으로 맞추세요.") : T("ru_up", "좋습니다. 흰 선은 웨이브마다 조금씩 올라갑니다.");
      }
      if (demo) return T("co_intro", "소리가 밀려옵니다. 길이가 맞는 와이어만 흔들리며 전기를 냅니다.");
      if (half < 14) return capNow >= .55 ? T("co_match", "길이가 맞아 전기가 모입니다. 이제 화살표로 장소를 바꿔 보세요.")
        : travelled ? T("co_lost", "소리가 달라지니 많이 놓칩니다. 와이어를 펼쳐 보세요.") : T("co_seek", "물결이 높은 쪽으로 와이어를 옮겨 보세요.");
      return capNow >= .59 ? T("co_even", "길이를 섞으면 어디서나 고르게 거둡니다. 이제 도전해 보세요.") : T("co_more", "조금 더 펼치거나, 물결이 높은 쪽으로 옮겨 보세요.");
    }
    function hud() {
      var pct = Math.round(capNow * 100), th = thresh(), run = state === "run", low = run && capNow < th;
      put($("mnow"), lang === "en" ? "Catching " + pct + "% of the sound" : "소리의 " + pct + "%를 거두는 중");
      put($("mneed"), run ? (lang === "en" ? "need " + Math.ceil(th * 100) + "%" : Math.ceil(th * 100) + "% 필요") : "");
      $("fill").style.clipPath = "inset(0 " + (100 - Math.min(1, capNow) * 100).toFixed(1) + "% 0 0 round 5px)";
      $("need").style.left = (th * 100).toFixed(1) + "%";
      $("meter").classList.toggle("low", low);
      put(coach, line()); coach.classList.toggle("warn", run && (dark > 0 || (low && brownTimer > .35)));
      if (run) { put($("wave"), "" + wave); put($("lives"), "" + lives); put($("score"), "" + Math.round(score)); $("lifebox").classList.toggle("hit", dark > 0); }
    }

    /* ---- controls ---- */
    function takeOver() { demo = null; dirty = true; }
    function slider(id, set) {
      var el = $(id), row = el.closest(".sl"), tr = el.parentNode, on = false;
      function at(e) { var r = tr.getBoundingClientRect(); set(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))); }
      row.addEventListener("pointerdown", function (e) { if (e.button) return; takeOver(); on = true; try { row.setPointerCapture(e.pointerId); } catch (_) {} at(e); el.focus({ preventScroll: true }); if (e.pointerType === "mouse") e.preventDefault(); });
      row.addEventListener("pointermove", function (e) { if (on) at(e); });
      function up() { on = false; } row.addEventListener("pointerup", up); row.addEventListener("pointercancel", up);
      el.addEventListener("input", function () { takeOver(); set(el.value / 1000); });
    }
    slider("len", function (v) { place(v * (NB - 1), half); });
    slider("spr", function (v) { place(mid, HALF_MIN + v * (HALF_MAX - HALF_MIN)); });
    // the wires can also be pushed sideways directly
    var gx = null, gm = 0;
    cv.addEventListener("pointerdown", function (e) { if (state === "over" || e.button) return; takeOver(); gx = e.clientX; gm = mid; cv.classList.add("drag"); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
    cv.addEventListener("pointermove", function (e) { if (gx !== null) place(gm + (e.clientX - gx) / (three ? three.pxPerBin() : 4), half); });
    function drop() { gx = null; cv.classList.remove("drag"); } cv.addEventListener("pointerup", drop); cv.addEventListener("pointercancel", drop);
    function go(d) { if (demo) place(39.5, HALF_MIN); takeOver(); travelled = true; prevTgt = tgt; tgt = (tgt + d + NENV) % NENV; showEnv(); }
    $("prev").onclick = function () { go(-1); }; $("next").onclick = function () { go(1); };
    startBtn.onclick = start;

    /* ---- drawing ---- */
    var three = null, dirty = true, demo = null;
    try { three = window.HarvScene(cv, FREQ, NW, reduce); }
    catch (e) { console.warn("3D view unavailable", e); }
    function resize() {
      if (!three) { view.classList.add("off"); view.textContent = T("no3d", "이 기기에서는 3D 화면을 열지 못했습니다. 아래 조작은 그대로 됩니다."); return; }
      var a = stage.getBoundingClientRect(), b = view.getBoundingClientRect();
      if (b.width && b.height > 20) { var x = three.layout(a.width, a.height, { left: b.left - a.left, top: b.top - a.top, width: b.width, height: b.height }), E = $("edge").style; E.paddingLeft = Math.max(0, x[0] - b.left + a.left) + "px"; E.paddingRight = Math.max(0, b.right - a.left - x[1]) + "px"; }
      dirty = true;
    }
    function hears(c) {                                     // how loud the sound is at each wire's own pitch, 0..1
      var m = 0, out = [], i, j; for (j = 0; j < NB; j++) if (S[j] > m) m = S[j];
      for (i = 0; i < NW; i++) { var a = 0, w = 0; for (j = 0; j < NB; j++) { var u = (j - wp[i]) / HW, l = 1 / (1 + u * u); if (l < .05) continue; a += S[j] * l; w += l; } out.push(m ? Math.min(1, a / w / m) : 0); }
      return out;
    }
    var last = 0, inView = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; }).observe(stage);
    function loop(t) {
      requestAnimationFrame(loop);
      var dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
      if (state === "run") { sinceEnv += dt; if (dark > 0) dark -= dt; step(dt); dirty = true; }
      else if (!inView) return;
      if (demo) {                                           // opening: short wires slide until they meet the sound they can hear
        demo.t += dt; var u = Math.max(0, Math.min(1, (demo.t - 1) / 2.4)); u = u * u * (3 - 2 * u);
        place(68 + (39.5 - 68) * u, HALF_MIN); if (demo.t > 5.2) demo = null;
      }
      if (reduce && !dirty) return;
      if (state !== "run") rest(dt);
      dirty = false; hud();
      if (three && inView) { var c = coverage(); three.update(S, c, wp, hears(c), state === "over" || dark > 0, dt); }
    }
    addEventListener("resize", resize);
    reset(); place(39.5, HALF_MIN); if (!reduce) { demo = { t: 0 }; place(68, HALF_MIN); }
    put($("env"), envName(tgt)); hud(); resize(); requestAnimationFrame(loop);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
    if (/[?&]play/.test(location.search)) setTimeout(start, 300);
    return { refresh: function () { put($("env"), envName(tgt)); hud(); resize(); } };
  })();

  /* ============ measured spectra (peaks differ) ============ */
  function drawEnvs() {
    document.getElementById("cmp").innerHTML = ENVS.map(function (e, i) {
      var mx = Math.max.apply(null, e.psd) || 1, w = 100, h = 38, pts = [];
      for (var j = 0; j < NB; j++) pts.push((j / (NB - 1) * w).toFixed(1) + "," + (h - e.psd[j] / mx * (h - 3)).toFixed(1));
      return '<div class="envmini"><svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true">' +
        '<polygon points="0,' + h + ' ' + pts.join(" ") + ' ' + w + ',' + h + '" fill="#4f8a96"/></svg>' +
        '<span>' + esc(envName(i)) + '</span></div>';
    }).join("");
  }
  drawEnvs();

  /* ============ technical detail: one tab at a time ============ */
  var tabs = [].slice.call(document.querySelectorAll('[role="tab"]'));
  function pickTab(b) {
    tabs.forEach(function (x) { var on = x === b; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
  }
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () { pickTab(b); });
    b.addEventListener("keydown", function (e) { var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { var n = tabs[(i + d + tabs.length) % tabs.length]; pickTab(n); n.focus(); } });
  });
  if (location.hash === "#detail") document.getElementById("detail").open = true;
})();
