/* 作品集交互脚本：懒加载 + 导航高亮 + 案例目录 + 大图灯箱 */
(function () {
  "use strict";

  // 1. 图片懒加载（滚动到可视区才加载）
  var lazyImgs = [].slice.call(document.querySelectorAll("img[data-src]"));
  if ("IntersectionObserver" in window && lazyImgs.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var img = e.target;
          img.src = img.getAttribute("data-src");
          img.onload = function () { img.classList.add("loaded"); };
          img.classList.add("loaded");
          io.unobserve(img);
        }
      });
    }, { rootMargin: "300px" });
    lazyImgs.forEach(function (img) {
      img.classList.add("lazy");
      io.observe(img);
    });
  } else if (lazyImgs.length) {
    lazyImgs.forEach(function (img) {
      img.src = img.getAttribute("data-src");
      img.classList.add("loaded");
    });
  }

  // 2. 当前页导航高亮（把 /dir/ 与 /dir/index.html 视为同一页）
  var links = document.querySelectorAll(".nav-links a");
  var normalizePath = function (path) {
    return path.replace(/\/index\.html$/, "/");
  };
  var current = normalizePath(location.pathname);
  links.forEach(function (a) {
    var target = normalizePath(new URL(a.href, location.href).pathname);
    if (target === current) a.classList.add("active");
  });

  // 3. 表格：把表头写进单元格，手机端卡片化时作为字段名
  [].slice.call(document.querySelectorAll(".rt")).forEach(function (table) {
    var headRow = table.tHead && table.tHead.rows[0];
    if (!headRow) return;
    var heads = [].map.call(headRow.cells, function (th) { return th.textContent.trim(); });
    [].forEach.call(table.tBodies, function (body) {
      [].forEach.call(body.rows, function (row) {
        [].forEach.call(row.cells, function (cell, i) {
          if (heads[i]) cell.setAttribute("data-label", heads[i]);
        });
      });
    });
  });

  // 4. 案例页：章节导航滚动高亮 + 阅读进度
  var caseNav = document.querySelector("[data-case-nav]");
  if (caseNav) {
    var spyLinks = [].slice.call(caseNav.querySelectorAll("a[data-spy]"));
    var progress = caseNav.querySelector("[data-case-progress]");
    var spySections = spyLinks.map(function (a) {
      return document.getElementById(a.getAttribute("data-spy"));
    }).filter(Boolean);

    // 页面正文在 #pageScroll 容器内滚动，window 本身不再滚动，
    // 所以这里要按容器计算，不能用 window.scrollY。
    var scroller = document.getElementById("pageScroll");
    var sTop = function () { return scroller ? scroller.scrollTop : window.scrollY; };
    var sMax = function () {
      return scroller
        ? scroller.scrollHeight - scroller.clientHeight
        : document.documentElement.scrollHeight - window.innerHeight;
    };
    var sBase = function () { return scroller ? scroller.getBoundingClientRect().top : 0; };

    var updateSpy = function () {
      var line = sTop() + 150;
      var currentSection = spySections[0];
      spySections.forEach(function (sec) {
        var top = sec.getBoundingClientRect().top - sBase() + sTop();
        if (top <= line) currentSection = sec;
      });
      spyLinks.forEach(function (a) {
        a.classList.toggle("is-active", currentSection && a.getAttribute("data-spy") === currentSection.id);
      });
      if (progress) {
        var max = sMax();
        var pct = max > 0 ? Math.min(1, Math.max(0, sTop() / max)) : 0;
        progress.style.width = (pct * 100).toFixed(2) + "%";
      }
    };

    // 点击导航项时立刻切换选中态，与页面定位同步
    spyLinks.forEach(function (a) {
      a.addEventListener("click", function () {
        spyLinks.forEach(function (x) { x.classList.toggle("is-active", x === a); });
      });
    });

    var onScroll = function () {
      updateSpy();
    };
    (scroller || window).addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    updateSpy();
  }

  // 5. 大图灯箱
  var lb = document.querySelector("[data-lb]");
  if (lb) {
    var lbImg = lb.querySelector("[data-lb-img]");
    var closeBtn = lb.querySelector("[data-lb-close]");

    var openLb = function (src, alt) {
      lbImg.src = src;
      lbImg.alt = alt || "";
      lb.classList.add("is-open");
      lb.setAttribute("aria-hidden", "false");
      document.body.classList.add("lb-open");
    };
    var closeLb = function () {
      lb.classList.remove("is-open");
      lb.setAttribute("aria-hidden", "true");
      document.body.classList.remove("lb-open");
    };

    [].slice.call(document.querySelectorAll("[data-zoom]")).forEach(function (img) {
      img.addEventListener("click", function () {
        openLb(img.currentSrc || img.src, img.alt);
      });
    });

    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target === closeBtn || e.target.closest("[data-lb-close]")) closeLb();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lb.classList.contains("is-open")) closeLb();
    });
  }
