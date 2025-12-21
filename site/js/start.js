(() => {
  const track = document.getElementById("track");
  if (!track) return; // defensive guard
  const wrap = track.parentElement;
  const cards = Array.from(track.children);

  const isMobile = () => matchMedia("(max-width:767px)").matches;

  let current = 0;

  function center(i) {
    const card = cards[i];
    const axis = isMobile() ? "top" : "left";
    const size = isMobile() ? "clientHeight" : "clientWidth";
    const start = isMobile() ? card.offsetTop : card.offsetLeft;
    wrap.scrollTo({
      [axis]: start - (wrap[size] / 2 - card[size] / 2),
      behavior: "smooth"
    });
  }

  function toggleUI(i) {
    cards.forEach((c, k) => c.toggleAttribute("active", k === i));
  }

  function activate(i, scroll) {
    if (i === current) return;
    current = i;
    toggleUI(i);
    if (scroll) center(i);
  }

  function go(step) {
    activate(Math.min(Math.max(current + step, 0), cards.length - 1), true);
  }

  addEventListener(
    "keydown",
    (e) => {
      if (["ArrowRight", "ArrowDown"].includes(e.key)) go(1);
      if (["ArrowLeft", "ArrowUp"].includes(e.key)) go(-1);
    },
    { passive: true }
  );

  cards.forEach((card, i) => {
    card.addEventListener(
      "mouseenter",
      () => matchMedia("(hover:hover)").matches && activate(i, true)
    );
    card.addEventListener("click", () => activate(i, true));
  });

  // Touch swipe detection (keeps swipe behavior)
  let sx = 0,
    sy = 0;
  track.addEventListener(
    "touchstart",
    (e) => {
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    },
    { passive: true }
  );

  track.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (isMobile() ? Math.abs(dy) > 60 : Math.abs(dx) > 60)
        go((isMobile() ? dy : dx) > 0 ? -1 : 1);
    },
    { passive: true }
  );

  // --- continuous activation based on viewport center ---
  let ticking = false;
  function updateActiveFromScroll() {
    const vertical = isMobile();
    const viewportFocusPosition = vertical ? window.innerHeight / 2.3 : window.innerWidth / 2.3;

    let closest = current;
    let minDist = Infinity;

    cards.forEach((card, idx) => {
      const r = card.getBoundingClientRect();
      const cardCenter = vertical ? r.top + r.height / 2 : r.left + r.width / 2;
      const dist = Math.abs(cardCenter - viewportFocusPosition);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });

    if (closest !== current) activate(closest, false); // don't re-center while user scrolls
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        updateActiveFromScroll();
        ticking = false;
      });
    }
  }

  // Listen both to container scroll (if any) and window scroll (page)
  wrap.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });

  addEventListener("resize", () => {
    updateActiveFromScroll();
    // keep centering on non-mobile initial behavior
    if (!isMobile()) center(current);
  });

  // initialize
  toggleUI(0);
  updateActiveFromScroll();
  if (!isMobile()) center(0);
})();
