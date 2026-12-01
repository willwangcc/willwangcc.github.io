(() => {
  const DATA_URL = "/data/works.v1.json";
  const grid = document.getElementById("works-grid");
  const count = document.getElementById("works-count");
  const filters = document.getElementById("works-filters");
  const profileTrigger = document.getElementById("profile-trigger");
  const worksIntro = document.getElementById("works-intro");
  const featuredGrid = document.getElementById("featured-grid");
  const surpriseButton = document.getElementById("surprise-button");
  const surpriseStatus = document.getElementById("surprise-status");
  const featuredIds = ["room-mind", "a4-life", "word-history"];
  const seen = new Set();
  let lastDiscovered = null;
  let motionObserver = null;
  const illustrations = {"room-mind":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 400 300\" aria-hidden=\"true\"><rect width=\"400\" height=\"300\" fill=\"#20393e\"/><circle cx=\"309\" cy=\"58\" r=\"22\" fill=\"#e8d5a1\" opacity=\".8\"/><path d=\"M35 144Q42 200 200 259Q358 200 365 144Z\" fill=\"#4e6253\"/><ellipse cx=\"200\" cy=\"142\" rx=\"165\" ry=\"70\" fill=\"#9db88a\"/><path d=\"M93 143Q177 85 286 146Q239 207 133 164Z\" fill=\"none\" stroke=\"#e0e5c9\" stroke-width=\"4\" stroke-dasharray=\"5 8\"/><g class=\"island-walker walker-one\" fill=\"#f4dfb3\"><circle cx=\"119\" cy=\"130\" r=\"7\"/><rect x=\"115\" y=\"139\" width=\"8\" height=\"17\" rx=\"4\"/></g><g class=\"island-walker walker-two\" fill=\"#e1b2a2\"><circle cx=\"270\" cy=\"133\" r=\"7\"/><rect x=\"266\" y=\"142\" width=\"8\" height=\"17\" rx=\"4\"/></g><g fill=\"#d9e6ef\"><circle cx=\"198\" cy=\"108\" r=\"6\"/><rect x=\"194\" y=\"116\" width=\"8\" height=\"16\" rx=\"4\"/></g><g fill=\"#efd9e7\"><circle cx=\"206\" cy=\"179\" r=\"6\"/><rect x=\"202\" y=\"187\" width=\"8\" height=\"16\" rx=\"4\"/></g><path class=\"island-signal\" d=\"M146 123Q195 92 244 123\" fill=\"none\" stroke=\"#f9f1dc\" stroke-width=\"2\" stroke-dasharray=\"3 5\" stroke-linecap=\"round\"/></svg>","a4-life":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 400 300\" aria-hidden=\"true\"><rect width=\"400\" height=\"300\" fill=\"#e9ede1\"/><rect x=\"117\" y=\"25\" width=\"166\" height=\"250\" rx=\"3\" fill=\"#fbfaf2\" stroke=\"#a6b19e\" stroke-width=\"1.5\"/><g fill=\"none\" stroke=\"#dce0d2\" stroke-width=\"1\"><path d=\"M133 60H267M133 90H267M133 120H267M133 150H267M133 180H267M133 210H267M133 240H267\"/></g><g stroke=\"#54755d\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"><path class=\"map-route\" pathLength=\"1\" d=\"M199 148L153 92L233 66L249 126L199 148L155 207L222 240L248 189L199 148M153 92L142 150L155 207M249 126L248 189\"/></g><g fill=\"#54755d\"><circle cx=\"199\" cy=\"148\" r=\"5\"/><circle cx=\"153\" cy=\"92\" r=\"4\"/><circle cx=\"233\" cy=\"66\" r=\"4\"/><circle cx=\"249\" cy=\"126\" r=\"4\"/><circle cx=\"155\" cy=\"207\" r=\"4\"/><circle cx=\"222\" cy=\"240\" r=\"4\"/><circle cx=\"248\" cy=\"189\" r=\"4\"/><circle cx=\"142\" cy=\"150\" r=\"4\"/></g></svg>","word-history":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 400 300\" aria-hidden=\"true\"><rect width=\"400\" height=\"300\" fill=\"#202421\"/><g class=\"word-growth\" stroke=\"#e8e3cc\" fill=\"none\" stroke-width=\"2.5\" stroke-linecap=\"round\"><path pathLength=\"1\" d=\"M200 220V77M200 150Q145 164 113 112Q173 91 200 150M200 118Q247 126 284 71Q220 62 200 118M200 78Q158 61 166 26Q203 38 200 78M200 197L163 231L126 253M200 197L233 228L273 255M200 218L200 267M163 231L157 265M233 228L243 263\"/></g><g fill=\"#9db89a\"><circle cx=\"200\" cy=\"150\" r=\"6\"/><circle cx=\"200\" cy=\"118\" r=\"5\"/><circle cx=\"200\" cy=\"78\" r=\"4\"/></g><path d=\"M112 273H288\" stroke=\"#626b5e\" stroke-width=\"1\"/></svg>"};
  const pageTitle = document.getElementById("page-title");
  const languageToggle = document.getElementById("language-toggle");
  const languageOptions = [...document.querySelectorAll(".language-option")];
  const navLinks = [...document.querySelectorAll("[data-nav-label]")];
  const drawer = document.getElementById("work-drawer");
  const drawerContent = document.getElementById("drawer-content");
  const closeButton = document.getElementById("drawer-close");
  const backdrop = document.getElementById("drawer-backdrop");
  const metaDescription = document.querySelector('meta[name="description"]');

  let works = [];
  let activeCategory = "all";
  let lastFocused = null;

  const categoryOrder = ["Film", "Book", "App", "Knowledge System", "Video", "Game"];
  const profile = {
    name: "Will Wang",
    avatar: "https://i.imgur.com/OJjTJOt.jpg",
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
      pageTitle: "Works",
      nav: { home: "Home", works: "Works", about: "About" },
      intro: "Sometimes software. Sometimes films. Sometimes books. Sometimes experiments in how to live.",
      heroTitle: "I like turning questions into things.",
      heroKicker: "HELLO, STRANGER.",
      credentials: "USC · ex-Amazon · Independent builder",
      meet: "Meet me ↗",
      featuredTitle: "Recently building",
      featuredKicker: "WORK IN PROGRESS",
      archiveTitle: "Explore all works",
      surprise: "Surprise me",
      discovered: "Discovered",
      profileBio: "I studied at USC and worked as a software engineer at Amazon. These days I build independently, across software, films, books, and experiments in everyday life.",
      languageLabel: "Language",
      profileAria: "Open Will's profile",
      filtersAria: "Filter works by type",
      gridAria: "Selected works",
      closeAria: "Close details",
      profileLabel: "Profile",
      profileDescription: "I like turning questions into things.",
      loading: "Loading…",
      empty: "No works yet.",
      error: "Could not load works.",
      open: "Open",
      all: "All",
      categories: {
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
        email: "Email",
        lifetime: "Lifetime",
        about: "About",
        inspiration: "Inspiration"
      }
    },
    zh: {
      documentTitle: "作品 — Will Wang",
      metaDescription: "Will Wang 的软件、电影、书与生活实验。",
      pageTitle: "作品",
      nav: { home: "主页", works: "作品", about: "关于" },
      intro: "有时是软件，有时是电影，有时是一本书，有时是对生活本身的一场实验。",
      heroTitle: "我喜欢把问题做成东西。",
      heroKicker: "你好，陌生人。",
      credentials: "南加州大学 · 曾任 Amazon 软件工程师 · 独立创造者",
      meet: "认识我 ↗",
      featuredTitle: "最近在造",
      featuredKicker: "持续创作中",
      archiveTitle: "探索全部作品",
      surprise: "随便逛逛",
      discovered: "发现作品",
      profileBio: "在南加州大学读过书，在 Amazon 做过软件工程师。现在独立创作，把好奇的问题变成软件、电影、书和日常生活中的实验。",
      languageLabel: "语言",
      profileAria: "查看 Will 的简介",
      filtersAria: "按类型筛选作品",
      gridAria: "作品列表",
      closeAria: "关闭详情",
      profileLabel: "简介",
      profileDescription: "我喜欢把问题做成东西。",
      loading: "加载中…",
      empty: "这里还没有作品。",
      error: "作品加载失败。",
      open: "打开",
      all: "全部",
      categories: {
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
    pageTitle.textContent = t.pageTitle;
    navLinks.forEach((link) => {
      const label = t.nav[link.dataset.navLabel];
      if (label) link.textContent = label;
    });
    worksIntro.textContent = t.intro;
    for (const [id, value] of Object.entries({"hero-title":t.heroTitle,"hero-kicker":t.heroKicker,"hero-credentials":t.credentials,"featured-title":t.featuredTitle,"featured-kicker":t.featuredKicker,"archive-title":t.archiveTitle,"surprise-label":t.surprise})) {
      document.getElementById(id).textContent = value;
    }
    profileTrigger.textContent = t.meet;
    languageToggle.setAttribute("aria-label", t.languageLabel);
    profileTrigger.setAttribute("aria-label", t.profileAria);
    filters.setAttribute("aria-label", t.filtersAria);
    grid.setAttribute("aria-label", t.gridAria);
    closeButton.setAttribute("aria-label", t.closeAria);

    languageOptions.forEach((button) => {
      const isActive = button.dataset.locale === locale;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  function persistLocale(nextLocale) {
    try { localStorage.setItem("works-locale", nextLocale); } catch (_) {}
    const url = new URL(location.href);
    url.searchParams.set("lang", nextLocale);
    history.replaceState(history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }

  function setLocale(nextLocale, persist = true) {
    if (!supportedLocales.has(nextLocale) || nextLocale === locale) return;
    locale = nextLocale;
    if (persist) persistLocale(nextLocale);
    applyStaticCopy();
    renderFilters();
    renderGrid(visibleWorks());
    renderFeatured();
    syncFromUrl();
  }

  function visibleWorks() {
    return activeCategory === "all"
      ? works
      : works.filter(item => item.category === activeCategory);
  }

  function renderFilters() {
    filters.innerHTML = "";
    const categories = categoryOrder.filter(category => works.some(item => item.category === category));
    const options = [
      { id: "all", label: `${copy[locale].all} (${works.length})` },
      ...categories.map(category => ({ id: category, label: copy[locale].categories[category] || category }))
    ];

    options.forEach(({ id, label }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "works-filter";
      button.textContent = label;
      button.setAttribute("aria-pressed", String(activeCategory === id));
      if (activeCategory === id) button.classList.add("is-active");
      button.addEventListener("click", () => {
        if (activeCategory === id) return;
        activeCategory = id;
        renderFilters();
        renderGrid(visibleWorks());
      });
      filters.appendChild(button);
    });
  }

  function makeCard(item, featured = false) {
    const view = localizedWork(item);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "work-card" + (featured ? " featured-card" : "");
    card.dataset.workId = item.id;
    card.setAttribute("aria-label", [copy[locale].open, view.title, view.one_liner].filter(Boolean).join(" · "));
    const art = document.createElement("span");
    art.className = "work-art";
    art.style.aspectRatio = item.aspect_ratio || "4 / 3";
    if (featured && illustrations[item.id]) {
      art.innerHTML = illustrations[item.id];
    } else {
      const img = document.createElement("img");
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      if (["cover", "contain"].includes(item.cover_fit)) img.style.objectFit = item.cover_fit;
      if (item.cover_position) img.style.objectPosition = item.cover_position;
      const fallback = document.createElement("span");
      fallback.className = "work-card-fallback";
      fallback.textContent = view.title;
      img.addEventListener("error", () => card.classList.add("is-fallback"), { once: true });
      if (!item.cover) card.classList.add("is-fallback");
      else img.src = item.cover;
      art.append(img, fallback);
    }
    const details = document.createElement("span");
    details.className = "work-details";
    const title = document.createElement("span");
    title.className = "work-name";
    title.textContent = view.title;
    const question = document.createElement("span");
    question.className = "work-question";
    question.textContent = view.one_liner || "";
    const arrow = document.createElement("span");
    arrow.className = "work-arrow";
    arrow.setAttribute("aria-hidden","true");
    arrow.textContent = "↗";
    details.append(title, question, arrow);
    card.append(art, details);
    card.addEventListener("click", () => openDrawer(item, true));
    return card;
  }

  function renderGrid(items) {
    grid.replaceChildren();
    count.textContent = String(items.length);
    if (!items.length) {
      grid.innerHTML = `<p class="works-state">${escapeHtml(copy[locale].empty)}</p>`;
      return;
    }
    items.forEach(item => grid.appendChild(makeCard(item)));
  }

  function renderFeatured() {
    if (motionObserver) motionObserver.disconnect();
    featuredGrid.replaceChildren();
    const animateOnEntry = window.matchMedia("(hover: none) and (prefers-reduced-motion: no-preference)").matches;
    if (animateOnEntry && "IntersectionObserver" in window) {
      motionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("play-motion");
          motionObserver.unobserve(entry.target);
        }
      }), { threshold: 0.55 });
    } else { motionObserver = null; }
    featuredIds.map(id => works.find(item => item.id === id)).filter(Boolean).forEach(item => {
      const card = makeCard(item, true);
      featuredGrid.appendChild(card);
      if (motionObserver) motionObserver.observe(card);
    });
  }

  function surprise() {
    if (!works.length) return;
    let available = works.filter(item => !seen.has(item.id));
    if (!available.length) {
      seen.clear();
      available = works.filter(item => item.id !== lastDiscovered);
      if (!available.length) available = works;
    }
    const item = available[Math.floor(Math.random() * available.length)];
    surpriseStatus.textContent = copy[locale].discovered + ": " + localizedWork(item).title;
    openDrawer(item, true);
  }

  function drawerMarkup(item) {
    const view = localizedWork(item);
    const tags = Array.isArray(view.tags) && view.tags.length
      ? `<div class="drawer-tags">${view.tags.map(tag => `<span class="drawer-tag">${escapeHtml(tag)}</span>`).join("")}</div>`
      : "";

    const links = item.links && typeof item.links === "object"
      ? Object.entries(item.links)
          .filter(([, url]) => Boolean(url))
          .map(([key, url]) => `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(labelForLink(key))} ↗</a>`)
          .join("")
      : "";

    const eyebrow = [view.year, view.type].filter(Boolean).map(escapeHtml).join(" · ");

    return `
      ${eyebrow ? `<div class="drawer-eyebrow">${eyebrow}</div>` : ""}
      <h2 id="drawer-title" class="drawer-title">${escapeHtml(view.title)}</h2>
      ${view.one_liner ? `<p class="drawer-one-liner">${escapeHtml(view.one_liner)}</p>` : ""}
      ${view.description ? `<p class="drawer-description">${escapeHtml(view.description)}</p>` : ""}
      ${tags}
      ${links ? `<div class="drawer-links">${links}</div>` : ""}
    `;
  }

  function profileMarkup() {
    const links = Object.entries(profile.links)
      .map(([label, url]) => `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)} ↗</a>`)
      .join("");

    return `
      <div class="profile-heading">
        <img class="profile-avatar" src="${escapeHtml(profile.avatar)}" alt="${escapeHtml(profile.name)}">
        <div>
          <div class="drawer-eyebrow">${escapeHtml(copy[locale].profileLabel)}</div>
          <h2 id="drawer-title" class="drawer-title">${escapeHtml(profile.name)}</h2>
        </div>
      </div>
      <p class="drawer-one-liner">${escapeHtml(copy[locale].profileDescription)}</p>
      <p class="drawer-description">${escapeHtml(copy[locale].profileBio)}</p>
      <div class="drawer-links profile-links">${links}</div>
    `;
  }

  function openDrawerMarkup(markup, updateUrl, hash) {
    if (!drawer.classList.contains("is-open")) lastFocused = document.activeElement;
    drawerContent.innerHTML = markup;
    drawer.classList.add("is-open");
    drawer.inert = false;
    drawer.setAttribute("aria-hidden", "false");
    document.querySelector(".works-shell").inert = true;
    profileTrigger.setAttribute("aria-expanded", String(hash === "#about"));
    backdrop.hidden = false;
    requestAnimationFrame(() => backdrop.classList.add("is-open"));
    document.body.classList.add("drawer-open");

    if (updateUrl && location.hash !== hash) history.pushState({ drawer: hash }, "", hash);
    closeButton.focus({ preventScroll: true });
  }

  function openDrawer(item, updateUrl = false) {
    if (!item) return;
    seen.add(item.id);
    lastDiscovered = item.id;
    openDrawerMarkup(drawerMarkup(item), updateUrl, `#work=${encodeURIComponent(item.id)}`);
  }

  function openProfile(updateUrl = false) {
    openDrawerMarkup(profileMarkup(), updateUrl, "#about");
  }

  function closeDrawer(updateUrl = false) {
    if (!drawer.classList.contains("is-open")) return;

    drawer.classList.remove("is-open");
    document.querySelector(".works-shell").inert = false;
    drawer.inert = true;
    drawer.setAttribute("aria-hidden", "true");
    profileTrigger.setAttribute("aria-expanded", "false");
    backdrop.classList.remove("is-open");
    document.body.classList.remove("drawer-open");

    window.setTimeout(() => {
      if (!drawer.classList.contains("is-open")) backdrop.hidden = true;
    }, 220);

    if (updateUrl && (location.hash.startsWith("#work=") || location.hash === "#about")) {
      history.replaceState(null, "", location.pathname + location.search);
    }

    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus({ preventScroll: true });
    }
  }

  function syncFromUrl() {
    if (location.hash === "#about") {
      openProfile(false);
      return;
    }

    if (!location.hash.startsWith("#work=")) {
      closeDrawer(false);
      return;
    }

    let id;
    try { id = decodeURIComponent(location.hash.slice("#work=".length)); } catch (_) { closeDrawer(false); return; }
    const item = works.find(work => work.id === id);
    if (item) openDrawer(item, false);
    else closeDrawer(false);
  }

  surpriseButton.addEventListener("click", surprise);
  closeButton.addEventListener("click", () => closeDrawer(true));
  backdrop.addEventListener("click", () => closeDrawer(true));
  profileTrigger.addEventListener("click", () => openProfile(true));
  languageOptions.forEach((button) => button.addEventListener("click", () => setLocale(button.dataset.locale)));
  window.addEventListener("popstate", syncFromUrl);
  window.addEventListener("hashchange", syncFromUrl);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeDrawer(true);
    if (event.key === "Tab" && drawer.classList.contains("is-open")) {
      const focusable = [...drawer.querySelectorAll("button:not([disabled]), a[href]")];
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

      renderFilters();
      renderGrid(visibleWorks());
      renderFeatured();
      surpriseButton.disabled = !works.length;
      syncFromUrl();
    })
    .catch((error) => {
      console.error(error);
      count.textContent = "0";
      grid.innerHTML = `<p class="works-state">${escapeHtml(copy[locale].error)}</p>`;
    });
})();
