// Parallax on the category pages (branding, photography, graphics): while the page scrolls,
// the pictures move a little inside their frames, slower than the page (5% of their height).
// The frames stay exactly where they are (Figma); only the picture inside moves.
// Not the books (book-pages.js): their pictures have empty edges that would be cut.
// Only on computers (a mouse, a wide screen), and not for people who asked for less motion.

{
  const STRENGTH = 0.05; // how far a picture moves: 5% of its frame's height
  const canMove = window.matchMedia("(hover: hover) and (min-width: 701px)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The works on the page: a row of photos, or one picture (branding)
  const works = [...document.querySelectorAll(".figma-column > .photo-overlay, .figma-column > .photo-box:not(.book)")];

  if (canMove && works.length > 0) {
    document.documentElement.classList.add("parallax-on");
    // The picture is a little bigger than its frame (10%), so it never shows an empty edge while it moves
    document.documentElement.style.setProperty("--parallax-scale", 1 + STRENGTH * 2);

    const update = () => {
      const middle = window.innerHeight / 2;
      for (const work of works) {
        const box = work.getBoundingClientRect();
        if (box.bottom < 0 || box.top > window.innerHeight) continue; // not on the screen
        // -1 when the work is high on the screen, 1 when it is low: the picture moves the other way
        const place = (box.top + box.height / 2 - middle) / window.innerHeight;
        work.style.setProperty("--parallax", (-place * STRENGTH * box.height).toFixed(1) + "px");
      }
    };
    let waiting = false;
    window.addEventListener("scroll", () => {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(() => {
        update();
        waiting = false;
      });
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }
}
