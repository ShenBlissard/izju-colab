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
  const total = Math.min(count, Math.max(0, 280 - loginField.particles.length));
  for (let index = 0; index < total; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 2.6;
    loginField.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      phase: Math.random() * Math.PI * 2, size: 3.5 + Math.random() * 6,
      alpha: 0.5 + Math.random() * 0.35, palette: index % glassPalette.length, charge: 0,
      transient: true, born, lifetime: 3000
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
  const enter = Math.sin(clamp(age / 480, 0, 1) * Math.PI * 0.5);
  const exit = Math.sin(clamp((lifetime - age) / 1200, 0, 1) * Math.PI * 0.5);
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
function rosettePoint(theta, layer, time, centerX, centerY, scale) {
  const radius = (62 + 54 * Math.cos(5 * theta + layer * 0.16) + Math.sin(theta * 10 + time * 0.4) * 5) * (0.82 + layer * 0.12) * scale;
  return { x: centerX + Math.cos(theta) * radius, y: centerY + Math.sin(theta) * radius * 0.72 };
}
function morphPoint(index, total, pattern, centerX, centerY, time, scale) {
  if (pattern === 0) {
    if (index < 112) {
      const point = dnaStrandPoint(Math.floor(index / 2), index % 2, time, centerX, centerY, scale);
      return { x: point.x, y: point.y, size: point.size, alpha: 0.7 + point.depth * 0.3 };
    }
    const slot = index - 112;
    const rung = slot % 28;
    const rows = Math.max(1, Math.ceil((total - 112) / 28));
    const fraction = (Math.floor(slot / 28) + 1) / (rows + 1);
    const a = dnaStrandPoint(rung * 2, 0, time, centerX, centerY, scale);
    const b = dnaStrandPoint(rung * 2, 1, time, centerX, centerY, scale);
    return { x: a.x + (b.x - a.x) * fraction, y: a.y + (b.y - a.y) * fraction, size: 0.62, alpha: 0.62 };
  }
  if (pattern === 1) {
    const outer = index % 2 === 0;
    const unit = Math.floor(index / 2) / Math.max(1, Math.ceil(total / 2) - 1);
    const staticAngle = unit * Math.PI * 2;
    const angle = staticAngle + time * 0.22;
    const highlighted = staticAngle < 0.62 || (staticAngle > 2.05 && staticAngle < 2.72) || (staticAngle > 4.18 && staticAngle < 4.92);
    const radius = (outer ? 110 : 88) * scale;
    return {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius * 0.82,
      size: highlighted ? 1.18 : 0.72,
      alpha: highlighted ? 1 : 0.46
    };
  }
  const layer = index % 3;
  const unit = Math.floor(index / 3) / Math.max(1, Math.ceil(total / 3) - 1);
  const point = rosettePoint(unit * Math.PI * 2 + time * 0.16, layer, time, centerX, centerY, scale);
  return { ...point, size: 0.72 + layer * 0.12, alpha: 0.58 + layer * 0.14 };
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
  ctx.save();
  for (let ribbon = 0; ribbon < 4; ribbon += 1) {
    const baseY = height * (0.17 + ribbon * 0.205);
    const left = -90;
    const step = (width + 180) / 4;
    const pointY = (x) => baseY + Math.sin(x * 0.0042 + seconds * 0.22 + ribbon * 1.4) * (18 + ribbon * 3) + py * (ribbon + 1) * 9 + (mouse.active ? Math.exp(-Math.pow((x - mouse.x) / 280, 2)) * (mouse.y - baseY) * 0.055 : 0);
    ctx.beginPath();
    ctx.moveTo(left + px * (ribbon + 1) * 9, pointY(left));
    for (let segment = 0; segment < 4; segment += 1) {
      const x0 = left + segment * step;
      const x3 = x0 + step;
      const y0 = pointY(x0);
      const y3 = pointY(x3);
      ctx.bezierCurveTo(x0 + step * 0.33 + px * 12, y0 + Math.sin(seconds * 0.3 + segment + ribbon) * 15, x0 + step * 0.66 - px * 12, y3 - Math.sin(seconds * 0.26 + segment) * 15, x3 + px * (ribbon + 1) * 9, y3);
    }
    ctx.strokeStyle = `rgba(148,174,199,${0.12 + ribbon * 0.02})`;
    ctx.lineWidth = 0.8 + ribbon * 0.12;
    ctx.stroke();
  }
  const rings = [
    { x: width * 0.08, y: height * 0.2, r: 62 },
    { x: width * 0.9, y: height * 0.76, r: 84 },
    { x: width * 0.18, y: height * 0.84, r: 42 }
  ];
  rings.forEach((ring, index) => {
    const x = ring.x - px * (16 + index * 5);
    const y = ring.y - py * (13 + index * 4);
    ctx.beginPath();
    ctx.arc(x, y, ring.r, 0, Math.PI * 2);
    ctx.arc(x, y, ring.r * 0.72, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(148,174,199,${0.1 + index * 0.018})`;
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.beginPath();
    for (let tick = 0; tick < 24; tick += 1) {
      const angle = tick / 24 * Math.PI * 2 + seconds * 0.018 * (index % 2 ? -1 : 1);
      const inner = ring.r + (tick % 6 === 0 ? -5 : -2);
      ctx.moveTo(x + Math.cos(angle) * inner, y + Math.sin(angle) * inner);
      ctx.lineTo(x + Math.cos(angle) * (ring.r + 3), y + Math.sin(angle) * (ring.r + 3));
    }
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x + 9, y);
    ctx.moveTo(x, y - 9);
    ctx.lineTo(x, y + 9);
    ctx.strokeStyle = "rgba(120,147,176,.13)";
    ctx.stroke();
  });
  ctx.restore();
}
function drawMorphDetails(field, time) {
  if (!field.morph || field.charge.active) return;
  const { context: ctx, width, height, morph } = field;
  const elapsed = Math.max(0, (time - morph.start) * 0.001);
  const strength = clamp((elapsed - 0.25) / 0.55, 0, 1) * (1 - clamp((elapsed - 3.4) / 0.75, 0, 1));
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
  } else if (morph.pattern === 1) {
    const rotation = elapsed * 0.22;
    ctx.beginPath();
    ctx.ellipse(morph.centerX, morph.centerY, 110 * scale, 110 * scale * 0.82, 0, 0, Math.PI * 2);
    ctx.ellipse(morph.centerX, morph.centerY, 88 * scale, 88 * scale * 0.82, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(120,147,176,.16)";
    ctx.lineWidth = 0.8;
    ctx.stroke();
    const arcs = [[0, 0.62, "ORI"], [2.05, 2.72, "PROMOTER"], [4.18, 4.92, "GAL8"]];
    ctx.font = "8px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    arcs.forEach(([start, end, label], index) => {
      ctx.beginPath();
      ctx.ellipse(morph.centerX, morph.centerY, 110 * scale, 110 * scale * 0.82, 0, start + rotation, end + rotation);
      ctx.strokeStyle = `rgba(${index === 2 ? "120,147,176" : "148,174,199"},.48)`;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      const middle = (start + end) * 0.5 + rotation;
      ctx.fillStyle = "rgba(120,147,176,.64)";
      ctx.fillText(label, morph.centerX + Math.cos(middle) * 137 * scale, morph.centerY + Math.sin(middle) * 112 * scale);
    });
    ctx.beginPath();
    for (let tick = 0; tick < 48; tick += 1) {
      const angle = tick / 48 * Math.PI * 2 + rotation;
      const inner = 116 * scale;
      const outer = (tick % 6 === 0 ? 126 : 121) * scale;
      ctx.moveTo(morph.centerX + Math.cos(angle) * inner, morph.centerY + Math.sin(angle) * inner * 0.82);
      ctx.lineTo(morph.centerX + Math.cos(angle) * outer, morph.centerY + Math.sin(angle) * outer * 0.82);
    }
    ctx.strokeStyle = "rgba(148,174,199,.26)";
    ctx.lineWidth = 0.75;
    ctx.stroke();
  } else {
    for (let layer = 0; layer < 3; layer += 1) {
      ctx.beginPath();
      for (let step = 0; step <= 150; step += 1) {
        const point = rosettePoint(step / 150 * Math.PI * 2 + elapsed * 0.16, layer, elapsed, morph.centerX, morph.centerY, scale);
        if (step === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      }
      ctx.strokeStyle = `rgba(148,174,199,${0.1 + layer * 0.04})`;
      ctx.lineWidth = 0.8 + layer * 0.12;
      ctx.stroke();
    }
  }
  ctx.restore();
}
function startMorph(x, y) {
  if (!loginField) return;
  loginField.morph = { start: performance.now(), pattern: loginField.morphIndex % 3, centerX: x, centerY: y };
  loginField.morphIndex += 1;
  $("#field-status").textContent = ["3D DNA · BASE-PAIR ASSEMBLY", "PLASMID VECTOR · ORI / PROMOTER / GAL8", "BIOSONAR ROSETTE · HARMONIC BLOOM"][loginField.morph.pattern];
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
    particles: [], shockwaves: [], sprites: makeGlassSprites(),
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
    if (!loginField.particles.length) {
      const now = performance.now();
      const count = Math.min(160, Math.max(130, Math.round(width * height / 7000)));
      loginField.particles = Array.from({ length: count }, (_, index) => ({
        x: Math.random() * width, y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2, size: 4 + Math.random() * 8,
        alpha: 0.42 + Math.random() * 0.36, palette: index % glassPalette.length,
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
      if (field.morph && !charge.active) {
        const elapsed = Math.max(0, (time - field.morph.start) * 0.001);
        const dx = particle.x - field.morph.centerX;
        const dy = particle.y - field.morph.centerY;
        const distance = Math.hypot(dx, dy) || 1;
        if (elapsed < 0.28) {
          ax += dx / distance * 0.055;
          ay += dy / distance * 0.055;
        } else if (elapsed < 4.7) {
          const target = morphPoint(particleIndex, field.particles.length, field.morph.pattern, field.morph.centerX, field.morph.centerY, elapsed, Math.min(width, height) / 560);
          const visualBlend = elapsed < 3.4 ? 1 : 1 - clamp((elapsed - 3.4) / 1.3, 0, 1);
          morphSize = 1 + (target.size - 1) * visualBlend;
          morphAlpha = 1 + (target.alpha - 1) * visualBlend;
          if (elapsed < 3.4) {
            assembling = true;
            ax += (target.x - particle.x) * 0.045;
            ay += (target.y - particle.y) * 0.045;
          } else {
            ax += dx / distance * 0.006 + flow.x * 0.008;
            ay += dy / distance * 0.006 + flow.y * 0.008;
          }
        } else {
          field.morph = null;
          $("#field-status").textContent = "X-BAT · GLASS DROPLETS / CHEMOTAXIS FIELD";
        }
      }
      if (field.mode === "boids") {
        let count = 0;
        let centerX = 0;
        let centerY = 0;
        let averageVx = 0;
        let averageVy = 0;
        let separationX = 0;
        let separationY = 0;
        for (const other of field.particles) {
          if (other === particle) continue;
          const dx = other.x - particle.x;
          const dy = other.y - particle.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 80) {
            count += 1;
            centerX += other.x;
            centerY += other.y;
            averageVx += other.vx;
            averageVy += other.vy;
            if (distance < 30 && distance > 0.01) {
              separationX -= dx / distance * (30 - distance) / 30;
              separationY -= dy / distance * (30 - distance) / 30;
            }
          }
        }
        if (count) {
          ax += (centerX / count - particle.x) * 0.00016 + (averageVx / count - particle.vx) * 0.012 + separationX * 0.018;
          ay += (centerY / count - particle.y) * 0.00016 + (averageVy / count - particle.vy) * 0.012 + separationY * 0.018;
        }
        const dx = particle.x - width * 0.5;
        const dy = particle.y - height * 0.5;
        const distance = Math.hypot(dx, dy) || 1;
        ax += dx / distance * 0.012 + Math.sin(particle.y * 0.008 + seconds) * 0.006;
        ay += dy / distance * 0.012 + Math.cos(particle.x * 0.006 + seconds) * 0.006;
      }
      particle.vx = (particle.vx + ax) * (field.mode === "field" ? (assembling ? 0.9 : 0.965) : 0.985);
      particle.vy = (particle.vy + ay) * (field.mode === "field" ? (assembling ? 0.9 : 0.965) : 0.985);
      const maxSpeed = field.morph && !charge.active ? 9.5 : field.mode === "field" ? (charge.active ? 7.5 : 4.8) : 5.5;
      const speed = Math.hypot(particle.vx, particle.vy);
      if (speed > maxSpeed) {
        particle.vx = particle.vx / speed * maxSpeed;
        particle.vy = particle.vy / speed * maxSpeed;
      }
      particle.x += particle.vx;
      particle.y += particle.vy;
      if (!particle.transient && (particle.x < -25 || particle.x > width + 25 || particle.y < -25 || particle.y > height + 25)) {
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
      const size = particle.size * (1 + particle.charge * 0.6) * life.size * morphSize;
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
    $("#entry-loading-fill").style.width = "0%";
    $("#entry-loading-percent").textContent = "0%";
    const start = performance.now();
    function frame(now) {
      const progress = clamp((now - start) / 1200, 0, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const percent = Math.round(eased * 100);
      $("#entry-loading-fill").style.width = `${percent}%`;
      $("#entry-loading-percent").textContent = `${percent}%`;
      $("#entry-loading-message").textContent = percent < 38 ? "正在同步今日研究" : percent < 78 ? "正在对齐项目节点" : "正在打开工作台";
      $("#entry-loading-detail").textContent = percent < 38 ? "对齐任务、Lab Book 与项目节点" : percent < 78 ? "同步成员身份与全景图谱" : "准备继续你的下一次发现";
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
    const centerX = loginField.width * 0.5;
    const centerY = loginField.height * 0.5;
    loginField.particles.forEach((particle) => {
      const dx = particle.x - centerX;
      const dy = particle.y - centerY;
      const distance = Math.hypot(dx, dy) || 1;
      particle.vx += dx / distance * (0.8 + Math.random() * 0.8);
      particle.vy += dy / distance * (0.8 + Math.random() * 0.8);
    });
    $("#field-status").textContent = "BOIDS · NATURAL FLUID DISPERSAL";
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
