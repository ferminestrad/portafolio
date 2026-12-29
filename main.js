"use strict";

const byId = id => document.getElementById(id);
const twoDigits = number => String(number).padStart(2, "0");
const position = (index, total) => twoDigits(index + 1) + " / " + twoDigits(total);
const circular = (index, length) => (index + length) % length;

// Menú compartido. Sin JavaScript los tres enlaces quedan a la vista.
function setupMenu() {
  const root = document.documentElement;
  const menu = byId("menu");
  const toggle = byId("menu-toggle");
  const [label, close] = toggle.children;
  const background = document.querySelectorAll(".skip, main, .site-footer");
  const home = document.querySelector(".wordmark");
  const lastLink = menu.querySelector("a:last-child");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const iris = document.createElement("button");
  iris.type = "button";
  iris.className = "iris";
  for (let i = 0; i < 8; i++) {
    const blade = document.createElement("i");
    blade.style.setProperty("--blade", i);
    iris.append(blade);
  }
  menu.append(iris);
  function updateIris() {
    const paused = iris.classList.contains("paused");
    iris.disabled = reduced.matches;
    iris.setAttribute("aria-hidden", String(reduced.matches));
    iris.setAttribute("aria-label", paused ? "Reanudar animación del diafragma" : "Pausar animación del diafragma");
  }
  iris.addEventListener("click", event => {
    event.stopPropagation();
    iris.classList.toggle("paused");
    updateIris();
  });
  reduced.addEventListener("change", updateIris);
  updateIris();
  menu.inert = true;
  toggle.hidden = false;
  root.classList.add("menu-ready");

  function setOpen(open) {
    if (open) menu.scrollTop = 0;
    toggle.setAttribute("aria-expanded", String(open));
    label.setAttribute("aria-hidden", String(open));
    close.setAttribute("aria-hidden", String(!open));
    toggle.focus({ preventScroll: true });
    background.forEach(node => { node.inert = open; });
    menu.inert = !open;
    root.classList.toggle("menu-open", open);
  }

  toggle.addEventListener("click", () => setOpen(menu.inert));
  menu.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link) return setOpen(false);
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.hasAttribute("aria-current")) {
      event.preventDefault();
      setOpen(false);
    }
  });
  document.addEventListener("keydown", event => {
    if (menu.inert) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
    if (event.key !== "Tab") return;
    const last = iris.disabled ? lastLink : iris;
    if (event.shiftKey && document.activeElement === home) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      home.focus();
    }
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted && !menu.inert) setOpen(false);
  });
}

function showPhoto(image, photo, thumbnail = false) {
  image.alt = photo.alt || photo.titulo;
  const src = "fotos/" + (thumbnail && photo.vista ? photo.vista : photo.archivo);
  if (image.getAttribute("src") !== src) image.src = src;
  // Una miniatura ausente no debe dejar vacía la galería.
  image.onerror = thumbnail && photo.vista ? () => showPhoto(image, photo) : null;
}

// Un gesto horizontal cambia de foto. El desplazamiento vertical y el zoom siguen libres.
function enableSwipe(area, move) {
  let start;
  area.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });

  area.addEventListener("touchend", event => {
    if (!start || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    // Evita que el mismo gesto abra también el visor.
    if (event.cancelable) event.preventDefault();
    move(dx < 0 ? 1 : -1);
  }, { passive: false });

  area.addEventListener("touchcancel", () => { start = null; });
}

// La previsualización ya está en caché cuando pasa al centro. Se sustituye
// por la copia grande en cuanto está lista sin bloquear el siguiente clic.
function loadCover(image, photo) {
  const src = "fotos/" + (photo.web || photo.archivo);
  image.alt = photo.alt || photo.titulo;
  image.dataset.target = src;
  if (image.getAttribute("src") === src) return;
  if (!photo.vista) {
    image.src = src;
    return;
  }
  image.src = "fotos/" + photo.vista;
  const large = new Image();
  large.onload = () => {
    if (image.dataset.target === src) image.src = src;
  };
  large.src = src;
}

