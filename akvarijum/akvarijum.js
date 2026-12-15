const FISH = [
  { name: "Zlatna ribica", src: "../images/ribice/zlatna.png" },
  { name: "Roza",          src: "../images/ribice/roza.png" },
  { name: "Crvena",        src: "../images/ribice/crvena.png" },
  { name: "Plava",         src: "../images/ribice/plava.png" },
  { name: "Zelena",        src: "../images/ribice/zelena.png" },
  { name: "Žuta",          src: "../images/ribice/zuta.png" },
  { name: "Konjic",        src: "../images/ribice/morskikonjic.png" },
  { name: "Hobotnica",     src: "../images/ribice/hobotnica.png" },
];

const DECOR = [
  { name: "Rak",       src: "../images/ribice/rak.png" },
  { name: "Zvijezda",  src: "../images/ribice/zvijezda.png" },
  { name: "Alge",      src: "../images/ribice/alge.png" },
  { name: "Koral",     src: "../images/ribice/koral.png" },
  { name: "Kamen",     src: "../images/ribice/kamen.png" },
  { name: "Školjka 1", src: "../images/ribice/skoljka1.png" },
  { name: "Školjka 2", src: "../images/ribice/skoljka2.png" },
  { name: "Školjka 3", src: "../images/ribice/skoljka3.png" },
];

const SAND = [
  { name: "Tamni",    src: "../images/pijesak/tamni.png", color: "#937c4a" },
  { name: "Svijetli", src: "../images/pijesak/svijetli.png", color: "#e7cb8a" },
  { name: "Bijeli",   src: "../images/pijesak/bijeli.png", color: "#e8dab5" },
  { name: "Šljunak",  src: "../images/pijesak/sljunak.png", color: "#79796f" }
];

const WATER_COLORS = ["#2a8fbd", "#1fb5a8", "#3d5fb8", "#6fc7e8"];

const $ = (s) => document.querySelector(s);
const board = $("#board"), sandEl = $("#sand");
const LISTS = { fish: FISH, decor: DECOR, sand: SAND };
let swimming = true;
let state = { water: WATER_COLORS[0], sand: 1 };

function makeVisual(entry, width) {
  const showEmoji = () => {
    const s = document.createElement("span");
    s.className = "emoji";
    s.textContent = entry.emoji || "?";
    return s;
  };
  if (!entry.src) return showEmoji();
  const img = document.createElement("img");
  img.src = entry.src;
  if (width) img.style.width = width + "px";
  img.onerror = () => { img.replaceWith(showEmoji()); };
  return img;
}

function panelButton(thumbContent, label, onClick) {
  const b = document.createElement("button");
  const thumb = document.createElement("div");
  thumb.className = "thumb";
  if (typeof thumbContent === "string") thumb.innerHTML = thumbContent;
  else thumb.appendChild(thumbContent);
  b.append(thumb, label);
  b.addEventListener("click", onClick);
  return b;
}

["fish", "decor"].forEach((kind) =>
  LISTS[kind].forEach((entry, idx) =>
    $("#addGrid").appendChild(panelButton(makeVisual(entry), entry.name, () => addItem(kind, idx)))
  )
);

SAND.forEach((entry, idx) =>
  $("#sandGrid").appendChild(panelButton(
    `<div class="swatch" style="background:${entry.color} url('${entry.src}') center/cover"></div>`,
    entry.name, () => setSand(idx)))
);

WATER_COLORS.forEach((c, i) =>
  $("#waterGrid").appendChild(panelButton(
    `<div class="swatch" style="background:${c}"></div>`,
    "Nijansa " + (i + 1), () => setWater(c)))
);

function markActive(gridId, idx) {
  document.querySelectorAll(`#${gridId} button`).forEach((b, i) => b.classList.toggle("on", i === idx));
}


function setSand(idx) {
  state.sand = idx;
  const s = SAND[idx];

  sandEl.style.backgroundColor = s.color;
  sandEl.style.backgroundImage = `url('${s.src}')`;
  sandEl.style.backgroundSize = "100% 100%";
  sandEl.style.backgroundPosition = "center";
  sandEl.style.backgroundRepeat = "no-repeat";

  markActive("sandGrid", idx);
}


function setWater(color) {
  state.water = color;
  board.style.setProperty("--water", color);
  markActive("waterGrid", WATER_COLORS.indexOf(color));
}


function applyTransform(el) {
  el.style.transform = `scale(${el.dataset.scale}) scaleX(${el.dataset.flip})`;
}

