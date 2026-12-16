let loginField = null;
let loginFieldGeneration = 0;
let globalButtonPhysicsInstalled = false;
const loginRoleDetails = {
  member: { avatar: "林", detail: "普通成员 · 认领任务与 AI 写 Lab Book" },
  leader: { avatar: "张", detail: "任务负责人 · 发布任务与 AI 写 Protocol" },
  admin: { avatar: "黄", detail: "管理员 · 项目全景与贡献证据回溯" }
};
const glassPalette = [
  { core: "239, 250, 255", glow: "59, 130, 246", rim: "59, 130, 246" },
  { core: "236, 254, 255", glow: "6, 182, 212", rim: "6, 182, 212" },
  { core: "245, 245, 255", glow: "99, 102, 241", rim: "99, 102, 241" },
  { core: "255, 255, 255", glow: "203, 213, 225", rim: "148, 163, 184" }
];
function jellyAnimate(element) {
  if (!element || false) return;
  element.animate([
    { scale: "1 1", offset: 0 },
    { scale: "1.08 0.95", offset: 0.46 },
    { scale: "1 1", offset: 1 }
  ], { duration: 340, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
}
function clearSegmentButtonState(track) {
  track?.querySelectorAll("button").forEach((button) => {
    button.blur();
    button.classList.remove("specular-active");
    button.style.removeProperty("--mx");
    button.style.removeProperty("--my");
    button.style.removeProperty("--spec-x");
    button.style.removeProperty("--spec-y");
  });
  track?.querySelectorAll(".global-liquid-ripple").forEach((ripple) => ripple.remove());
}
function positionLoginThumb() {
  const track = $("#role-segmented");
  const target = track?.querySelector(`[data-login-role="${selectedLoginRole}"]`);
  const thumb = $("#role-slider");
  if (!track || !target || !thumb) return;
  const previous = track.dataset.activeRole || "";
  thumb.style.width = `${target.offsetWidth}px`;
  thumb.style.transform = `translateX(${target.offsetLeft - 4}px)`;
  if (previous && previous !== selectedLoginRole) {
    clearSegmentButtonState(track);
    jellyAnimate(thumb);
  }
  track.dataset.activeRole = selectedLoginRole;
}
function updateNavThumb() {
  const track = $(".main-nav");
  const active = track?.querySelector(".nav-item.active");
  const thumb = $("#nav-thumb");
  if (!track || !active || !thumb) return;
  const previous = track.dataset.activeView || "";
  thumb.style.width = `${active.offsetWidth}px`;
  thumb.style.transform = `translateX(${active.offsetLeft}px)`;
  if (previous && previous !== active.dataset.nav) {
    clearSegmentButtonState(track);
    jellyAnimate(thumb);
  }
  track.dataset.activeView = active.dataset.nav;
}
function updateLoginSelection() {
  const order = ["member", "leader", "admin"];
  const index = Math.max(0, order.indexOf(selectedLoginRole));
  $$("[data-login-role]").forEach((button) => {
    const selected = button.dataset.loginRole === selectedLoginRole;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  $("#role-segmented").dataset.index = String(index);
  const profile = profiles[selectedLoginRole];
  $("#login-avatar").textContent = loginRoleDetails[selectedLoginRole].avatar;
  $("#login-profile-name").textContent = profile.name;
  $("#login-profile-detail").textContent = loginRoleDetails[selectedLoginRole].detail;
  positionLoginThumb();
  if (loginField) {
    const rect = $("#login-panel").getBoundingClientRect();
    addLoginSonar(rect.left + rect.width / 2, rect.top + rect.height / 2, 0.45, false);
  }
}
function addLoginSonar(x, y, strength = 0.75, spawn = true) {
  if (!loginField) return;
  loginField.shockwaves.push({ x, y, start: performance.now(), strength });
  if (loginField.shockwaves.length > 6) loginField.shockwaves.shift();
  if (spawn) spawnLoginSplash(x, y, Math.round(4 + strength * 6));
  const status = $("#field-status");
  status.textContent = "LIQUID SONAR · REFRACTIVE WAVE";
  clearTimeout(addLoginSonar.timer);
  addLoginSonar.timer = setTimeout(() => {
    if (loginField && loginField.mode === "field") status.textContent = "X-BAT · GLASS DROPLETS / CHEMOTAXIS FIELD";
  }, 1300);
}
function spawnLoginSplash(x, y, count) {
  if (!loginField) return;
  const born = performance.now();
  const capacity = loginField.width >= 1000 ? 440 : 280;
  const total = Math.min(count, Math.max(0, capacity - loginField.particles.length));
  for (let index = 0; index < total; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 2.6;
    loginField.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      phase: Math.random() * Math.PI * 2, size: 3.5 + Math.random() * 6,
      alpha: 0.5 + Math.random() * 0.35, palette: index % glassPalette.length, charge: 0,
      transient: true, born, lifetime: 3600
    });
  }
}
function stopLoginCanvas() {
  loginFieldGeneration += 1;
  if (!loginField) return;
  loginField.running = false;
  cancelAnimationFrame(loginField.frame);
  loginField.abort.abort();
  loginField = null;
}
function makeGlassSprites() {
  return glassPalette.map((palette) => {
    const sprite = document.createElement("canvas");
    sprite.width = 64;
    sprite.height = 64;
    const ctx = sprite.getContext("2d");
    const halo = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    halo.addColorStop(0, `rgba(${palette.glow},.3)`);
    halo.addColorStop(0.5, `rgba(${palette.glow},.1)`);
    halo.addColorStop(1, `rgba(${palette.glow},0)`);
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 64, 64);
    const glass = ctx.createRadialGradient(25, 21, 1, 32, 32, 21);
    glass.addColorStop(0, "rgba(255,255,255,.98)");
    glass.addColorStop(0.22, `rgba(${palette.core},.95)`);
    glass.addColorStop(0.62, `rgba(${palette.glow},.28)`);
    glass.addColorStop(0.86, `rgba(${palette.rim},.46)`);
    glass.addColorStop(1, "rgba(255,255,255,.18)");
    ctx.beginPath();
    ctx.arc(32, 32, 20, 0, Math.PI * 2);
    ctx.fillStyle = glass;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(32, 32, 19.2, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${palette.rim},.44)`;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(25, 22, 6, 2.5, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,.88)";
    ctx.fill();
    return sprite;
  });
}
function clearSpecularState(button) {
  button.classList.remove("specular-active");
  button.style.removeProperty("--mx");
  button.style.removeProperty("--my");
  button.style.removeProperty("--spec-x");
  button.style.removeProperty("--spec-y");
}
function installGlobalButtonPhysics() {
  if (globalButtonPhysicsInstalled) return;
  globalButtonPhysicsInstalled = true;
  const reduced = false;
  window.addEventListener("pointerdown", (event) => {
    const button = event.target?.closest?.("button, [role='button'], .role-control");
    if (!button || button.disabled || reduced) return;
    const rect = button.getBoundingClientRect();
    button.classList.add("physical-button", "specular-active");
    button.style.setProperty("--spec-x", `${event.clientX - rect.left}px`);
    button.style.setProperty("--spec-y", `${event.clientY - rect.top}px`);
    button.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    button.style.setProperty("--my", `${event.clientY - rect.top}px`);
    button.animate([
      { transform: "scale(1)", offset: 0 },
      { transform: "scale(0.95)", offset: 0.28 },
      { transform: "scale(1.015)", offset: 0.67 },
      { transform: "scale(1)", offset: 1 }
    ], { duration: 330, easing: "cubic-bezier(.22,1,.36,1)" });
    const ripple = document.createElement("span");
    ripple.className = "global-liquid-ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    button.appendChild(ripple);
    setTimeout(() => ripple.remove(), 520);
  }, true);
  window.addEventListener("pointerover", (event) => {
    const button = event.target?.closest?.("button, [role='button'], .role-control");
    if (button) button.classList.add("physical-button", "specular-active");
  }, true);
  let buttonPointerFrame = 0;
  const buttonPointer = { x: 0, y: 0, target: null };
  window.addEventListener("pointermove", (event) => {
    buttonPointer.x = event.clientX;
    buttonPointer.y = event.clientY;
    buttonPointer.target = event.target;
    if (buttonPointerFrame) return;
    buttonPointerFrame = requestAnimationFrame(() => {
      buttonPointerFrame = 0;
      const button = buttonPointer.target?.closest?.("button, [role='button'], .role-control");
      if (!button?.classList.contains("specular-active")) return;
      const rect = button.getBoundingClientRect();
      button.style.setProperty("--spec-x", `${buttonPointer.x - rect.left}px`);
      button.style.setProperty("--spec-y", `${buttonPointer.y - rect.top}px`);
      button.style.setProperty("--mx", `${buttonPointer.x - rect.left}px`);
      button.style.setProperty("--my", `${buttonPointer.y - rect.top}px`);
    });
  }, { passive: true });
  window.addEventListener("pointerout", (event) => {
    const button = event.target?.closest?.("button, [role='button'], .role-control");
    if (button && !button.contains(event.relatedTarget)) clearSpecularState(button);
  }, true);
  const releaseSpecular = () => {
    document.querySelectorAll(".physical-button.specular-active").forEach(clearSpecularState);
  };
  window.addEventListener("pointerup", releaseSpecular, true);
  window.addEventListener("pointercancel", releaseSpecular, true);
}
function loginLife(particle, time) {
  const age = Math.max(0, time - particle.born);
  const lifetime = particle.lifetime || 3000;
  const enter = Math.sin(clamp(age / 1500, 0, 1) * Math.PI * 0.5);
  const exit = Math.sin(clamp((lifetime - age) / 1500, 0, 1) * Math.PI * 0.5);
  return { alpha: enter * exit, size: enter * (0.86 + exit * 0.14), alive: age < lifetime };
}
function resetLoginParticle(particle, time, width, height) {
  particle.x = Math.random() * width;
  particle.y = Math.random() * height;
  particle.vx = (Math.random() - 0.5) * 0.4;
  particle.vy = (Math.random() - 0.5) * 0.4;
  particle.born = time;
  particle.lifetime = 22000 + Math.random() * 10000;
  particle.charge = 0;
}
function dnaStrandPoint(step, strand, time, centerX, centerY, scale) {
  const unit = step / 55;
  const angle = unit * Math.PI * 4 + time * 0.72 + strand * Math.PI;
  const radialX = Math.cos(angle) * 70;
  const z = Math.sin(angle) * 70;
  const perspective = 320 / (320 - z);
  return {
    x: centerX + radialX * perspective * scale,
    y: centerY + (unit - 0.5) * 270 * scale + radialX * 0.12 * scale,
    depth: (Math.sin(angle) + 1) * 0.5,
    size: clamp(perspective, 0.72, 1.35)
  };
}
function wingSurfacePoint(side, unit, section, time, centerX, centerY, scale) {
  const reach = 22 + unit * 228;
  const upper = -Math.sin(unit * Math.PI) * 52 - Math.sin(unit * Math.PI * 2) * 10;
  const lower = Math.sin(unit * Math.PI) * 34 - unit * 17;
  const tilt = Math.sin(time * 0.48) * 0.12;
  const x = side * reach * Math.cos(tilt);
  const y = (section === 0 ? upper : lower) + side * reach * Math.sin(tilt) * 0.12;
  return { x: centerX + x * scale, y: centerY + y * scale };
}
function morphPoint(index, total, pattern, centerX, centerY, time, scale) {
  if (pattern === 0) {
    let strandCount = Math.min(112, Math.max(32, Math.floor(total * 0.78)));
    strandCount -= strandCount % 2;
    if (index < strandCount) {
      const steps = Math.max(1, strandCount / 2 - 1);
      const point = dnaStrandPoint(Math.floor(index / 2) / steps * 55, index % 2, time, centerX, centerY, scale);
      return { x: point.x, y: point.y, size: point.size, alpha: 0.7 + point.depth * 0.3 };
    }
    const slot = index - strandCount;
    const rungCount = Math.max(1, Math.min(28, total - strandCount));
    const rung = slot % rungCount;
    const rows = Math.max(1, Math.ceil((total - strandCount) / rungCount));
    const fraction = (Math.floor(slot / rungCount) + 1) / (rows + 1);
    const step = rungCount === 1 ? 27.5 : rung / (rungCount - 1) * 55;
    const a = dnaStrandPoint(step, 0, time, centerX, centerY, scale);
    const b = dnaStrandPoint(step, 1, time, centerX, centerY, scale);
    return { x: a.x + (b.x - a.x) * fraction, y: a.y + (b.y - a.y) * fraction, size: 0.62, alpha: 0.62 };
  }
  if (index < 8) {
    return { x: centerX + Math.sin(time * 0.5) * 2 * scale, y: centerY + (index / 7 - 0.5) * 54 * scale, size: 0.82, alpha: 0.82 };
  }
  const side = index % 2 === 0 ? -1 : 1;
  let slot = Math.floor((index - 8) / 2);
  const outlinePairs = Math.max(8, Math.floor((total - 8) * 0.38));
  if (slot < outlinePairs) {
    const unit = slot / Math.max(1, outlinePairs - 1);
    const section = slot < outlinePairs / 2 ? 0 : 1;
    const point = wingSurfacePoint(side, unit, section, time, centerX, centerY, scale);
    return { ...point, size: 0.62 + (1 - unit) * 0.34, alpha: 0.62 + (1 - unit) * 0.28 };
  }
  slot -= outlinePairs;
  const rib = slot % 4;
  const rows = Math.max(1, Math.ceil((Math.floor((total - 8) / 2) - outlinePairs) / 4));
  const fraction = (Math.floor(slot / 4) + 1) / (rows + 1);
  const unit = (rib + 1) / 5;
  const outer = wingSurfacePoint(side, unit, rib % 2, time, centerX, centerY, scale);
  const rootX = centerX + side * 18 * scale;
  return { x: rootX + (outer.x - rootX) * fraction, y: centerY + (outer.y - centerY) * fraction, size: 0.64, alpha: 0.64 };
}
function makeBokehSprite() {
  const sprite = document.createElement("canvas");
  sprite.width = 128;
  sprite.height = 128;
  const ctx = sprite.getContext("2d");
  const gradient = ctx.createRadialGradient(54, 48, 2, 64, 64, 62);
  gradient.addColorStop(0, "rgba(255,255,255,.82)");
  gradient.addColorStop(0.35, "rgba(203,221,240,.34)");
  gradient.addColorStop(0.72, "rgba(148,174,199,.12)");
  gradient.addColorStop(1, "rgba(148,174,199,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  ctx.beginPath();
  ctx.arc(64, 64, 48, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,.4)";
  ctx.lineWidth = 1;
  ctx.stroke();
  return sprite;
}
function makeAstrolabeLayer(width, height) {
  const layer = document.createElement("canvas");
  layer.width = Math.round(width);
  layer.height = Math.round(height);
  const ctx = layer.getContext("2d");
  const arcs = [
    { x: 0.42, y: 1.16, rx: 0.78, ry: 0.92, start: 1.08, end: 1.92 },
    { x: 0.66, y: 1.38, rx: 0.92, ry: 1.08, start: 1.12, end: 1.88 },
    { x: 0.28, y: 1.52, rx: 0.68, ry: 1.22, start: 1.15, end: 1.85 }
  ];
  arcs.forEach((arc, index) => {
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, "rgba(120,147,176,0)");
    gradient.addColorStop(0.18, `rgba(120,147,176,${0.08 + index * 0.015})`);
    gradient.addColorStop(0.82, `rgba(120,147,176,${0.08 + index * 0.015})`);
    gradient.addColorStop(1, "rgba(120,147,176,0)");
    ctx.beginPath();
    ctx.ellipse(width * arc.x, height * arc.y, width * arc.rx, height * arc.ry, 0, Math.PI * arc.start, Math.PI * arc.end);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 0.6;
    ctx.stroke();
  });
  return layer;
}
function drawAmbientSpace(field, time) {
  const { context: ctx, width, height, mouse } = field;
  if (width < 1000) return;
  const targetX = mouse.active ? mouse.x / width - 0.5 : 0;
  const targetY = mouse.active ? mouse.y / height - 0.5 : 0;
  field.parallax.x += (targetX - field.parallax.x) * 0.045;
  field.parallax.y += (targetY - field.parallax.y) * 0.045;
  const px = field.parallax.x;
  const py = field.parallax.y;
  const seconds = time * 0.001;
  const camera = field.mode === "boids" ? clamp((time - field.modeStart) / 1200, 0, 1) : 0;
  ctx.globalAlpha = 1 - camera;
  ctx.drawImage(field.arcSprite, -px * 12, -py * 10, width, height);
  field.bokeh.forEach((orb, index) => {
    const baseX = orb.x * width + Math.sin(seconds * orb.speed + orb.phase) * 18 - px * (8 + index % 3);
    const baseY = orb.y * height + Math.cos(seconds * orb.speed * 0.8 + orb.phase) * 15 - py * 9;
    const x = width * 0.5 + (baseX - width * 0.5) * (1 + camera * 1.2);
    const y = height * 0.5 + (baseY - height * 0.5) * (1 + camera * 1.2);
    const radius = orb.radius * (1 + camera * 0.9);
    const size = radius * 2;
    ctx.globalAlpha = orb.alpha * (1 - camera);
    ctx.drawImage(field.bokehSprite, x - radius, y - radius, size, size);
  });
  ctx.globalAlpha = 1;
}
function drawMorphDetails(field, time) {
  if (!field.morph || field.charge.active) return;
  const { context: ctx, width, height, morph } = field;
  const elapsed = Math.max(0, (time - morph.start) * 0.001);
  const strength = clamp((elapsed - 0.25) / 0.55, 0, 1) * (1 - clamp((elapsed - 2.5) / 0.8, 0, 1));
  if (strength <= 0) return;
  const scale = Math.min(width, height) / 560;
  ctx.save();
  ctx.globalAlpha = strength;
  if (morph.pattern === 0) {
    for (let rung = 0; rung < 28; rung += 1) {
      const a = dnaStrandPoint(rung * 2, 0, elapsed, morph.centerX, morph.centerY, scale);
      const b = dnaStrandPoint(rung * 2, 1, elapsed, morph.centerX, morph.centerY, scale);
      const depth = (a.depth + b.depth) * 0.5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = `rgba(120,147,176,${0.22 + depth * 0.32})`;
      ctx.lineWidth = 0.75 + depth * 0.45;
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = "rgba(120,147,176,.34)";
    ctx.lineWidth = 0.8;
    for (const side of [-1, 1]) {
      for (let section = 0; section < 2; section += 1) {
        ctx.beginPath();
        for (let step = 0; step <= 64; step += 1) {
          const point = wingSurfacePoint(side, step / 64, section, elapsed, morph.centerX, morph.centerY, scale);
          if (step === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        }
        ctx.stroke();
      }
      for (let rib = 0; rib < 3; rib += 1) {
        const unit = (rib + 1) / 4;
        const upper = wingSurfacePoint(side, unit, 0, elapsed, morph.centerX, morph.centerY, scale);
        const lower = wingSurfacePoint(side, unit, 1, elapsed, morph.centerX, morph.centerY, scale);
        ctx.beginPath();
        ctx.moveTo(morph.centerX + side * 18 * scale, morph.centerY);
        ctx.lineTo(upper.x, upper.y);
        ctx.moveTo(morph.centerX + side * 18 * scale, morph.centerY);
        ctx.lineTo(lower.x, lower.y);
        ctx.strokeStyle = "rgba(148,174,199,.24)";
        ctx.stroke();
      }
    }
    ctx.beginPath();
    ctx.moveTo(morph.centerX, morph.centerY - 30 * scale);
    ctx.lineTo(morph.centerX, morph.centerY + 30 * scale);
    ctx.strokeStyle = "rgba(120,147,176,.36)";
    ctx.stroke();
  }
  ctx.restore();
}
function startMorph(x, y) {
  if (!loginField) return;
  const radius = loginField.width >= 1000 ? 280 : 240;
  let count = 0;
  loginField.particles.forEach((particle) => {
    particle.recruited = Math.hypot(particle.x - x, particle.y - y) <= radius;
    particle.morphIndex = particle.recruited ? count++ : -1;
  });
  loginField.morph = { start: performance.now(), pattern: loginField.morphIndex % 2, centerX: x, centerY: y, radius, count };
  loginField.morphIndex += 1;
  $("#field-status").textContent = ["3D DNA · LOCAL BASE-PAIR ASSEMBLY", "PARAMETRIC WING · LOCAL TOPOLOGY"][loginField.morph.pattern];
}
function startLoginCanvas() {
  stopLoginCanvas();
  const canvas = $("#login-canvas");
  const screen = $("#login-screen");
  const panel = $("#login-panel");
  if (!canvas || !screen || !panel) return;
  const context = canvas.getContext("2d", { alpha: true, desynchronized: true });
  const reduced = false;
  const abort = new AbortController();
  loginField = {
    canvas, context, abort, running: true, frame: 0, width: 0, height: 0,
    particles: [], shockwaves: [], sprites: makeGlassSprites(), bokehSprite: makeBokehSprite(), bokeh: [], arcSprite: null,
    mouse: { x: 0, y: 0, previousX: 0, previousY: 0, vx: 0, vy: 0, active: false, lastMove: 0 },
    parallax: { x: 0, y: 0 },
    charge: { active: false, x: 0, y: 0, start: 0, level: 0 },
    mode: "field", modeStart: 0, lastFrame: 0, lastLinkFrame: 0, lastCleanup: 0, linkPairs: [], trailSegments: [[], [], [], []], morph: null, morphIndex: 0, generation: loginFieldGeneration
  };
  function resize() {
    if (!loginField) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const previousWidth = loginField.width;
    const previousHeight = loginField.height;
    loginField.width = width;
    loginField.height = height;
    if (width >= 1000) {
      loginField.arcSprite = makeAstrolabeLayer(width, height);
      if (!loginField.bokeh.length) {
        loginField.bokeh = Array.from({ length: 10 }, (_, index) => ({
          x: index % 2 ? 0.82 + Math.random() * 0.14 : 0.03 + Math.random() * 0.14,
          y: 0.08 + Math.random() * 0.84,
          radius: 25 + Math.random() * 40,
          alpha: 0.05 + Math.random() * 0.06,
          phase: Math.random() * Math.PI * 2,
          speed: 0.035 + Math.random() * 0.035
        }));
      }
    } else {
      loginField.arcSprite = null;
      loginField.bokeh = [];
    }
    if (!loginField.particles.length) {
      const now = performance.now();
      const count = width >= 1000 ? Math.min(320, Math.max(260, Math.round(width * height / 5000))) : Math.min(160, Math.max(130, Math.round(width * height / 7000)));
      loginField.particles = Array.from({ length: count }, (_, index) => ({
        x: Math.random() * width, y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2, size: 3 + Math.pow(Math.random(), 1.7) * 10,
        alpha: 0.3 + Math.random() * 0.48, palette: index % glassPalette.length,
        charge: 0, transient: false, born: now - Math.random() * 360, lifetime: 22000 + Math.random() * 10000
      }));
    } else if (previousWidth && previousHeight) {
      loginField.particles.forEach((particle) => {
        particle.x *= width / previousWidth;
        particle.y *= height / previousHeight;
      });
    }
  }
  function flowAt(x, y, time) {
    const a = x * 0.0048 + time * 0.2;
    const b = y * 0.0042 - time * 0.16;
    return { x: Math.cos(a) * Math.cos(b) + Math.sin((x + y) * 0.002 + time * 0.1), y: -Math.sin(a) * Math.sin(b) - Math.cos((x + y) * 0.003 - time * 0.12) };
  }
  function drawFrame(time) {
    const field = loginField;
    if (!field || !field.running) return;
    if (time - field.lastFrame < 15) {
      field.frame = requestAnimationFrame(drawFrame);
      return;
    }
    field.lastFrame = time;
    const { context: ctx, width, height } = field;
    ctx.clearRect(0, 0, width, height);
    if (document.hidden) {
      field.frame = requestAnimationFrame(drawFrame);
      return;
    }
    const seconds = time * 0.001;
    drawAmbientSpace(field, time);
    const charge = field.charge;
    charge.level = charge.active ? clamp((time - charge.start) / 1900, 0, 1) : 0;
    const fade = field.mode === "boids" ? Math.sin((1 - clamp((time - field.modeStart) / 1200, 0, 1)) * Math.PI * 0.5) : 1;
    field.shockwaves = field.shockwaves.filter((wave) => time - wave.start < 1600);
    if (time - field.lastCleanup > 500) {
      field.lastCleanup = time;
      const activeParticles = field.particles.filter((particle) => !particle.transient || time - particle.born < particle.lifetime);
      if (activeParticles.length !== field.particles.length) {
        field.particles = activeParticles;
        field.linkPairs = [];
        field.lastLinkFrame = 0;
      }
    }
    drawMorphDetails(field, time);
    if (field.morph && time - field.morph.start >= 4000) {
      field.particles.forEach((particle) => { particle.recruited = false; particle.morphIndex = -1; });
      field.morph = null;
      $("#field-status").textContent = "X-BAT · GLASS DROPLETS / CHEMOTAXIS FIELD";
    }
    for (const wave of field.shockwaves) {
      const elapsed = Math.max(0, (time - wave.start) * 0.001);
      const radius = elapsed * (240 + wave.strength * 100);
      const alpha = Math.max(0, (1 - elapsed / 1.6) * 0.24 * wave.strength);
      for (let index = 0; index < 2; index += 1) {
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, Math.max(0, radius - index * 24), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${index ? "6,182,212" : "59,130,246"},${alpha * (index ? 0.65 : 1)})`;
        ctx.lineWidth = 1.1 + wave.strength;
        ctx.stroke();
      }
    }
    if (charge.active) {
      ctx.save();
      ctx.translate(charge.x, charge.y);
      ctx.rotate(time * 0.0005);
      for (let index = 0; index < 3; index += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, 30 + charge.level * 56 + index * 12, index * 0.75, Math.PI * 1.6);
        ctx.strokeStyle = `rgba(59,130,246,${0.12 + charge.level * 0.24 - index * 0.025})`;
        ctx.lineWidth = 1 + charge.level;
        ctx.stroke();
      }
      ctx.restore();
    }
    if (field.morph || charge.active) field.linkPairs = [];
    if (!field.morph && !charge.active && time - field.lastLinkFrame > 66) {
      field.lastLinkFrame = time;
      field.linkPairs = [];
      for (let i = 0; i < field.particles.length && field.linkPairs.length < 160; i += 1) {
        const a = field.particles[i];
        for (let j = i + 1; j < field.particles.length && field.linkPairs.length < 160; j += 1) {
          const b = field.particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (dx * dx + dy * dy < 1764) field.linkPairs.push([a, b]);
        }
      }
    }
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (const [a, b] of field.linkPairs) {
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.strokeStyle = "rgba(120,147,176,.07)";
    ctx.stroke();
    ctx.lineWidth = 0.8;
    field.trailSegments.forEach((segments, paletteIndex) => {
      if (!segments.length) return;
      ctx.beginPath();
      for (const segment of segments) {
        ctx.moveTo(segment[0], segment[1]);
        ctx.lineTo(segment[2], segment[3]);
      }
      ctx.strokeStyle = `rgba(${glassPalette[paletteIndex].glow},.045)`;
      ctx.stroke();
    });
    const nextTrailSegments = glassPalette.map(() => []);
    for (let particleIndex = 0; particleIndex < field.particles.length; particleIndex += 1) {
      const particle = field.particles[particleIndex];
      if (!particle.transient && time - particle.born >= particle.lifetime) resetLoginParticle(particle, time, width, height);
      let life = loginLife(particle, time);
      if (!life.alive) continue;
      let morphSize = 1;
      let morphAlpha = 1;
      let assembling = false;
      let cameraScale = 1;
      const flow = flowAt(particle.x, particle.y, seconds);
      let ax = flow.x * 0.012;
      let ay = flow.y * 0.012;
      const mouse = field.mouse;
      if (mouse.active && !charge.active) {
        const dx = particle.x - mouse.x;
        const dy = particle.y - mouse.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < 150) {
          const strength = Math.pow(1 - distance / 150, 1.5);
          const speed = Math.min(1500, Math.hypot(mouse.vx, mouse.vy));
          ax += dx / distance * strength * 0.035 + (-dy / distance) * strength * speed * 0.002;
          ay += dy / distance * strength * 0.035 + dx / distance * strength * speed * 0.002;
        }
      }
      if (charge.active) {
        const dx = charge.x - particle.x;
        const dy = charge.y - particle.y;
        const distance = Math.hypot(dx, dy) || 1;
        const range = 230 + charge.level * 170;
        if (distance < range) {
          const strength = Math.pow(1 - distance / range, 1.2) * (0.5 + charge.level * 1.25);
          ax += dx / distance * strength * 0.08 + (-dy / distance) * strength * 0.14;
          ay += dy / distance * strength * 0.08 + (dx / distance) * strength * 0.14;
          particle.charge = Math.min(1, particle.charge + 0.05);
        }
      } else particle.charge *= 0.94;
      for (const wave of field.shockwaves) {
        const elapsed = Math.max(0, (time - wave.start) * 0.001);
        const radius = elapsed * (240 + wave.strength * 100);
        const dx = particle.x - wave.x;
        const dy = particle.y - wave.y;
        const distance = Math.hypot(dx, dy) || 1;
        const proximity = Math.abs(distance - radius);
        if (proximity < 52) {
          const force = (1 - proximity / 52) * wave.strength * 0.22;
          ax += dx / distance * force + (-dy / distance) * force * 0.55;
          ay += dy / distance * force + (dx / distance) * force * 0.55;
        }
      }
      if (field.morph && particle.recruited && !charge.active) {
        const elapsed = Math.max(0, (time - field.morph.start) * 0.001);
        const dx = particle.x - field.morph.centerX;
        const dy = particle.y - field.morph.centerY;
        const distance = Math.hypot(dx, dy) || 1;
        if (elapsed < 0.28) {
          ax += dx / distance * 0.055;
          ay += dy / distance * 0.055;
        } else if (elapsed < 4) {
          const target = morphPoint(particle.morphIndex, field.morph.count, field.morph.pattern, field.morph.centerX, field.morph.centerY, elapsed, Math.min(width, height) / 560);
          const visualBlend = elapsed < 2.5 ? 1 : 1 - clamp((elapsed - 2.5) / 1.5, 0, 1);
          morphSize = 1 + (target.size - 1) * visualBlend;
          morphAlpha = 1 + (target.alpha - 1) * visualBlend;
          if (elapsed < 2.5) {
            assembling = true;
            ax += (target.x - particle.x) * 0.045;
            ay += (target.y - particle.y) * 0.045;
          } else {
            ax += dx / distance * 0.006 + flow.x * 0.008;
            ay += dy / distance * 0.006 + flow.y * 0.008;
          }
        }
      }
      if (field.mode === "boids" && particle.exit) {
        const progress = clamp((time - field.modeStart) / 1200, 0, 1);
        const eased = 1 - Math.pow(1 - progress, 2);
        const exit = particle.exit;
        const spread = 1 + eased * (1.8 + exit.depth * 1.6);
        const dx = exit.x - width * 0.5;
        const dy = exit.y - height * 0.5;
        const targetX = width * 0.5 + dx * spread - dy * exit.curve * eased;
        const targetY = height * 0.5 + dy * spread + dx * exit.curve * eased;
        ax += (targetX - particle.x) * 0.08;
        ay += (targetY - particle.y) * 0.08;
        cameraScale = 1 + eased * (0.8 + exit.depth * 1.2);
      }
      particle.vx = (particle.vx + ax) * (field.mode === "field" ? (assembling ? 0.9 : 0.965) : 0.92);
      particle.vy = (particle.vy + ay) * (field.mode === "field" ? (assembling ? 0.9 : 0.965) : 0.92);
      const maxSpeed = field.mode === "boids" ? 12 : field.morph && particle.recruited && !charge.active ? 9.5 : charge.active ? 7.5 : 4.8;
      const speed = Math.hypot(particle.vx, particle.vy);
      if (speed > maxSpeed) {
        particle.vx = particle.vx / speed * maxSpeed;
        particle.vy = particle.vy / speed * maxSpeed;
      }
      particle.x += particle.vx;
      particle.y += particle.vy;
      if (field.mode === "field" && !particle.transient && (particle.x < -25 || particle.x > width + 25 || particle.y < -25 || particle.y > height + 25)) {
        resetLoginParticle(particle, time, width, height);
        life = loginLife(particle, time);
      }
      const alpha = particle.alpha * fade * life.alpha * morphAlpha;
      if (speed > 0.15 && life.alpha > 0.98) {
        const nx = particle.vx / speed;
        const ny = particle.vy / speed;
        const trail = Math.min(18, speed * 4);
        nextTrailSegments[particle.palette].push([particle.x - nx * trail, particle.y - ny * trail, particle.x, particle.y]);
      }
      const size = particle.size * (1 + particle.charge * 0.6) * life.size * morphSize * cameraScale;
      if (life.alpha > 0 && size > 0.01) {
        ctx.globalAlpha = Math.min(1, alpha + particle.charge * 0.35 * life.alpha);
        ctx.drawImage(field.sprites[particle.palette], particle.x - size, particle.y - size, size * 2, size * 2);
        ctx.globalAlpha = 1;
      }
    }
    field.trailSegments = nextTrailSegments;
    if (!reduced) field.frame = requestAnimationFrame(drawFrame);
  }
  function updatePointer(x, y) {
    if (!loginField) return;
    const mouse = loginField.mouse;
    const now = performance.now();
    const delta = Math.max(8, now - mouse.lastMove);
    mouse.vx = (x - mouse.previousX) / delta * 1000;
    mouse.vy = (y - mouse.previousY) / delta * 1000;
    mouse.previousX = x;
    mouse.previousY = y;
    mouse.x = x;
    mouse.y = y;
    mouse.lastMove = now;
    mouse.active = true;
    if (loginField.charge.active) {
      loginField.charge.x = x;
      loginField.charge.y = y;
    }
  }
  function releaseCharge() {
    if (!loginField || !loginField.charge.active) return;
    const charge = loginField.charge;
    const level = charge.level;
    if (level > 0.08) {
      addLoginSonar(charge.x, charge.y, 0.85 + level);
      for (const particle of loginField.particles) {
        const dx = particle.x - charge.x;
        const dy = particle.y - charge.y;
        const distance = Math.hypot(dx, dy) || 1;
        const range = 250 + level * 230;
        if (distance < range) {
          const force = (1 - distance / range) * (1.5 + level * 3.5);
          particle.vx += dx / distance * force + (-dy / distance) * force * 0.65;
          particle.vy += dy / distance * force + (dx / distance) * force * 0.65;
        }
      }
    }
    charge.active = false;
    charge.level = 0;
  }
  window.addEventListener("pointermove", (event) => updatePointer(event.clientX, event.clientY), { signal: abort.signal, passive: true });
  if (!window.PointerEvent) {
    window.addEventListener("touchmove", (event) => {
      const touch = event.touches[0];
      if (touch) updatePointer(touch.clientX, touch.clientY);
    }, { signal: abort.signal, passive: true });
  }
  window.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget && loginField) loginField.mouse.active = false;
  }, { signal: abort.signal });
  window.addEventListener("pointerdown", (event) => {
    if (!loginField || event.button !== 0 || event.target?.closest?.("button, a, input, textarea, select, [contenteditable='true']")) return;
    loginField.charge = { active: true, x: event.clientX, y: event.clientY, start: performance.now(), level: 0 };
    addLoginSonar(event.clientX, event.clientY, 0.4);
    startMorph(event.clientX, event.clientY);
    $("#field-status").textContent = "ORBITAL VORTEX · CHARGING";
  }, { signal: abort.signal });
  window.addEventListener("pointerup", releaseCharge, { signal: abort.signal });
  window.addEventListener("pointercancel", releaseCharge, { signal: abort.signal });
  let panelPointerFrame = 0;
  const panelPointer = { x: 0, y: 0 };
  panel.addEventListener("pointermove", (event) => {
    panelPointer.x = event.clientX;
    panelPointer.y = event.clientY;
    if (panelPointerFrame) return;
    panelPointerFrame = requestAnimationFrame(() => {
      panelPointerFrame = 0;
      const rect = panel.getBoundingClientRect();
      panel.style.setProperty("--card-x", `${panelPointer.x - rect.left}px`);
      panel.style.setProperty("--card-y", `${panelPointer.y - rect.top}px`);
    });
  }, { signal: abort.signal, passive: true });
  window.addEventListener("resize", () => {
    resize();
    positionLoginThumb();
    updateNavThumb();
  }, { signal: abort.signal, passive: true });
  resize();
  updateLoginSelection();
  loginField.frame = requestAnimationFrame(drawFrame);
}
function runEntryTransition() {
  return new Promise((resolve) => {
    const loader = $("#entry-loader");
    const ring = $("#entry-loading-ring");
    const circumference = Math.PI * 72;
    loader.setAttribute("aria-valuenow", "0");
    ring.style.strokeDashoffset = String(circumference);
    const start = performance.now();
    function frame(now) {
      const progress = clamp((now - start) / 1200, 0, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const percent = Math.round(eased * 100);
      ring.style.strokeDashoffset = String(circumference * (1 - eased));
      loader.setAttribute("aria-valuenow", String(percent));
      if (progress < 1) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });
}
async function enterWorkspace() {
  const button = $("#enter-workspace");
  if (button.disabled) return;
  button.disabled = true;
  workspaceEntered = false;
  sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ role: selectedLoginRole, at: Date.now() }));
  setRole(selectedLoginRole, false);
  if (loginField) {
    loginField.charge.active = false;
    loginField.mode = "boids";
    loginField.modeStart = performance.now();
    loginField.morph = null;
    loginField.particles.forEach((particle) => {
      particle.recruited = false;
      particle.exit = {
        x: particle.x,
        y: particle.y,
        depth: 0.35 + Math.random() * 0.9,
        curve: (Math.random() - 0.5) * 0.32
      };
    });
    $("#field-status").textContent = "Z-AXIS · CAMERA FLY-THROUGH";
  }
  $("#login-screen").classList.add("leaving");
  document.body.classList.add("workspace-entering");
  if (!cloudReady && !cloudConnecting) connectCloud(false);
  $("#entry-loader").classList.remove("hidden");
  await runEntryTransition();
  $("#entry-loader").classList.add("hidden");
  stopLoginCanvas();
  $("#login-screen").classList.add("hidden");
  $("#login-screen").classList.remove("leaving", "complete");
  document.body.classList.remove("login-open");
  animateProgressRing();
  setTimeout(() => document.body.classList.remove("workspace-entering"), 1100);
  button.disabled = false;
}
function showLogin() {
  $$(".modal-backdrop:not(.hidden)").forEach((modal) => closeModal(modal.id));
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
  selectedLoginRole = currentRole;
  $("#login-screen").classList.remove("hidden", "leaving", "complete");
  $("#entry-loader").classList.add("hidden");
  document.body.classList.add("login-open");
  startLoginCanvas();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => {
  installGlobalButtonPhysics();
  positionLoginThumb();
  updateNavThumb();
}, { once: true });
else {
  installGlobalButtonPhysics();
  positionLoginThumb();
  updateNavThumb();
}
