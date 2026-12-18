const root = document.documentElement,
  theme = document.querySelector("#theme"),
  langs = document.querySelectorAll("nav [lang]"),
  system = matchMedia("(prefers-color-scheme: dark)"),
  still = matchMedia("(prefers-reduced-motion: reduce)");
if (new URLSearchParams(location.search).get("font") === "ipa") root.dataset.font = "ipa";
function pref(k, v) {
  try {
    if (v) localStorage.setItem("li-academic-" + k, v);
    return localStorage.getItem("li-academic-" + k);
  } catch {}
}
function browserLanguage() {
  try {
    const locale = new Intl.Locale(navigator.language || navigator.languages?.[0] || "en");
    if (locale.language === "ja") return "ja";
    if (locale.language === "zh") {
      // An explicit script takes precedence over the regional default.
      const traditional = locale.script ? locale.script === "Hant" : ["TW", "HK", "MO"].includes(locale.region);
      return traditional ? "zh-Hant" : "zh-Hans";
    }
  } catch {
    // Invalid or unavailable locale.
  }
  return "en";
}

const savedLanguage = pref("lang");
let manualLanguage = Array.from(langs).some(button => button.lang === savedLanguage);
let lang = manualLanguage ? savedLanguage : browserLanguage(),
  dark = pref("mode") ? pref("mode") === "night" : system.matches;
function render() {
  root.lang = lang;
  root.classList.toggle("night", dark);
  const copy = JSON.parse(document.querySelector("#translations").textContent);
  theme.title = copy[dark ? "night" : "day"][lang];
  theme.setAttribute("aria-label", theme.title);
  langs.forEach((b) => b.setAttribute("aria-pressed", b.lang === lang));
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const text = JSON.parse(el.dataset.i18n);
    el.textContent = text[lang] ?? text.en;
  });
  document.querySelector(".place").textContent = copy.place[dark ? "night" : "day"];
}
langs.forEach(
  (b) =>
    (b.onclick = () => {
      manualLanguage = true;
      lang = b.lang;
      pref("lang", lang);
      render();
    })
);
window.addEventListener("languagechange", () => {
  if (!manualLanguage) {
    lang = browserLanguage();
    render();
  }
});
theme.onclick = () => {
  dark = !dark;
  pref("mode", dark ? "night" : "day");
  render();
};
system.onchange = () => {
  if (!pref("mode")) {
    dark = system.matches;
    render();
  }
};
render();
const io = new IntersectionObserver((entries) =>
  entries.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add("seen");
  })
);
document.querySelectorAll(".page").forEach((el) => io.observe(el));

const menus = [...document.querySelectorAll(".directory")];
for (const menu of menus) {
  menu.addEventListener("toggle", () => {
    if (menu.open) for (const other of menus) if (menu !== other) other.open = false;
  });
  menu.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
  });
}
document.addEventListener("click", (e) => {
  for (const menu of menus) if (!menu.contains(e.target) || e.target.closest("a")) menu.open = false;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape")
    for (const menu of menus)
      if (menu.open) {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
});
