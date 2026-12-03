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
    const params = new URLSearchParams(window.location.search);
    const reelParam = params.get("reel");
    const hash = (window.location.hash || "").toLowerCase();

    if (reelParam || AI_VIDEO_HASHES.has(hash)) {
      setActiveMode("ai-videos", { updateHash: false, scrollTop: false });
      if (reelParam) {
        selectShowroomReel(reelParam, { pushHistory: false, animate: false });
      }
      const targetEl = reelParam
        ? document.getElementById("reels-showcase")
        : hash !== "#ai-videos"
          ? document.querySelector(hash)
          : null;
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

  /* ---------- PRODUCTION HIGHLIGHTS (ZITRO & CYMPL STUDIOS) ---------- */
  function renderProductionHighlights() {
    const container = document.getElementById("production-highlights");
    if (!container || !data.productionHighlights) return;
    container.innerHTML = "";

    data.productionHighlights.forEach((hl) => {
      const card = document.createElement("article");
      card.className = "highlight-card";

      const matchedGames = (hl.gameIds || [])
        .map((id) => data.games.find((g) => g.id === id))
        .filter(Boolean);

      const thumbsHtml = matchedGames
        .map(
          (g) => `
          <div class="highlight-thumb">
            <img src="${g.image}" alt="${g.title} (${g.studio})" loading="lazy" />
            <span class="highlight-thumb-caption">${g.title}</span>
          </div>
        `
        )
        .join("");

      card.innerHTML = `
        <div class="highlight-head">
          <div>
            <h3 class="highlight-title">${hl.studio}</h3>
            <p class="highlight-scope">${hl.scope}</p>
          </div>
        </div>

        <dl class="highlight-case">
          <div>
            <dt>Constraint</dt>
            <dd>${hl.constraint}</dd>
          </div>
          <div>
            <dt>What I did</dt>
            <dd>${hl.action}</dd>
          </div>
          <div>
            <dt>What it enabled</dt>
            <dd>${hl.outcome}</dd>
          </div>
        </dl>

        <div class="highlight-media-row">
          ${thumbsHtml}
        </div>
      `;

      const actionsWrap = document.createElement("div");
      actionsWrap.className = "highlight-actions";
      matchedGames.forEach((g) => {
        if (g.trailerUrl) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "chip-action chip-action-trailer";
          btn.innerHTML = `
            <svg class="icon" style="width:13px;height:13px" viewBox="0 0 24 24" aria-hidden="true">
              <polygon points="6,4 20,12 6,20" fill="currentColor" stroke="none"></polygon>
            </svg>
            <span>${g.title} trailer</span>
          `;
          btn.addEventListener("click", () => openTrailerModal(g));
          actionsWrap.appendChild(btn);
        } else if (g.primaryUrl) {
          const link = document.createElement("a");
          link.href = g.primaryUrl;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.className = "chip-action";
          link.innerHTML = `<span>${g.title}</span><span aria-hidden="true">↗</span>`;
          actionsWrap.appendChild(link);
        }
      });

      card.appendChild(actionsWrap);
      container.appendChild(card);
    });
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
        renderArchiveGrid(true);
      });
      container.appendChild(btn);
    });
  }

  function renderArchiveGrid(animate = false) {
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
    if (animate) {
      grid.classList.remove("is-updating");
      void grid.offsetWidth;
      grid.classList.add("is-updating");
    }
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
      row.className = "skill-item";
      row.innerHTML = `
        <div class="skill-name">${skill.name}</div>
        <p class="skill-detail">${skill.detail}</p>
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

      trigger.innerHTML = `
        <div>
          <h3 class="exp-company">${exp.company}</h3>
          <div class="exp-meta">${exp.role} · <span class="exp-period">${exp.period}</span></div>
          <p class="exp-lead">${exp.lead}</p>
        </div>
        <span class="exp-toggle-label">
          <span>${isOpen ? "Hide details" : "More details"}</span>
          <svg class="icon exp-chevron" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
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
        const lbl = trigger.querySelector(".exp-toggle-label span");
        if (lbl) lbl.textContent = nextOpen ? "Hide details" : "More details";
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
      { label: "Remotion", toolId: "vid-remotion" },
      { label: "ComfyUI", toolId: "vid-comfyui" },
      { label: "Google Flow", toolId: "vid-flow" },
      { label: "ElevenLabs & F5-TTS", toolId: "vid-voice" }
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

  /* ---------- REEL SHOWROOM (PHONE PLAYER + PLAYLIST + SHAREABLE URL) ---------- */
  function renderShowroomPlaylist() {
    const list = document.getElementById("showroom-playlist-list");
    const countEl = document.getElementById("reels-count");
    const metaCountEl = document.getElementById("playlist-meta-count");
    const vp = data.videoPortfolio;
    if (!list || !vp) return;

    const totalText = `${vp.reels.length} reels`;
    if (countEl) countEl.textContent = totalText;
    if (metaCountEl) metaCountEl.textContent = totalText;

    list.innerHTML = "";
    vp.reels.forEach((reel) => {
      const isSelected = reel.id === state.activeReelId;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "option";
      btn.className = `playlist-row${isSelected ? " active" : ""}`;
      btn.setAttribute("aria-selected", String(isSelected));
      btn.setAttribute("data-reel-id", reel.id);

      const statusIcon = isSelected
        ? `<svg class="icon playlist-status-icon is-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>`
        : `<svg class="icon playlist-status-icon is-play" viewBox="0 0 24 24" aria-hidden="true"><polygon points="7,5 19,12 7,19" fill="currentColor" stroke="none" /></svg>`;

      btn.innerHTML = `
        <span class="playlist-thumb">
          <img src="${reel.poster}" alt="" loading="lazy" />
        </span>
        <span class="playlist-info">
          <span class="playlist-row-title">${reel.title}</span>
          <span class="playlist-row-meta">${reel.duration || ""}${reel.fps ? ` · ${reel.fps}` : ""}</span>
        </span>
        <span class="playlist-status" aria-hidden="true">${statusIcon}</span>
      `;

      btn.addEventListener("click", () => {
        if (state.activeReelId === reel.id) return;
        selectShowroomReel(reel.id, { pushHistory: true, animate: true });
      });

      list.appendChild(btn);
    });
  }

  function applyShowroomMedia(reel, variantIndex = 0, { animate = true, direction = "fade" } = {}) {
    const video = document.getElementById("showroom-video");
    const playBtn = document.getElementById("showroom-play-btn");
    const screen = document.getElementById("showroom-screen");
    if (!video || !reel) return;

    const activeMedia =
      reel.variants && reel.variants[variantIndex] ? reel.variants[variantIndex] : reel;

    video.pause();
    video.removeAttribute("src");
    video.poster = activeMedia.poster;
    video.src = activeMedia.video;
    video.load();
    if (playBtn) playBtn.hidden = false;

    if (animate && screen) {
      screen.classList.remove("is-switching", "is-wiping-up", "is-wiping-down");
      void screen.offsetWidth;
      const cls =
        direction === "up" ? "is-wiping-up" : direction === "down" ? "is-wiping-down" : "is-switching";
      screen.classList.add(cls);
    }
  }

  function selectShowroomReel(reelId, { pushHistory = false, animate = true, direction = "fade", variantIndex = 0 } = {}) {
    const vp = data.videoPortfolio;
    if (!vp || !vp.reels.length) return;
    const idx = vp.reels.findIndex((r) => r.id === reelId);
    const safeIdx = idx >= 0 ? idx : 0;
    const reel = vp.reels[safeIdx];
    state.activeReelId = reel.id;

    applyShowroomMedia(reel, variantIndex, { animate, direction });

    const indexLabel = document.getElementById("showroom-index-label");
    if (indexLabel) indexLabel.textContent = `${safeIdx + 1} / ${vp.reels.length}`;

    const titleEl = document.getElementById("showroom-title");
    const metaEl = document.getElementById("showroom-meta");
    const summaryEl = document.getElementById("showroom-summary");
    const toolsEl = document.getElementById("showroom-tools");
    const breakdownEl = document.getElementById("showroom-breakdown");
    const variantsWrap = document.getElementById("showroom-variants");
    const detailsWrap = document.getElementById("showroom-details");

    if (titleEl) titleEl.textContent = reel.title;
    if (metaEl) metaEl.textContent = `${reel.channel} · ${reel.resolution} · ${reel.fps} · ${reel.duration}`;
    if (summaryEl) summaryEl.textContent = reel.summary;

    if (variantsWrap) {
      if (reel.variants && reel.variants.length > 1) {
        variantsWrap.hidden = false;
        variantsWrap.innerHTML = "";
        reel.variants.forEach((v, idx) => {
          const vBtn = document.createElement("button");
          vBtn.type = "button";
          vBtn.className = `reel-variant-btn${idx === variantIndex ? " active" : ""}`;
          vBtn.textContent = v.label;
          vBtn.setAttribute("aria-pressed", String(idx === variantIndex));
          vBtn.addEventListener("click", () => {
            variantsWrap.querySelectorAll(".reel-variant-btn").forEach((b, i) => {
              b.classList.toggle("active", i === idx);
              b.setAttribute("aria-pressed", String(i === idx));
            });
            applyShowroomMedia(reel, idx, { animate: true });
          });
          variantsWrap.appendChild(vBtn);
        });
      } else {
        variantsWrap.hidden = true;
        variantsWrap.innerHTML = "";
      }
    }

    if (toolsEl) {
      toolsEl.innerHTML = reel.tools.map((t) => `<span class="exp-tag">${t}</span>`).join("");
    }
    if (breakdownEl) {
      breakdownEl.innerHTML = "";
      reel.breakdown.forEach((pt) => {
        const li = document.createElement("li");
        li.textContent = pt;
        breakdownEl.appendChild(li);
      });
    }

    if (animate && detailsWrap) {
      detailsWrap.classList.remove("is-switching");
      void detailsWrap.offsetWidth;
      detailsWrap.classList.add("is-switching");
    }

    renderShowroomPlaylist();

    const activeRow = document.querySelector(`#showroom-playlist-list .playlist-row[data-reel-id="${reel.id}"]`);
    if (activeRow && animate) {
      activeRow.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    if (pushHistory) {
      const url = new URL(window.location.href);
      url.searchParams.set("reel", reel.id);
      url.hash = "ai-videos";
      try {
        history.pushState({ mode: "ai-videos", reelId: reel.id }, "", url.toString());
      } catch {}
    }
  }

  function stepShowroomReel(delta) {
    const reels = data.videoPortfolio?.reels || [];
    if (!reels.length) return;
    const currentIdx = reels.findIndex((r) => r.id === state.activeReelId);
    const nextIdx = ((currentIdx >= 0 ? currentIdx : 0) + delta + reels.length) % reels.length;
    const direction = delta > 0 ? "up" : "down";
    selectShowroomReel(reels[nextIdx].id, { pushHistory: true, animate: true, direction });
  }

  function initShowroom() {
    const vp = data.videoPortfolio;
    if (!vp || !vp.reels.length) return;

    const params = new URLSearchParams(window.location.search);
    const initialId = params.get("reel") || vp.reels[0].id;
    selectShowroomReel(initialId, { pushHistory: false, animate: false });

    const video = document.getElementById("showroom-video");
    const playBtn = document.getElementById("showroom-play-btn");
    const screen = document.getElementById("showroom-screen");
    const prevBtn = document.getElementById("showroom-prev-btn");
    const nextBtn = document.getElementById("showroom-next-btn");

    if (video && playBtn) {
      playBtn.addEventListener("click", () => {
        playBtn.hidden = true;
        video.play().catch(() => {
          playBtn.hidden = false;
        });
      });
      video.addEventListener("play", () => {
        playBtn.hidden = true;
      });
      video.addEventListener("ended", () => {
        playBtn.hidden = false;
      });
    }

    prevBtn?.addEventListener("click", () => stepShowroomReel(-1));
    nextBtn?.addEventListener("click", () => stepShowroomReel(1));

    if (screen) {
      // Touch swipe up/down (Instagram Reels / Shorts feel), ignoring bottom native video controls
      let touchStartY = null;
      let touchStartX = null;

      screen.addEventListener(
        "touchstart",
        (e) => {
          if (e.touches.length !== 1) return;
          const t = e.touches[0];
          const rect = screen.getBoundingClientRect();
          if (t.clientY > rect.bottom - 56) return;
          touchStartY = t.clientY;
          touchStartX = t.clientX;
        },
        { passive: true }
      );

      screen.addEventListener(
        "touchend",
        (e) => {
          if (touchStartY === null || !e.changedTouches.length) return;
          const t = e.changedTouches[0];
          const dy = t.clientY - touchStartY;
          const dx = t.clientX - touchStartX;
          touchStartY = null;
          touchStartX = null;
          if (Math.abs(dy) >= 42 && Math.abs(dy) > Math.abs(dx)) {
            stepShowroomReel(dy < 0 ? 1 : -1);
          }
        },
        { passive: true }
      );

      // Mouse wheel / trackpad scroll inside phone frame
      let wheelLocked = false;
      screen.addEventListener(
        "wheel",
        (e) => {
          if (Math.abs(e.deltaY) < 16) return;
          e.preventDefault();
          if (wheelLocked) return;
          wheelLocked = true;
          stepShowroomReel(e.deltaY > 0 ? 1 : -1);
          setTimeout(() => {
            wheelLocked = false;
          }, 360);
        },
        { passive: false }
      );

      // Keyboard Up/Down arrow support when phone is focused
      screen.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          stepShowroomReel(1);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          stepShowroomReel(-1);
        }
      });
    }

    window.addEventListener("popstate", () => {
      const p = new URLSearchParams(window.location.search);
      const rId = p.get("reel");
      const hash = (window.location.hash || "").toLowerCase();
      if (rId || AI_VIDEO_HASHES.has(hash)) {
        setActiveMode("ai-videos", { updateHash: false, scrollTop: false });
        if (rId) {
          selectShowroomReel(rId, { pushHistory: false, animate: true });
        }
      } else {
        setActiveMode("tech-art", { updateHash: false, scrollTop: false });
      }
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

  function populateReelModal(reel, variantIndex = 0) {
    if (!reel || !reelModalVideo) return;
    state.activeReelId = reel.id;

    const variantsWrap = document.getElementById("reel-modal-variants");
    const activeMedia =
      reel.variants && reel.variants[variantIndex] ? reel.variants[variantIndex] : reel;

    document.getElementById("reel-modal-title").textContent = reel.title;
    document.getElementById("reel-modal-meta").textContent =
      `${reel.channel} · ${reel.resolution} · ${reel.fps} · ${reel.duration}`;
    document.getElementById("reel-modal-summary").textContent = reel.summary;

    if (variantsWrap) {
      if (reel.variants && reel.variants.length > 1) {
        variantsWrap.hidden = false;
        variantsWrap.innerHTML = "";
        reel.variants.forEach((v, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `reel-variant-btn${idx === variantIndex ? " active" : ""}`;
          btn.textContent = v.label;
          btn.setAttribute("aria-pressed", String(idx === variantIndex));
          btn.addEventListener("click", () => populateReelModal(reel, idx));
          variantsWrap.appendChild(btn);
        });
      } else {
        variantsWrap.hidden = true;
        variantsWrap.innerHTML = "";
      }
    }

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
    reelModalVideo.poster = activeMedia.poster;
    reelModalVideo.src = activeMedia.video;
    reelModalVideo.load();
    reelModalVideo.play().catch(() => {});
  }

  function openReelModal(reelId, variantIndex = 0) {
    const vp = data.videoPortfolio;
    if (!reelModal || !vp) return;
    const reel = vp.reels.find((r) => r.id === reelId) || vp.reels[0];
    if (!reel) return;

    state.lastFocusedElement = document.activeElement;
    populateReelModal(reel, variantIndex);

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

  renderProductionHighlights();
  renderStudioFilters();
  renderArchiveGrid(false);
  renderToolList();
  initSkillTabs();
  renderExperience();

  renderVideoStackPills();
  initShowroom();
  renderVideoWorkflow();

  initInteractions();
  syncModeFromHash();
})();
