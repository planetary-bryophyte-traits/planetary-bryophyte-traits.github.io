const menu = document.querySelector("#main-nav");
const toggle = document.querySelector(".mobile-toggle");
const groups = [...menu.querySelectorAll("details")];
function closeMenus(except) {
  groups.forEach((group) => {
    if (group !== except) group.open = false;
  });
}
toggle.addEventListener("click", () => {
  const open = toggle.getAttribute("aria-expanded") !== "true";
  toggle.setAttribute("aria-expanded", String(open));
  menu.classList.toggle("visible", open);
  if (!open) closeMenus();
});
groups.forEach((group) =>
  group.addEventListener("toggle", () => {
    if (group.open) closeMenus(group);
  }),
);
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) closeMenus();
  if (!event.target.closest(".masthead")) {
    menu.classList.remove("visible");
    toggle.setAttribute("aria-expanded", "false");
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const open = groups.find((group) => group.open);
  if (open) {
    open.open = false;
    open.querySelector("summary").focus();
  } else if (menu.classList.contains("visible")) {
    toggle.click();
    toggle.focus();
  }
});
const hero = document.querySelector("[data-slides]");
if (hero) {
  const slides = JSON.parse(decodeURIComponent(hero.dataset.slides));
  const img = hero.querySelector(".hero-photo");
  let index = 0;
  hero.querySelectorAll("[data-step]").forEach((button) =>
    button.addEventListener("click", async () => {
      index =
        (index + Number(button.dataset.step) + slides.length) % slides.length;
      const next = slides[index];
      const preload = new Image();
      preload.src = next.url;
      try {
        await preload.decode();
      } catch {
        return;
      }
      if (slides[index] !== next) return;
      img.src = next.url;
      hero.querySelector(".image-name span").textContent = next.title;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        img.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 380 });
    }),
  );
}
// Once a metric enters view, briefly reveal its verified number.
if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        entry.target.animate(
          [
            { transform: "translateY(7px)", opacity: 0.5 },
            { transform: "translateY(0)", opacity: 1 },
          ],
          { duration: 420, easing: "ease-out" },
        );
      }),
    { threshold: 0.4 },
  );
  document
    .querySelectorAll("[data-number]")
    .forEach((el) => observer.observe(el));
}

// The database page works without JavaScript. Index only its public descriptions.
const lookup = document.querySelector(".sc-lookup");
if (lookup) {
  const input = lookup.querySelector("input");
  const output = lookup.querySelector("output");
  const results = lookup.querySelector("ul");
  const zh = document.documentElement.lang.startsWith("zh");
  const entries = [...document.querySelectorAll(".sc-notes dl > div")].map((item) => {
    const group = item.closest(".sc-rows > div").querySelector("dt").textContent;
    const name = item.querySelector("dt").textContent;
    const definition = item.querySelector("dd").textContent;
    const record = document.createElement("li");
    const anchor = document.createElement("a");
    anchor.href = "#" + item.id;
    anchor.textContent = name;
    const caption = document.createElement("small");
    caption.textContent = group;
    anchor.append(caption);
    record.append(anchor);
    return { record, name: name.toLowerCase(), text: [name, group, definition].join(" ").toLowerCase() };
  });
  function findNotes() {
    const term = input.value.trim().toLowerCase();
    const words = term.split(/\s+/);
    const matches = term ? entries.filter(({ text }) => words.every((word) => text.includes(word))) : [];
    matches.sort((a, b) => Number(b.name.includes(term)) - Number(a.name.includes(term)));
    results.replaceChildren(...matches.map((entry) => entry.record));
    results.scrollTop = 0;
    const n = matches.length;
    output.textContent = !term ? "" : zh
      ? n ? `找到 ${n} 条说明` : "没有匹配的说明，请尝试其他关键词。"
      : n ? `${n} matching description${n === 1 ? "" : "s"}` : "No descriptions found. Try another term.";
  }
  function revealNote(hash) {
    const item = document.getElementById(hash.slice(1));
    if (!item?.matches(".sc-notes dl > div")) return;
    item.closest(".sc-details").open = true;
    item.closest(".sc-notes").open = true;
    item.focus({ preventScroll: true });
    item.scrollIntoView({ block: "start" });
  }
  results.addEventListener("click", (event) => {
    const anchor = event.target.closest("a");
    if (anchor && anchor.hash === location.hash) revealNote(anchor.hash);
  });
  input.addEventListener("input", findNotes);
  window.addEventListener("hashchange", () => revealNote(location.hash));
  lookup.hidden = false;
  findNotes();
  revealNote(location.hash);
}
