(function () {
  "use strict";

  const G = window.GREETINGS;
  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(key, fallback) {
      try {
        const v = JSON.parse(localStorage.getItem(key));
        return v === null ? fallback : v;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
    }
  };

  // ---------- Theme ----------
  const root = document.documentElement;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = store.get("theme", prefersDark ? "dark" : "light");
  $("theme-toggle").addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    store.set("theme", root.dataset.theme);
  });

  // ---------- Speech ----------
  function speak(g) {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(g.text);
    u.lang = g.lang;
    speechSynthesis.speak(u);
  }

  // ---------- Hero typewriter ----------
  const heroText = $("hero-text");
  const heroLang = $("hero-lang");
  let heroIndex = 0;
  let typingTimer = null;
  let cycleTimer = null;

  function showHero(index) {
    clearTimeout(typingTimer);
    clearTimeout(cycleTimer);
    heroIndex = (index + G.length) % G.length;
    const g = G[heroIndex];
    heroLang.textContent = g.language;
    heroText.lang = g.lang;
    heroText.dir = g.rtl ? "rtl" : "ltr";

    const chars = Array.from(g.text);
    if (reduceMotion) {
      heroText.textContent = g.text;
      cycleTimer = setTimeout(() => showHero(heroIndex + 1), 4000);
      return;
    }
    let i = 0;
    heroText.textContent = "";
    (function type() {
      heroText.textContent = chars.slice(0, ++i).join("");
      if (i < chars.length) typingTimer = setTimeout(type, 70);
      else cycleTimer = setTimeout(() => showHero(heroIndex + 1), 2500);
    })();
  }

  $("hero-next").addEventListener("click", () => showHero(heroIndex + 1));
  $("hero-speak").addEventListener("click", () => speak(G[heroIndex]));

  // ---------- Explore grid ----------
  const grid = $("grid");
  const seen = new Set(store.get("seen", []));
  $("total-count").textContent = G.length;

  function updateSeen() {
    $("seen-count").textContent = seen.size;
    store.set("seen", Array.from(seen));
  }

  G.forEach((g, index) => {
    const li = document.createElement("li");
    li.dataset.search = (g.language + " " + g.text).toLowerCase();
    const btn = document.createElement("button");
    btn.type = "button";
    if (seen.has(g.language)) btn.classList.add("seen");

    const lang = document.createElement("span");
    lang.className = "lang";
    lang.textContent = g.language;
    const text = document.createElement("span");
    text.className = "text";
    text.lang = g.lang;
    text.dir = g.rtl ? "rtl" : "ltr";
    text.textContent = g.text;
    btn.append(lang, text);

    btn.addEventListener("click", () => {
      speak(g);
      showHero(index);
      if (!seen.has(g.language)) {
        seen.add(g.language);
        btn.classList.add("seen");
        updateSeen();
        if (seen.size === G.length) confetti();
      }
    });
    li.appendChild(btn);
    grid.appendChild(li);
  });
  updateSeen();

  $("search").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    Array.from(grid.children).forEach((li) => {
      li.hidden = q !== "" && !li.dataset.search.includes(q);
    });
  });

  // ---------- Tabs ----------
  const tabs = [$("tab-explore"), $("tab-quiz")];
  tabs.forEach((tab) => tab.addEventListener("click", () => {
    tabs.forEach((t) => {
      const active = t === tab;
      t.setAttribute("aria-selected", String(active));
      $(t.getAttribute("aria-controls")).hidden = !active;
    });
    if (tab.id === "tab-quiz" && !current) nextQuestion();
  }));

  // ---------- Quiz ----------
  let score = 0;
  let streak = 0;
  let best = store.get("best", 0);
  let current = null;
  $("best").textContent = best;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function nextQuestion() {
    let pick;
    do { pick = G[Math.floor(Math.random() * G.length)]; } while (G.length > 1 && pick === current);
    current = pick;
    const others = shuffle(G.filter((g) => g !== current)).slice(0, 3);
    const choices = shuffle([current].concat(others));

    const qt = $("quiz-text");
    qt.textContent = current.text;
    qt.lang = current.lang;
    qt.dir = current.rtl ? "rtl" : "ltr";
    $("feedback").textContent = "";

    const options = $("options");
    options.replaceChildren();
    choices.forEach((g) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = g.language;
      b.dataset.language = g.language;
      b.addEventListener("click", () => answer(g, b));
      options.appendChild(b);
    });
  }

  function answer(choice, btn) {
    const buttons = Array.from($("options").children);
    buttons.forEach((b) => { b.disabled = true; });

    if (choice === current) {
      score++;
      streak++;
      btn.classList.add("correct");
      $("feedback").textContent = "Correct! 🎉";
      if (streak % 5 === 0) confetti();
    } else {
      streak = 0;
      btn.classList.add("wrong");
      buttons.find((b) => b.dataset.language === current.language).classList.add("correct");
      $("feedback").textContent = "Not quite — that's " + current.language + ".";
    }
    if (score > best) { best = score; store.set("best", best); }
    $("score").textContent = score;
    $("streak").textContent = streak;
    $("best").textContent = best;
    speak(current);
    setTimeout(nextQuestion, 1400);
  }

  // ---------- Confetti ----------
  const canvas = $("confetti");
  const ctx = canvas.getContext("2d");

  function confetti() {
    if (reduceMotion) return;
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    const colors = ["#3b6fe0", "#1f9d55", "#e0a63b", "#d64545", "#8a5cf6"];
    const parts = Array.from({ length: 150 }, () => ({
      x: canvas.width / 2,
      y: canvas.height / 3,
      vx: (Math.random() - 0.5) * 12,
      vy: Math.random() * -12 - 2,
      size: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI
    }));
    let frames = 0;
    (function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts.forEach((p) => {
        p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.rot += 0.1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });
      if (++frames < 150) requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    })();
  }

  showHero(0);
})();