function addItem(kind, idx, saved) {
  const entry = LISTS[kind][idx];
  if (!entry) return;
  const el = document.createElement("div");
  el.className = "item " + kind;
  el.dataset.kind = kind;
  el.dataset.idx = idx;
  el.dataset.scale = saved ? saved.scale : 1;
  el.dataset.flip = saved ? saved.flip : 1;
  el.dataset.vx = 0.6 + Math.random() * 0.8;
  el.dataset.phase = Math.random() * 6;
  el.dataset.fed = Date.now();  
  el.dataset.boost = 0;         
  el.appendChild(makeVisual(entry, kind === "fish" ? 110 : 90));

  const w = board.clientWidth, h = board.clientHeight;
  el.style.left = saved ? saved.left : Math.random() * (w - 150) + "px";
  el.style.top = saved ? saved.top : (kind === "decor" ? h * 0.65 : Math.random() * h * 0.5) + "px";
  if (+el.dataset.flip < 0) el.dataset.vx = -el.dataset.vx;
  applyTransform(el);
  makeDraggable(el);
  board.appendChild(el);
}

function makeDraggable(el) {
  const del = document.createElement("button");
  del.className = "delete-btn";
  del.textContent = "✖";
  del.addEventListener("pointerdown", (e) => e.stopPropagation());
  del.addEventListener("click", () => el.remove());
  el.appendChild(del);

  let offX, offY, startX, startY;
  el.addEventListener("pointerdown", (e) => {
    const r = board.getBoundingClientRect();
    offX = e.clientX - r.left - el.offsetLeft;
    offY = e.clientY - r.top - el.offsetTop;
    startX = e.clientX; startY = e.clientY;
    el.setPointerCapture(e.pointerId);
    el.classList.add("dragging");
  });
  el.addEventListener("pointermove", (e) => {
    if (!el.classList.contains("dragging")) return;
    const r = board.getBoundingClientRect();
    el.style.left = e.clientX - r.left - offX + "px";
    el.style.top = e.clientY - r.top - offY + "px";
  });
  const end = () => el.classList.remove("dragging");
  el.addEventListener("pointerup", (e) => {
    end();
    if (Math.abs(e.clientX - startX) < 5 && Math.abs(e.clientY - startY) < 5) {
      const wasSelected = el.classList.contains("selected");
      deselectAll();
      if (!wasSelected) el.classList.add("selected");
    }
  });
  el.addEventListener("pointercancel", end);


  el.addEventListener("wheel", (e) => {
    e.preventDefault();
    const s = Math.min(3, Math.max(0.3, +el.dataset.scale + (e.deltaY < 0 ? 0.1 : -0.1)));
    el.dataset.scale = s.toFixed(2);
    applyTransform(el);
  }, { passive: false });


  el.addEventListener("dblclick", () => flip(el));
}

function deselectAll() {
  board.querySelectorAll(".item.selected").forEach((x) => x.classList.remove("selected"));
}
board.addEventListener("pointerdown", (e) => {
  if (e.target === board || e.target === sandEl) {
    deselectAll();
    const r = board.getBoundingClientRect();
    scare(e.clientX - r.left, e.clientY - r.top);
  }
});

function scare(x, y) {
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.left = x + "px";
  ripple.style.top = y + "px";
  board.appendChild(ripple);
  ripple.addEventListener("animationend", () => ripple.remove());

  document.querySelectorAll(".fish").forEach((f) => {
    const cx = f.offsetLeft + f.offsetWidth / 2;
    const cy = f.offsetTop + f.offsetHeight / 2;
    if (Math.hypot(cx - x, cy - y) > 250) return;  
    const awayRight = cx > x;
    if ((+f.dataset.vx > 0) !== awayRight) flip(f); 
    f.dataset.boost = 5;
  });
}

function flip(el) {
  el.dataset.flip = -el.dataset.flip;
  el.dataset.vx = -el.dataset.vx;
  applyTransform(el);
}

function swim(t) {
  if (swimming) {
    const W = board.clientWidth;
    const nightSlow = board.classList.contains("night") ? 0.4 : 1; 
    document.querySelectorAll(".fish:not(.dragging)").forEach((f) => {
      const boost = +f.dataset.boost;
      f.dataset.boost = boost > 0.05 ? boost * 0.97 : 0;           
      const vx = +f.dataset.vx * nightSlow * (1 + boost);
      let x = f.offsetLeft + vx;
      if (x < 0 || x > W - f.offsetWidth) { flip(f); x = Math.max(0, Math.min(x, W - f.offsetWidth)); }
      f.style.left = x + "px";
      f.style.top = f.offsetTop + Math.sin(t / 700 + +f.dataset.phase) * 0.4 + "px";
    });
  }
  requestAnimationFrame(swim);
}
requestAnimationFrame(swim);

$("#swimBtn").addEventListener("click", (e) => {
  swimming = !swimming;
  e.target.textContent = swimming ? "⏸ Zaustavi" : "▶ Pokreni";
});

$("#nightBtn").addEventListener("click", (e) => {
  const night = board.classList.toggle("night");
  e.target.textContent = night ? "Dan" : "Noć";
});

const HUNGRY_AFTER = 40000;  
setInterval(() => {
  if (!swimming) return;  
  const now = Date.now();
  document.querySelectorAll(".fish").forEach((f) => {
    if (now - +f.dataset.fed < HUNGRY_AFTER) return;
    f.classList.add("hungry");
    const s = Math.max(0.5, +f.dataset.scale - 0.05);
    f.dataset.scale = s.toFixed(2);
    applyTransform(f);
  });
}, 5000);


