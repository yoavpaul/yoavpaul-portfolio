// The merchandise of the Cinema South Festival (branding page, its project screen) as a small gallery:
// one big photo, and the small photos in two columns next to it. A click on a small one shows it big.
// Each photo keeps its crop (like in Figma), small and big. Under the mouse a small photo shows its
// description next to the mouse (photo-lightbox.js). The merchandise = the photos from the vest to the key chains.

{
  const panel = document.getElementById("sff-panel");
  if (panel) {
    const stage = panel.querySelector(".project-panel-stage");
    const children = [...stage.children];
    const first = children.findIndex((el) => el.textContent.trim() === "Vest");
    const parts = children.slice(first); // the labels and the photos, in their order
    const photos = parts.filter((el) => el.classList.contains("panel-item"));
    for (const label of parts.filter((el) => el.classList.contains("panel-label"))) label.hidden = true;

    const startX = parseFloat(photos[0].style.getPropertyValue("--x"));
    const GAP = 55;            // like the spaces between the other works of the project (Figma pixels)
    const BIG_H = 860, BIG_W = 688;
    const TOP = (1069 - BIG_H) / 2;
    const SMALL_H = 150;       // the small photos' height
    const shapeOf = (el) => parseFloat(el.dataset.w) / parseFloat(el.dataset.h);

    // The big photo: a place 688 x 860, and in it a frame in the photo's shape (as big as it fits)
    const big = document.createElement("div");
    big.className = "panel-item merch-big";
    big.style.cssText = `--x: ${startX}; --y: ${TOP}; --w: ${BIG_W}; --h: ${BIG_H};`;
    const frame = document.createElement("div");
    frame.className = "merch-frame";
    big.appendChild(frame);
    const caption = document.createElement("p");
    caption.className = "panel-text panel-label is-left";
    caption.style.cssText = `--x: ${startX}; --y: ${TOP - 48}; --w: 400;`;
    stage.append(big, caption);

    const show = (photo) => {
      const shape = shapeOf(photo);
      // as big as it fits in 688 x 860, in its shape
      const h = Math.min(BIG_H, BIG_W / shape);
      frame.style.width = `calc(${h * shape} * var(--s))`;
      frame.style.height = `calc(${h} * var(--s))`;
      const img = photo.querySelector("img").cloneNode(true); // with its crop (class and --img-…)
      img.removeAttribute("loading");
      frame.replaceChildren(img);
      caption.textContent = img.alt;
      photos.forEach((p) => p.classList.toggle("is-chosen", p === photo));
    };

    // The small photos: two columns next to the big one, each in its own shape, all as high as each other
    const colX = startX + BIG_W + GAP;
    const COL_W = 130;
    photos.forEach((photo, i) => {
      photo.dataset.w = photo.style.getPropertyValue("--w");
      photo.dataset.h = photo.style.getPropertyValue("--h");
      const col = i % 2, row = Math.floor(i / 2);
      const w = SMALL_H * shapeOf(photo);
      photo.style.setProperty("--x", colX + col * (COL_W + 20) + (COL_W - w) / 2);
      photo.style.setProperty("--y", TOP + row * (SMALL_H + 27.5));
      photo.style.setProperty("--w", w);
      photo.style.setProperty("--h", SMALL_H);
      photo.classList.add("merch-thumb");
      photo.addEventListener("click", (event) => {
        event.stopPropagation(); // (here a click shows it big in place, not in the big gallery)
        show(photo);
      }, true);
    });
    show(photos[0]);
    stage.style.setProperty("--width", colX + 2 * COL_W + 20 + 80);
  }
}
