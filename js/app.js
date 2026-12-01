(function initPortfolioApp() {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const state = {
    activeMode: "tech-art",
    activeStudio: "all",
    searchQuery: "",
    activeSkillTab: "softwares",
    activeReelCategory: "all",
    activeReelId: null,
    lastFocusedElement: null
  };

  const AI_VIDEO_HASHES = new Set(["#ai-videos", "#reels-showcase", "#video-workflow"]);

  /* ---------- MODE SWITCHER ---------- */
  function setActiveMode(mode, { updateHash = true, scrollTop = true } = {}) {
    const nextMode = mode === "ai-videos" ? "ai-videos" : "tech-art";
    state.activeMode = nextMode;

    const viewTech = document.getElementById("view-tech-art");
    const viewVideo = document.getElementById("view-ai-videos");
    if (viewTech) viewTech.hidden = nextMode !== "tech-art";
    if (viewVideo) viewVideo.hidden = nextMode !== "ai-videos";

    const navTech = document.getElementById("nav-tech-art");
    const navVideo = document.getElementById("nav-ai-videos");
    if (navTech) navTech.hidden = nextMode !== "tech-art";
    if (navVideo) navVideo.hidden = nextMode !== "ai-videos";

    const mNavTech = document.getElementById("mobile-links-tech-art");
    const mNavVideo = document.getElementById("mobile-links-ai-videos");
    if (mNavTech) mNavTech.hidden = nextMode !== "tech-art";
    if (mNavVideo) mNavVideo.hidden = nextMode !== "ai-videos";

    document.querySelectorAll(".mode-tab[data-mode]").forEach((btn) => {
      const isMatch = btn.getAttribute("data-mode") === nextMode;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });

    document.title =
      nextMode === "ai-videos"
        ? "Ritik Ranjan — AI Video Creator & Motion Editor"
        : "Ritik Ranjan — Game Technical Artist";

    if (updateHash) {
      const targetHash = nextMode === "ai-videos" ? "#ai-videos" : "#top";
      if (window.location.hash !== targetHash) {
        try {
          history.replaceState(null, "", targetHash === "#top" ? window.location.pathname : targetHash);
        } catch {
          window.location.hash = targetHash;
        }
      }
    }

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function syncModeFromHash() {
    const hash = (window.location.hash || "").toLowerCase();
    if (AI_VIDEO_HASHES.has(hash)) {
      setActiveMode("ai-videos", { updateHash: false, scrollTop: false });
      const targetEl = hash !== "#ai-videos" ? document.querySelector(hash) : null;
      if (targetEl) {
        requestAnimationFrame(() => targetEl.scrollIntoView({ behavior: "smooth" }));
      }
    } else if (hash === "#tech-art" || hash === "" || hash === "#showcase" || hash === "#archive" || hash === "#pipeline" || hash === "#experience") {
      setActiveMode("tech-art", { updateHash: false, scrollTop: false });
    }
  }

  /* ---------- HELPERS ---------- */
  function extractYouTubeId(url) {
    if (!url) return null;
    try {
      const parsed = new URL(url);
      if (parsed.hostname.includes("youtu.be")) {
        return parsed.pathname.replace("/", "");
      }
      if (parsed.pathname.startsWith("/shorts/")) {
        return parsed.pathname.split("/shorts/")[1].split("/")[0];
      }
      return parsed.searchParams.get("v");
    } catch {
      return null;
    }
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    requestAnimationFrame(() => toast.classList.add("is-visible"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
      setTimeout(() => {
        toast.hidden = true;
      }, 220);
    }, 2200);
  }

  function createActionButtons(game) {
    const frag = document.createDocumentFragment();

    if (game.trailerUrl) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-action chip-action-trailer";
      btn.innerHTML = `
        <svg class="icon" style="width:13px;height:13px" viewBox="0 0 24 24" aria-hidden="true">
          <polygon points="6,4 20,12 6,20" fill="currentColor" stroke="none"></polygon>
        </svg>
        <span>Watch ${(game.trailerLabel || "Trailer").toLowerCase()}</span>
      `;
      btn.addEventListener("click", () => openTrailerModal(game));
      frag.appendChild(btn);
    }

    if (game.primaryUrl) {
      const link = document.createElement("a");
      link.href = game.primaryUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "chip-action";
      const primaryText = game.primaryUrl.includes("play.google")
        ? "Play Store"
        : game.primaryUrl.includes("zitrogames")
          ? "Zitro page"
          : game.primaryLabel;
      link.innerHTML = `<span>${primaryText}</span><span aria-hidden="true">↗</span>`;
      frag.appendChild(link);
    } else if (game.primaryLabel) {
      const span = document.createElement("span");
      span.className = "chip-action chip-action-static";
      span.textContent = game.primaryLabel === "MPL App" ? "On the MPL app" : game.primaryLabel;
      frag.appendChild(span);
    }

    return frag;
  }

  /* ---------- HERO STACK PILLS ---------- */
  function renderHeroStackPills() {
    const container = document.getElementById("hero-stack-pills");
    if (!container) return;
    container.innerHTML = "";

    const primaryPills = [
      { label: "Godot 3.x", toolId: "godot" },
      { label: "Unity Engine", toolId: "unity" },
      { label: "AI & Agentic Tooling", toolId: "ai" },
      { label: "Spine 2D", toolId: "spine" },
      { label: "Maya & Photoshop", toolId: "maya" },
      { label: "GDScript", toolId: null },
      { label: "C#", toolId: null },
      { label: "HLSL / Shader Graph", toolId: null },
      { label: "Unreal (R&D)", toolId: null },
      { label: "Cocos 2D", toolId: null }
    ];

    primaryPills.forEach((item) => {
      if (item.toolId) {
        const tool = data.toolPipelines.find((t) => t.id === item.toolId);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tech-pill";
        btn.innerHTML = `<span>${item.label}</span><span class="pill-arrow" aria-hidden="true">›</span>`;
        if (tool) {
          btn.addEventListener("click", () => openToolDrawer(tool));
        }
        container.appendChild(btn);
      } else {
        const span = document.createElement("span");
        span.className = "tech-pill";
        span.textContent = item.label;
        container.appendChild(span);
      }
    });

    (data.skills.ai || []).forEach((ai) => {
      const span = document.createElement("span");
      span.className = "tech-pill";
      span.textContent = ai.name;
      container.appendChild(span);
    });
  }

  /* ---------- FLAGSHIP RAIL ---------- */
  function renderFeatured() {
    const rail = document.getElementById("featured-rail");
    if (!rail) return;

    const featuredGames = data.games.filter((g) => g.featured);
    rail.innerHTML = "";

    featuredGames.forEach((game) => {
      const card = document.createElement("article");
      card.className = "featured-card";

      const media = document.createElement("div");
      media.className = "featured-media";
      media.innerHTML = `<img src="${game.image}" alt="${game.title}" loading="lazy" />`;

      if (game.badge) {
        const badge = document.createElement("span");
        badge.className = "b-game-badge";
        badge.setAttribute("aria-label", `${game.badge} downloads`);
        badge.textContent = game.badge;
        media.appendChild(badge);
      }

      const body = document.createElement("div");
      body.className = "featured-body";
      body.innerHTML = `
        <h3 class="game-title">${game.title}</h3>
        <div class="game-studio">${game.studio}</div>
      `;

      const actions = document.createElement("div");
      actions.className = "card-actions";
      actions.appendChild(createActionButtons(game));
      body.appendChild(actions);

      card.append(media, body);
      rail.appendChild(card);
    });

    const prevBtn = document.getElementById("rail-prev");
    const nextBtn = document.getElementById("rail-next");
    if (prevBtn && nextBtn) {
      prevBtn.addEventListener("click", () => {
        rail.scrollBy({ left: -240, behavior: "smooth" });
      });
      nextBtn.addEventListener("click", () => {
        rail.scrollBy({ left: 240, behavior: "smooth" });
      });
    }
  }

  /* ---------- ARCHIVE FILTERS & VISUAL BENTO GALLERY ---------- */
  function renderStudioFilters() {
    const container = document.getElementById("studio-filters");
    if (!container) return;
    container.innerHTML = "";

    data.studios.forEach((studio) => {
      const count =
        studio.id === "all"
          ? data.games.length
          : data.games.filter((g) => g.category === studio.id).length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.className = `filter-pill${state.activeStudio === studio.id ? " active" : ""}`;
      btn.setAttribute("aria-selected", String(state.activeStudio === studio.id));
      btn.setAttribute("data-studio", studio.id);
      btn.innerHTML = `<span>${studio.label}</span><span class="pill-count">${count}</span>`;
      btn.addEventListener("click", () => {
        state.activeStudio = studio.id;
        renderStudioFilters();
        renderArchiveGrid();
      });
      container.appendChild(btn);
    });
  }

  function renderArchiveGrid() {
    const grid = document.getElementById("archive-grid");
    const empty = document.getElementById("archive-empty");
    const counter = document.getElementById("archive-count");
    if (!grid) return;

    const query = state.searchQuery.trim().toLowerCase();
    const filtered = data.games.filter((game) => {
      const matchesStudio = state.activeStudio === "all" || game.category === state.activeStudio;
      const matchesSearch =
        !query ||
        game.title.toLowerCase().includes(query) ||
        game.studio.toLowerCase().includes(query);
      return matchesStudio && matchesSearch;
    });

    if (counter) {
      counter.textContent = `${filtered.length} of ${data.games.length} games`;
    }

    grid.innerHTML = "";
    if (filtered.length === 0) {
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;

    filtered.forEach((game) => {
      const card = document.createElement("article");
      card.className = "bento-game-card";

      const art = document.createElement("div");
      art.className = "bento-game-art";
      art.innerHTML = `<img src="${game.image}" alt="${game.title}" loading="lazy" />`;

      if (game.badge) {
        const badge = document.createElement("span");
        badge.className = "b-game-badge";
        badge.setAttribute("aria-label", `${game.badge} downloads`);
        badge.textContent = game.badge;
        art.appendChild(badge);
      }

      const title = document.createElement("h3");
      title.className = "bento-game-title";
      title.textContent = game.title;

      const studio = document.createElement("div");
      studio.className = "bento-game-studio";
      studio.textContent = game.studio;

      const actions = document.createElement("div");
      actions.className = "card-actions";
      actions.appendChild(createActionButtons(game));

      card.append(art, title, studio, actions);
      grid.appendChild(card);
    });
  }

  /* ---------- PIPELINE TOOLS & SKILLS ---------- */
  function renderToolList() {
    const list = document.getElementById("tool-list");
    if (!list) return;
    list.innerHTML = "";

    data.toolPipelines.forEach((tool) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tool-row";
      btn.innerHTML = `
        <div>
          <div class="tool-row-title">${tool.title}</div>
          <div class="tool-row-sub">${tool.subtitle}</div>
        </div>
        <span class="tool-row-cta">Details <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></span>
      `;
      btn.addEventListener("click", () => openToolDrawer(tool));
      list.appendChild(btn);
    });
  }

  function renderSkills(tabKey) {
    const panel = document.getElementById("skills-panel");
    if (!panel) return;
    const list = data.skills[tabKey] || [];
    panel.innerHTML = "";

    list.forEach((skill) => {
      const row = document.createElement("div");
      row.className = "skill-row";
      row.innerHTML = `
        <div class="skill-row-head">
          <span class="skill-name">${skill.name}</span>
          <span class="skill-pct">${skill.level}%</span>
        </div>
        <div class="skill-track" role="progressbar" aria-valuenow="${skill.level}" aria-valuemin="0" aria-valuemax="100" aria-label="${skill.name}">
          <div class="skill-fill" style="width: ${skill.level}%"></div>
        </div>
      `;
      panel.appendChild(row);
    });
  }

  function initSkillTabs() {
    const tabs = document.querySelectorAll("[data-skill-tab]");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-skill-tab");
        state.activeSkillTab = key;
        tabs.forEach((t) => {
          const isActive = t === tab;
          t.classList.toggle("active", isActive);
          t.setAttribute("aria-selected", String(isActive));
        });
        renderSkills(key);
      });
    });
    renderSkills(state.activeSkillTab);
  }

  /* ---------- EXPERIENCE TIMELINE ---------- */
  function renderExperience() {
    const list = document.getElementById("experience-list");
    if (!list) return;
    list.innerHTML = "";

    data.experience.forEach((exp, index) => {
      const isOpen = index === 0;
      const card = document.createElement("article");
      card.className = "exp-card";
      card.setAttribute("data-open", String(isOpen));

      const bodyId = `exp-body-${exp.id}`;
      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "exp-trigger";
      trigger.setAttribute("aria-expanded", String(isOpen));
      trigger.setAttribute("aria-controls", bodyId);
      const summaryTags = (exp.summary || "")
        .split("·")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((tag) => `<span class="exp-tag">${tag}</span>`)
        .join("");

      trigger.innerHTML = `
        <div>
          <h3 class="exp-company">${exp.company}</h3>
          <div class="exp-meta">${exp.role} · <span class="exp-period">${exp.period}</span></div>
          ${summaryTags ? `<div class="exp-tags">${summaryTags}</div>` : ""}
        </div>
        <svg class="icon exp-chevron" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      `;

      const body = document.createElement("div");
      body.className = "exp-body";
      body.id = bodyId;
      body.hidden = !isOpen;

      const ul = document.createElement("ul");
      ul.className = "exp-points";
      exp.points.forEach((pt) => {
        const li = document.createElement("li");
        li.textContent = pt;
        ul.appendChild(li);
      });
      body.appendChild(ul);

      trigger.addEventListener("click", () => {
        const nextOpen = card.getAttribute("data-open") !== "true";
        card.setAttribute("data-open", String(nextOpen));
        trigger.setAttribute("aria-expanded", String(nextOpen));
        body.hidden = !nextOpen;
      });

      card.append(trigger, body);
      list.appendChild(card);
    });
  }

  /* ---------- TRAILER LIGHTBOX MODAL ---------- */
  const trailerModal = document.getElementById("trailer-modal");
  const videoWrap = document.getElementById("video-frame-wrap");

  function openTrailerModal(game) {
    if (!trailerModal || !videoWrap) return;
    const videoId = extractYouTubeId(game.trailerUrl);
    if (!videoId) {
      window.open(game.trailerUrl, "_blank", "noopener,noreferrer");
      return;
    }

    state.lastFocusedElement = document.activeElement;
    document.getElementById("trailer-modal-title").textContent = game.title;
    document.getElementById("trailer-modal-studio").textContent = game.studio;
    document.getElementById("trailer-external-link").href = game.trailerUrl;

    videoWrap.innerHTML = `
      <iframe
        src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0"
        title="${game.title} Trailer"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
      ></iframe>
    `;

    trailerModal.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => trailerModal.classList.add("is-open"));
    document.getElementById("close-trailer-modal")?.focus();
  }

  function closeTrailerModal() {
    if (!trailerModal || trailerModal.hidden) return;
    trailerModal.classList.remove("is-open");
    setTimeout(() => {
      trailerModal.hidden = true;
      if (videoWrap) videoWrap.innerHTML = "";
      document.body.style.overflow = "";
      state.lastFocusedElement?.focus();
    }, 200);
  }

  /* ---------- TOOL PIPELINE DRAWER ---------- */
  const toolDrawer = document.getElementById("tool-drawer");

  function openToolDrawer(tool) {
    if (!toolDrawer) return;
    state.lastFocusedElement = document.activeElement;

    document.getElementById("drawer-tag").textContent = tool.tag;
    document.getElementById("drawer-title").textContent = tool.title;
    document.getElementById("drawer-subtitle").textContent = tool.subtitle;

    const ul = document.getElementById("drawer-points");
    ul.innerHTML = "";
    tool.points.forEach((pt) => {
      const li = document.createElement("li");
      li.textContent = pt;
      ul.appendChild(li);
    });

    toolDrawer.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => toolDrawer.classList.add("is-open"));
    document.getElementById("close-tool-drawer")?.focus();
  }

  function closeToolDrawer() {
    if (!toolDrawer || toolDrawer.hidden) return;
    toolDrawer.classList.remove("is-open");
    setTimeout(() => {
      toolDrawer.hidden = true;
      document.body.style.overflow = "";
      state.lastFocusedElement?.focus();
    }, 260);
  }

  /* ---------- GLOBAL EVENTS ---------- */
  function initInteractions() {
    const searchInput = document.getElementById("game-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        renderArchiveGrid();
      });
    }

    const resetBtn = document.getElementById("reset-filters");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.activeStudio = "all";
        state.searchQuery = "";
        if (searchInput) searchInput.value = "";
        renderStudioFilters();
        renderArchiveGrid();
      });
    }

    document.getElementById("close-trailer-modal")?.addEventListener("click", closeTrailerModal);
    trailerModal?.addEventListener("click", (e) => {
      if (e.target === trailerModal) closeTrailerModal();
    });

    document.getElementById("close-tool-drawer")?.addEventListener("click", closeToolDrawer);
    toolDrawer?.addEventListener("click", (e) => {
      if (e.target === toolDrawer) closeToolDrawer();
    });

    document.getElementById("close-reel-modal")?.addEventListener("click", closeReelModal);
    reelModal?.addEventListener("click", (e) => {
      if (e.target === reelModal) closeReelModal();
    });
    document.getElementById("reel-prev-btn")?.addEventListener("click", () => stepReelModal(-1));
    document.getElementById("reel-next-btn")?.addEventListener("click", () => stepReelModal(1));

    document.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-mode");
        setActiveMode(mode, { updateHash: true, scrollTop: true });
      });
    });

    window.addEventListener("hashchange", syncModeFromHash);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeTrailerModal();
        closeReelModal();
        closeToolDrawer();
      } else if (reelModal && !reelModal.hidden) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          stepReelModal(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          stepReelModal(1);
        }
      }
    });

    document.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const value = btn.getAttribute("data-copy");
        const label = btn.getAttribute("data-label") || "Value";
        navigator.clipboard
          .writeText(value)
          .then(() => showToast(`${label} copied`))
          .catch(() => showToast(`Copy failed — ${value}`));
      });
    });

    const menuToggle = document.getElementById("menu-toggle");
    const mobileNav = document.getElementById("mobile-nav");
    if (menuToggle && mobileNav) {
      menuToggle.addEventListener("click", () => {
        const nextOpen = mobileNav.hidden;
        mobileNav.hidden = !nextOpen;
        menuToggle.setAttribute("aria-expanded", String(nextOpen));
      });
      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          mobileNav.hidden = true;
          menuToggle.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  /* ---------- AI VIDEO CREATOR & REELS ---------- */
  function renderVideoStackPills() {
    const container = document.getElementById("video-stack-pills");
    const vp = data.videoPortfolio;
    if (!container || !vp) return;
    container.innerHTML = "";

    const primaryVideoPills = [
      { label: "Remotion (React / 3D)", toolId: "vid-remotion" },
      { label: "ComfyUI", toolId: "vid-comfyui" },
      { label: "Google Flow", toolId: "vid-flow" },
      { label: "ElevenLabs & F5-TTS", toolId: "vid-voice" },
      { label: "TypeScript", toolId: null },
      { label: "Three.js", toolId: null },
      { label: "Spring Physics", toolId: null },
      { label: "2D/3D Compositing", toolId: null },
      { label: "Kinetic Captions", toolId: null },
      { label: "Python + FFmpeg", toolId: null },
      { label: "60fps 9:16 Mastering", toolId: null },
      { label: "@GAME.CURIOUS", toolId: null }
    ];

    primaryVideoPills.forEach((item) => {
      if (item.toolId) {
        const tool = (vp.workflowPipelines || []).find((t) => t.id === item.toolId);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tech-pill";
        btn.innerHTML = `<span>${item.label}</span><span class="pill-arrow" aria-hidden="true">›</span>`;
        if (tool) {
          btn.addEventListener("click", () => openToolDrawer(tool));
        }
        container.appendChild(btn);
      } else {
        const span = document.createElement("span");
        span.className = "tech-pill";
        span.textContent = item.label;
        container.appendChild(span);
      }
    });
  }

  function renderReelFilters() {
    const container = document.getElementById("reel-filters");
    const vp = data.videoPortfolio;
    if (!container || !vp) return;
    container.innerHTML = "";

    vp.categories.forEach((cat) => {
      const count =
        cat.id === "all"
          ? vp.reels.length
          : vp.reels.filter((r) => r.category === cat.id).length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.className = `filter-pill${state.activeReelCategory === cat.id ? " active" : ""}`;
      btn.setAttribute("aria-selected", String(state.activeReelCategory === cat.id));
      btn.setAttribute("data-reel-cat", cat.id);
      btn.innerHTML = `<span>${cat.label}</span><span class="pill-count">${count}</span>`;
      btn.addEventListener("click", () => {
        state.activeReelCategory = cat.id;
        renderReelFilters();
        renderReelsGrid();
      });
      container.appendChild(btn);
    });
  }

  function renderReelsGrid() {
    const grid = document.getElementById("reels-grid");
    const counter = document.getElementById("reels-count");
    const vp = data.videoPortfolio;
    if (!grid || !vp) return;

    const filtered = vp.reels.filter(
      (r) => state.activeReelCategory === "all" || r.category === state.activeReelCategory
    );

    if (counter) {
      counter.textContent = `${filtered.length} of ${vp.reels.length} reels`;
    }

    const canHoverPreview =
      window.matchMedia("(hover: hover)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    grid.innerHTML = "";
    filtered.forEach((reel) => {
      const card = document.createElement("article");
      card.className = "reel-card";

      const mediaBtn = document.createElement("button");
      mediaBtn.type = "button";
      mediaBtn.className = "reel-media";
      mediaBtn.setAttribute("aria-label", `Watch ${reel.title}`);
      mediaBtn.innerHTML = `
        <img class="reel-poster" src="${reel.poster}" alt="${reel.title}" loading="lazy" />
        <video class="reel-preview-video" src="${reel.video}" muted loop playsinline preload="none" aria-hidden="true"></video>
        <span class="reel-spec-badge">${reel.fps} · ${reel.duration}</span>
        <span class="reel-play-badge">
          <svg class="icon" style="width:14px;height:14px" viewBox="0 0 24 24" aria-hidden="true">
            <polygon points="6,4 20,12 6,20" fill="currentColor" stroke="none"></polygon>
          </svg>
          <span>Watch reel</span>
        </span>
      `;

      const previewVideo = mediaBtn.querySelector(".reel-preview-video");
      if (canHoverPreview && previewVideo) {
        mediaBtn.addEventListener("pointerenter", () => {
          previewVideo.play().then(() => mediaBtn.classList.add("is-previewing")).catch(() => {});
        });
        mediaBtn.addEventListener("pointerleave", () => {
          mediaBtn.classList.remove("is-previewing");
          previewVideo.pause();
        });
      }
      mediaBtn.addEventListener("click", () => openReelModal(reel.id));

      const body = document.createElement("div");
      body.className = "reel-body";

      const title = document.createElement("h3");
      title.className = "reel-title";
      title.textContent = reel.title;

      const summary = document.createElement("p");
      summary.className = "reel-summary";
      summary.textContent = reel.summary;

      const tools = document.createElement("div");
      tools.className = "exp-tags reel-tools";
      tools.innerHTML = reel.tools.map((t) => `<span class="exp-tag">${t}</span>`).join("");

      const actionRow = document.createElement("div");
      actionRow.className = "card-actions";
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "chip-action chip-action-trailer";
      openBtn.innerHTML = `<span>Play &amp; breakdown</span><span aria-hidden="true">›</span>`;
      openBtn.addEventListener("click", () => openReelModal(reel.id));
      actionRow.appendChild(openBtn);

      body.append(title, summary, tools, actionRow);
      card.append(mediaBtn, body);
      grid.appendChild(card);
    });
  }

  function renderVideoWorkflow() {
    const vp = data.videoPortfolio;
    if (!vp) return;

    const list = document.getElementById("video-tool-list");
    if (list) {
      list.innerHTML = "";
      (vp.workflowPipelines || []).forEach((tool) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tool-row";
        btn.innerHTML = `
          <div>
            <div class="tool-row-title">${tool.title}</div>
            <div class="tool-row-sub">${tool.subtitle}</div>
          </div>
          <span class="tool-row-cta">Details <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></span>
        `;
        btn.addEventListener("click", () => openToolDrawer(tool));
        list.appendChild(btn);
      });
    }

    const panel = document.getElementById("video-skills-panel");
    if (panel) {
      panel.innerHTML = "";
      (vp.skills || []).forEach((skill) => {
        const row = document.createElement("div");
        row.className = "skill-row";
        row.innerHTML = `
          <div class="skill-row-head">
            <span class="skill-name">${skill.name}</span>
            <span class="skill-pct">${skill.level}%</span>
          </div>
          <div class="skill-track" role="progressbar" aria-valuenow="${skill.level}" aria-valuemin="0" aria-valuemax="100" aria-label="${skill.name}">
            <div class="skill-fill" style="width: ${skill.level}%"></div>
          </div>
        `;
        panel.appendChild(row);
      });
    }
  }

  /* ---------- VERTICAL 9:16 REEL LIGHTBOX MODAL ---------- */
  const reelModal = document.getElementById("reel-modal");
  const reelModalVideo = document.getElementById("reel-modal-video");

  function populateReelModal(reel) {
    if (!reel || !reelModalVideo) return;
    state.activeReelId = reel.id;

    document.getElementById("reel-modal-title").textContent = reel.title;
    document.getElementById("reel-modal-meta").textContent =
      `${reel.channel} · ${reel.resolution} · ${reel.fps} · ${reel.duration}`;
    document.getElementById("reel-modal-summary").textContent = reel.summary;

    const toolsEl = document.getElementById("reel-modal-tools");
    toolsEl.innerHTML = reel.tools.map((t) => `<span class="exp-tag">${t}</span>`).join("");

    const ul = document.getElementById("reel-modal-breakdown");
    ul.innerHTML = "";
    reel.breakdown.forEach((pt) => {
      const li = document.createElement("li");
      li.textContent = pt;
      ul.appendChild(li);
    });

    reelModalVideo.pause();
    reelModalVideo.poster = reel.poster;
    reelModalVideo.src = reel.video;
    reelModalVideo.load();
    reelModalVideo.play().catch(() => {});
  }

  function openReelModal(reelId) {
    const vp = data.videoPortfolio;
    if (!reelModal || !vp) return;
    const reel = vp.reels.find((r) => r.id === reelId) || vp.reels[0];
    if (!reel) return;

    state.lastFocusedElement = document.activeElement;
    populateReelModal(reel);

    reelModal.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => reelModal.classList.add("is-open"));
    document.getElementById("close-reel-modal")?.focus();
  }

  function stepReelModal(delta) {
    const reels = data.videoPortfolio?.reels || [];
    if (reels.length === 0) return;
    const idx = reels.findIndex((r) => r.id === state.activeReelId);
    const nextIdx = (idx + delta + reels.length) % reels.length;
    populateReelModal(reels[nextIdx]);
  }

  function closeReelModal() {
    if (!reelModal || reelModal.hidden) return;
    reelModal.classList.remove("is-open");
    if (reelModalVideo) {
      reelModalVideo.pause();
      reelModalVideo.removeAttribute("src");
      reelModalVideo.load();
    }
    setTimeout(() => {
      reelModal.hidden = true;
      document.body.style.overflow = "";
      state.lastFocusedElement?.focus();
    }, 200);
  }

  renderHeroStackPills();
  renderFeatured();
  renderStudioFilters();
  renderArchiveGrid();
  renderToolList();
  initSkillTabs();
  renderExperience();

  renderVideoStackPills();
  renderReelFilters();
  renderReelsGrid();
  renderVideoWorkflow();

  initInteractions();
  syncModeFromHash();
})();