setInterval(() => {
  const b = document.createElement("span");
  const size = 6 + Math.random() * 14;
  b.className = "bubble";
  b.style.width = b.style.height = size + "px";
  b.style.left = Math.random() * 95 + "%";
  board.appendChild(b);
  b.addEventListener("animationend", () => b.remove());
}, 900);


const FOOD_SRC = "../images/ribice/kozica.png";
function fishAt(x, y) {
  const all = [...board.querySelectorAll(".fish")].reverse(); 
  return all.find((f) => {
    const r = f.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  });
}

function feed(fish) {
  const s = Math.min(3, +fish.dataset.scale + 0.15);  
  fish.dataset.scale = s.toFixed(2);
  applyTransform(fish);
  fish.dataset.fed = Date.now();    
  fish.classList.remove("hungry");

  fish.classList.remove("eating");
  void fish.offsetWidth;
  fish.classList.add("eating");

  const yum = document.createElement("span");
  yum.className = "yum";
  yum.textContent = s >= 3 ? "Sita sam!" : "Njam!";
  yum.style.left = fish.offsetLeft + fish.offsetWidth / 2 + "px";
  yum.style.top = fish.offsetTop + "px";
  board.appendChild(yum);
  yum.addEventListener("animationend", () => yum.remove());
}

$("#food").addEventListener("pointerdown", (e) => {
  e.preventDefault();
  const piece = document.createElement("img");
  piece.className = "food-drag";
  piece.src = FOOD_SRC;
  document.body.appendChild(piece);
  let target = null;

  const move = (ev) => {
    piece.style.left = ev.clientX + "px";
    piece.style.top = ev.clientY + "px";
    const f = fishAt(ev.clientX, ev.clientY);
    if (f !== target) {
      if (target) target.classList.remove("target");
      if (f) f.classList.add("target");
      target = f;
    }
  };
  const up = (ev) => {
    document.removeEventListener("pointermove", move);
    document.removeEventListener("pointerup", up);
    piece.remove();
    if (target) target.classList.remove("target");
    const f = fishAt(ev.clientX, ev.clientY);
    if (f) feed(f);
  };
  move(e);
  document.addEventListener("pointermove", move);
  document.addEventListener("pointerup", up);
});

function saveAquarium() {
  const items = [...board.querySelectorAll(".item")].map((el) => ({
    kind: el.dataset.kind, idx: +el.dataset.idx,
    left: el.style.left, top: el.style.top,
    scale: el.dataset.scale, flip: el.dataset.flip
  }));
  localStorage.setItem("akvarijum", JSON.stringify({ state, items }));
}
window.addEventListener("beforeunload", saveAquarium);

function loadAquarium() {
  const data = localStorage.getItem("akvarijum");
  if (!data) return false;
  const saved = JSON.parse(data);
  setWater(saved.state.water);
  setSand(saved.state.sand);
  saved.items.forEach((i) => addItem(i.kind, i.idx, i));
  return true;
}

$("#clearBtn").addEventListener("click", () => {
  if (confirm("Očistiti akvarijum?")) {
    board.querySelectorAll(".item").forEach((el) => el.remove());
    localStorage.removeItem("akvarijum");
  }
});

async function capture() {
  board.classList.add("capturing");
  try {
    return await html2canvas(board, { useCORS: true, backgroundColor: null });
  } finally {
    board.classList.remove("capturing");
  }
}

$("#pngBtn").addEventListener("click", async () => {
  const canvas = await capture();
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = "akvarijum.png";
  a.click();
});

$("#pdfBtn").addEventListener("click", async () => {
  const canvas = await capture();
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({
    orientation: canvas.width >= canvas.height ? "l" : "p",
    unit: "px", format: [canvas.width, canvas.height]
  });
  pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, canvas.width, canvas.height);
  pdf.save("akvarijum.pdf");
});

const modal = $("#mailModal"), mailInput = $("#mailInput");
$("#mailBtn").addEventListener("click", () => { modal.hidden = false; mailInput.focus(); });
$("#mailCancel").addEventListener("click", () => { modal.hidden = true; mailInput.value = ""; });
$("#mailSend").addEventListener("click", () => {
  if (!mailInput.checkValidity() || !mailInput.value) { mailInput.reportValidity(); return; }
  const to = encodeURIComponent(mailInput.value);
  const subject = encodeURIComponent("Moj akvarijum");
  const body = encodeURIComponent("Pogledaj moj akvarijum! (Priloži sliku koju si snimio/la kao PNG.)")
  window.open(`https://mail.google.com/mail/?view=cm&to=${to}&su=${subject}&body=${body}`, "_blank");
  modal.hidden = true;
  mailInput.value = "";
});

setWater(WATER_COLORS[0]);
setSand(1);
if (!loadAquarium()) {
  addItem("fish", 0); addItem("fish", 1); addItem("decor", 2); addItem("decor", 3);
}
