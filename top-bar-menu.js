// The menu on the project pages (Branding, Photography, Graphics): open all the time,
// "Index" and under it the three categories, the page you are on in red.
// "Index" leads to the index page.
// A small arrow next to "Index" closes the menu (only "Index" stays) and opens it again.
// The choice is kept while moving between the pages (sessionStorage = until the browser tab closes).
// At the end of the page: "Next: Graphics ›", a link to the next category (after Graphics, Branding).

{
  const menu = document.querySelector(".top-bar-left");
  const pages = [["Branding", "branding.html"], ["Photography", "photography.html"], ["Graphics", "graphics.html"]];
  const here = pages.findIndex(([name]) => name === menu.querySelector(".is-current").textContent);
  const [name, href] = pages[(here + 1) % pages.length];

  const next = document.createElement("p");
  next.className = "next-category";
  next.innerHTML = `<a class="page-link" href="${href}">Next: ${name} <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="m9 4 8 8-8 8" fill="none" stroke="currentColor" stroke-width="1.25"/></svg></a>`;
  document.querySelector("main").after(next);

  // The arrow next to "Index": "Index" and the arrow go together in one line (a span),
  // the arrow sits just after the word, so "Index" stays in the middle of the menu
  const indexLink = menu.querySelector("a");
  const indexLine = document.createElement("span");
  indexLine.className = "menu-index-line";
  indexLink.before(indexLine);
  indexLine.appendChild(indexLink);

  const fold = document.createElement("button");
  fold.type = "button";
  fold.className = "menu-fold";
  indexLine.appendChild(fold);

  // Open: the arrow points up (= close). Closed: it points down (= open)
  const show = (closed) => {
    menu.classList.toggle("is-folded", closed);
    fold.setAttribute("aria-expanded", String(!closed));
    fold.setAttribute("aria-label", closed ? "Open the menu" : "Close the menu");
    fold.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${closed ? "m5 9 7 7 7-7" : "m5 15 7-7 7 7"}" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;
  };
  show(sessionStorage.getItem("menu-closed") === "yes");

  fold.addEventListener("click", () => {
    const closed = !menu.classList.contains("is-folded");
    show(closed);
    sessionStorage.setItem("menu-closed", closed ? "yes" : "no");
  });
}
