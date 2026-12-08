// ─────────────────────────────────────────────
//  Portfolio links — replace "#" with real URLs
// ─────────────────────────────────────────────
const LINKS = {
  drive: "#",
  behance: "#",
  youtube: "#",
};
const EMAIL = "yashw2003@gmail.com";

document.querySelectorAll("[data-link]").forEach((a) => {
  const url = LINKS[a.dataset.link];
  if (url && url !== "#") a.href = url;
});

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s) => document.querySelector(s);
const FPS = 24;

// Frames → "HH:MM:SS:FF"
function toTC(frames) {
  const f = Math.floor(frames % FPS);
  const s = Math.floor(frames / FPS) % 60;
  const m = Math.floor(frames / FPS / 60) % 60;
  const h = Math.floor(frames / FPS / 3600);
  return [h, m, s, f].map((n) => String(n).padStart(2, "0")).join(":");
}

// ── Film leader intro (once per visit) ──
(function leader() {
  const el = $("#leader");
  let seen = false;
  try { seen = sessionStorage.getItem("yw-leader") === "1"; } catch (e) {}
  const finish = () => {
    el.classList.add("done");
    try { sessionStorage.setItem("yw-leader", "1"); } catch (e) {}
  };
  if (seen || reduceMotion || location.search.includes("nointro")) { el.remove(); return; }
  const num = $("#leaderNum");
  let n = 3;
  const t = setInterval(() => {
    n -= 1;
    if (n <= 0) { clearInterval(t); finish(); return; }
    num.textContent = n;
  }, 600);
  $("#leaderSkip").addEventListener("click", () => { clearInterval(t); finish(); });
})();

// ── Mobile menu ──
const burger = $("#burger");
const mobileMenu = $("#mobileMenu");
burger.addEventListener("click", () => {
  burger.classList.toggle("open");
  mobileMenu.classList.toggle("open");
});
mobileMenu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    burger.classList.remove("open");
    mobileMenu.classList.remove("open");
  })
);

// ── Scroll = playback: timecode + scrubber + active tab ──
const REEL_SECONDS = 150; // whole page = a 2:30 reel
const topTc = $("#topTc");
const scrubFill = $("#scrubFill");
const scrubHead = $("#scrubHead");
const sections = [...document.querySelectorAll("main section[id]")];
const tabs = [...document.querySelectorAll(".tabs a")];

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? Math.min(1, scrollY / max) : 0;
  topTc.textContent = toTC(p * REEL_SECONDS * FPS);
  scrubFill.style.width = p * 100 + "%";
  scrubHead.style.left = p * 100 + "%";

  let current = sections[0].id;
  for (const s of sections) if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id;
  tabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === current));
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ── J / K / L keys: previous / stop / next section ──
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test(e.target.tagName)) return;
  const key = e.key.toLowerCase();
  if (!["j", "k", "l"].includes(key)) return;
  const tops = sections.map((s) => s.offsetTop - 60);
  let idx = tops.findIndex((t, i) => scrollY + 5 >= t && (i === tops.length - 1 || scrollY + 5 < tops[i + 1]));
  if (idx < 0) idx = 0;
  if (key === "l") idx = Math.min(sections.length - 1, idx + 1);
  if (key === "j") idx = Math.max(0, scrollY - tops[idx] > 40 ? idx : idx - 1);
  scrollTo({ top: tops[idx], behavior: reduceMotion ? "auto" : "smooth" });
});

// ── Hero word swap ──
(function swapWords() {
  const words = [
    "Hooks in the first second.",
    "Stories that hold to the last frame.",
    "Shot it. Cut it. Graded it.",
    "Brand films that sell without shouting.",
    "Events shot & cut against the clock.",
    "Built for the scroll, made to stay.",
  ];
  const el = $("#swap");
  if (reduceMotion) return;
  let i = 0;
  const type = async () => {
    const w = words[i];
    for (let c = el.textContent.length; c >= 0; c--) { el.textContent = el.textContent.slice(0, c); await wait(28); }
    for (let c = 1; c <= w.length; c++) { el.textContent = w.slice(0, c); await wait(60); }
    i = (i + 1) % words.length;
    setTimeout(type, 1800);
  };
  setTimeout(() => { i = 1; type(); }, 2600);
})();
function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

