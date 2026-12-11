
const FISH = [
  { name: "Zlatna",     src:"../images/ribice/zlatna.png"},
  { name: "Hobotnica",  src: "../images/ribice/hobotnica.png"},
  { name: "Roza",   src: "../images/ribice/roza.png"},
  { name: "Crvena", src: "../images/ribice/crvena.png"},
  { name: "Morski konjic",      src: "../images/ribice/morskikonjic.png"},
  { name: "Plava",  src: "../images/ribice/plava.png" },
  { name: "Zelena",  src: "../images/ribice/zelena.png" },
  { name: "Žuta",  src: "../images/ribice/zuta.png" },
];

const DECOR = [
  { name: "Alge",   src: "../images/ribice/alge.png" },
  { name: "Koral",   src: "../images/ribice/koral.png" },
  { name: "Kamen",   src: "../images/ribice/kamen.png" },
  { name: "Školjka 1",   src: "../images/ribice/skoljka1.png" },
  { name: "Školjka 2",   src: "../images/ribice/skoljka2.png" },
  { name: "Školjka 3",   src: "../images/ribice/skoljka3.png" },
  { name: "Zvijezda",   src: "../images/ribice/zvijezda.png" },
  { name: "Rak",     src: "../images/ribice/rak.png",   }
];

const SAND = [
  { name: "Svijetli", src: "slike/pijesak/pijesak1.jpg", color: "#e8d3a0" },
  { name: "Tamni",    src: "slike/pijesak/pijesak2.jpg", color: "#a98f64" },
  { name: "Bijeli",   src: "slike/pijesak/pijesak3.jpg", color: "#f4efe2" },
  { name: "Šljunak",  src: "slike/pijesak/pijesak4.jpg", color: "#8a8a85" }
];

const WATER_COLORS = ["#2a8fbd", "#1fb5a8", "#3d5fb8", "#6fc7e8", "#3a9d6a"];

const $ = (s) => document.querySelector(s);
const board = $("#board"), sandEl = $("#sand"), tray = $("#tray");
const LISTS = { fish: FISH, decor: DECOR, sand: SAND };
let swimming = true;
let state = { water: WATER_COLORS[0], sand: 0 };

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

document.querySelectorAll("[data-tray]").forEach((b) =>
  b.addEventListener("click", () => openTray(b.dataset.tray, b))
);

function openTray(kind, btn) {
  const same = !tray.hidden && tray.dataset.kind === kind;
  document.querySelectorAll("[data-tray]").forEach((x) => x.classList.remove("active"));
  if (same) { tray.hidden = true; return; }
  btn.classList.add("active");
  tray.hidden = false;
  tray.dataset.kind = kind;
  tray.innerHTML = "";
  LISTS[kind].forEach((entry, idx) => {
    const b = document.createElement("button");
    const thumb = document.createElement("div");
    thumb.className = "thumb";
    if (kind === "sand") {
      thumb.innerHTML = `<div style="width:60px;height:36px;border-radius:6px;background:${entry.color} url('${entry.src}') center/cover"></div>`;
    } else {
      thumb.appendChild(makeVisual(entry));
    }
    b.append(thumb, entry.name);
    b.addEventListener("click", () => {
      if (kind === "sand") setSand(idx);
      else addItem(kind, idx);
    });
    tray.appendChild(b);
  });
}

function setSand(idx) {
  state.sand = idx;
  const s = SAND[idx];
  sandEl.style.backgroundColor = s.color;
  sandEl.style.backgroundImage = "none";
  const test = new Image();
  test.onload = () => (sandEl.style.backgroundImage = `url('${s.src}')`);
  test.src = s.src;
}

function setWater(color) {
  state.water = color;
  board.style.setProperty("--water", color);
  $("#waterPicker").value = color;
}

WATER_COLORS.forEach((c) => {
  const b = document.createElement("button");
  b.style.background = c;
  b.title = c;
  b.addEventListener("click", () => setWater(c));
  $("#swatches").appendChild(b);
});
$("#waterPicker").addEventListener("input", (e) => setWater(e.target.value));


function applyTransform(el) {
  el.style.transform = `scale(${el.dataset.scale}) scaleX(${el.dataset.flip})`;
}

function addItem(kind, idx, saved) {
  const entry = LISTS[kind][idx];
  const el = document.createElement("div");
  el.className = "item " + kind;
  el.dataset.kind = kind;
  el.dataset.idx = idx;
  el.dataset.scale = saved ? saved.scale : 1;
  el.dataset.flip = saved ? saved.flip : 1;
  el.dataset.vx = 0.6 + Math.random() * 0.8;
  el.dataset.phase = Math.random() * 6;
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

  let offX, offY;
  el.addEventListener("pointerdown", (e) => {
    const r = board.getBoundingClientRect();
    offX = e.clientX - r.left - el.offsetLeft;
    offY = e.clientY - r.top - el.offsetTop;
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
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);


  el.addEventListener("wheel", (e) => {
    e.preventDefault();
    const s = Math.min(3, Math.max(0.3, +el.dataset.scale + (e.deltaY < 0 ? 0.1 : -0.1)));
    el.dataset.scale = s.toFixed(2);
    applyTransform(el);
  }, { passive: false });


  el.addEventListener("dblclick", () => flip(el));
}

function flip(el) {
  el.dataset.flip = -el.dataset.flip;
  el.dataset.vx = -el.dataset.vx;
  applyTransform(el);
}

function swim(t) {
  if (swimming) {
    const W = board.clientWidth;
    document.querySelectorAll(".fish:not(.dragging)").forEach((f) => {
      const vx = +f.dataset.vx;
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
  e.target.textContent = swimming ? "⏸ Zaustavi plivanje" : "▶ Pokreni plivanje";
});


setInterval(() => {
  const b = document.createElement("span");
  const size = 6 + Math.random() * 14;
  b.className = "bubble";
  b.style.width = b.style.height = size + "px";
  b.style.left = Math.random() * 95 + "%";
  board.appendChild(b);
  b.addEventListener("animationend", () => b.remove());
}, 900);


$("#saveBtn").addEventListener("click", () => {
  const items = [...board.querySelectorAll(".item")].map((el) => ({
    kind: el.dataset.kind, idx: +el.dataset.idx,
    left: el.style.left, top: el.style.top,
    scale: el.dataset.scale, flip: el.dataset.flip
  }));
  localStorage.setItem("akvarijum", JSON.stringify({ state, items }));
  alert("Akvarijum je snimljen!");
});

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
  const subject = encodeURIComponent("Moj akvarijum");
  const body = encodeURIComponent("Pogledaj moj akvarijum! (Priloži sliku koju si snimio/la kao PNG.)");
  window.location.href = `mailto:${mailInput.value}?subject=${subject}&body=${body}`;
  modal.hidden = true;
});

setWater(WATER_COLORS[0]);
setSand(0);
if (!loadAquarium()) {
  addItem("fish", 0); addItem("fish", 1); addItem("decor", 0); addItem("decor", 1);
}
