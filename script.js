function setupPortfolio() {
  const select = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const menu = select(".menu-toggle");
  const nav = select(".nav");
  function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    menu.textContent = open ? "Close" : "Menu";
  }
  menu.onclick = () => setMenu(!nav.classList.contains("is-open"));
  nav.onclick = () => setMenu(false);
  document.onclick = e => { if (!e.target.closest(".topbar")) setMenu(false); };
  document.onkeydown = e => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      menu.focus();
    }
  };
  for (const link of all(".nav-link")) {
    const href = link.getAttribute("href");
    const current = (select(".project-lead") && href.endsWith("#projects"))
      || (document.body.matches(".course") && href.endsWith("#coursework"))
      || (document.body.matches(".photography") && href.endsWith("photography.html"))
      || (document.body.matches(".resume") && href.endsWith("resume.html"));
    if (current) {
      link.setAttribute("aria-current", "location");
      link.classList.add("is-current");
    }
  }
  for (const button of all("[data-copy-email]")) {
    const email = button.dataset.copyEmail;
    button.setAttribute("aria-live", "polite");
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(email);
        button.textContent = "Email copied";
        setTimeout(() => button.textContent = email, 1900);
      } catch {
        window.prompt("Copy email address", email);
      }
    };
  }
  for (const tab of all(".doc-button")) {
    tab.setAttribute("aria-pressed", String(tab.classList.contains("is-active")));
    tab.onclick = () => {
      for (const other of all(".doc-button")) {
        other.classList.toggle("is-active", other === tab);
        other.setAttribute("aria-pressed", String(other === tab));
      }
      const frame = select(".doc-frame");
      frame.src = tab.dataset.docTarget;
      frame.title = tab.dataset.docLabel;
      select(".doc-frame-label").textContent = frame.title;
      select(".open-doc").href = tab.dataset.docTarget;
    };
  }

  // Project and gallery viewers share loading, keyboard and focus behavior.
  const gallery = select(".photo-lightbox");
  const modal = gallery || select(".image-lightbox");
  const items = all(gallery ? "[data-photo-open]" : "[data-image-open]");
  if (!modal || !items.length) return;
  const image = modal.querySelector("img");
  const close = modal.querySelector("button");
  let current = 0, token = 0, origin;
  function show(index) {
    current = (index + items.length) % items.length;
    const tile = items[current];
    const src = tile.querySelector("img") || tile;
    const request = ++token;
    image.src = src.src;
    image.alt = src.alt;
    if (gallery) {
      for (const k of ["camera","lens","date"]) {
        select(".photo-lightbox-" + k).textContent = tile.dataset[k];
      }
      for (const field of all("[data-lightbox]")) {
        field.textContent = tile.dataset[field.dataset.lightbox] || "—";
      }
      select(".photo-controls span").textContent = (current + 1) + " / " + items.length;
      select(".load-state").textContent = "";
    }
    if (!modal.open) {
      origin = tile;
      modal.showModal();
    }
    const full = new Image();
    full.onload = () => { if (request === token) image.src = full.src; };
    full.onerror = () => {
      if (request === token && gallery) select(".load-state").textContent = "Full image unavailable. Showing preview.";
    };
    full.src = tile.dataset.full;
  }
  items.forEach((tile, i) => {
    tile.onclick = () => show(i);
    if (tile.tagName === "IMG") tile.onkeydown = event => {
      if (["Enter", " "].includes(event.key)) {
        event.preventDefault();
        show(i);
      }
    };
  });
  close.onclick = () => modal.close();
  modal.onclose = () => {
    ++token;
    image.removeAttribute("src");
    origin?.focus({preventScroll:true});
  };
  modal.onclick = e => {
    if (e.target === modal || e.target.matches(".photo-lightbox-layout")) modal.close();
  };
  if (gallery) {
    select("[data-prev]").onclick = () => show(current - 1);
    select("[data-next]").onclick = () => show(current + 1);
    modal.onkeydown = e => {
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    };
    let start;
    image.ontouchstart = e => { start = e.touches.length === 1 ? e.touches[0] : null; };
    image.ontouchend = e => {
      if (!start || e.touches.length || window.visualViewport?.scale > 1) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) show(current + (dx > 0 ? -1 : 1));
      start = null;
    };
  }
}
setupPortfolio();