// ── Reveal on scroll + stat counters ──
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    en.target.querySelectorAll("[data-count]").forEach(countUp);
    io.unobserve(en.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

function countUp(el) {
  const end = +el.dataset.count;
  if (reduceMotion) { el.textContent = end; return; }
  const t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / 1200);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ── About waveform ──
(function wave() {
  const w = $("#aboutWave");
  for (let i = 0; i < 64; i++) {
    const b = document.createElement("i");
    const h = 20 + Math.abs(Math.sin(i * 0.45) * 60) + Math.random() * 20;
    b.style.setProperty("--h", Math.min(100, h) + "%");
    b.style.setProperty("--d", (i % 8) * -0.17 + "s");
    w.appendChild(b);
  }
})();

// ── fx toggles ──
document.querySelectorAll(".fx-toggle").forEach((btn) =>
  btn.addEventListener("click", () => {
    const on = btn.classList.toggle("on");
    btn.setAttribute("aria-pressed", on);
    btn.closest("li").classList.toggle("off", !on);
  })
);


// ── NLE timeline (experience) ──
const START = { y: 2021, m: 0 };
const END = { y: 2026, m: 11 };
const monthsIdx = (y, m) => (y - START.y) * 12 + m;
const TOTAL = monthsIdx(END.y, END.m) + 1;

// Each clip's `work` list fills the Media Browser under the timeline.
// Replace url "#" with a YouTube / Drive / Behance link; add thumb: "assets/work/x.jpg" for a cover image.
const CLIPS = [
  {
    track: "V2", id: "free", color: "#be185d",
    title: "Freelance", sub: "Real Madrid Fdn · Uprun · UGC",
    from: [2023, 0], to: [2026, 10], dates: "Ongoing",
    role: "Freelance Editor & Shooter",
    points: [
      "Edited short-form videos for the Real Madrid Foundation Football Program with Conscient Sports — 30+ videos for social media and ad campaigns.",
      "Shot and edited promotional content for Uprun's social media platforms.",
      "Edited hook-first short-form and promo content for UGC creators and startups across niches.",
    ],
    tags: ["Short-form", "Social ads", "Shoot + Edit"],
    work: [
      { title: "Real Madrid Foundation — Football Program shorts", ratio: "9:16", url: "#" },
      { title: "Uprun — promo content", ratio: "9:16", url: "#" },
      { title: "UGC creators & startups — hook-first edits", ratio: "9:16", url: "#" },
    ],
  },
  {
    track: "V1", id: "hmm", color: "#7c3aed",
    title: "HMM Media", sub: "Editor & Videographer Intern",
    from: [2024, 7], to: [2024, 11], dates: "Aug 2024 — Dec 2024",
    role: "HMM Media · Video Editor & Videographer Intern",
    points: [
      "Edited content for multiple digital channels, keeping platform-specific styles and brand consistency.",
      "Handled post-production: editing, sound design, color correction and content optimization.",
      "Ran multiple projects at once with smooth workflow coordination and on-time delivery.",
    ],
    tags: ["Sound design", "Color", "Multi-channel"],
    work: [
      { title: "Multi-channel digital edits", ratio: "16:9", url: "#" },
      { title: "Social cutdowns", ratio: "9:16", url: "#" },
    ],
  },
  {
    track: "V1", id: "times", color: "#dc2626",
    title: "Times Internet", sub: "Videographer & Editor Intern",
    from: [2025, 0], to: [2025, 5], dates: "Jan 2025 — Jun 2025",
    role: "Times Internet Ltd. · Videographer & Video Editor Intern",
    points: [
      "Covered major industry events including Auto Expo 2025 and India Energy Week.",
      "Captured and edited event coverage, interviews and conference content for digital platforms.",
      "Recorded roundtables, panels and interviews for Intel, Google, Cisco, Bombay Shaving Company, Perfora and more.",
      "Delivered polished content under tight timelines in fast-paced event environments.",
    ],
    tags: ["Events", "Interviews", "Run & gun"],
    work: [
      { title: "Auto Expo 2025 — event coverage", ratio: "16:9", url: "#" },
      { title: "India Energy Week — coverage", ratio: "16:9", url: "#" },
      { title: "Intel · Google · Cisco — roundtables", ratio: "16:9", url: "#" },
      { title: "Bombay Shaving Co. · Perfora — interviews", ratio: "9:16", url: "#" },
    ],
  },
  {
    track: "V1", id: "7h", color: "#0891b2",
    title: "7H Studios", sub: "Editor Intern",
    from: [2026, 2], to: [2026, 4], dates: "Mar 2026 — May 2026",
    role: "7H Studios · Video Editor Intern",
    points: [
      "Edited 45+ corporate and promotional videos for IIM Kozhikode — interviews, testimonials and branded content.",
      "Worked on campaigns for EY, BCG and RSPL Group with strict brand consistency and high-quality post.",
      "Used AI-assisted editing, motion graphics and fast-turnaround techniques for digital delivery.",
    ],
    tags: ["Corporate", "Motion graphics", "AI workflows"],
    work: [
      { title: "IIM Kozhikode — testimonials", ratio: "16:9", url: "#" },
      { title: "IIM Kozhikode — branded films", ratio: "16:9", url: "#" },
      { title: "EY · BCG · RSPL Group — campaigns", ratio: "16:9", url: "#" },
    ],
  },
  {
    track: "V1", id: "graffex", color: "#d97706",
    title: "Graffex Media", sub: "Video Editor · Now",
    from: [2026, 5], to: [2026, 10], dates: "Jun 2026 — Present",
    role: "Graffex Media · Video Editor",
    points: [
      "Edit and produce corporate, promotional and branded videos for hotels, UGC creators and businesses — built for each platform.",
      "Manage editing for 20+ clients across luxury watches, food & beverage and finance.",
      "Integrate AI-assisted workflows and optimized post-production to hit tight deadlines without losing quality.",
    ],
    tags: ["Brand", "Promo", "20+ clients"],
    work: [
      { title: "Luxury watches — promo", ratio: "9:16", url: "#" },
      { title: "Hotels and F&B — branded content", ratio: "9:16", url: "#" },
      { title: "Finance brands — corporate videos", ratio: "16:9", url: "#" },
    ],
  },
  {
    track: "A1", id: "school", color: "#16a34a", audio: true,
    title: "School Video Editor", sub: "Vishwa Bharati, Noida",
    from: [2021, 0], to: [2022, 2], dates: "2021 — 2022",
    role: "Vishwa Bharati Public School · Video Editor",
    points: ["Where it started — editing school events and videos while finishing schooling (2008 — 2022)."],
    tags: ["First cuts"],
    work: [
      { title: "School events and videos", ratio: "16:9", url: "#" },
    ],
  },
  {
    track: "A1", id: "bca", color: "#16a34a", audio: true,
    title: "BCA · IITM Janakpuri", sub: "+ Internware editor/shooter",
    from: [2022, 6], to: [2025, 5], dates: "2022 — 2025",
    role: "Bachelor of Computer Applications · IITM Janakpuri",
    points: [
      "Video Editor / Videographer for Internware, the institute's team (2022 — 2025).",
      "Member of the IITM Football Team (2022 — 2025).",
    ],
    tags: ["Education", "Internware", "Football ⚽"],
    work: [
      { title: "Internware — event coverage", ratio: "16:9", url: "#" },
    ],
  },
  {
    track: "A2", id: "maac", color: "#0d9488", audio: true,
    title: "MAAC · CE+", sub: "Composition & Editing",
    from: [2023, 0], to: [2024, 11], dates: "2023 — 2024",
    role: "Maya Academy of Advanced Cinematics (MAAC), Noida",
    points: ["Composition and Editing (CE+) certification — the formal craft behind the cuts."],
    tags: ["Certification", "Editing", "Composition"],
    work: [
      { title: "CE+ composition & editing work", ratio: "16:9", url: "#" },
    ],
  },
];

(function buildTimeline() {
  const ruler = $("#seqRuler");
  for (let y = START.y; y <= END.y; y++) {
    const s = document.createElement("span");
    s.style.left = (monthsIdx(y, 0) / TOTAL) * 100 + "%";
    s.textContent = y;
    ruler.appendChild(s);
  }

  const tracksEl = $("#seqTracks");
  const playhead = $("#playhead");
  const lanes = {};
  ["V2", "V1", "A1", "A2"].forEach((name) => {
    const row = document.createElement("div");
    row.className = "track";
    row.innerHTML = `<div class="track-label">${name}</div><div class="track-lane"></div>`;
    tracksEl.appendChild(row);
    lanes[name] = row.querySelector(".track-lane");
  });

  const buttons = {};
  CLIPS.forEach((c) => {
    const a = monthsIdx(...c.from);
    const b = monthsIdx(...c.to) + 1;
    const btn = document.createElement("button");
    btn.className = "tclip" + (c.audio ? " audio" : "");
    btn.style.setProperty("--cc", c.color);
    btn.style.left = (a / TOTAL) * 100 + "%";
    btn.style.width = `calc(${((b - a) / TOTAL) * 100}% - 3px)`;
    btn.title = `${c.title} — ${c.dates}`;
    btn.innerHTML = `<b>${c.title}</b><small>${c.sub}</small>`;
    btn.addEventListener("click", () => select(c.id));
    lanes[c.track].appendChild(btn);
    buttons[c.id] = { btn, a };
  });

  const screen = document.querySelector(".monitor-screen");
  function select(id) {
    const c = CLIPS.find((x) => x.id === id);
    Object.values(buttons).forEach((x) => x.btn.classList.remove("sel"));
    buttons[id].btn.classList.add("sel");

    // move playhead to clip start (lane starts after the 64px label column)
    const lane = lanes.V1;
    const x = 64 + (buttons[id].a / TOTAL) * lane.clientWidth;
    playhead.style.left = x + "px";

    $("#monName").textContent = c.title;
    $("#monTc").textContent = toTC(buttons[id].a * 30 * FPS);
    $("#monDates").textContent = c.dates;
    $("#monTitle").textContent = c.role;
    $("#monList").innerHTML = c.points.map((p) => `<li>${p}</li>`).join("");
    $("#monTags").innerHTML = c.tags.map((t) => `<span>${t}</span>`).join("");
    renderWork(c);
    // on narrow screens the timeline scrolls sideways: bring the selected clip into view
    const seq = document.querySelector(".seq");
    if (seq.scrollWidth > seq.clientWidth) {
      const btn = buttons[id].btn;
      const target = btn.offsetLeft + 64 - (seq.clientWidth - btn.offsetWidth) / 2;
      seq.scrollTo({ left: Math.max(0, target), behavior: reduceMotion ? "auto" : "smooth" });
    }
    screen.classList.remove("flash");
    void screen.offsetWidth;
    screen.classList.add("flash");
  }
  function renderWork(c) {
    const items = c.work || [];
    $("#workName").textContent = c.title;
    $("#workCount").textContent = items.length + (items.length === 1 ? " clip" : " clips");
    $("#workGrid").innerHTML = items.length
      ? items.map((w) => {
          const live = w.url && w.url !== "#";
          const tag = live ? `a href="${w.url}" target="_blank" rel="noopener"` : "div";
          const end = live ? "a" : "div";
          const bg = w.thumb ? `background-image:url('${w.thumb}')` : "";
          return `<${tag} class="work-item${live ? "" : " soon"}" style="--cc:${c.color}">
            <span class="work-thumb" style="${bg}"><span class="work-play"></span><span class="work-ratio mono">${w.ratio}</span></span>
            <span class="work-title">${w.title}</span>
            <span class="work-meta mono">${live ? "Watch ↗" : "Link coming soon"}</span>
          </${end}>`;
        }).join("")
      : `<p class="work-empty mono">No footage in this bin yet.</p>`;
  }
  select("graffex");
  addEventListener("resize", () => {
    const sel = document.querySelector(".tclip.sel");
    const id = Object.keys(buttons).find((k) => buttons[k].btn === sel);
    if (id) {
      playhead.style.transition = "none";
      playhead.style.left = 64 + (buttons[id].a / TOTAL) * lanes.V1.clientWidth + "px";
      requestAnimationFrame(() => (playhead.style.transition = ""));
    }
  });
})();

// ── Reels wall: autoplay muted when visible, tap for sound ──
(function reels() {
  const track = $("#reels");
  if (!track) return;
  const phones = [...track.querySelectorAll(".phone")];

  const load = (phone) => {
    const v = phone.querySelector("video");
    if (v.src || phone.classList.contains("no-video")) return v;
    v.addEventListener("error", () => phone.classList.add("no-video"), { once: true });
    v.addEventListener("loadeddata", () => phone.classList.add("has-video"), { once: true });
    v.src = phone.dataset.video;
    return v;
  };

  const vis = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      const v = load(target);
      if (isIntersecting && !reduceMotion) v.play().catch(() => {});
      else v.pause();
    });
  }, { threshold: 0.6 });
  phones.forEach((p) => vis.observe(p));

  phones.forEach((phone) =>
    phone.addEventListener("click", () => {
      const v = load(phone);
      if (phone.classList.contains("no-video")) return;
      const turnOn = v.muted;
      phones.forEach((p) => { p.querySelector("video").muted = true; p.classList.remove("unmuted"); });
      v.muted = !turnOn;
      phone.classList.toggle("unmuted", turnOn);
      if (turnOn) v.play().catch(() => {});
    })
  );

  const step = () => track.querySelector(".reel").offsetWidth + 16;
  document.querySelector(".reels-nav.prev").addEventListener("click", () => track.scrollBy({ left: -step() * 2, behavior: "smooth" }));
  document.querySelector(".reels-nav.next").addEventListener("click", () => track.scrollBy({ left: step() * 2, behavior: "smooth" }));
})();