// Cada ventana conserva su encuadre. Las tres avanzan en la misma dirección.
function changeFrame(button, photo, step) {
  const image = button.querySelector("img");
  const side = button.classList.contains("side");
  const animate = step && image.naturalWidth && image.animate &&
    window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
  const old = animate ? image.cloneNode() : null;
  button.querySelector(".outgoing")?.remove();
  image.getAnimations?.().forEach(animation => animation.cancel());

  image.toggleAttribute("data-film-border", Boolean(photo.borde));
  image.toggleAttribute("data-headroom", Boolean(photo.aireSuperior));
  if (side) {
    showPhoto(image, photo, true);
    const direction = button.id === "preview-prev" ? "anterior" : "siguiente";
    button.setAttribute("aria-label", "Fotografía " + direction + ", " + photo.titulo);
  } else {
    loadCover(image, photo);
  }

  if (!old) return;
  old.removeAttribute("id");
  old.className = "outgoing";
  old.setAttribute("aria-hidden", "true");
  old.alt = "";
  image.after(old);
  const timing = { duration: 380, easing: "cubic-bezier(.24,.72,.21,1)" };
  const shift = value => "translateX(" + (value * 100) + "%)";
  image.animate({ transform: [shift(step), shift(0)] }, timing);
  const exit = old.animate({ transform: [shift(0), shift(-step)] }, timing);
  exit.onfinish = () => old.remove();
}

function enablePreview(button, move) {
  button.disabled = false;
  button.addEventListener("click", move);
}

