(function () {
  var STORAGE_KEY = "mtar-lang";
  var WA_MAIN = "201112366880";
  var EMAIL = "info@egmtar.com";

  var copy = {
    en: {
      title: "M.T.A.R Import & Export Co. | Seeds, produce, and Egyptian exports",
      description: "M.T.A.R Import & Export Co. in Nasr City, Cairo. Seeds and propagation material, agricultural exports, marble, furniture, flour, pasta, and other Egyptian goods.",
      menu: "Menu",
      close: "Close",
      langButton: "العربية",
      required: "Please add your name, a way to reach you, and the product you need.",
      ready: "Your email app should open with the request. If it does not, copy the message or send it on WhatsApp.",
      copied: "Request copied.",
      copyFail: "Copy failed. Select the text and copy it yourself."
    },
    ar: {
      title: "MTAR للاستيراد والتصدير | التقاوي والحاصلات والصادرات المصرية",
      description: "MTAR للاستيراد والتصدير في مدينة نصر، القاهرة. التقاوي ومواد الإكثار، والصادرات الزراعية، والرخام، والأثاث، والدقيق، والمكرونة والشعرية، وسلع مصرية أخرى.",
      menu: "القائمة",
      close: "إغلاق",
      langButton: "English",
      required: "يرجى كتابة الاسم، ووسيلة للتواصل، والمنتج المطلوب.",
      ready: "يفترض أن يفتح تطبيق البريد والطلب جاهز. إن لم يفتح، انسخ الرسالة أو أرسلها عبر واتساب.",
      copied: "تم نسخ الطلب.",
      copyFail: "تعذر النسخ. حدد النص وانسخه يدوياً."
    }
  };

  function currentLang() {
    return document.documentElement.lang === "ar" ? "ar" : "en";
  }

  function setLang(lang) {
    var next = lang === "ar" ? "ar" : "en";
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    try { localStorage.setItem(STORAGE_KEY, next); } catch (e) {}
    document.title = copy[next].title;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", copy[next].description);
    var langBtn = document.getElementById("lang-btn");
    if (langBtn) {
      langBtn.textContent = copy[next].langButton;
      langBtn.setAttribute("aria-label", next === "en" ? "Switch to Arabic" : "التبديل إلى الإنجليزية");
    }
    var menuBtn = document.getElementById("menu-btn");
    if (menuBtn) menuBtn.textContent = menuBtn.getAttribute("aria-expanded") === "true" ? copy[next].close : copy[next].menu;
    var waFloat = document.querySelector(".wa-float");
    if (waFloat) waFloat.setAttribute("aria-label", next === "ar" ? "واتساب" : "WhatsApp");
    document.querySelectorAll("[data-placeholder-en]").forEach(function (el) {
      el.setAttribute("placeholder", el.getAttribute(next === "ar" ? "data-placeholder-ar" : "data-placeholder-en"));
    });
    document.querySelectorAll("option[data-en]").forEach(function (opt) {
      opt.textContent = opt.getAttribute(next === "ar" ? "data-ar" : "data-en");
    });
    document.querySelectorAll("img[data-alt-en]").forEach(function (img) {
      img.setAttribute("alt", img.getAttribute(next === "ar" ? "data-alt-ar" : "data-alt-en"));
    });
  }

  function fieldValue(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  function selectedCategoryLabel() {
    var select = document.getElementById("category");
    if (!select) return "";
    var opt = select.options[select.selectedIndex];
    return opt ? opt.textContent : "";
  }

  function buildRequest() {
    var lang = currentLang();
    var lines;
    if (lang === "ar") {
      lines = [
        "طلب عرض سعر — MTAR للاستيراد والتصدير",
        "",
        "الاسم: " + fieldValue("name"),
        "الشركة: " + fieldValue("company"),
        "البريد: " + fieldValue("email"),
        "الهاتف: " + fieldValue("phone"),
        "الفئة: " + selectedCategoryLabel(),
        "الكمية / المواصفات: " + fieldValue("quantity"),
        "الوجهة: " + fieldValue("destination"),
        "التعبئة: " + fieldValue("packing"),
        "",
        "الرسالة:",
        fieldValue("message")
      ];
    } else {
      lines = [
        "Quote request — M.T.A.R Import & Export Co.",
        "",
        "Name: " + fieldValue("name"),
        "Company: " + fieldValue("company"),
        "Email: " + fieldValue("email"),
        "Phone: " + fieldValue("phone"),
        "Category: " + selectedCategoryLabel(),
        "Quantity / specification: " + fieldValue("quantity"),
        "Destination: " + fieldValue("destination"),
        "Packing: " + fieldValue("packing"),
        "",
        "Message:",
        fieldValue("message")
      ];
    }
    return lines.join("\n");
  }

  function requestIsValid() {
    var name = fieldValue("name");
    var reach = fieldValue("email") || fieldValue("phone");
    var category = fieldValue("category");
    var message = fieldValue("message") || fieldValue("quantity");
    return Boolean(name && reach && category && message);
  }

  function setStatus(text) {
    var status = document.getElementById("form-status");
    if (status) status.textContent = text;
  }

  function initTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
    function activate(tab) {
      tabs.forEach(function (item) {
        var selected = item === tab;
        item.setAttribute("aria-selected", selected ? "true" : "false");
        item.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(item.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
    }
    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () { activate(tab); });
      tab.addEventListener("keydown", function (event) {
        var dir = document.documentElement.dir === "rtl" ? -1 : 1;
        var next = index;
        if (event.key === "ArrowRight") next = (index + dir + tabs.length) % tabs.length;
        else if (event.key === "ArrowLeft") next = (index - dir + tabs.length) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        else return;
        event.preventDefault();
        tabs[next].focus();
        activate(tabs[next]);
      });
    });
  }

  function initMenu() {
    var btn = document.getElementById("menu-btn");
    var nav = document.getElementById("site-nav");
    if (!btn || !nav) return;
    function close() {
      nav.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      btn.textContent = copy[currentLang()].menu;
    }
    btn.addEventListener("click", function () {
      var open = !nav.classList.contains("open");
      nav.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? copy[currentLang()].close : copy[currentLang()].menu;
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", close);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") close();
    });
  }

  function initForm() {
    var form = document.getElementById("quote-form");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!requestIsValid()) {
        setStatus(copy[currentLang()].required);
        return;
      }
      var body = buildRequest();
      var subject = currentLang() === "ar" ? "طلب عرض سعر — MTAR" : "Quote request — M.T.A.R";
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      setStatus(copy[currentLang()].ready);
      var preview = document.getElementById("request-preview");
      if (preview) {
        preview.hidden = false;
        preview.value = body;
      }
    });

    var copyBtn = document.getElementById("copy-request");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (!requestIsValid()) {
          setStatus(copy[currentLang()].required);
          return;
        }
        var body = buildRequest();
        var preview = document.getElementById("request-preview");
        if (preview) {
          preview.hidden = false;
          preview.value = body;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(body).then(function () {
            setStatus(copy[currentLang()].copied);
          }).catch(function () {
            setStatus(copy[currentLang()].copyFail);
          });
        } else {
          setStatus(copy[currentLang()].copyFail);
        }
      });
    }

    var waBtn = document.getElementById("wa-request");
    if (waBtn) {
      waBtn.addEventListener("click", function () {
        if (!requestIsValid()) {
          setStatus(copy[currentLang()].required);
          return;
        }
        var body = buildRequest();
        window.open("https://wa.me/" + WA_MAIN + "?text=" + encodeURIComponent(body), "_blank", "noopener");
      });
    }

    document.querySelectorAll("[data-quote-category]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var select = document.getElementById("category");
        if (select) select.value = btn.getAttribute("data-quote-category");
        var contact = document.getElementById("contact");
        if (contact) contact.scrollIntoView({ behavior: "smooth", block: "start" });
        var name = document.getElementById("name");
        if (name) name.focus();
      });
    });
  }

  document.getElementById("lang-btn").addEventListener("click", function () {
    setLang(currentLang() === "en" ? "ar" : "en");
  });

  setLang(currentLang());
  initMenu();
  initTabs();
  initForm();

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
