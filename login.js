let loginField = null;
let loginFieldGeneration = 0;
const loginRoleDetails = {
  member: { avatar: "林", detail: "普通成员 · 认领任务与 AI 写 Lab Book" },
  leader: { avatar: "张", detail: "任务负责人 · 发布任务与 AI 写 Protocol" },
  admin: { avatar: "黄", detail: "管理员 · 项目全景与贡献证据回溯" }
};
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
    addLoginSonar(rect.left + rect.width / 2, rect.top + rect.height / 2);
  }
}
function addLoginSonar(x, y) {
  if (!loginField) return;
  loginField.sonar.push({ x, y, start: performance.now() });
  if (loginField.sonar.length > 4) loginField.sonar.shift();
  const status = $("#field-status");
  status.textContent = "SONAR PULSE · ECHO CONTOUR ACTIVE";
  clearTimeout(addLoginSonar.timer);
  addLoginSonar.timer = setTimeout(() => {
    if (loginField && loginField.mode === "field") status.textContent = "iZJU-CHINA · CHEMOTAXIS & SONAR FIELD · 2027";
  }, 1300);
}
function stopLoginCanvas() {
  loginFieldGeneration += 1;
  if (!loginField) return;
  loginField.running = false;
  cancelAnimationFrame(loginField.frame);
  loginField.abort.abort();
  loginField = null;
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
    canvas, context, abort, running: true, frame: 0, width: 0, height: 0, ratio: 1,
    particles: [], links: [], sonar: [], mouse: { x: -1000, y: -1000, active: false },
    mode: "field", modeStart: 0, lastFrame: 0, generation: loginFieldGeneration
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
    buildLoginParticles();
  }
  function buildLoginParticles() {
    const field = loginField;
    const width = field.width;
    const height = field.height;
    const count = Math.min(620, Math.max(450, Math.round(width * height / 2300)));
    const centerX = width > 820 ? width * 0.42 : width * 0.5;
    const centerY = width > 820 ? height * 0.51 : height * 0.34;
    const scale = Math.min(width, height) / (width > 820 ? 760 : 900);
    field.particles = Array.from({ length: count }, (_, index) => {
      const side = index % 2 === 0 ? -1 : 1;
      const theta = Math.random() * Math.PI * 2;
      const band = Math.random();
      const radius = 92 + band * 115;
      const contourX = side * (38 + Math.abs(Math.cos(theta)) * radius);
      const contourY = Math.sin(theta) * radius * 0.58 + Math.sin(theta * 3) * 13;
      const scatter = index % 5 === 0 ? 1.8 : 0.45;
      const x = centerX + (contourX + (Math.random() - 0.5) * 34 * scatter) * scale;
      const y = centerY + (contourY + (Math.random() - 0.5) * 28 * scatter) * scale;
      const colorRoll = Math.random();
      return {
        x, y, baseX: x, baseY: y, vx: 0, vy: 0,
        angle: Math.random() * Math.PI * 2,
        phase: Math.random() * Math.PI * 2,
        size: Math.random() < 0.86 ? 0.55 + Math.random() * 0.55 : 1.3 + Math.random() * 0.6,
        length: 1.4 + Math.random() * 3.2,
        alpha: 0.2 + Math.random() * 0.38,
        color: colorRoll > 0.91 ? "37,99,235" : colorRoll > 0.48 ? "100,116,139" : "30,41,59"
      };
    });
    field.links = [];
    for (let i = 0; i < field.particles.length; i += 1) {
      const a = field.particles[i];
      for (let j = i + 1; j < field.particles.length; j += 1) {
        const b = field.particles[j];
        const distance = Math.hypot(a.baseX - b.baseX, a.baseY - b.baseY);
        if (distance < 19 * scale && field.links.length < 480) field.links.push([i, j]);
      }
    }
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
    const boidsElapsed = field.mode === "boids" ? (time - field.modeStart) * 0.001 : 0;
    const fade = field.mode === "boids" ? 1 - clamp((boidsElapsed - 0.35) / 0.65, 0, 1) : 1;
    field.sonar = field.sonar.filter((ring) => time - ring.start < 1400);
    for (const ring of field.sonar) {
      const elapsed = Math.max(0, (time - ring.start) * 0.001);
      const radius = elapsed * 170;
      const alpha = (1 - elapsed / 1.4) * 0.18;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(100,116,139,${alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      if (elapsed > 0.12) {
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, Math.max(0, radius - 22), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(37,99,235,${alpha * 0.55})`;
        ctx.stroke();
      }
    }
    if (field.mode === "field") {
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      for (const [aIndex, bIndex] of field.links) {
        const a = field.particles[aIndex];
        const b = field.particles[bIndex];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance < 24) {
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
      }
      ctx.strokeStyle = "rgba(100,116,139,.055)";
      ctx.stroke();
    }
    const mouse = field.mouse;
    for (const particle of field.particles) {
      let ax = 0;
      let ay = 0;
      if (field.mode === "field") {
        const breathX = Math.sin(seconds * 0.55 + particle.phase) * 2.2;
        const breathY = Math.cos(seconds * 0.48 + particle.phase) * 1.8;
        ax += (particle.baseX + breathX - particle.x) * 0.0032;
        ay += (particle.baseY + breathY - particle.y) * 0.0032;
        if (mouse.active) {
          const dx = mouse.x - particle.x;
          const dy = mouse.y - particle.y;
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < 165) {
            const strength = Math.pow(1 - distance / 165, 1.5);
            ax += dx * 0.0011 * strength + (-dy) * 0.0023 * strength;
            ay += dy * 0.0011 * strength + dx * 0.0023 * strength;
            const targetAngle = Math.atan2(dy, dx) + 0.72;
            let difference = targetAngle - particle.angle;
            difference = Math.atan2(Math.sin(difference), Math.cos(difference));
            particle.angle += difference * 0.11 * strength;
          }
        }
        for (const ring of field.sonar) {
          const elapsed = Math.max(0, (time - ring.start) * 0.001);
          const radius = elapsed * 170;
          const dx = particle.x - ring.x;
          const dy = particle.y - ring.y;
          const distance = Math.hypot(dx, dy) || 1;
          const proximity = Math.abs(distance - radius);
          if (proximity < 24) {
            const force = (1 - proximity / 24) * 0.035;
            ax += (dx / distance) * force;
            ay += (dy / distance) * force;
          }
        }
      } else {
        let neighborCount = 0;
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
          if (distance < 76) {
            neighborCount += 1;
            centerX += other.x;
            centerY += other.y;
            averageVx += other.vx;
            averageVy += other.vy;
            if (distance < 28 && distance > 0.01) {
              separationX -= dx / distance * (28 - distance) / 28;
              separationY -= dy / distance * (28 - distance) / 28;
            }
          }
        }
        if (neighborCount) {
          ax += ((centerX / neighborCount - particle.x) * 0.00018) + ((averageVx / neighborCount - particle.vx) * 0.012) + separationX * 0.018;
          ay += ((centerY / neighborCount - particle.y) * 0.00018) + ((averageVy / neighborCount - particle.vy) * 0.012) + separationY * 0.018;
        }
        const dx = particle.x - width * 0.5;
        const dy = particle.y - height * 0.5;
        const distance = Math.hypot(dx, dy) || 1;
        ax += dx / distance * 0.011 + Math.sin(particle.y * 0.008 + seconds * 1.4) * 0.007;
        ay += dy / distance * 0.011 + Math.cos(particle.x * 0.006 + seconds * 1.1) * 0.006;
      }
      particle.vx = (particle.vx + ax) * (field.mode === "field" ? 0.935 : 0.982);
      particle.vy = (particle.vy + ay) * (field.mode === "field" ? 0.935 : 0.982);
      const maxSpeed = field.mode === "field" ? 1.6 : 5.2;
      const speed = Math.hypot(particle.vx, particle.vy);
      if (speed > maxSpeed) {
        particle.vx = particle.vx / speed * maxSpeed;
        particle.vy = particle.vy / speed * maxSpeed;
      }
      particle.x += particle.vx;
      particle.y += particle.vy;
      if (speed > 0.04) particle.angle += Math.atan2(Math.sin(Math.atan2(particle.vy, particle.vx) - particle.angle), Math.cos(Math.atan2(particle.vy, particle.vx) - particle.angle)) * 0.12;
      const alpha = particle.alpha * fade;
      if (alpha <= 0.005) continue;
      const cos = Math.cos(particle.angle);
      const sin = Math.sin(particle.angle);
      const half = particle.length * 0.5;
      ctx.beginPath();
      ctx.moveTo(particle.x - cos * half, particle.y - sin * half);
      ctx.lineTo(particle.x + cos * half, particle.y + sin * half);
      ctx.strokeStyle = `rgba(${particle.color},${alpha})`;
      ctx.lineWidth = particle.size;
      ctx.lineCap = "round";
      ctx.stroke();
    }
    if (!reduced) field.frame = requestAnimationFrame(drawFrame);
  }
  screen.addEventListener("pointermove", (event) => {
    if (!loginField) return;
    loginField.mouse = { x: event.clientX, y: event.clientY, active: true };
  }, { signal: abort.signal, passive: true });
  screen.addEventListener("pointerleave", () => {
    if (loginField) loginField.mouse.active = false;
  }, { signal: abort.signal });
  screen.addEventListener("click", (event) => {
    if (event.target.closest(".login-panel") || event.target.closest(".login-topbar")) return;
    addLoginSonar(event.clientX, event.clientY);
  }, { signal: abort.signal });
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
async function enterWorkspace() {
  const button = $("#enter-workspace");
  if (button.disabled) return;
  button.disabled = true;
  workspaceEntered = false;
  sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ role: selectedLoginRole, at: Date.now() }));
  setRole(selectedLoginRole, false);
  if (loginField) {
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
    $("#field-status").textContent = "BOIDS · SEPARATION / ALIGNMENT / COHESION";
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