function setupPhotos() {
  const viewer = byId("viewer");
  const feature = byId("open-feature");
  const gallery = byId("gallery");
  const previous = byId("preview-prev");
  const next = byId("preview-next");
  const featured = fotografias.filter(photo => photo.portada > 0)
    .sort((a, b) => a.portada - b.portada);
  if (!featured.length && fotografias.length) featured.push(fotografias[0]);

  let current = 0;
  let selection = [];
  let selected = 0;
  let trigger;

  function updateCover(step) {
    if (!featured.length) return;
    current = circular(current + step, featured.length);
    const photo = featured[current];
    // El módulo conecta ambos extremos del rollo, incluso al retroceder desde 0.
    const total = featured.length;
    changeFrame(previous, featured[circular(current - 1, total)], step);
    changeFrame(feature, photo, step);
    changeFrame(next, featured[circular(current + 1, total)], step);
    byId("featured-name").textContent = photo.titulo;
    byId("featured-category").textContent = photo.categoria;
    byId("featured-counter").textContent = position(current, featured.length);
    byId("announcement").textContent = " · " + photo.titulo + ", " + photo.categoria;
    feature.setAttribute("aria-label", "Ampliar " + photo.titulo + ". " + (photo.alt || photo.categoria));
    const label = document.querySelector(".photo-label");
    label.classList.toggle("long-name", photo.titulo.length > 11);
    if (step && label.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      label.animate({ opacity: [0, 1], transform: ["translateY(8px)", "none"] },
        { duration: 360, easing: "ease-out" });
    }
  }

  function updateViewer(step) {
    selected = circular(selected + step, selection.length);
    const photo = selection[selected];
    showPhoto(byId("view-img"), photo);
    byId("view-meta").textContent = photo.categoria;
    byId("view-counter").textContent = position(selected, selection.length);
    byId("view-title").textContent = photo.titulo;
    const credits = [photo.artista, photo.lugar, photo.fecha].filter(Boolean).join(" · ");
    const details = byId("view-details");
    details.textContent = [credits, photo.descripcion?.trim()].filter(Boolean).join("\n");
    details.hidden = !details.textContent;
  }

  function openViewer(photos, index, button) {
    selection = photos;
    selected = index;
    trigger = button;
    byId("prev-view").hidden = byId("next-view").hidden = selection.length < 2;
    updateViewer(0);
    viewer.showModal();
  }

  viewer.addEventListener("close", () => {
    if (trigger === feature) {
      current = selected;
      updateCover(0);
    }
    trigger?.focus({ preventScroll: true });
    byId("view-img").removeAttribute("src");
  });
  byId("close-view").addEventListener("click", () => viewer.close());
  byId("prev-view").addEventListener("click", () => updateViewer(-1));
  byId("next-view").addEventListener("click", () => updateViewer(1));
  enableSwipe(viewer.querySelector(".viewer-stage"), updateViewer);

  document.addEventListener("keydown", event => {
    if (!byId("menu").inert) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (!viewer.open && !feature) return;
    event.preventDefault();
    const step = event.key === "ArrowLeft" ? -1 : 1;
    if (viewer.open) updateViewer(step);
    else updateCover(step);
  });

  if (feature && featured.length) {
    updateCover(0);
    byId("reel-controls").hidden = featured.length < 2;
    if (featured.length > 1) {
      enablePreview(previous, () => updateCover(-1));
      enablePreview(next, () => updateCover(1));
    } else {
      previous.hidden = next.hidden = true;
      feature.style.gridColumn = "2";
    }
    byId("prev-feature").addEventListener("click", () => updateCover(-1));
    byId("next-feature").addEventListener("click", () => updateCover(1));
    feature.addEventListener("click", () => openViewer(featured, current, feature));
    enableSwipe(document.querySelector(".film"), updateCover);
  } else if (feature) {
    document.querySelector(".reel").hidden = true;
  }

  if (!gallery) return;
  const filters = document.querySelector(".filters");
  const buttons = filters.querySelectorAll("[data-filter]");

  const views = document.querySelector(".views");
  views.hidden = false;
  views.addEventListener("click", event => {
    const choice = event.target.closest("[data-layout]");
    if (!choice) return;
    gallery.classList.toggle("as-list", choice.dataset.layout === "list");
    for (const view of views.children) {
      view.setAttribute("aria-pressed", String(view === choice));
    }
  });

  function render(category) {
    const photos = category === "Todo" ? fotografias
      : fotografias.filter(photo => photo.categoria === category);
    const fragment = document.createDocumentFragment();

    photos.forEach((photo, index) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "tile";
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-label", "Ampliar " + photo.titulo + ". " + (photo.alt || photo.categoria));

      const image = new Image();
      image.loading = index < 3 ? "eager" : "lazy";
      image.decoding = "async";
      showPhoto(image, photo, true);
      const title = document.createElement("span");
      title.textContent = photo.titulo;
      const num = document.createElement("small");
      num.textContent = twoDigits(fotografias.indexOf(photo) + 1);
      const type = document.createElement("em");
      type.textContent = photo.categoria;
      button.append(image, num, title, type);
      button.addEventListener("click", () => openViewer(photos, index, button));
      item.append(button);
      fragment.append(item);
    });

    gallery.replaceChildren(fragment);
    buttons.forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.filter === category));
    });
    const count = photos.length === 1 ? "1 fotografía" : photos.length + " fotografías";
    byId("filter-status").textContent = count;
  }

  filters.hidden = false;
  buttons.forEach(button => button.addEventListener("click", () => render(button.dataset.filter)));
  render("Todo");
}

// Mantiene visible la dirección y permite copiarla con un clic o con el teclado.
function setupEmail() {
  const email = byId("email");
  const status = byId("copy-status");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy-email";
  button.title = "Copiar correo";
  button.setAttribute("aria-label", "Copiar correo " + email.textContent);
  email.before(button);
  button.append(email);
  let timer;

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      status.textContent = "Correo copiado";
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(email);
      status.textContent = "Correo seleccionado para copiar";
    }
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ""; }, 3000);
  });
}

setupMenu();
if (byId("viewer")) setupPhotos();
if (byId("email")) setupEmail();
