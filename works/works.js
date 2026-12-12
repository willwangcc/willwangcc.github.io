(() => {
  const DATA_URL = "/data/works.v1.json";
  const grid = document.getElementById("works-grid");
  const filters = document.getElementById("works-filters");
  const languageButton = document.getElementById("works-language");
  const deckLeadIds = ["room-mind", "a4-life", "word-history"];
  let motionObserver = null;
  const playedOnEntry = new Set();
  const stage = document.getElementById("card-stage");
  const closeButton = document.getElementById("card-close");
  const metaDescription = document.querySelector('meta[name="description"]');

  let works = [];
  let activeCategory = "all";
  let loadState = "loading";

  const categoryOrder = ["Personal", "Film", "Book", "App", "Knowledge System", "Video", "Game"];
  const profile = {
    id: "will-wang",
    title: "Will Wang",
    category: "Personal",
    type: "Personal",
    year: "1994–2063",
    one_liner: "Will Wang likes turning questions into things.",
    description: "Soak up the winter sun, feel the summer evening breeze.\nMake more time for walks, in nature and in my mind.",
    motto: "Open up, be present, do what matters.",
    tags: ["USC", "Amazon", "Gusto", "Badminton", "Stand-up"],
    trajectory: [
      { year: "2016–2023", place: "USA" },
      { year: "2024", place: "Dali" },
      { year: "2025", place: "New Zealand" },
      { year: "2026", place: "Hangzhou" }
    ],
    i18n: {
      zh: {
        type: "",
        drawer_title: "王之象",
        one_liner: "如何把时间的沙粒变成岁月的琉璃？",
        description: "是个人。\n\n他喜欢在冬日晒暖阳，在夏日吹晚风。\n还有散步，在自然中，在脑海里。\n\n以前在大小公司都写过代码，\n帮人抓水军，找丢了的钱。\n说过单口喜剧，也奄奄一息过，\n新树发了芽，七年又一生。\n\n现在就想一个问题：\n如何把时间的沙粒变成岁月的琉璃？",
        description_links: { "七年又一生": "https://lifetime-nine.vercel.app/" },
        motto_label: "答案是：",
        motto: "让万物穿过我，\n活在此时此地此身，\n做要紧的事。",
        trajectory: [
          { year: "2016–2023", place: "美国" },
          { year: "2024", place: "大理" },
          { year: "2025", place: "新西兰" },
          { year: "2026", place: "杭州" }
        ]
      }
    },
    cover: "/assets/works/will-wang.webp",
    cover_position: "50% 40%",
    links: {
      LinkedIn: "https://www.linkedin.com/in/zhixiangwang/",
      Bilibili: "https://space.bilibili.com/8464298",
      YouTube: "https://www.youtube.com/@GrittyGuide",
      GitHub: "https://github.com/willwangcc"
    }
  };

  const copy = {
    en: {
      documentTitle: "Works — Will Wang",
      metaDescription: "Questions turned into software, films, books, and experiments in living.",
      galleryTitle: "Works",
      filtersAria: "Filter works",
      gridAria: "Selected works",
      closeAria: "Back to deck",
      loading: "Loading…",
      empty: "No works yet.",
      error: "Could not load works.",
      open: "Open",
      all: "All",
      categories: {
        Personal: "Personal",
        Film: "Film",
        Book: "Book",
        App: "App",
        "Knowledge System": "Knowledge System",
        Video: "Video",
        Game: "Game"
      },
      links: {
        live: "Live",
        github: "GitHub",
        case_study: "Case study",
        source: "Source",
        concept_film: "Concept film",
        open_source: "Open source",
        trailer: "Trailer",
        email: "Email",
        lifetime: "Lifetime",
        about: "About",
        inspiration: "Inspiration"
      }
    },
    zh: {
      documentTitle: "作品 — Will Wang",
      metaDescription: "Will Wang 的软件、电影、书与生活实验。",
      galleryTitle: "作品",
      filtersAria: "筛选作品",
      gridAria: "作品列表",
      closeAria: "返回牌桌",
      loading: "加载中…",
      empty: "这里还没有作品。",
      error: "作品加载失败。",
      open: "打开",
      all: "全部",
      categories: {
        Personal: "人",
        Film: "影像",
        Book: "书",
        App: "应用",
        "Knowledge System": "知识系统",
        Video: "视频",
        Game: "游戏"
      },
      links: {
        live: "在线",
        github: "GitHub",
        case_study: "案例",
        source: "来源",
        concept_film: "理念短片",
        open_source: "开源",
        trailer: "预告片",
        email: "邮件",
        lifetime: "Lifetime",
        about: "关于",
        inspiration: "灵感"
      }
    }
  };

  const supportedLocales = new Set(Object.keys(copy));
  const queryLocale = new URLSearchParams(location.search).get("lang");
  const storedLocale = (() => {
    try { return localStorage.getItem("works-locale"); } catch (_) { return null; }
  })();
  const browserLocale = navigator.language && navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
  let locale = supportedLocales.has(queryLocale)
    ? queryLocale
    : supportedLocales.has(storedLocale)
      ? storedLocale
      : browserLocale;

  const escapeHtml = (value = "") => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

  function localizedWork(item) {
    const localized = item.i18n && item.i18n[locale] ? item.i18n[locale] : {};
    return { ...item, ...localized, links: item.links };
  }

  function labelForLink(key) {
    const localized = copy[locale].links[key];
    if (localized) return localized;
    return key.replaceAll("_", " ").replace(/\b\w/g, char => char.toUpperCase());
  }

  function applyStaticCopy() {
    const t = copy[locale];
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
    document.title = t.documentTitle;
    if (metaDescription) metaDescription.setAttribute("content", t.metaDescription);
    document.getElementById("gallery-title").textContent = t.galleryTitle;
    filters.setAttribute("aria-label", t.filtersAria);
    grid.setAttribute("aria-label", t.gridAria);
    closeButton.setAttribute("aria-label", t.closeAria);
    languageButton.textContent = locale === "zh" ? "EN" : "中";
    languageButton.lang = locale === "zh" ? "en" : "zh-CN";
    languageButton.setAttribute("aria-label", locale === "zh" ? "Switch to English" : "切换到中文");
  }

  function visibleWorks() {
    if (activeCategory === "all") {
      return [profile, ...deckLeadIds.map(id => works.find(item => item.id === id)).filter(Boolean), ...works.filter(item => !deckLeadIds.includes(item.id))];
    }
    return [profile, ...works].filter(item => item.category === activeCategory);
  }

  function filterLabel(id) {
    return id === "all" ? `${copy[locale].all} (${works.length + 1})` : copy[locale].categories[id] || id;
  }

  function renderFilters() {
    const availableCategories = new Set([profile.category, ...works.map(item => item.category)]);
    const categories = categoryOrder.filter(category => availableCategories.has(category));
    const options = [
      { id: "all", label: `${copy[locale].all} (${works.length + 1})` },
      ...categories.map(category => ({ id: category, label: copy[locale].categories[category] || category }))
    ];

    options.forEach(({ id, label }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "works-filter";
      button.dataset.category = id;
      button.textContent = label;
      button.setAttribute("aria-controls", grid.id);
      button.setAttribute("aria-pressed", String(activeCategory === id));
      button.addEventListener("click", () => {
        if (activeCategory === id) return;
        filters.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
        button.setAttribute("aria-pressed", "true");
        activeCategory = id;
        renderGrid(visibleWorks());
      });
      filters.appendChild(button);
    });
  }

  function switchLanguage() {
    locale = locale === "en" ? "zh" : "en";
    try { localStorage.setItem("works-locale", locale); } catch (_) { /* optional storage */ }
    // Keep explicit deep links reloadable without adding a browser history entry.
    const url = new URL(location.href);
    url.searchParams.set("lang", locale);
    history.replaceState(history.state, "", url);
    applyStaticCopy();

    if (loadState !== "ready") {
      grid.querySelector(".works-state").textContent = copy[locale][loadState];
      return;
    }

    // Update text in place: preserve selection, artwork, focus and scroll context.
    for (const button of filters.querySelectorAll("[data-category]")) {
      button.textContent = filterLabel(button.dataset.category);
    }
    const items = new Map(visibleWorks().map(item => [item.id, item]));
    for (const card of grid.querySelectorAll("[data-work-id]")) {
      const view = localizedWork(items.get(card.dataset.workId));
      card.querySelector(".work-name").textContent = view.title;
      card.querySelector(".work-question").textContent = view.one_liner || "";
      const fallback = card.querySelector(".work-card-fallback");
      if (fallback) fallback.textContent = view.title;
      card.setAttribute("aria-label", [copy[locale].open, view.title, view.one_liner].filter(Boolean).join(" · "));
    }
    if (!items.size) grid.querySelector(".works-state").textContent = copy[locale].empty;
  }

  languageButton.addEventListener("click", switchLanguage);

  function makeCard(item) {
    return window.LivingCard.render(item, localizedWork(item), {
      openLabel: copy[locale].open,
      onOpen: () => openCard(item, true)
    });
  }

  function renderGrid(items) {
    motionObserver?.disconnect();
    grid.replaceChildren();
    if (!items.length) {
      grid.innerHTML = `<p class="works-state">${escapeHtml(copy[locale].empty)}</p>`;
      return;
    }

    const animateOnEntry = window.matchMedia("(hover: none) and (prefers-reduced-motion: no-preference)").matches;
    motionObserver = animateOnEntry && "IntersectionObserver" in window
      ? new IntersectionObserver((entries, observer) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              playedOnEntry.add(entry.target.dataset.workId);
              entry.target.classList.add("play-motion");
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.55 })
      : null;

    for (const item of items) {
      const card = makeCard(item);
      grid.appendChild(card);
      if (card.dataset.livingArt && !playedOnEntry.has(item.id)) motionObserver?.observe(card);
    }
  }

  // Match only explicitly configured phrases in plain text; never interpret raw HTML.
  function descriptionMarkup(view) {
    const description = String(view.description || "");
    const entries = Object.entries(view.description_links || {}).filter(([label, href]) => {
      if (!label || typeof href !== "string") return false;
      try { return new URL(href).protocol === "https:"; } catch (_) { return false; }
    });
    let cursor = 0;
    let result = "";
    while (cursor < description.length) {
      let match = null;
      for (const [label, href] of entries) {
        const at = description.indexOf(label, cursor);
        if (at !== -1 && (!match || at < match.at || (at === match.at && label.length > match.label.length))) {
          match = { label, href, at };
        }
      }
      if (!match) return result + escapeHtml(description.slice(cursor));
      result += escapeHtml(description.slice(cursor, match.at));
      result += `<a href="${escapeHtml(match.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(match.label)}</a>`;
      cursor = match.at + match.label.length;
    }
    return result;
  }

  function cardMarkup(item) {
    const view = localizedWork(item);
    const tags = Array.isArray(view.tags) && view.tags.length
      ? `<div class="detail-tags">${view.tags.map(tag => `<span class="detail-tag">${escapeHtml(tag)}</span>`).join("")}</div>`
      : "";

    const links = item.links && typeof item.links === "object"
      ? Object.entries(item.links)
          .filter(([, url]) => Boolean(url))
          .map(([key, url]) => `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(labelForLink(key))} ↗</a>`)
          .join("")
      : "";

    const trajectory = item === profile && Array.isArray(view.trajectory)
      ? `<ol class="profile-trajectory" aria-label="${locale === "zh" ? "生命轨迹" : "Life trajectory"}">${view.trajectory.map(point => `<li><span class="trajectory-place">${escapeHtml(point.place)}</span><span class="trajectory-dot" aria-hidden="true"></span><span class="trajectory-year">${escapeHtml(point.year)}</span></li>`).join("")}</ol>`
      : "";

    const eyebrow = [view.year, view.type].filter(Boolean).map(escapeHtml).join(" · ");

    return `
      ${eyebrow ? `<div class="detail-eyebrow">${eyebrow}</div>` : ""}
      <h2 id="card-title" class="card-title">${escapeHtml(view.drawer_title || view.title)}</h2>
      ${view.one_liner ? `<p class="detail-one-liner">${escapeHtml(view.one_liner)}</p>` : ""}
      ${view.description ? `<p class="detail-description">${descriptionMarkup(view)}</p>` : ""}
      ${item === profile && view.motto ? `<div class="profile-answer">${view.motto_label ? `<p class="profile-motto-label">${escapeHtml(view.motto_label)}</p>` : ""}<p class="profile-motto">${view.motto.split("\n").map(line => `<span>${escapeHtml(line)}</span>`).join("")}</p>${locale === "zh" ? `<p class="profile-motto-original" lang="en">${escapeHtml(profile.motto)}</p>` : ""}</div>` : ""}
      ${tags}
      ${trajectory}
      ${links ? `<div class="detail-links">${links}</div>` : ""}
    `;
  }

  function renderDetail(item) {
    const fragment = document.createDocumentFragment();
    const cover = makeCard(item);
    const art = cover.querySelector(".work-art");
    art.classList.add("detail-art");
    if (cover.classList.contains("is-fallback")) art.classList.add("is-fallback");
    art.querySelector("img")?.addEventListener("error",()=>art.classList.add("is-fallback"),{once:true});
    if (art.querySelector("img")) art.querySelector("img").loading = "eager";
    const content = document.createElement("div");
    content.className = "detail-content";
    content.innerHTML = cardMarkup(item);
    fragment.append(art,content);
    return fragment;
  }

  function openCard(item, user = false) {
    if (!item) return;
    const hash = item === profile ? "#about" : "#work=" + encodeURIComponent(item.id);
    if (user && location.hash !== hash) history.pushState({ immersion: true }, "", hash);
    window.CardImmersion.open({id:item.id,render:()=>renderDetail(item),user});
  }

  function closeCard(user = false) {
    if (stage.dataset.state === "closed" || stage.dataset.state === "closing") return;
    if (user && (location.hash.startsWith("#work=") || location.hash === "#about")) {
      if (history.state?.immersion) history.back();
      else history.replaceState(null,"",location.pathname+location.search);
    }
    window.CardImmersion.close({user});
  }

  function syncFromUrl() {
    if (location.hash === "#about") {
      openCard(profile);
      return;
    }

    if (!location.hash.startsWith("#work=")) {
      closeCard(false);
      return;
    }

    let id;
    try { id = decodeURIComponent(location.hash.slice("#work=".length)); } catch (_) { closeCard(false); return; }
    const item = works.find(work => work.id === id);
    if (item) openCard(item, false);
    else closeCard(false);
  }

  closeButton.addEventListener("click", () => closeCard(true));

  window.addEventListener("popstate", syncFromUrl);
  window.addEventListener("hashchange", syncFromUrl);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCard(true);
    if (event.key === "Tab" && window.CardImmersion.isOpen()) {
      const focusable = [...stage.querySelectorAll("button:not([disabled]), a[href]")].filter(el => !el.closest("[hidden], [inert]"));
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  applyStaticCopy();
  grid.innerHTML = `<p class="works-state">${escapeHtml(copy[locale].loading)}</p>`;

  fetch(DATA_URL, { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error(`Failed to load ${DATA_URL}: ${response.status}`);
      return response.json();
    })
    .then((manifest) => {
      if (manifest.schema !== "works.v1" || !Array.isArray(manifest.items)) {
        throw new Error("Unexpected works manifest schema");
      }

      works = manifest.items
        .filter(item => item && item.id && item.title && item.featured !== false && item.status !== "hidden")
        .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999));

      loadState = "ready";
      renderFilters();
      renderGrid(visibleWorks());
      syncFromUrl();
    })
    .catch((error) => {
      console.error(error);
      loadState = "error";
      grid.innerHTML = `<p class="works-state">${escapeHtml(copy[locale].error)}</p>`;
    });
})();
