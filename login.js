let loginField = null;
let loginFieldGeneration = 0;
const loginRoleDetails = {
  member: { avatar: "林", detail: "普通成员 · 认领任务与 AI 写 Lab Book" },
  leader: { avatar: "张", detail: "任务负责人 · 发布任务与 AI 写 Protocol" },
  admin: { avatar: "黄", detail: "管理员 · 项目全景与贡献证据回溯" }
};
const dropletPalette = [
  { glow: "186,230,253", core: "255,255,255", rim: "186,230,253" },
  { glow: "226,232,240", core: "255,255,255", rim: "203,213,225" },
  { glow: "224,231,255", core: "255,255,255", rim: "224,231,255" },
  { glow: "226,232,240", core: "255,255,255", rim: "226,232,240" }
];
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
  if (loginField) {
    const rect = $("#login-panel").getBoundingClientRect();
    addLoginSonar(rect.left + rect.width / 2, rect.top + rect.height / 2, 0.35);
  }
}
function addLoginSonar(x, y, strength = 0.65) {
  if (!loginField) return;
  loginField.shockwaves.push({ x, y, start: performance.now(), strength });
  const status = $("#field-status");
  status.textContent = "LIQUID SONAR · CONTOUR PROPAGATING";
  clearTimeout(addLoginSonar.timer);
  addLoginSonar.timer = setTimeout(() => {
    if (loginField && loginField.mode === "field") status.textContent = "X-BAT · FLUID FIELD · CHEMOTAXIS / SONAR";
  }, 1400);
}
function stopLoginCanvas() {
  loginFieldGeneration += 1;
  if (!loginField) return;
  loginField.running = false;
  cancelAnimationFrame(loginField.frame);
  loginField.abort.abort();
  loginField = null;
}
function makeDropletSprites() {
  return dropletPalette.map((palette) => {
    const sprite = document.createElement("canvas");
    sprite.width = 64;
    sprite.height = 64;
    const ctx = sprite.getContext("2d");
    const glow = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    glow.addColorStop(0, `rgba(${palette.core},.88)`);
    glow.addColorStop(0.28, `rgba(${palette.glow},.38)`);
    glow.addColorStop(0.62, `rgba(${palette.glow},.12)`);
    glow.addColorStop(1, `rgba(${palette.glow},0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 64, 64);
    const orb = ctx.createRadialGradient(24, 20, 1, 31, 32, 19);
    orb.addColorStop(0, "rgba(255,255,255,.98)");
    orb.addColorStop(0.23, `rgba(${palette.core},.85)`);
    orb.addColorStop(0.66, `rgba(${palette.glow},.28)`);
    orb.addColorStop(0.88, `rgba(${palette.rim},.42)`);
    orb.addColorStop(1, "rgba(255,255,255,.18)");
    ctx.beginPath();
    ctx.arc(32, 32, 18, 0, Math.PI * 2);
    ctx.fillStyle = orb;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(25, 22, 5, 2.2, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,.72)";
    ctx.fill();
    return sprite;
  });
}
function startLoginCanvas() {
  stopLoginCanvas();
  const canvas = $("#login-canvas");
  const screen = $("#login-screen");
  const panel = $("#login-panel");
  if (!canvas || !screen || !panel) return;
  const context = canvas.getContext("2d", { alpha: true, desynchronized: true });
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const abort = new AbortController();
  const sprites = makeDropletSprites();
  const ringElements = $$(".resonance-ring");
  loginField = {
    canvas, context, abort, sprites, running: true, frame: 0, width: 0, height: 0, ratio: 1,
    particles: [], shockwaves: [], mouse: { x: -1000, y: -1000, previousX: 0, previousY: 0, vx: 0, vy: 0, active: false, lastMove: 0 },
    charge: { active: false, x: 0, y: 0, start: 0, level: 0 },
    rings: ringElements.map((element, index) => ({ element, x: 0, y: 0, radius: 34, energy: 0, index, chargedUntil: 0 })),
    completedRings: new Set(), mode: "field", modeStart: 0, lastFrame: 0, generation: loginFieldGeneration
  };
  function resize() {
    if (!loginField) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    loginField.width = width;
    loginField.height = height;
    loginField.ratio = ratio;
    loginField.rings.forEach((ring) => {
      const rect = ring.element.getBoundingClientRect();
      ring.x = rect.left + rect.width / 2;
      ring.y = rect.top + rect.height / 2;
      ring.radius = rect.width * 0.5;
    });
    buildDroplets();
  }
  function buildDroplets() {
    const field = loginField;
    const count = Math.min(300, Math.max(200, Math.round(field.width * field.height / 5000)));
    field.particles = Array.from({ length: count }, (_, index) => ({
      x: Math.random() * field.width,
      y: Math.random() * field.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      phase: Math.random() * Math.PI * 2,
      size: 3.5 + Math.random() * 8.5,
      alpha: 0.36 + Math.random() * 0.42,
      palette: index % 11 === 0 ? 1 : index % 5 === 0 ? 0 : index % 3 === 0 ? 3 : 2,
      charge: 0
    }));
  }
  function fluidVector(x, y, time) {
    const a = x * 0.0045 + time * 0.16;
    const b = y * 0.0042 - time * 0.13;
    const c = (x + y) * 0.0028 + time * 0.09;
    const d = y * 0.0035;
    const psiDx = Math.cos(a) * Math.cos(b) * 0.0045 - Math.sin(c) * Math.sin(d) * 0.0028;
    const psiDy = -Math.sin(a) * Math.sin(b) * 0.0042 + Math.cos(c) * Math.cos(d) * 0.0035;
    return { x: psiDy, y: -psiDx };
  }
  function drawVortex(ctx, charge, time) {
    const level = charge.level;
    const radius = 26 + level * 60;
    ctx.save();
    ctx.translate(charge.x, charge.y);
    ctx.rotate(time * 0.00035);
    for (let index = 0; index < 3; index += 1) {
      ctx.beginPath();
      ctx.arc(0, 0, radius + index * 13, index * 0.8, Math.PI * (1.15 + index * 0.2));
      ctx.strokeStyle = `rgba(37,99,235,${0.1 + level * 0.22 - index * 0.035})`;
      ctx.lineWidth = 1 + level * 1.1;
      ctx.stroke();
    }
    const gradient = ctx.createRadialGradient(0, 0, 2, 0, 0, radius + 35);
    gradient.addColorStop(0, `rgba(255,255,255,${0.1 + level * 0.12})`);
    gradient.addColorStop(0.55, `rgba(96,165,250,${level * 0.08})`);
    gradient.addColorStop(1, "rgba(96,165,250,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(-radius - 35, -radius - 35, (radius + 35) * 2, (radius + 35) * 2);
    ctx.restore();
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
    const charge = field.charge;
    charge.level = charge.active ? clamp((time - charge.start) / 1900, 0, 1) : 0;
    const boidsElapsed = field.mode === "boids" ? Math.max(0, (time - field.modeStart) * 0.001) : 0;
    const fade = field.mode === "boids" ? 1 - clamp((boidsElapsed - 0.35) / 0.65, 0, 1) : 1;
    field.shockwaves = field.shockwaves.filter((wave) => time - wave.start < 1650);
    for (const wave of field.shockwaves) {
      const elapsed = Math.max(0, (time - wave.start) * 0.001);
      const radius = elapsed * (230 + wave.strength * 140);
      const alpha = (1 - elapsed / 1.65) * (0.22 + wave.strength * 0.22);
      for (let ringIndex = 0; ringIndex < 2; ringIndex += 1) {
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, Math.max(0, radius - ringIndex * 25), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${ringIndex ? "37,99,235" : "100,116,139"},${alpha * (ringIndex ? 0.72 : 1)})`;
        ctx.lineWidth = 1 + wave.strength * 1.5;
        ctx.stroke();
      }
      for (const ring of field.rings) {
        if (Math.abs(Math.hypot(ring.x - wave.x, ring.y - wave.y) - radius) < 60) {
          ring.energy = clamp(ring.energy + 0.18 * wave.strength, 0, 1);
          ring.chargedUntil = time + 950;
        }
      }
    }
    if (charge.active) drawVortex(ctx, charge, time);
    for (const particle of field.particles) {
      const flow = fluidVector(particle.x, particle.y, seconds);
      let ax = flow.x * 0.035;
      let ay = flow.y * 0.035;
      const mouse = field.mouse;
      if (mouse.active && !charge.active) {
        const dx = particle.x - mouse.x;
        const dy = particle.y - mouse.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < 145) {
          const wake = Math.pow(1 - distance / 145, 1.7);
          const speed = Math.min(1400, Math.hypot(mouse.vx, mouse.vy));
          ax += (-dy / distance) * wake * speed * 0.0028 + mouse.vx * wake * 0.0014;
          ay += (dx / distance) * wake * speed * 0.0028 + mouse.vy * wake * 0.0014;
        }
      }
      if (charge.active) {
        const dx = charge.x - particle.x;
        const dy = charge.y - particle.y;
        const distance = Math.hypot(dx, dy) || 1;
        const range = 210 + charge.level * 170;
        if (distance < range) {
          const strength = Math.pow(1 - distance / range, 1.25) * (0.35 + charge.level * 1.2);
          const orbitRadius = 34 + charge.level * 55;
          const orbitalError = distance - orbitRadius;
          ax += dx / distance * strength * 0.075 + (-dy / distance) * strength * 0.13 - (dx / distance) * orbitalError * 0.0012;
          ay += dy / distance * strength * 0.075 + (dx / distance) * strength * 0.13 - (dy / distance) * orbitalError * 0.0012;
          particle.charge = Math.min(1, particle.charge + 0.045);
        }
      } else {
        particle.charge *= 0.94;
      }
      for (const wave of field.shockwaves) {
        const elapsed = Math.max(0, (time - wave.start) * 0.001);
        const radius = elapsed * (230 + wave.strength * 140);
        const dx = particle.x - wave.x;
        const dy = particle.y - wave.y;
        const distance = Math.hypot(dx, dy) || 1;
        const proximity = Math.abs(distance - radius);
        if (proximity < 48) {
          const force = (1 - proximity / 48) * wave.strength * 0.22;
          ax += dx / distance * force + (-dy / distance) * force * 0.65;
          ay += dy / distance * force + (dx / distance) * force * 0.65;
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
      particle.vx = (particle.vx + ax) * (field.mode === "field" ? 0.965 : 0.985);
      particle.vy = (particle.vy + ay) * (field.mode === "field" ? 0.965 : 0.985);
      const maxSpeed = field.mode === "field" ? (charge.active ? 7.5 : 4.5) : 5.5;
      const speed = Math.hypot(particle.vx, particle.vy);
      if (speed > maxSpeed) {
        particle.vx = particle.vx / speed * maxSpeed;
        particle.vy = particle.vy / speed * maxSpeed;
      }
      particle.x += particle.vx;
      particle.y += particle.vy;
      if (particle.x < -30) particle.x = width + 30;
      if (particle.x > width + 30) particle.x = -30;
      if (particle.y < -30) particle.y = height + 30;
      if (particle.y > height + 30) particle.y = -30;
      const alpha = particle.alpha * fade;
      const size = particle.size * (1 + particle.charge * 0.75);
      if (speed > 0.12) {
        const trailLength = Math.min(19, speed * 4.2);
        const nx = particle.vx / speed;
        const ny = particle.vy / speed;
        ctx.beginPath();
        ctx.moveTo(particle.x - nx * trailLength, particle.y - ny * trailLength);
        ctx.lineTo(particle.x, particle.y);
        ctx.strokeStyle = `rgba(${dropletPalette[particle.palette].glow},${alpha * 0.2})`;
        ctx.lineWidth = Math.max(0.5, size * 0.16);
        ctx.lineCap = "round";
        ctx.stroke();
      }
      const sprite = field.sprites[particle.palette];
      ctx.globalAlpha = Math.min(1, alpha + particle.charge * 0.45);
      ctx.drawImage(sprite, particle.x - size, particle.y - size, size * 2, size * 2);
      ctx.globalAlpha = 1;
      for (const ring of field.rings) {
        if (Math.hypot(particle.x - ring.x, particle.y - ring.y) < ring.radius + 12) ring.energy = clamp(ring.energy + 0.00045, 0, 1);
      }
    }
    let completed = field.completedRings.size;
    for (const ring of field.rings) {
      const charged = ring.energy >= 1 || time < ring.chargedUntil;
      if (ring.lastCharged !== charged) {
        ring.element.classList.toggle("charged", charged);
        ring.lastCharged = charged;
      }
      const degrees = Math.round(ring.energy * 360);
      if (ring.lastDegrees !== degrees) {
        ring.element.style.setProperty("--ring-energy", `${degrees}deg`);
        ring.lastDegrees = degrees;
      }
      if (ring.energy >= 1 && !field.completedRings.has(ring.index)) {
        field.completedRings.add(ring.index);
        ring.chargedUntil = time + 1800;
        ring.energy = 0.2;
        addLoginSonar(ring.x, ring.y, 1);
        completed = field.completedRings.size;
      }
    }
    const resonance = $("#resonance-status");
    const resonanceText = `RESONANCE ${completed}/4 · 长按蓄力，松手释放`;
    if (resonance && resonance.textContent !== resonanceText) resonance.textContent = resonanceText;
    if (!reduced) field.frame = requestAnimationFrame(drawFrame);
  }
  function endCharge() {
    if (!loginField || !loginField.charge.active) return;
    const charge = loginField.charge;
    const level = Math.max(0.3, charge.level);
    addLoginSonar(charge.x, charge.y, 0.8 + level * 1.1);
    for (const particle of loginField.particles) {
      const dx = particle.x - charge.x;
      const dy = particle.y - charge.y;
      const distance = Math.hypot(dx, dy) || 1;
      const range = 210 + level * 230;
      if (distance < range) {
        const force = (1 - distance / range) * (1.4 + level * 3.6);
        particle.vx += dx / distance * force + (-dy / distance) * force * 0.65;
        particle.vy += dy / distance * force + (dx / distance) * force * 0.65;
      }
    }
    charge.active = false;
    charge.level = 0;
    $("#field-status").textContent = "LIQUID SONAR · SHOCKWAVE RELEASED";
  }
  window.addEventListener("pointermove", (event) => {
    if (!loginField) return;
    const mouse = loginField.mouse;
    const now = performance.now();
    const delta = Math.max(8, now - mouse.lastMove);
    mouse.vx = (event.clientX - mouse.previousX) / delta * 1000;
    mouse.vy = (event.clientY - mouse.previousY) / delta * 1000;
    mouse.previousX = event.clientX;
    mouse.previousY = event.clientY;
    mouse.x = event.clientX;
    mouse.y = event.clientY;
    mouse.lastMove = now;
    mouse.active = true;
    if (loginField.charge.active) {
      loginField.charge.x = event.clientX;
      loginField.charge.y = event.clientY;
    }
  }, { signal: abort.signal, passive: true });
  window.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget && loginField) loginField.mouse.active = false;
  }, { signal: abort.signal });
  window.addEventListener("pointerdown", (event) => {
    if (!loginField || event.button !== 0 || event.target?.closest?.("button, a, input, textarea, select, [contenteditable='true']")) return;
    event.preventDefault();
    loginField.charge = { active: true, x: event.clientX, y: event.clientY, start: performance.now(), level: 0 };
    try { screen.setPointerCapture(event.pointerId); } catch {}
    $("#field-status").textContent = "ORBITAL VORTEX · CHARGING";
  }, { signal: abort.signal });
  window.addEventListener("pointerup", endCharge, { signal: abort.signal });
  window.addEventListener("pointercancel", endCharge, { signal: abort.signal });
  panel.addEventListener("pointermove", (event) => {
    const rect = panel.getBoundingClientRect();
    panel.style.setProperty("--card-x", `${event.clientX - rect.left}px`);
    panel.style.setProperty("--card-y", `${event.clientY - rect.top}px`);
  }, { signal: abort.signal, passive: true });
  window.addEventListener("resize", resize, { signal: abort.signal, passive: true });
  resize();
  updateLoginSelection();
  loginField.frame = requestAnimationFrame(drawFrame);
}
let globalButtonPhysicsInstalled = false;
function installGlobalButtonPhysics() {
  if (globalButtonPhysicsInstalled) return;
  globalButtonPhysicsInstalled = true;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.addEventListener("pointerdown", (event) => {
    const button = event.target?.closest?.("button, [role='button'], .role-control");
    if (!button || button.disabled || reduced) return;
    const rect = button.getBoundingClientRect();
    button.classList.add("physical-button", "specular-active");
    button.style.setProperty("--spec-x", `${event.clientX - rect.left}px`);
    button.style.setProperty("--spec-y", `${event.clientY - rect.top}px`);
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
    if (!button) return;
    button.classList.add("physical-button", "specular-active");
  }, true);
  window.addEventListener("pointermove", (event) => {
    const button = event.target?.closest?.("button, [role='button'], .role-control");
    if (!button) return;
    const rect = button.getBoundingClientRect();
    button.style.setProperty("--spec-x", `${event.clientX - rect.left}px`);
    button.style.setProperty("--spec-y", `${event.clientY - rect.top}px`);
  }, { passive: true });
  window.addEventListener("pointerout", (event) => {
    const button = event.target?.closest?.("button, [role='button'], .role-control");
    if (button && !button.contains(event.relatedTarget)) button.classList.remove("specular-active");
  }, true);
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
      particle.vx += dx / distance * (0.8 + Math.random() * 0.8) + (Math.random() - 0.5) * 0.3;
      particle.vy += dy / distance * (0.8 + Math.random() * 0.8) + (Math.random() - 0.5) * 0.3;
    });
    $("#field-status").textContent = "BOIDS · FLUID DISPERSAL / NATURAL AIRFLOW";
  }
  $("#login-screen").classList.add("leaving");
  document.body.classList.add("workspace-entering");
  if (!cloudReady && !cloudConnecting) connectCloud(false);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  await delay(reduced ? 180 : 950);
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
  document.body.classList.add("login-open");
  startLoginCanvas();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installGlobalButtonPhysics, { once: true });
else installGlobalButtonPhysics();
