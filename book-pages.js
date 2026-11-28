// The books on the graphics page: 1+1= and the On The Line - Soccer notebook
// (on the page, and their copies on the works' own screens, see works-screens.js).
// Both are in Hebrew, so they open from right to left. Each one turns its pages by itself, one every second.
// - On the page: no controls, a click on the book opens its screen (works-screens.js).
// - On its own screen: arrows on its sides (‹ on the left = the next pages, › on the right = the pages before),
//   ❚❚ / ▷ under it to stop / start the turning, and a click on the book opens it big (book-viewer.js).
// The keyboard works too: the left arrow = next, the right arrow = back (after Tab to the book).
//
// Every picture of a book is an image, 00 is the cover. Each book says in graphics.html:
//   data-files = the start of the file names (e.g. "images/one-plus-one-page-" -> ...-page-05.webp)
//   data-pages = how many pictures it has (the cover included)
//   data-name  = its name (for the text that describes the picture, "alt")
//   data-back-cover (optional) = its last picture is the back cover

{
  const turnEvery = 1000; // turning by itself: one page every 1000ms (1 second)
  const wantsStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  for (const book of document.querySelectorAll(".book")) {
    const picture = book.querySelector("img");
    const pageCount = Number(book.dataset.pages);
    const name = book.dataset.name;
    const hasBackCover = book.hasAttribute("data-back-cover");
    let page = 0;     // 0 = the cover
    let timer = null; // the timer that turns the pages by itself (null = stopped)

    // The file of a page, e.g. 5 -> images/one-plus-one-page-05.webp
    const fileOf = (number) => book.dataset.files + String(number).padStart(2, "0") + ".webp";

    const showPage = (number) => {
      // After the last pages comes the cover again (and before the cover, the last pages)
      page = (number + pageCount) % pageCount;
      picture.src = fileOf(page);
      if (page === 0) {
        picture.alt = name + ", the cover";
      } else if (hasBackCover && page === pageCount - 1) {
        picture.alt = name + ", the back cover";
      } else {
        picture.alt = name + ", pages " + page + " of " + (pageCount - 1);
      }
    };

    // Load all the pages already, so every page shows right away
    for (let number = 1; number < pageCount; number++) {
      new Image().src = fileOf(number);
    }

    // Turning by itself. Not for people who asked their computer for less motion
    if (!wantsStill) {
      timer = setInterval(() => showPage(page + 1), turnEvery);
    }

    const inScreen = book.closest(".project-panel") !== null; // on a work's own screen (not on the page)

    // The arrows (or a key) stop the turning by itself (updatePlayButton then shows ▷, see below)
    let updatePlayButton = () => {};
    const stopTurningByItself = () => {
      clearInterval(timer);
      timer = null;
      updatePlayButton();
    };

    // A book on the page (inside a work that opens its own screen): no controls, a click on it opens
    // the screen (works-screens.js), so here it only turns its pages by itself
    if (!inScreen) continue;

    // On the book's own screen:
    //   - arrows on its sides: ‹ on the left = the next pages, › on the right = the pages before
    //     (they stop the turning by itself, like a hand turning the pages)
    //   - ❚❚ / ▷ under it: stops / starts the turning by itself
    //   - a click on the book opens it big (book-viewer.js)
    // The buttons are inside the book, so a click on them must not reach the book (stopPropagation)
    const line = (path, filled) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${path}" ${filled ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.25"'}/></svg>`;
    const makeButton = (className, label, onClick) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "book-control " + className;
      button.setAttribute("aria-label", label);
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        onClick();
      });
      book.appendChild(button);
      return button;
    };
    makeButton("book-forward", "Next pages", () => {
      stopTurningByItself();
      showPage(page + 1);
    }).innerHTML = line("M15 4 7 12l8 8");
    makeButton("book-backward", "Pages before", () => {
      stopTurningByItself();
      showPage(page - 1);
    }).innerHTML = line("m9 4 8 8-8 8");

    const toggle = makeButton("book-toggle", "", () => {
      if (timer) {
        stopTurningByItself();
      } else {
        showPage(page + 1);
        timer = setInterval(() => showPage(page + 1), turnEvery);
        updatePlayButton();
      }
    });
    // ❚❚ while it turns by itself, ▷ while it stopped
    updatePlayButton = () => {
      const playing = timer !== null;
      toggle.setAttribute("aria-label", playing ? "Stop turning the pages" : "Turn the pages by itself");
      toggle.innerHTML = playing ? line("M9 6v12M15 6v12") : line("M7 4v16l13-8z", true);
    };
    updatePlayButton();

    book.addEventListener("click", () => {
      document.dispatchEvent(new CustomEvent("open-book-viewer", { detail: { book, page } }));
    });

    book.addEventListener("keydown", (event) => {
      // (the arrow keys turn the book's pages, so they don't also scroll its screen: stopPropagation)
      if (event.key === "ArrowLeft" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
        stopTurningByItself();
        showPage(page + 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        event.stopPropagation();
        stopTurningByItself();
        showPage(page - 1);
      }
    });
  }
}