// 5. 定位导航：选中项宽度统一为最宽项
  (function () {
    var navs = [].slice.call(document.querySelectorAll("[data-case-nav]"));
    if (!navs.length) return;
    var fit = function () {
      navs.forEach(function (nav) {
        var inner = nav.querySelector(".case-nav__inner, .toc__inner") || nav;
        var links = [].slice.call(nav.querySelectorAll("a"));
        if (!links.length) return;
        inner.style.removeProperty("--pill-w");
        var max = 0;
        links.forEach(function (a) {
          a.style.minWidth = "0";
          var w = a.getBoundingClientRect().width;
          if (w > max) max = w;
        });
        links.forEach(function (a) { a.style.minWidth = ""; });
        inner.style.setProperty("--pill-w", Math.ceil(max) + "px");
      });
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    window.addEventListener("load", fit);
    window.addEventListener("resize", fit);
  })();
// 6. 定位导航胶囊：水银动效（gooey）
  (function () {
    var nav = document.querySelector("[data-case-nav]");
    if (!nav) return;
    var inner = nav.querySelector(".case-nav__inner, .toc__inner");
    if (!inner) return;
    var links = [].slice.call(nav.querySelectorAll("a[data-spy]"));
    if (!links.length) return;

    if (!document.getElementById("nav-goo")) {
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("width", "0");
      svg.setAttribute("height", "0");
      svg.setAttribute("aria-hidden", "true");
      svg.style.position = "absolute";
      svg.innerHTML = '<defs><filter id="nav-goo" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 18 -7" result="g"/></filter></defs>';
      document.body.appendChild(svg);
    }

    inner.classList.add("nav-goo-ready");
    var layer = document.createElement("div");
    layer.className = "nav-goo";
    layer.setAttribute("aria-hidden", "true");
    var lag = document.createElement("span");
    lag.className = "nav-goo__blob nav-goo__blob--lag";
    var lead = document.createElement("span");
    lead.className = "nav-goo__blob nav-goo__blob--lead";
    layer.appendChild(lag);
    layer.appendChild(lead);
    inner.insertBefore(layer, inner.firstChild);

    var placed = false;
    var timer = null;
    var place = function (immediate) {
      var active = nav.querySelector("a[data-spy].is-active");
      if (!active) return;
      var r = { left: active.offsetLeft, top: active.offsetTop, width: active.offsetWidth, height: active.offsetHeight };
      [lead, lag].forEach(function (el, i) {
        if (immediate) el.style.transition = "none";
        el.style.width = r.width + "px";
        el.style.height = r.height + "px";
        el.style.transform = "translate(" + r.left + "px," + r.top + "px)";
        if (immediate) { void el.offsetWidth; el.style.transition = ""; }
      });
      placed = true;
    };
    var schedule = function () {
      if (timer) return;
      timer = window.requestAnimationFrame(function () {
        timer = null;
        place(false);
      });
    };

    place(true);
    var mo = new MutationObserver(schedule);
    links.forEach(function (a) {
      mo.observe(a, { attributes: true, attributeFilter: ["class"] });
    });
    window.addEventListener("resize", function () { place(true); });
    window.addEventListener("load", function () { place(true); });
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a[data-spy]") : null;
      if (!a || !nav.contains(a)) return;
      window.setTimeout(function () { place(false); }, 0);
    }, true);
    window.setTimeout(function () { if (!placed) place(true); }, 300);
  })();
})();