// ── Export / contact ──
const toast = $("#toast");
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(showToast.t);
  showToast.t = setTimeout(() => toast.classList.remove("show"), 2000);
}

$("#copyBtn").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(EMAIL); showToast("Email copied to clipboard ✓"); }
  catch (e) { showToast(EMAIL); }
});

// ── Brief builder: pick export settings → live file name → pre-written email ──
const DEADLINE_NOTES = {
  Flexible: "✨ Extra polish pass unlocked.",
  ThisMonth: "🎬 Comfortable. Room for a full grade.",
  ThisWeek: "⏱ Tight? Good.",
  Yesterday: "⚡ Rush render enabled.",
};
const pick = (name) => document.querySelector(`input[name="${name}"]:checked`);
function briefName() {
  return $("#briefName").value.trim();
}
function updateBrief() {
  const raw = briefName().replace(/[^\p{L}\p{N} ]/gu, "");
  const nameTag = raw ? raw.split(/\s+/).map((w) => w[0].toUpperCase() + w.slice(1)).join("") : "YourName";
  $("#briefFile").textContent = `${nameTag}_${pick("preset").dataset.tag}_${pick("format").dataset.tag}_FINAL_v1.mp4`;
  $("#deadlineNote").textContent = DEADLINE_NOTES[pick("deadline").dataset.tag];
}
document.querySelectorAll(".brief input").forEach((el) => el.addEventListener("input", updateBrief));
updateBrief();

