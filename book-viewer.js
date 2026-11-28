// A big viewer for a book: on a work's own screen a click on the book opens it (book-pages.js).
// The open pages on the whole screen (the whole picture), thin arrows on the sides
// (the book is in Hebrew: ‹ on the left = the next pages, › on the right = the pages before; the arrow keys too),
// "12 / 29" under it (or "Cover"), and a strip of small pictures of all the pages: a click on one goes there.
// × (or Esc, or a click on the empty space) closes it, back to the work's screen.

{
  const line = (path) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="1.25"/></svg>`;

  const viewer = document.createElement("div");
  viewer.className = "lightbox book-viewer";
  viewer.setAttribute("role", "dialog");
  viewer.hidden = true;
  viewer.innerHTML = `
    <img class="lightbox-photo book-viewer-pages" alt="">
    <button class="lightbox-prev" type="button" aria-label="Next pages">${line("M15 4 7 12l8 8")}</button>
    <button class="lightbox-next" type="button" aria-label="Pages before">${line("m9 4 8 8-8 8")}</button>
    <button class="lightbox-close" type="button" aria-label="Close">${line("m5 5 14 14M19 5 5 19")}</button>
    <p class="lightbox-count book-viewer-count"></p>
    <div class="book-viewer-strip"></div>`;
  document.body.appendChild(viewer);

  const bigPages = viewer.querySelector(".book-viewer-pages");
  const count = viewer.querySelector(".book-viewer-count");
  const strip = viewer.querySelector(".book-viewer-strip");
  let book = null;
  let page = 0;
  let pageCount = 0;

  const fileOf = (number) => book.dataset.files + String(number).padStart(2, "0") + ".webp";

  // The words under the pages: "Cover", "Back cover", or which picture of the book it is ("12 / 29")
  const describe = (number) => {
    if (number === 0) return "Cover";
    if (book.hasAttribute("data-back-cover") && number === pageCount - 1) return "Back cover";
    return (number + 1) + " / " + pageCount;
  };

  const show = (number) => {
    page = (number + pageCount) % pageCount;
    bigPages.src = fileOf(page);
    bigPages.alt = book.dataset.name + ", " + describe(page);
    count.textContent = describe(page);
    strip.querySelectorAll("button").forEach((thumb, i) => thumb.classList.toggle("is-current", i === page));
    const current = strip.children[page];
    if (current) current.scrollIntoView({ block: "nearest", inline: "center" });
  };

  // Opened by book-pages.js, with the book and the page it shows now
  document.addEventListener("open-book-viewer", (event) => {
    book = event.detail.book;
    pageCount = Number(book.dataset.pages);
    strip.replaceChildren();
    for (let i = 0; i < pageCount; i++) {
      const thumb = document.createElement("button");
      thumb.type = "button";
      thumb.setAttribute("aria-label", describe(i));
      thumb.innerHTML = `<img src="${fileOf(i)}" alt="" loading="lazy">`;
      thumb.addEventListener("click", () => show(i));
      strip.appendChild(thumb);
    }
    viewer.setAttribute("aria-label", book.dataset.name);
    viewer.hidden = false;
    show(event.detail.page);
    viewer.querySelector(".lightbox-close").focus();
  });

  const close = () => {
    viewer.hidden = true;
    const screen = document.querySelector(".project-panel:not([hidden])");
    if (screen) screen.focus();
  };

  viewer.querySelector(".lightbox-prev").addEventListener("click", () => show(page + 1));
  viewer.querySelector(".lightbox-next").addEventListener("click", () => show(page - 1));
  viewer.querySelector(".lightbox-close").addEventListener("click", close);
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) close();
  });

  // The keyboard, before the work's screen hears it: ← → turn the pages (Hebrew), Esc closes
  document.addEventListener("keydown", (event) => {
    if (viewer.hidden) return;
    if (event.key === "ArrowLeft") show(page + 1);
    else if (event.key === "ArrowRight") show(page - 1);
    else if (event.key === "Escape") close();
    else return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
}
