let loginField = null;
let loginFieldGeneration = 0;
let globalButtonPhysicsInstalled = false;
const loginRoleDetails = {
  member: { avatar: "林", detail: "普通成员 · 认领任务与 AI 写 Lab Book" },
  leader: { avatar: "张", detail: "任务负责人 · 发布任务与 AI 写 Protocol" },
  admin: { avatar: "黄", detail: "管理员 · 项目全景与贡献证据回溯" }
};
function positionLoginThumb() {
  const track = $("#role-segmented");
  const target = track?.querySelector(`[data-login-role="${selectedLoginRole}"]`);
  const thumb = $("#role-slider");
  if (!track || !target || !thumb) return;
  thumb.style.width = `${target.offsetWidth}px`;
  thumb.style.transform = `translateX(${target.offsetLeft - 4}px)`;
}
function updateNavThumb() {
  const track = $(".main-nav");
  const active = track?.querySelector(".nav-item.active");
  const thumb = $("#nav-thumb");
  if (!track || !active || !thumb) return;
  thumb.style.width = `${active.offsetWidth}px`;
  thumb.style.transform = `translateX(${active.offsetLeft}px)`;
}
function addLoginRipple(x, y, strength = 0.7) {
  if (!loginField) return;
  loginField.ripples.push({ x, y, start: performance.now(), strength });
  if (loginField.ripples.length > 5) loginField.ripples.shift();
  const status = $("#field-status");
  status.textContent = "SILK RIPPLE · HIGHLIGHT PROPAGATING";
  clearTimeout(addLoginRipple.timer);
  addLoginRipple.timer = setTimeout(() => {
    if (loginField && !loginField.exiting) status.textContent = "X-BAT · SILK FLOW / INTERACTIVE CURRENT";
  }, 1200);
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
    addLoginRipple(rect.left + rect.width / 2, rect.top + rect.height / 2, 0.45);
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
function startLoginCanvas() {
  stopLoginCanvas();
  const canvas = $("#login-canvas");
  const screen = $("#login-screen");
  const panel = $("#login-panel");
  if (!canvas || !screen || !panel) return;
  const context = canvas.getContext("2d", { alpha: true, desynchronized: true });
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const abort = new AbortController();
  loginField = {
    canvas, context, abort, running: true, frame: 0, width: 0, height: 0,
    ribbons: [], ripples: [], pointer: { x: 0, y: 0, previousX: 0, previousY: 0, vx: 0, vy: 0, active: false, lastMove: 0 },
    exiting: false, exitStart: 0, lastFrame: 0, generation: loginFieldGeneration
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
    loginField.ribbons = [
      { base: 0.26, amplitude: 58, frequency: 0.0042, phase: 0.2, speed: 0.32, color: "59,130,246", alpha: 0.18, thickness: 105 },
      { base: 0.55, amplitude: 74, frequency: 0.0035, phase: 2.2, speed: -0.25, color: "45,212,191", alpha: 0.14, thickness: 126 },
      { base: 0.78, amplitude: 52, frequency: 0.0048, phase: 4.1, speed: 0.2, color: "255,255,255", alpha: 0.78, thickness: 92 }
    ];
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
    const pointer = field.pointer;
    const exitProgress = field.exiting ? clamp((time - field.exitStart) / 800, 0, 1) : 0;
    field.ripples = field.ripples.filter((ripple) => time - ripple.start < 1500);
    for (const ripple of field.ripples) {
      const elapsed = Math.max(0, (time - ripple.start) * 0.001);
      const radius = elapsed * 190;
      const alpha = (1 - elapsed / 1.5) * 0.2 * ripple.strength;
      ctx.beginPath();
      ctx.ellipse(ripple.x, ripple.y, radius, radius * 0.62, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(59,130,246,${Math.max(0, alpha)})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    for (const ribbon of field.ribbons) {
      const points = [];
      const centerY = height * ribbon.base;
      for (let x = -70; x <= width + 70; x += 18) {
        const primary = Math.sin(x * ribbon.frequency + seconds * ribbon.speed + ribbon.phase) * ribbon.amplitude;
        const secondary = Math.cos(x * ribbon.frequency * 0.62 - seconds * 0.17 + ribbon.phase) * ribbon.amplitude * 0.36;
        let y = centerY + primary + secondary;
        if (pointer.active) {
          const dx = x - pointer.x;
          const influence = Math.exp(-(dx * dx) / (2 * 210 * 210));
          const pull = (pointer.y - y) * influence * 0.22;
          y += pull + pointer.vy * influence * 0.025;
        }
        points.push({ x, y });
      }
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y - ribbon.thickness / 2);
      points.forEach((point) => ctx.lineTo(point.x, point.y - ribbon.thickness / 2));
      for (let index = points.length - 1; index >= 0; index -= 1) ctx.lineTo(points[index].x, points[index].y + ribbon.thickness / 2);
      ctx.closePath();
      const gradient = ctx.createLinearGradient(0, centerY - ribbon.thickness, width, centerY + ribbon.thickness);
      gradient.addColorStop(0, `rgba(${ribbon.color},0)`);
      gradient.addColorStop(0.18, `rgba(${ribbon.color},${ribbon.alpha})`);
      gradient.addColorStop(0.5, `rgba(${ribbon.color},${ribbon.alpha * 0.9})`);
      gradient.addColorStop(0.82, `rgba(${ribbon.color},${ribbon.alpha})`);
      gradient.addColorStop(1, `rgba(${ribbon.color},0)`);
      ctx.globalAlpha = 1 - exitProgress;
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.beginPath();
      points.forEach((point, index) => index ? ctx.lineTo(point.x, point.y - ribbon.thickness * 0.32) : ctx.moveTo(point.x, point.y - ribbon.thickness * 0.32));
      ctx.strokeStyle = `rgba(255,255,255,${0.28 * (1 - exitProgress)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (!reduced) field.frame = requestAnimationFrame(drawFrame);
  }
  window.addEventListener("pointermove", (event) => {
    if (!loginField) return;
    const pointer = loginField.pointer;
    const now = performance.now();
    const delta = Math.max(8, now - pointer.lastMove);
    pointer.vx = (event.clientX - pointer.previousX) / delta * 1000;
    pointer.vy = (event.clientY - pointer.previousY) / delta * 1000;
    pointer.previousX = event.clientX;
    pointer.previousY = event.clientY;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.lastMove = now;
    pointer.active = true;
  }, { signal: abort.signal, passive: true });
  window.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget && loginField) loginField.pointer.active = false;
  }, { signal: abort.signal });
  window.addEventListener("pointerdown", (event) => {
    if (!loginField || event.button !== 0 || event.target?.closest?.("button, a, input, textarea, select, [contenteditable='true']")) return;
    loginField.pointer.active = true;
    addLoginRipple(event.clientX, event.clientY, 0.8);
  }, { signal: abort.signal });
  window.addEventListener("pointerup", (event) => {
    if (loginField && !event.target?.closest?.("button, a, input")) addLoginRipple(event.clientX, event.clientY, 0.55);
  }, { signal: abort.signal });
  panel.addEventListener("pointermove", (event) => {
    const rect = panel.getBoundingClientRect();
    panel.style.setProperty("--card-x", `${event.clientX - rect.left}px`);
    panel.style.setProperty("--card-y", `${event.clientY - rect.top}px`);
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
async function enterWorkspace() {
  const button = $("#enter-workspace");
  if (button.disabled) return;
  button.disabled = true;
  workspaceEntered = false;
  sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ role: selectedLoginRole, at: Date.now() }));
  setRole(selectedLoginRole, false);
  if (loginField) {
    loginField.exiting = true;
    loginField.exitStart = performance.now();
    $("#field-status").textContent = "SILK FLOW · SEAMLESS WORKSPACE TRANSITION";
  }
  $("#login-screen").classList.add("leaving");
  document.body.classList.add("workspace-entering");
  if (!cloudReady && !cloudConnecting) connectCloud(false);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  await delay(reduced ? 160 : 800);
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
