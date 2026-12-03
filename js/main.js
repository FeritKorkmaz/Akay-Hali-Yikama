(function () {
  var WA_NUMBER = "905442024903";

  // Başlık gölgesi
  var header = document.querySelector(".header");
  var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 10); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobil menü
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  var setMenu = function (open) {
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
  };
  burger.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
  nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  // Logo ve "Başa dön": her durumda en üste çık
  document.querySelectorAll('a[href="#top"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      setMenu(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    });
  });

  // Kaydırınca görünme
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 80 + "ms"; io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Önce / sonra kaydırıcı
  var compare = document.getElementById("compare");
  if (compare) {
    var range = compare.querySelector(".compare__range");
    var setPos = function (v) { compare.style.setProperty("--pos", v + "%"); };
    range.addEventListener("input", function () { setPos(range.value); });
    // İlk görünüşte küçük bir tanıtım hareketi
    var demoed = false;
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      new IntersectionObserver(function (en, obs) {
        if (!en[0].isIntersecting || demoed) return;
        demoed = true; obs.disconnect();
        var t0 = null;
        var anim = function (t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / 1600, 1);
          var v = 50 + Math.sin(p * Math.PI * 2) * 22 * (1 - p);
          setPos(v); range.value = v;
          if (p < 1) requestAnimationFrame(anim);
        };
        requestAnimationFrame(anim);
      }, { threshold: 0.5 }).observe(compare);
    }
  }

  // Servis talebi -> WhatsApp
  var form = document.getElementById("talepForm");
  var err = document.getElementById("formError");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ad = form.ad.value.trim();
    var semt = form.semt.value.trim();
    form.ad.classList.toggle("is-invalid", !ad);
    form.semt.classList.toggle("is-invalid", !semt);
    if (!ad || !semt) { err.hidden = false; (ad ? form.semt : form.ad).focus(); return; }
    err.hidden = true;

    var hizmetler = Array.prototype.map.call(form.querySelectorAll('input[name="hizmet"]:checked'), function (c) { return c.value; });
    var satirlar = [
      "Merhaba Akay Halı Yıkama, servis talebim var.",
      "",
      "Ad: " + ad,
      "Semt: " + semt,
      "Hizmet: " + (hizmetler.length ? hizmetler.join(", ") : "Belirtmedim"),
    ];
    if (form.adet.value.trim()) satirlar.push("Adet/Ölçü: " + form.adet.value.trim());
    satirlar.push("Zaman: " + form.zaman.value);
    if (form.not.value.trim()) satirlar.push("Not: " + form.not.value.trim());

    window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(satirlar.join("\n")), "_blank", "noopener");
  });
  ["ad", "semt"].forEach(function (n) {
    form[n].addEventListener("input", function () { form[n].classList.remove("is-invalid"); });
  });

  // Yıl
  var yil = document.getElementById("yil");
  if (yil) yil.textContent = new Date().getFullYear();
})();
