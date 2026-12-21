(function () {
  var header = document.querySelector(".site-header");
  if (!header) return;
  var nav = header.querySelector(".nav");
  var btn = header.querySelector(".nav-toggle");
  if (!nav || !btn) return;

  var setOpen = function (open) {
    nav.classList.toggle("nav-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  };

  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    setOpen(!nav.classList.contains("nav-open"));
  });

  document.addEventListener("click", function (e) {
    if (nav.classList.contains("nav-open") && !nav.contains(e.target)) setOpen(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setOpen(false);
  });

  nav.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("nav a")) setOpen(false);
  });

  if (window.matchMedia) {
    var mq = window.matchMedia("(max-width: 900px)");
    if (mq.addEventListener) mq.addEventListener("change", function () { setOpen(false); });
  }
})();

/* 手机端：滚动定位当前章节时，让当前 tab 保持在可视区域内 */
(function () {
  var nav = document.querySelector("[data-case-nav]");
  if (!nav) return;
  var inner = nav.querySelector(".toc__inner, .case-nav__inner");
  if (!inner) return;

  function keepActiveVisible() {
    if (inner.scrollWidth <= inner.clientWidth + 1) return;
    var active = inner.querySelector("a.is-active");
    if (!active) return;
    var left = active.offsetLeft - (inner.clientWidth - active.offsetWidth) / 2;
    var max = inner.scrollWidth - inner.clientWidth;
    left = Math.max(0, Math.min(left, max));
    if (Math.abs(inner.scrollLeft - left) > 4) {
      if (inner.scrollTo) inner.scrollTo({ left: left, behavior: "smooth" });
      else inner.scrollLeft = left;
    }
  }

  if (window.MutationObserver) {
    var mo = new MutationObserver(keepActiveVisible);
    [].forEach.call(inner.querySelectorAll("a"), function (a) {
      mo.observe(a, { attributes: true, attributeFilter: ["class"] });
    });
  }
  window.addEventListener("resize", keepActiveVisible);
  setTimeout(keepActiveVisible, 400);
})();
