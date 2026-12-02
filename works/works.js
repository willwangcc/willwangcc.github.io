(() => {
  const DATA_URL = "/data/works.v1.json";
  const grid = document.getElementById("works-grid");
  const filters = document.getElementById("works-filters");
  const surpriseButton = document.getElementById("surprise-button");
  const surpriseStatus = document.getElementById("surprise-status");
  const featuredIds = ["room-mind", "a4-life", "word-history"];
  const seen = new Set();
  let lastDiscovered = null;
  let motionObserver = null;
  const playedOnEntry = new Set();
  const stage = document.getElementById("card-stage");
  const closeButton = document.getElementById("card-close");
  const metaDescription = document.querySelector('meta[name="description"]');

  let works = [];
  let featuredWorks = [];
  let activeCategory = "all";

  const categoryOrder = ["Personal", "Film", "Book", "App", "Knowledge System", "Video", "Game"];
  const profile = {
    id: "will-wang",
    title: "Will Wang",
    category: "Personal",
    type: "Personal",
    year: "1994–2063",
    one_liner: "Will Wang likes turning questions into things.",
    description: "He studied at USC and worked as a software engineer at Amazon. He now works independently across software, films, books, and experiments in everyday life.",
    i18n: {
      zh: {
        type: "智人",
        drawer_title: "王之象",
        one_liner: "如何把时间的沙粒变成岁月的琉璃？",
        description: "他曾在南加州大学就读，也曾在 Amazon 担任软件工程师。如今他独立创作，作品包括软件、电影、书和关于日常生活的实验。"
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
      featuredTitle: "Recently building",
      surprise: "Surprise me",
      discovered: "Discovered",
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
      featuredTitle: "最近在造",
      surprise: "随便逛逛",
      discovered: "发现作品",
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
  const locale = supportedLocales.has(queryLocale)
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
    document.getElementById("surprise-label").textContent = t.surprise;
    filters.setAttribute("aria-label", t.filtersAria);
    grid.setAttribute("aria-label", t.gridAria);
    closeButton.setAttribute("aria-label", t.closeAria);
    document.getElementById("return-label").textContent = t.closeAria;
    window.WorksSound.sync();
  }

  function visibleWorks() {
    if (activeCategory === "all") {
      return [profile, ...featuredWorks, ...works.filter(item => !featuredIds.includes(item.id))];
    }
    if (activeCategory === "featured") return featuredWorks;
    return [profile, ...works].filter(item => item.category === activeCategory);
  }

  function renderFilters() {
    const availableCategories = new Set([profile.category, ...works.map(item => item.category)]);
    const categories = categoryOrder.filter(category => availableCategories.has(category));
    const options = [
      { id: "all", label: `${copy[locale].all} (${works.length + 1})` },
      ...(featuredWorks.length ? [{ id: "featured", label: copy[locale].featuredTitle }] : []),
      ...categories.map(category => ({ id: category, label: copy[locale].categories[category] || category }))
    ];

    options.forEach(({ id, label }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "works-filter";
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

  function makeCard(item) {
    return window.LivingCard.render(item, localizedWork(item), {
      featured: featuredIds.includes(item.id),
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
    openCard(item, true);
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

    const eyebrow = [view.year, view.type].filter(Boolean).map(escapeHtml).join(" · ");

    return `
      ${eyebrow ? `<div class="detail-eyebrow">${eyebrow}</div>` : ""}
      <h2 id="card-title" class="card-title">${escapeHtml(view.drawer_title || view.title)}</h2>
      ${view.one_liner ? `<p class="detail-one-liner">${escapeHtml(view.one_liner)}</p>` : ""}
      ${view.description ? `<p class="detail-description">${escapeHtml(view.description)}</p>` : ""}
      ${tags}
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
    if (item !== profile) { seen.add(item.id); lastDiscovered = item.id; }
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

  surpriseButton.addEventListener("click", surprise);
  closeButton.addEventListener("click", () => closeCard(true));

  window.addEventListener("popstate", syncFromUrl);
  window.addEventListener("hashchange", syncFromUrl);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCard(true);
    if (event.key === "Tab" && window.CardImmersion.isOpen()) {
      const focusable = [...stage.querySelectorAll("button:not([disabled]), a[href]")];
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

      featuredWorks = featuredIds.map(id => works.find(item => item.id === id)).filter(Boolean);
      renderFilters();
      renderGrid(visibleWorks());
      surpriseButton.disabled = !works.length;
      syncFromUrl();
    })
    .catch((error) => {
      console.error(error);
      grid.innerHTML = `<p class="works-state">${escapeHtml(copy[locale].error)}</p>`;
    });
})();
