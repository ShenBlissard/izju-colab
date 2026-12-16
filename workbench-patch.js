(() => {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const desktop = window.matchMedia("(min-width: 821px)");
  const originals = {};
  const clampNumber = (value, min, max) => Math.min(max, Math.max(min, Number(value) || 0));
  let overridesInstalled = false;
  let viewScheduleVersion = 0;
  let viewAnimationTimer = 0;
  let progressFrame = 0;
  let progressStartedAt = 0;
  let ringIsVisible = false;
  let cardObserver = null;
  let cardScanFrame = 0;
  let parallaxFrame = 0;
  let batFrame = 0;
  let batElements = null;
  let batFlight = null;
  let batEffectVersion = 0;
  let batAngle = 0;
  let batArcs = [];
  const batAura = { x: 0, y: 0, targetX: 0, targetY: 0, opacity: 0, targetOpacity: 0, rect: null, bound: false };
  let atlasFrame = 0;
  const atlasMotion = { target: null, current: null, lastTime: 0 };
  let atlasClickTimer = 0;
  let atlasBoundSvg = null;

  const atlasGesture = {
    pointers: new Map(),
    drag: null,
    pinch: null,
    suppressClick: false,
    lastLevelChange: 0
  };

  function workspaceVisible() {
    const login = document.getElementById("login-screen");
    return !login || login.classList.contains("hidden");
  }

  function boardVisible() {
    return workspaceVisible() && document.getElementById("view-board")?.classList.contains("active");
  }

  function installOverrides() {
    if (overridesInstalled) return;
    overridesInstalled = true;

    if (typeof initializeFocusBat === "function") {
      originals.focus = initializeFocusBat;
      initializeFocusBat = function () {};
    }

    if (typeof triggerFocusSignal === "function") {
      originals.focusSignal = triggerFocusSignal;
      triggerFocusSignal = function () {
        launchBatFlight();
      };
    }

    if (typeof animateProgressRing === "function") {
      originals.progress = animateProgressRing;
      animateProgressRing = function () {
        startProgressRing();
      };
    }

    if (typeof switchView === "function") {
      originals.switchView = switchView;
      switchView = function (...args) {
        const result = originals.switchView.apply(this, args);
        scheduleViewAnimation(`view-${args[0]}`);
        return result;
      };
    }

    if (typeof zoomAtlasAt === "function") {
      originals.zoomAtlasAt = zoomAtlasAt;
      zoomAtlasAt = function (targetZoom, anchor = null) {
        const point = anchor || (typeof atlasDefaultAnchor === "function" ? atlasDefaultAnchor() : atlasCenter());
        zoomAtlasTo(targetZoom, point);
      };
    }

    if (typeof animateAtlasView === "function") {
      originals.animateAtlasView = animateAtlasView;
      animateAtlasView = function (targetPan, targetZoom, immediate = false) {
        if (immediate) {
          stopNativeAtlasAnimation();
          if (atlasFrame) cancelAnimationFrame(atlasFrame);
          atlasFrame = 0;
          atlasMotion.target = null;
          atlasMotion.current = null;
          syncAtlasState({ scale: targetZoom, panX: targetPan.x, panY: targetPan.y }, true);
          return;
        }
        animateAtlasTo({ scale: targetZoom, panX: targetPan.x, panY: targetPan.y });
      };
    }

    if (typeof bindAtlasInteractions === "function") {
      originals.bindAtlas = bindAtlasInteractions;
      bindAtlasInteractions = function (...args) {
        const result = originals.bindAtlas.apply(this, args);
        installAtlasInteractions();
        return result;
      };
    }
  }

  function scheduleViewAnimation(expectedId = "") {
    const version = ++viewScheduleVersion;
    clearTimeout(viewAnimationTimer);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (version !== viewScheduleVersion || !workspaceVisible()) return;
        const view = document.querySelector(".view.active");
        if (!view || (expectedId && view.id !== expectedId)) return;
        view.getAnimations().forEach((animation) => animation.cancel());
        Array.from(view.children).forEach((child) => child.getAnimations().forEach((animation) => animation.cancel()));
        view.classList.remove("wb-view-enter");
        void view.offsetWidth;
        view.classList.add("wb-view-enter");
        viewAnimationTimer = window.setTimeout(() => view.classList.remove("wb-view-enter"), 390);
        if (view.id === "view-board") {
          startProgressRing();
          if (!batFrame) batFrame = requestAnimationFrame(animateBat);
        }
      });
    });
  }

  function setNativeProgressState(animating) {
    try {
      workspaceEntered = true;
      progressAnimating = animating;
    } catch {}
  }

  function resetProgressRing() {
    const ring = document.getElementById("hero-progress-ring");
    const value = document.getElementById("hero-progress-value");
    if (!ring || !value) return;
    if (progressFrame) cancelAnimationFrame(progressFrame);
    if (originals.progress?.frame) cancelAnimationFrame(originals.progress.frame);
    if (originals.progress) originals.progress.frame = null;
    progressFrame = 0;
    progressStartedAt = 0;
    const radius = Number(ring.getAttribute("r")) || 65;
    ring.style.transition = "none";
    ring.style.strokeDashoffset = String(Math.PI * 2 * radius);
    value.innerHTML = "0<span>%</span>";
    setNativeProgressState(false);
    try { workspaceEntered = false; } catch {}
  }

  function startProgressRing() {
    if (!boardVisible() || !ringIsVisible) return;
    const now = performance.now();
    if (now - progressStartedAt < 180) return;
    progressStartedAt = now;
    const ring = document.getElementById("hero-progress-ring");
    const value = document.getElementById("hero-progress-value");
    if (!ring || !value) return;
    if (progressFrame) cancelAnimationFrame(progressFrame);
    if (originals.progress?.frame) cancelAnimationFrame(originals.progress.frame);
    if (originals.progress) originals.progress.frame = null;
    setNativeProgressState(true);
    const radius = Number(ring.getAttribute("r")) || 65;
    const circumference = Math.PI * 2 * radius;
    const target = typeof milestoneProgress === "function" ? clampNumber(milestoneProgress("m4"), 0, 100) : 70;
    const started = performance.now();
    ring.style.setProperty("transition", "none", "important");
    ring.style.strokeDasharray = String(circumference);
    ring.style.strokeDashoffset = String(circumference);
    value.innerHTML = "0<span>%</span>";

    function frame(time) {
      const raw = clampNumber((time - started) / 1100, 0, 1);
      const eased = 1 - Math.pow(1 - raw, 3);
      const current = target * eased;
      ring.style.strokeDashoffset = String(circumference * (1 - current / 100));
      value.innerHTML = `${Math.round(current)}<span>%</span>`;
      if (raw < 1) {
        progressFrame = requestAnimationFrame(frame);
      } else {
        progressFrame = 0;
        ring.style.strokeDashoffset = String(circumference * (1 - target / 100));
        value.innerHTML = `${Math.round(target)}<span>%</span>`;
        setNativeProgressState(false);
      }
    }

    progressFrame = requestAnimationFrame(frame);
  }

  function prepareAstrolabe(visual, svg, defs) {
    const existing = visual.querySelectorAll(".wb-astrolabe-arc");
    if (existing.length === 3) {
      batArcs = Array.from(existing);
      return;
    }
    svg.querySelector(".focus-flight-line")?.remove();
    const polar = (cx, cy, radius, angle) => [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
    const configurations = [
      { radius: 88, start: -166, end: -18, dot: 0.56 },
      { radius: 68, start: 16, end: 157, dot: 0.38 },
      { radius: 50, start: 154, end: 292, dot: null }
    ];
    batArcs = configurations.map((config, index) => {
      const gradient = document.createElementNS(SVG_NS, "linearGradient");
      gradient.id = `wb-astrolabe-gradient-${index}`;
      gradient.setAttribute("x1", "0%");
      gradient.setAttribute("x2", "100%");
      gradient.setAttribute("y1", index === 1 ? "100%" : "0%");
      gradient.setAttribute("y2", index === 1 ? "0%" : "100%");
      [[0, 0], [0.2, 0.42], [0.78, 0.42], [1, 0]].forEach(([offset, opacity]) => {
        const stop = document.createElementNS(SVG_NS, "stop");
        stop.setAttribute("offset", String(offset));
        stop.setAttribute("stop-color", "#7894B4");
        stop.setAttribute("stop-opacity", String(opacity));
        gradient.append(stop);
      });
      defs.append(gradient);
      const group = document.createElementNS(SVG_NS, "g");
      group.setAttribute("class", "wb-astrolabe-arc");
      const start = config.start * Math.PI / 180;
      const end = config.end * Math.PI / 180;
      const a = polar(120, 82, config.radius, start);
      const b = polar(120, 82, config.radius, end);
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", `M ${a[0]} ${a[1]} A ${config.radius} ${config.radius} 0 0 1 ${b[0]} ${b[1]}`);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", `url(#${gradient.id})`);
      path.setAttribute("stroke-width", String(0.8 + index * 0.08));
      path.setAttribute("stroke-linecap", "round");
      group.append(path);
      if (config.dot !== null) {
        const point = polar(120, 82, config.radius, start + (end - start) * config.dot);
        const dot = document.createElementNS(SVG_NS, "circle");
        dot.setAttribute("cx", String(point[0]));
        dot.setAttribute("cy", String(point[1]));
        dot.setAttribute("r", "1.25");
        dot.setAttribute("fill", "#A9C3E0");
        group.append(dot);
      }
      svg.insertBefore(group, svg.querySelector(".focus-bat"));
      return group;
    });
  }

  function bindBatAura(visual) {
    if (batAura.bound) return;
    batAura.bound = true;
    const updateRect = () => {
      batAura.rect = visual.getBoundingClientRect();
    };
    const ensureFrame = () => {
      if (!batFrame) batFrame = requestAnimationFrame(animateBat);
    };
    visual.addEventListener("pointerenter", (event) => {
      updateRect();
      batAura.targetX = event.clientX;
      batAura.targetY = event.clientY;
      batAura.targetOpacity = 1;
      ensureFrame();
    }, { passive: true });
    visual.addEventListener("pointermove", (event) => {
      batAura.targetX = event.clientX;
      batAura.targetY = event.clientY;
      batAura.targetOpacity = 1;
      ensureFrame();
    }, { passive: true });
    visual.addEventListener("pointerleave", () => { batAura.targetOpacity = 0; }, { passive: true });
    visual.addEventListener("pointerdown", (event) => {
      updateRect();
      batAura.targetX = event.clientX;
      batAura.targetY = event.clientY;
      batAura.targetOpacity = 1;
      ensureFrame();
    }, { passive: true });
    visual.addEventListener("pointerup", (event) => {
      if (event.pointerType !== "mouse") batAura.targetOpacity = 0;
    }, { passive: true });
    visual.addEventListener("pointercancel", () => { batAura.targetOpacity = 0; }, { passive: true });
    window.addEventListener("resize", () => { batAura.rect = null; }, { passive: true });
  }

  function updateBatAura(prepared) {
    const halo = prepared.visual.querySelector(".focus-halo");
    if (!halo) return;
    if (!batAura.rect && (batAura.targetOpacity || batAura.opacity)) batAura.rect = prepared.visual.getBoundingClientRect();
    if (!batAura.rect) return;
    if (batAura.opacity < 0.001 && batAura.targetOpacity && batAura.x === 0) {
      batAura.x = batAura.targetX - batAura.rect.left;
      batAura.y = batAura.targetY - batAura.rect.top;
    }
    batAura.x += (batAura.targetX - batAura.rect.left - batAura.x) * 0.14;
    batAura.y += (batAura.targetY - batAura.rect.top - batAura.y) * 0.14;
    batAura.opacity += (batAura.targetOpacity - batAura.opacity) * 0.12;
    const clearance = Math.min(batAura.x, batAura.y, batAura.rect.width - batAura.x, batAura.rect.height - batAura.y);
    const edgeFade = clampNumber(clearance / 60, 0, 1);
    const opacity = batAura.opacity * edgeFade;
    halo.style.left = `${batAura.x}px`;
    halo.style.top = `${batAura.y}px`;
    halo.style.opacity = String(opacity);
    halo.style.transform = `translate(-50%, -50%) scale(${0.92 + opacity * 0.08})`;
  }

  function drawBatWaves(prepared, time) {
    const ctx = prepared.bloomContext;
    if (!ctx) return;
    ctx.clearRect(0, 0, 480, 330);
    if (!batFlight) return;
    const raw = clampNumber((time - batFlight.started) / batFlight.duration, 0, 1);
    const maxRadius = Math.min(86, (batAura.rect?.height || 180) * 0.42);
    for (let ring = 0; ring < 3; ring += 1) {
      const local = clampNumber((raw - ring * 0.09) / 0.78, 0, 1);
      if (local <= 0 || local >= 1) continue;
      const radius = 18 + local * (maxRadius - 18 - ring * 3);
      const alpha = Math.pow(1 - local, 1.7) * 0.34;
      ctx.beginPath();
      ctx.arc(240, 165, radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(148,174,199,${alpha})`;
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }
  }

  function prepareBat() {
    if (batElements?.visual.isConnected && batElements.bat.isConnected) return batElements;
    const visual = document.querySelector(".focus-visual");
    const bat = visual?.querySelector(".focus-bat");
    const svg = visual?.querySelector("svg");
    if (!visual || !bat || !svg) return null;
    let defs = svg.querySelector("defs");
    if (!defs) {
      defs = document.createElementNS(SVG_NS, "defs");
      svg.prepend(defs);
    }
    let gradient = defs.querySelector("#wb-bat-gradient");
    if (!gradient) {
      gradient = document.createElementNS(SVG_NS, "linearGradient");
      gradient.id = "wb-bat-gradient";
      gradient.setAttribute("x1", "0%");
      gradient.setAttribute("y1", "0%");
      gradient.setAttribute("x2", "100%");
      gradient.setAttribute("y2", "100%");
      const dark = document.createElementNS(SVG_NS, "stop");
      dark.setAttribute("offset", "0%");
      dark.setAttribute("stop-color", "#98B8DC");
      const blue = document.createElementNS(SVG_NS, "stop");
      blue.setAttribute("offset", "100%");
      blue.setAttribute("stop-color", "#7395BC");
      gradient.append(dark, blue);
      defs.append(gradient);
    }
    if (!bat.querySelector(".wb-bat-flap")) {
      const use = bat.querySelector("use");
      if (use) {
        const flap = document.createElementNS(SVG_NS, "g");
        flap.setAttribute("class", "wb-bat-flap");
        bat.replaceChild(flap, use);
        flap.append(use);
      }
    }
    let effects = visual.querySelector(".wb-bat-effects");
    if (!effects) {
      effects = document.createElement("div");
      effects.className = "wb-bat-effects";
      effects.setAttribute("aria-hidden", "true");
      visual.insertBefore(effects, svg);
    }
    let bloom = effects.querySelector(".wb-bloom-canvas");
    if (!bloom) {
      bloom = document.createElement("canvas");
      bloom.className = "wb-bloom-canvas";
      effects.append(bloom);
    }
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const pixelWidth = Math.round(480 * ratio);
    const pixelHeight = Math.round(330 * ratio);
    if (bloom.width !== pixelWidth || bloom.height !== pixelHeight) {
      bloom.width = pixelWidth;
      bloom.height = pixelHeight;
    }
    const bloomContext = bloom.getContext("2d", { alpha: true, desynchronized: true });
    bloomContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    bat.style.stroke = "";
    bat.style.filter = "";
    prepareAstrolabe(visual, svg, defs);
    bindBatAura(visual);
    batElements = { visual, bat, flap: bat.querySelector(".wb-bat-flap"), effects, bloomContext };
    return batElements;
  }

  function cubicPoint(t, points) {
    const u = 1 - t;
    const [p0, p1, p2, p3] = points;
    return {
      x: u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      y: u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]
    };
  }

  function cubicTangent(t, points) {
    const u = 1 - t;
    const [p0, p1, p2, p3] = points;
    return {
      x: 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]),
      y: 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1])
    };
  }

  function spawnBatEffects(visual) {
    const version = ++batEffectVersion;
    visual.classList.add("wb-bat-active");
    window.setTimeout(() => {
      if (version === batEffectVersion) visual.classList.remove("wb-bat-active");
    }, 2850);
  }

  function launchBatFlight() {
    const prepared = prepareBat();
    if (!prepared || !boardVisible()) return;
    batFlight = { started: performance.now(), duration: 2800 };
    spawnBatEffects(prepared.visual);
    const label = prepared.visual.querySelector("svg > text");
    if (label) label.textContent = "X-BAT 声呐响应 · 正在归航";
    const version = batEffectVersion;
    window.setTimeout(() => {
      if (version === batEffectVersion && label) label.textContent = "点击蝙蝠 · 触发 X-BAT 信号";
    }, 2900);
    if (!batFrame) batFrame = requestAnimationFrame(animateBat);
  }

  function animateBat(time) {
    batFrame = 0;
    const prepared = prepareBat();
    if (!prepared) return;
    if (!document.hidden && boardVisible()) {
      const { bat, flap } = prepared;
      const home = [116, 86];
      let x = home[0] + Math.sin(time * 0.0012) * 2;
      let y = home[1] + Math.sin(time * 0.0018) * 4;
      let angle = Math.sin(time * 0.0011) * 3;
      let wingScale = 0.97 + Math.sin(time * 0.004) * 0.035;

      if (batFlight) {
        const raw = clampNumber((time - batFlight.started) / batFlight.duration, 0, 1);
        const outbound = raw <= 0.52;
        const local = outbound ? raw / 0.52 : (raw - 0.52) / 0.48;
        const path = outbound
          ? [[116, 86], [24, -12], [224, -10], [205, 80]]
          : [[205, 80], [196, 166], [42, 158], [116, 86]];
        const point = cubicPoint(local, path);
        const tangent = cubicTangent(local, path);
        x = point.x;
        y = point.y;
        const nextAngle = Math.atan2(tangent.y, tangent.x) * 180 / Math.PI;
        const delta = ((nextAngle - batAngle + 540) % 360) - 180;
        angle = batAngle + delta;
        if (raw > 0.84) {
          const settleRaw = (raw - 0.84) / 0.16;
          const settle = settleRaw * settleRaw * (3 - 2 * settleRaw);
          const shortest = ((angle + 540) % 360) - 180;
          angle = shortest * (1 - settle);
        }
        batAngle = angle;
        wingScale = 0.79 + Math.sin(time * 0.027) * 0.2;
        if (raw >= 1) {
          batFlight = null;
          batAngle = 0;
          x = home[0];
          y = home[1];
          angle = 0;
        }
      } else {
        batAngle = angle;
      }

      bat.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)}) translate(-33 -20)`);
      if (flap) {
        const wingX = 1 + (1 - wingScale) * 0.12;
        flap.setAttribute("transform", `translate(33 20) scale(${wingX.toFixed(3)} ${wingScale.toFixed(3)}) translate(-33 -20)`);
      }
      batArcs.forEach((arc, index) => {
        const angle = Math.sin(time * 0.00022 + index * 1.7) * (2.2 + index * 0.5);
        arc.setAttribute("transform", `rotate(${angle.toFixed(3)} 120 82)`);
      });
      updateBatAura(prepared);
      drawBatWaves(prepared, time);
    }
    if (batFlight || (!document.hidden && boardVisible())) batFrame = requestAnimationFrame(animateBat);
  }

  function setupCardObserver() {
    if (!("IntersectionObserver" in window)) return;
    cardObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("wb-card-pending");
        entry.target.classList.add("wb-card-visible");
        cardObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -5% 0px" });
  }

  function scanTaskCards() {
    cardScanFrame = 0;
    if (!boardVisible()) return;
    document.querySelectorAll("#view-board .task-card:not([data-wb-card-observed])").forEach((card) => {
      card.dataset.wbCardObserved = "true";
      const siblings = Array.from(card.parentElement?.children || []).filter((item) => item.classList?.contains("task-card"));
      const index = Math.max(0, siblings.indexOf(card));
      card.style.setProperty("--wb-stagger", `${(index % 4) * 70}ms`);
      if (!cardObserver) {
        card.classList.add("wb-card-visible");
        return;
      }
      card.classList.add("wb-card-pending");
      cardObserver.observe(card);
    });
  }

  function scheduleCardScan() {
    if (!cardScanFrame) cardScanFrame = requestAnimationFrame(scanTaskCards);
  }

  function updateParallax() {
    parallaxFrame = 0;
    if (!desktop.matches || !boardVisible()) return;
    const viewportCenter = window.innerHeight / 2;
    const writes = [];
    document.querySelectorAll("#view-board .task-card").forEach((card) => {
      const rect = card.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const offset = Math.round(clampNumber((rect.top + rect.height / 2 - viewportCenter) * -0.014, -6, 6));
      writes.push([card, "--wb-parallax", `${offset}px`]);
    });
    const focus = document.querySelector(".focus-panel");
    if (focus) {
      const rect = focus.getBoundingClientRect();
      const offset = Math.round(clampNumber((rect.top + rect.height / 2 - viewportCenter) * -0.018, -8, 8));
      writes.push([focus, "--wb-header-parallax", `${offset}px`]);
    }
    writes.forEach(([element, property, value]) => element.style.setProperty(property, value));
  }

  function scheduleParallax() {
    if (batAura.opacity || batAura.targetOpacity) batAura.rect = null;
    if (!parallaxFrame) parallaxFrame = requestAnimationFrame(updateParallax);
  }

  function atlasSvg() {
    return document.getElementById("atlas-map");
  }

  function atlasCenter() {
    const svg = atlasSvg();
    const rect = svg?.getBoundingClientRect();
    return { x: (rect?.width || 900) * 0.42, y: (rect?.height || 650) * 0.5 };
  }

  function stopNativeAtlasAnimation() {
    try {
      if (atlasViewAnimation) cancelAnimationFrame(atlasViewAnimation);
      atlasViewAnimation = null;
    } catch {}
  }

  function readAtlasState() {
    try {
      const scale = Number(atlasZoom);
      const x = Number(atlasPan.x);
      const y = Number(atlasPan.y);
      if (Number.isFinite(scale) && scale > 0 && Number.isFinite(x) && Number.isFinite(y)) return { scale, panX: x, panY: y };
    } catch {}
    const transform = document.getElementById("atlas-viewport")?.getAttribute("transform") || "";
    const matrix = transform.match(/matrix\(([^)]+)\)/);
    if (matrix) {
      const values = matrix[1].trim().split(/[\s,]+/).map(Number);
      if (values.length === 6 && values.every(Number.isFinite)) return { scale: values[0], panX: values[4], panY: values[5] };
    }
    const translate = transform.match(/translate\(\s*(-?[\d.]+)[\s,]+(-?[\d.]+)\s*\)/);
    const scaleMatch = transform.match(/scale\(\s*([\d.]+)\s*\)/);
    return {
      scale: scaleMatch ? Number(scaleMatch[1]) : 1,
      panX: translate ? Number(translate[1]) : 0,
      panY: translate ? Number(translate[2]) : 0
    };
  }

  function syncAtlasState(state, final = false) {
    const viewport = document.getElementById("atlas-viewport");
    if (!viewport) return;
    try {
      atlasZoom = state.scale;
      atlasPan = { x: state.panX, y: state.panY };
    } catch {}
    viewport.setAttribute("transform", `matrix(${state.scale} 0 0 ${state.scale} ${state.panX} ${state.panY})`);
    const label = document.getElementById("atlas-zoom-value");
    if (label) label.textContent = `${Math.round(state.scale * 100)}%`;
    if (typeof updateAtlasMinimapViewport === "function") {
      try {
        updateAtlasMinimapViewport();
        if (final) window.setTimeout(() => updateAtlasMinimapViewport(), 90);
      } catch {}
    }
  }

  function runAtlasMotion(time = performance.now()) {
    atlasFrame = 0;
    if (!atlasMotion.target) return;
    if (!atlasMotion.current) atlasMotion.current = readAtlasState();
    const delta = atlasMotion.lastTime ? Math.min(100, Math.max(1, time - atlasMotion.lastTime)) : 1000 / 60;
    atlasMotion.lastTime = time;
    const blend = 1 - Math.pow(0.78, delta / (1000 / 60));
    const current = atlasMotion.current;
    const target = atlasMotion.target;
    current.scale += (target.scale - current.scale) * blend;
    current.panX += (target.panX - current.panX) * blend;
    current.panY += (target.panY - current.panY) * blend;
    syncAtlasState(current);
    const remaining = Math.abs(target.scale - current.scale) + Math.abs(target.panX - current.panX) + Math.abs(target.panY - current.panY);
    if (remaining > 0.0005) atlasFrame = requestAnimationFrame(runAtlasMotion);
    else {
      syncAtlasState(target, true);
      atlasMotion.current = { ...target };
      atlasMotion.target = null;
      atlasMotion.lastTime = 0;
    }
  }

  function animateAtlasTo(target, duration = 190) {
    stopNativeAtlasAnimation();
    atlasMotion.target = { scale: target.scale, panX: target.panX, panY: target.panY };
    if (!atlasFrame) {
      atlasMotion.lastTime = 0;
      atlasFrame = requestAnimationFrame(runAtlasMotion);
    }
  }

  function zoomAtlasTo(targetScale, point) {
    const svg = atlasSvg();
    if (!svg || !point) return;
    const current = readAtlasState();
    const scale = clampNumber(targetScale, 0.32, 4.5);
    const ratio = scale / current.scale;
    animateAtlasTo({
      scale,
      panX: point.x - (point.x - current.panX) * ratio,
      panY: point.y - (point.y - current.panY) * ratio
    });
  }

  function atlasPoint(clientX, clientY) {
    const svg = atlasSvg();
    if (!svg) return { x: 0, y: 0 };
    try {
      const point = svg.createSVGPoint();
      point.x = clientX;
      point.y = clientY;
      const matrix = svg.getScreenCTM();
      if (matrix) {
        const local = point.matrixTransform(matrix.inverse());
        return { x: local.x, y: local.y };
      }
    } catch {}
    const rect = svg.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function atlasGestureCenter(points) {
    return { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 };
  }

  function beginAtlasPinch() {
    const points = Array.from(atlasGesture.pointers.values());
    if (points.length < 2) return;
    const center = atlasGestureCenter(points);
    const state = readAtlasState();
    atlasGesture.pinch = {
      distance: Math.max(10, Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y)),
      scale: state.scale,
      worldX: (center.x - state.panX) / state.scale,
      worldY: (center.y - state.panY) / state.scale
    };
    atlasGesture.drag = null;
    atlasGesture.suppressClick = true;
  }

  function setAtlasSuppression(duration = 90) {
    atlasGesture.suppressClick = true;
    try {
      atlasSuppressClick = true;
    } catch {}
    clearTimeout(atlasClickTimer);
    atlasClickTimer = window.setTimeout(() => {
      atlasGesture.suppressClick = false;
      try {
        atlasSuppressClick = false;
      } catch {}
    }, duration);
  }

  function handleAtlasWheel(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (atlasFrame) cancelAnimationFrame(atlasFrame);
    atlasFrame = 0;
    stopNativeAtlasAnimation();
    const svg = atlasSvg();
    if (!svg || !event.deltaY) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? svg.clientHeight : 1;
    const delta = clampNumber(event.deltaY * unit, -500, 500);
    const current = readAtlasState();
    const point = atlasPoint(event.clientX, event.clientY);
    const scale = clampNumber(current.scale * Math.exp(-delta * 0.0015), 0.32, 4.5);
    const ratio = scale / current.scale;
    const now = performance.now();
    if (now - atlasGesture.lastLevelChange > 300 && ratio > 1 && current.scale < 0.95 && scale >= 0.95 && typeof atlasLevel !== "undefined" && atlasLevel < 2) {
      atlasGesture.lastLevelChange = now;
      if (typeof setAtlasLevel === "function") setAtlasLevel(atlasLevel + 1, point, true);
      return;
    }
    if (now - atlasGesture.lastLevelChange > 300 && ratio < 1 && current.scale <= 0.42 && scale <= 0.42 && typeof atlasLevel !== "undefined" && atlasLevel > 0) {
      atlasGesture.lastLevelChange = now;
      if (typeof setAtlasLevel === "function") setAtlasLevel(atlasLevel - 1, point, true);
      return;
    }
    animateAtlasTo({
      scale,
      panX: point.x - (point.x - current.panX) * ratio,
      panY: point.y - (point.y - current.panY) * ratio
    }, 180);
  }

  function handleAtlasPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const svg = atlasSvg();
    if (!svg) return;
    if (atlasFrame) cancelAnimationFrame(atlasFrame);
    atlasFrame = 0;
    atlasMotion.target = null;
    atlasMotion.current = null;
    stopNativeAtlasAnimation();
    const point = atlasPoint(event.clientX, event.clientY);
    atlasGesture.pointers.set(event.pointerId, point);
    svg.classList.add("dragging");
    if (atlasGesture.pointers.size === 1) {
      const state = readAtlasState();
      atlasGesture.drag = {
        pointerId: event.pointerId,
        startX: point.x,
        startY: point.y,
        panX: state.panX,
        panY: state.panY,
        moved: false,
        node: event.target.closest("[data-atlas-type]")
      };
      atlasGesture.pinch = null;
      atlasGesture.suppressClick = false;
    } else if (atlasGesture.pointers.size === 2) {
      beginAtlasPinch();
    }
  }

  function handleAtlasPointerMove(event) {
    if (!atlasGesture.pointers.has(event.pointerId)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const point = atlasPoint(event.clientX, event.clientY);
    atlasGesture.pointers.set(event.pointerId, point);
    if (atlasGesture.pinch && atlasGesture.pointers.size >= 2) {
      const points = Array.from(atlasGesture.pointers.values());
      const center = atlasGestureCenter(points);
      const distance = Math.max(10, Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y));
      const scale = clampNumber(atlasGesture.pinch.scale * distance / atlasGesture.pinch.distance, 0.32, 4.5);
      const ratio = scale / atlasGesture.pinch.scale;
      const now = performance.now();
      if (now - atlasGesture.lastLevelChange > 300 && ratio > 1.32 && typeof atlasLevel !== "undefined" && atlasLevel < 2) {
        atlasGesture.lastLevelChange = now;
        if (typeof setAtlasLevel === "function") setAtlasLevel(atlasLevel + 1, center, true);
        beginAtlasPinch();
        return;
      }
      if (now - atlasGesture.lastLevelChange > 300 && ratio < 0.74 && typeof atlasLevel !== "undefined" && atlasLevel > 0) {
        atlasGesture.lastLevelChange = now;
        if (typeof setAtlasLevel === "function") setAtlasLevel(atlasLevel - 1, center, true);
        beginAtlasPinch();
        return;
      }
      animateAtlasTo({
        scale,
        panX: center.x - atlasGesture.pinch.worldX * scale,
        panY: center.y - atlasGesture.pinch.worldY * scale
      });
      return;
    }
    const drag = atlasGesture.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = point.x - drag.startX;
    const dy = point.y - drag.startY;
    if (Math.hypot(dx, dy) > 4) {
      drag.moved = true;
      try {
        const svg = atlasSvg();
        if (svg && !svg.hasPointerCapture(event.pointerId)) svg.setPointerCapture(event.pointerId);
      } catch {}
    }
    animateAtlasTo({ scale: readAtlasState().scale, panX: drag.panX + dx, panY: drag.panY + dy });
  }

  function handleAtlasPointerEnd(event) {
    if (!atlasGesture.pointers.has(event.pointerId)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const wasPinching = Boolean(atlasGesture.pinch);
    const drag = atlasGesture.drag;
    atlasGesture.pointers.delete(event.pointerId);
    const svg = atlasSvg();
    if (wasPinching) {
      atlasGesture.pinch = null;
      if (atlasGesture.pointers.size >= 2) {
        beginAtlasPinch();
      } else if (atlasGesture.pointers.size === 1) {
        const [pointerId, point] = Array.from(atlasGesture.pointers.entries())[0];
        const state = readAtlasState();
        atlasGesture.drag = { pointerId, startX: point.x, startY: point.y, panX: state.panX, panY: state.panY, moved: true };
      } else {
        atlasGesture.drag = null;
      }
      setAtlasSuppression(120);
    } else if (drag?.pointerId === event.pointerId) {
      if (!drag.moved && event.type === "pointerup" && drag.node && typeof selectAtlasNode === "function") {
        try { atlasSuppressClick = false; } catch {}
        selectAtlasNode(drag.node.dataset.atlasType, drag.node.dataset.atlasId);
        setAtlasSuppression(90);
      } else if (drag.moved || event.type === "pointercancel") setAtlasSuppression(100);
      atlasGesture.drag = null;
    }
    try {
      const activeSvg = atlasSvg();
      if (activeSvg?.hasPointerCapture(event.pointerId)) activeSvg.releasePointerCapture(event.pointerId);
    } catch {}
    if (!atlasGesture.pointers.size) {
      svg?.classList.remove("dragging");
      syncAtlasState(readAtlasState(), true);
    }
  }

  function installAtlasInteractions() {
    const svg = atlasSvg();
    if (!svg || svg === atlasBoundSvg) return;
    atlasBoundSvg = svg;
    atlasGesture.pointers.clear();
    atlasGesture.drag = null;
    atlasGesture.pinch = null;
    svg.addEventListener("wheel", handleAtlasWheel, { capture: true, passive: false });
    svg.addEventListener("pointerdown", handleAtlasPointerDown, { capture: true, passive: false });
    svg.addEventListener("pointermove", handleAtlasPointerMove, { capture: true, passive: false });
    svg.addEventListener("pointerup", handleAtlasPointerEnd, { capture: true, passive: false });
    svg.addEventListener("pointercancel", handleAtlasPointerEnd, { capture: true, passive: false });
    svg.addEventListener("click", (event) => {
      if (!atlasGesture.suppressClick) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, { capture: true });
  }

  function bindGlobalInteractions() {
    document.addEventListener("click", (event) => {
      const visual = event.target.closest(".focus-visual");
      if (!visual) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      launchBatFlight();
    }, { capture: true });

    document.addEventListener("keydown", (event) => {
      const visual = event.target.closest(".focus-visual");
      if (!visual || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      launchBatFlight();
    }, { capture: true });

    document.addEventListener("pointerdown", (event) => {
      if (!desktop.matches) return;
      const button = event.target.closest(".app-header button, .app-header .role-control, .main-shell button");
      if (!button || button.disabled) return;
      button.classList.add("wb-pressing");
    }, { passive: true });

    const releaseButtons = () => document.querySelectorAll(".wb-pressing").forEach((button) => button.classList.remove("wb-pressing"));
    document.addEventListener("pointerup", releaseButtons, { passive: true });
    document.addEventListener("pointercancel", releaseButtons, { passive: true });
    window.addEventListener("scroll", scheduleParallax, { passive: true });
    window.addEventListener("resize", scheduleParallax, { passive: true });
  }

  function setupObservers() {
    const viewObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        const element = mutation.target;
        if (element.id === "login-screen" && workspaceVisible()) {
          scheduleViewAnimation(document.querySelector(".view.active")?.id || "");
          scheduleCardScan();
          if (boardVisible()) startProgressRing();
        }
      });
    });
    viewObserver.observe(document.getElementById("login-screen"), { attributes: true, attributeFilter: ["class"] });

    const contentObserver = new MutationObserver(scheduleCardScan);
    document.querySelectorAll("#col-open, #col-progress, #col-done, #my-work-list").forEach((list) => {
      contentObserver.observe(list, { childList: true });
    });

    if ("IntersectionObserver" in window) {
      const ring = document.querySelector(".progress-orbit-wrap");
      if (ring) {
        const ringObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            const visible = entry.isIntersecting && entry.intersectionRatio >= 0.4;
            const wasVisible = ringIsVisible;
            ringIsVisible = visible;
            if (visible && !wasVisible && boardVisible()) startProgressRing();
            if (!visible && entry.intersectionRatio === 0) resetProgressRing();
          });
        }, { threshold: [0, 0.4] });
        ringObserver.observe(ring);
      }
    }
  }

  function boot() {
    installOverrides();
    setupCardObserver();
    setupObservers();
    bindGlobalInteractions();
    prepareBat();
    installAtlasInteractions();
    scheduleCardScan();
    scheduleParallax();
    if (!batFrame) batFrame = requestAnimationFrame(animateBat);
    if (workspaceVisible()) {
      scheduleViewAnimation(document.querySelector(".view.active")?.id || "");
      startProgressRing();
    }
    window.setTimeout(() => {
      installAtlasInteractions();
      scheduleCardScan();
      if (workspaceVisible()) startProgressRing();
    }, 0);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
