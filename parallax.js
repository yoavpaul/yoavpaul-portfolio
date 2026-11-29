// Parallax on the category pages (branding, photography, graphics): while the page scrolls, each work moves a little up or down with its frame (up to 24 Figma pixels),
// so nothing of the picture is cut. The name under each work moves with it.
// Only on computers (a mouse, a wide screen), and not for people who asked for less motion.

{
  const DISTANCE = 24; // how far a work can move (Figma pixels), up or down
  const canMove = window.matchMedia("(hover: hover) and (min-width: 701px)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const works = [...document.querySelectorAll(".figma-column > .photo-overlay, .figma-column > .photo-box")];

  if (canMove && works.length > 0) {
    const px = Math.min(1, document.documentElement.clientWidth / 1440); // one Figma pixel
    const update = () => {
      const middle = window.innerHeight / 2;
      for (const work of works) {
        const box = work.getBoundingClientRect();
        if (box.bottom < -100 || box.top > window.innerHeight + 100) continue; // far from the screen
        // -1 when the work is high on the screen, 1 when it is low: it moves the other way, gently
        const place = Math.max(-1, Math.min(1, (box.top + box.height / 2 - middle) / window.innerHeight));
        const move = `0 ${(-place * DISTANCE * px).toFixed(1)}px`;
        work.style.translate = move;
        // Its name (right under it) moves with it, so the work never covers it
        const name = work.nextElementSibling;
        if (name && name.classList.contains("photo-caption")) name.style.translate = move;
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