$("#renderBtn").addEventListener("click", () => {
  const fill = $("#renderFill");
  const status = $("#renderStatus");
  const rush = pick("deadline").dataset.tag === "Yesterday";
  const steps = ["Conforming timeline…", "Applying color grade…", "Mixing audio…", "Encoding H.264…", "Done. Opening your mail app ✓"];
  const dur = reduceMotion ? 0 : rush ? 900 : 1800;
  const t0 = performance.now();
  const tick = (t) => {
    const p = dur ? Math.min(1, (t - t0) / dur) : 1;
    fill.style.width = p * 100 + "%";
    status.textContent = `${Math.round(p * 100)}% · ${steps[Math.min(steps.length - 1, Math.floor(p * (steps.length - 1)))]}`;
    if (p < 1) requestAnimationFrame(tick);
    else {
      const name = briefName();
      const f = pick("format").value, pr = pick("preset").value, du = pick("duration").value, dl = pick("deadline").value;
      const subject = `New project: ${pr}, ${f}, ${dl.toLowerCase()}`;
      const body = [
        "Hi Yash,",
        "",
        `${name ? `I'm ${name}. ` : ""}I'd like to book an edit:`,
        "",
        `• Format: ${f}`,
        `• Type: ${pr}`,
        `• Duration: ${du}`,
        `• Deadline: ${dl}`,
        "",
        "About the project:",
        "",
        "",
        `(${$("#briefFile").textContent})`,
      ].join("\n");
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  };
  requestAnimationFrame(tick);
});

$("#year").textContent = new Date().getFullYear();
