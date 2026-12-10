"use strict";

const photos = fotografias;
const featured = photos.filter(photo => Number.isInteger(photo.portada) && photo.portada > 0)
  .sort((a, b) => a.portada - b.portada);
if (!featured.length && photos.length) featured.push(photos[0]);
const element = id => document.getElementById(id);
const imagePath = photo => "fotos/" + photo.archivo;
const formatIndex = index => String(index + 1).padStart(2, "0");
const wrapIndex = (index, length) => (index + length) % length;
const viewer = element("viewer");
const gallery = element("gallery");
const filters = document.querySelectorAll("[data-filter]");
let featuredIndex = 0;
let visiblePhotos = photos;
let viewerSet = [];
let viewerIndex = 0;
let returnFocus;

function updateImage(image, photo) {
  image.src = imagePath(photo);
  image.alt = photo.alt;
}

function moveFeatured(step) {
  featuredIndex = wrapIndex(featuredIndex + step, featured.length);
  const photo = featured[featuredIndex];
  updateImage(element("featured-img"), photo);
  element("featured-name").textContent = photo.titulo;
  element("featured-category").textContent = photo.categoria;
  element("featured-counter").textContent = formatIndex(featuredIndex) + " / " + formatIndex(featured.length - 1);
  element("frame").textContent = formatIndex(featuredIndex) + " A";
}

function renderGallery(category) {
  visiblePhotos = category === "Todo" ? photos : photos.filter(photo => photo.categoria === category);
  const fragment = document.createDocumentFragment();
  visiblePhotos.forEach((photo, index) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    tile.setAttribute("aria-label", "Ampliar " + photo.titulo + ", " + photo.categoria);
    const frame = document.createElement("span");
    frame.className = "tile-image";
    const image = new Image();
    image.loading = "lazy";
    updateImage(image, photo);
    frame.append(image);
    const caption = document.createElement("span");
    caption.className = "tile-text";
    const title = document.createElement("span");
    title.className = "tile-title";
    title.textContent = photo.titulo;
    const group = document.createElement("span");
    group.className = "tile-category";
    group.textContent = photo.categoria;
    caption.append(title, group);
    tile.append(frame, caption);
    tile.addEventListener("click", () => openViewer(visiblePhotos, index, tile));
    fragment.append(tile);
  });
  gallery.replaceChildren(fragment);
  for (const button of filters) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === category));
  }
  element("filter-status").textContent = visiblePhotos.length + (visiblePhotos.length === 1 ? " fotografía" : " fotografías") + " en la selección " + category;
}

function moveViewer(step) {
  viewerIndex = wrapIndex(viewerIndex + step, viewerSet.length);
  const photo = viewerSet[viewerIndex];
  updateImage(element("view-img"), photo);
  element("view-title").textContent = photo.titulo;
  element("view-meta").textContent = formatIndex(viewerIndex) + " / " + formatIndex(viewerSet.length - 1) + " · " + photo.categoria;
  const credit = [photo.artista, photo.lugar, photo.fecha].filter(Boolean).join(" · ");
  const details = element("view-details");
  details.textContent = [credit, photo.descripcion].filter(Boolean).join("\n");
  details.hidden = !details.textContent;
  for (const id of ["prev-view", "next-view"]) element(id).disabled = viewerSet.length === 1;
}
function openViewer(set, index, trigger) {
  viewerSet = set;
  viewerIndex = index;
  returnFocus = trigger;
  moveViewer(0);
  viewer.showModal();
  element("close-view").focus();
}

for (const button of filters) button.addEventListener("click", () => renderGallery(button.dataset.filter));
element("open-feature").addEventListener("click", event => openViewer(featured, featuredIndex, event.currentTarget));
element("prev-feature").addEventListener("click", () => moveFeatured(-1));
element("next-feature").addEventListener("click", () => moveFeatured(1));
element("prev-view").addEventListener("click", () => moveViewer(-1));
element("next-view").addEventListener("click", () => moveViewer(1));
element("close-view").addEventListener("click", () => viewer.close());
viewer.addEventListener("close", () => returnFocus?.focus({preventScroll:true}));
viewer.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    moveViewer(event.key === "ArrowLeft" ? -1 : 1);
  }
});
let touchStart = null;
const stage = viewer.querySelector(".view-stage");
stage.addEventListener("touchstart", event => {
  touchStart = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
stage.addEventListener("touchend", event => {
  if (!touchStart || event.touches.length) return;
  const dx = event.changedTouches[0].clientX - touchStart.clientX;
  const dy = event.changedTouches[0].clientY - touchStart.clientY;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) moveViewer(dx < 0 ? 1 : -1);
  touchStart = null;
}, {passive:true});
stage.addEventListener("touchcancel", () => { touchStart = null; });
const themeToggle = element("theme-toggle");
function applyTheme(dark) {
  document.documentElement.dataset.tema = dark ? "oscuro" : "claro";
  themeToggle.setAttribute("aria-pressed", String(dark));
  themeToggle.title = dark ? "Activar modo claro" : "Activar modo oscuro";
  document.querySelector('meta[name="theme-color"]').content = dark ? "#151614" : "#f6f5f0";
}
applyTheme(document.documentElement.dataset.tema === "oscuro");
themeToggle.addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.tema !== "oscuro");
  try {
    localStorage.setItem("foto-es-cultura.tema", document.documentElement.dataset.tema);
  } catch { /* La elección se conserva durante esta visita. */ }
});
if (featured.length) {
  moveFeatured(0);
  for (const id of ["prev-feature", "next-feature"]) element(id).disabled = featured.length === 1;
} else {
  document.querySelector(".feature").hidden = true;
}
renderGallery("Todo");
