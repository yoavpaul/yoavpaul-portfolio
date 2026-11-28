// Photography, branding and graphics pages: on a work's own screen, a tag next to the mouse over a photo (or a logo)
// says what is in it (its description, alt), and a click on it opens it big, on the whole screen,
// with the description under it
// (the whole photo, not cut). Inside the big gallery:
//   - ‹ › on the sides (or the arrow keys ← →) go to the photo before / after in the same work
//     (after the last one comes the first),
//   - "3 / 10" at the bottom says which photo it is,
//   - × (or Esc, or a click on the empty space around the photo) closes it, back to the work's screen.
// The photos come from the work's screen (photography: works-screens.js makes it; branding: in the page).
// Videos are not in the gallery.

{
  // The photos on a work's screen: photography (.photo-panel-photo) and branding (.panel-item)
  // (not the big photo of the festival's merchandise gallery: it is already big, merch-gallery.js)
  // (".photo-panel-photo > img": not the books, a click on a book opens its own viewer, book-viewer.js)
  const PHOTOS = ".photo-panel-photo > img, .panel-item:not(.merch-big) img";
  const PHOTOS_ON_A_SCREEN = ".project-panel .photo-panel-photo > img, .project-panel .panel-item:not(.merch-big) img";

  const line = (path) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="1.25"/></svg>`;

  // The gallery: made once, and filled with the photos of the work that was clicked
  const gallery = document.createElement("div");
  gallery.className = "lightbox";
  gallery.setAttribute("role", "dialog");
  gallery.setAttribute("aria-label", "Photo");
  gallery.hidden = true;
  gallery.innerHTML = `
    <div class="lightbox-frame"><img class="lightbox-photo" alt=""></div>
    <button class="lightbox-prev" type="button" aria-label="Photo before">${line("M15 4 7 12l8 8")}</button>
    <button class="lightbox-next" type="button" aria-label="Photo after">${line("m9 4 8 8-8 8")}</button>
    <button class="lightbox-close" type="button" aria-label="Close">${line("m5 5 14 14M19 5 5 19")}</button>
    <p class="lightbox-caption"></p>
    <p class="lightbox-count"></p>`;
  document.body.appendChild(gallery);

  const frame = gallery.querySelector(".lightbox-frame");
  const bigPhoto = gallery.querySelector(".lightbox-photo");
  const count = gallery.querySelector(".lightbox-count");
  const caption = gallery.querySelector(".lightbox-caption");

  // What is in a photo: its description (alt), without the work's name before ":"
  // ("Megi Solar: holding two tree trunks" -> "Holding two tree trunks")
  // On the photography page only real names show (data-title, like "The Mother"), not what is in the photo
  const onlyTitles = document.body.classList.contains("photography-page");
  const describe = (img) => {
    if (onlyTitles) return img.dataset.title || "";
    const text = img.alt.includes(": ") ? img.alt.slice(img.alt.indexOf(": ") + 2) : img.alt;
    return text.charAt(0).toUpperCase() + text.slice(1);
  };
  let photos = []; // the photos of the work (their <img> on the work's screen)
  let index = 0;   // which one shows now

  const show = (number) => {
    index = (number + photos.length) % photos.length;
    const photo = photos[index];
    // The full photo (not the small copy). A photo can have its own file for the big view (data-big),
    // like the festival logo: white on the black project screen, black here on the white
    bigPhoto.src = photo.dataset.big || photo.getAttribute("src");
    bigPhoto.alt = photo.alt;
    // A photo that shows only part of its file (like Dissociative self: the file has white around it)
    // is cut the same way here, so it is big, not lost in the white
    const isCropped = photo.classList.contains("is-cropped") && !photo.dataset.big;
    frame.classList.toggle("is-cropped", isCropped);
    if (isCropped) {
      const box = photo.parentElement.getBoundingClientRect();
      frame.style.setProperty("--ratio", box.width / box.height);
      for (const name of ["--img-top", "--img-left", "--img-width", "--img-height"]) {
        bigPhoto.style.setProperty(name, photo.style.getPropertyValue(name));
      }
    }
    count.textContent = (index + 1) + " / " + photos.length;
    caption.textContent = describe(photo);
  };

  const open = (screen, photo) => {
    photos = [...screen.querySelectorAll(PHOTOS)];
    show(photos.indexOf(photo));
    gallery.hidden = false;
    gallery.querySelector(".lightbox-close").focus();
  };

  const close = () => {
    gallery.hidden = true;
    const screen = document.querySelector(".project-panel:not([hidden])");
    if (screen) screen.focus(); // back to the work's screen
  };

  // Over a photo on a work's screen, a tag "View" shows next to the mouse
  // (like "Open the project" on the page; the same look as the tag on the home page)
  const tag = document.createElement("p");
  tag.className = "carousel-tag";
  tag.setAttribute("aria-hidden", "true");
  tag.textContent = "View";
  document.body.appendChild(tag);
  tag.style.zIndex = 12; // above the big gallery too
  // What the tag says over something: a photo on a work's screen or in a big gallery says what is in it
  // ("Reflective hat, worn"), a book on its screen says "View" (a click opens it big)
  const tagText = (target) => {
    if (target.closest(".lightbox")) {
      const photo = target.closest(".lightbox-photo");
      return photo ? describe(photo) : "";
    }
    if (target.closest(".project-panel .photo-panel-photo .book")) return "View";
    const photo = target.closest(PHOTOS_ON_A_SCREEN);
    return photo ? describe(photo) || "View" : "";
  };
  document.addEventListener("pointermove", (event) => {
    const text = event.pointerType === "mouse" ? tagText(event.target) : "";
    const overPhoto = text !== "";
    tag.classList.toggle("is-shown", overPhoto);
    if (overPhoto) tag.textContent = text;
    if (overPhoto) {
      // Next to the mouse, on its right; near the right edge of the screen, on its left (so it isn't cut)
      const roomOnRight = event.clientX + 14 + tag.offsetWidth < window.innerWidth - 8;
      const x = roomOnRight ? event.clientX + 14 : event.clientX - 14 - tag.offsetWidth;
      tag.style.transform = `translate(${x}px, ${event.clientY + 22}px)`;
    }
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".lightbox")) tag.classList.remove("is-shown");
  });

  // A click on a photo on a work's screen opens it big
  document.addEventListener("click", (event) => {
    const photo = event.target.closest(PHOTOS_ON_A_SCREEN);
    if (photo) open(photo.closest(".project-panel"), photo);
  });

  gallery.querySelector(".lightbox-prev").addEventListener("click", () => show(index - 1));
  gallery.querySelector(".lightbox-next").addEventListener("click", () => show(index + 1));
  gallery.querySelector(".lightbox-close").addEventListener("click", close);
  // A click on the empty space around the photo closes it too
  gallery.addEventListener("click", (event) => {
    if (event.target === gallery) close();
  });

  // The keyboard, before the work's screen hears it ("true" = first): ← → and Esc are for the gallery
  document.addEventListener("keydown", (event) => {
    if (gallery.hidden) return;
    if (event.key === "ArrowLeft") show(index - 1);
    else if (event.key === "ArrowRight") show(index + 1);
    else if (event.key === "Escape") close();
    else return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
}
