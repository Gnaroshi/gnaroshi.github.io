import { root, sections } from "../routes";

// Small, high-contrast matrix signs remain recognizable at conveyor scale.
function sign(name: string, index: number) {
  const pixels = [
    ["0011100", "0111110", "0111110", "0011100", "0000000", "0111110", "1111111"],
    ["0011100", "0001000", "0001000", "0010100", "0111110", "1101011", "1111111"],
    ["1110000", "1111000", "1111111", "1000001", "1000001", "1000001", "1111111"],
    ["1111111", "1000001", "1011101", "1000001", "1011101", "1000001", "1111111"],
  ][index];
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#171924";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = ["#ff8b52", "#4de5cd", "#ffc656", "#c1adff"][index];
  pixels.forEach((row, y) =>
    [...row].forEach((bit, x) => {
      if (bit === "1") ctx.fillRect(65 + x * 18, 22 + y * 18, 18, 18);
    }),
  );
  ctx.textAlign = "center";
  ctx.fillStyle = "#fffdf3";
  ctx.font = "bold 54px Arial";
  // WebKit can drop the entire label if fillText needs to condense a long word.
  const scale = Math.min(1, 242 / ctx.measureText(name).width);
  ctx.translate(128, 222);
  ctx.scale(scale, 1);
  ctx.fillText(name, 0, 0);
  return c;
}

function bindGallery(page: HTMLElement) {
  for (const plate of page.querySelectorAll<HTMLElement>("[data-plate]")) {
    const controls = plate.querySelector<HTMLElement>(".plate-controls")!;
    const buttons = controls.querySelectorAll("button");
    const views = plate.querySelectorAll<HTMLButtonElement>("[data-zoom]");
    const captions = plate.querySelectorAll("figcaption span");
    buttons.forEach((button, index) => {
      button.onclick = () => {
        buttons.forEach((b, i) => {
          b.setAttribute("aria-pressed", String(index === i));
          views[i].hidden = index !== i;
          captions[i].setAttribute("aria-hidden", String(index !== i));
        });
      };
    });
    controls.hidden = false;
  }
  const apps = [...page.querySelectorAll<HTMLAnchorElement>("[data-app-index]")];
  const headings = page.querySelectorAll<HTMLElement>(".app-heading");
  const slides = page.querySelectorAll<HTMLElement>(".gallery article");
  apps.forEach((link, i) => {
    link.setAttribute("role", "button");
    link.setAttribute("aria-pressed", String(i === 0));
    link.onkeydown = (event) => {
      const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: apps.length - 1 }[event.key];
      if (typeof next === "number") {
        event.preventDefault();
        const target = apps[(next + apps.length) % apps.length];
        target.focus();
        target.click();
      }
      if (event.key === " ") {
        event.preventDefault();
        link.click();
      }
    };
    link.onclick = (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      apps.forEach((a, j) => a.setAttribute("aria-pressed", String(j === i)));
      headings.forEach((heading, j) => (heading.hidden = j !== i));
      slides.forEach((slide, j) => (slide.hidden = j !== i));
    };
  });
  slides.forEach((slide) => {
    const frames = slide.querySelectorAll<HTMLButtonElement>("[data-frame]");
    const shot = slide.querySelector<HTMLButtonElement>("[data-zoom]")!;
    const image = shot.querySelector("img")!;
    const caption = slide.querySelector("figcaption span")!;
    const error = slide.querySelector<HTMLElement>("[data-load-error]")!;
    let pending = 0;
    frames.forEach((btn, i) => {
      btn.onclick = async () => {
        const ticket = ++pending;
        frames.forEach((f) => f.removeAttribute("aria-busy"));
        error.hidden = true;
        if (btn.getAttribute("aria-pressed") === "true") return;
        const incoming = new Image();
        btn.setAttribute("aria-busy", "true");
        incoming.src = btn.dataset.src!;
        try {
          await incoming.decode();
          if (ticket !== pending) return;
          frames.forEach((f, j) => f.setAttribute("aria-pressed", String(i === j)));
          image.src = shot.dataset.zoom = btn.dataset.src!;
          image.alt = btn.dataset.alt!;
          caption.textContent = btn.textContent.trim();
          if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
            image.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 180 });
        } catch {
          if (ticket === pending) error.hidden = false;
        } finally {
          if (ticket === pending) btn.removeAttribute("aria-busy");
        }
      };
    });
  });
  const zoom = page.querySelector<HTMLDialogElement>(".lightbox")!;
  page.querySelectorAll<HTMLButtonElement>("[data-zoom]").forEach((button) => {
    button.onclick = () => {
      const large = zoom.querySelector("img")!;
      large.src = button.dataset.zoom!;
      large.alt = button.querySelector("img")!.alt;
      const caption = button.closest("figure")!.querySelector("figcaption")!;
      zoom.querySelector("figcaption")!.textContent = (
        caption.querySelector('[aria-hidden="false"]') ?? caption
      ).textContent.trim();
      zoom.showModal();
    };
  });
  zoom.onclick = (event) => {
    if (event.target === zoom) zoom.close();
  };
}

function bindSpecimens(page: HTMLElement, reduced: MediaQueryList) {
  for (const button of page.querySelectorAll<HTMLButtonElement>("[data-model]")) {
    const image = button.querySelector("img")!;
    let frame = 0,
      dragStart = 0,
      startFrame = 0,
      dragged = false,
      animation = 0;
    function show(i: number) {
      frame = ((i % 16) + 16) % 16;
      button.dataset.pose = String(frame);
      image.style.transform = `translate(${-(frame % 4) * 25}%,${-Math.floor(frame / 4) * 25}%)`;
    }
    function turn(step: number) {
      cancelAnimationFrame(animation);
      const start = performance.now(),
        initial = frame;
      const tick = (t: number) => {
        const f = reduced.matches ? 1 : Math.min(1, (t - start) / 320);
        show(initial + Math.round(step * f));
        if (f < 1) animation = requestAnimationFrame(tick);
      };
      animation = requestAnimationFrame(tick);
    }
    button.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      cancelAnimationFrame(animation);
      button.setPointerCapture(e.pointerId);
      dragStart = e.clientX;
      startFrame = frame;
      dragged = false;
    };
    button.onpointermove = (e) => {
      if (!button.hasPointerCapture(e.pointerId)) return;
      const shift = e.clientX - dragStart;
      if (Math.abs(shift) > 5) dragged = true;
      if (dragged) show(startFrame - Math.round(shift / 10));
    };
    button.onclick = (e) => {
      if (dragged && e.detail) return;
      if (!reduced.matches) turn(16);
      const action = button.dataset.model!;
      const topic = button.closest(".topic");
      if (topic || action === "terminal") {
        const options = [
          ...(topic ?? page).querySelectorAll<HTMLElement>(
            topic ? ".plate-controls button" : "[data-app-index]",
          ),
        ];
        const i = options.findIndex((el) => el.getAttribute("aria-pressed") === "true");
        options[(i + 1) % options.length].click();
        return;
      }
      const timeline = action === "cap" || action === "award";
      const tool = page.querySelector<HTMLDialogElement>("#tool-" + (timeline ? "timeline" : action))!;
      if (timeline) tool.dataset.highlight = action;
      tool.showModal();
      tool.querySelector("input")?.focus();
    };
    button.onkeydown = (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        turn(e.key === "ArrowLeft" ? -1 : 1);
      }
      if (e.key === "Home") {
        e.preventDefault();
        cancelAnimationFrame(animation);
        show(0);
      }
    };
    show(0);
    button.disabled = false;
  }
}

function revealRows(page: HTMLElement, reduced: MediaQueryList) {
  if (reduced.matches || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (!reduced.matches && !target.matches(":focus-within"))
        target.animate([{ translate: "0 14px" }, { translate: "0 0" }], {
          duration: 440,
          easing: "cubic-bezier(.2,.8,.25,1)",
        });
    }
  });
  page
    .querySelectorAll(".profile-lead, .column, .topic + .topic, .journal article + article")
    .forEach((row) => {
      observer.observe(row);
    });
}

export function mountSkylight(page: HTMLElement) {
  const ko = document.documentElement.lang === "ko";
  const nav = [...document.querySelectorAll<HTMLAnchorElement>(".paths [data-chapter]")];
  const turns = page.querySelectorAll<HTMLAnchorElement>("[data-step]");
  const sheets = page.querySelectorAll<HTMLElement>(".chapter");
  const chapter = page.querySelector<HTMLElement>("#chapter")!;
  const stage = page.querySelector<HTMLElement>("[data-machine]")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let active = Number(page.dataset.section);
  const lamp = page.querySelector<HTMLButtonElement>("[data-lamp]")!;
  const poster = stage.querySelector("img")!;
  let dark = document.documentElement.dataset.theme !== "light";
  function syncWorkbench() {
    document.querySelector("[data-theme-color]")?.setAttribute("content", dark ? "#14191c" : "#f9f9f3");
    lamp.setAttribute("aria-checked", String(dark));
    lamp.title = ko
      ? dark
        ? "라이트 모드로 전환"
        : "다크 모드로 전환"
      : dark
        ? "Switch to light mode"
        : "Switch to dark mode";
    const src = root + "sky/workbench-" + (dark ? "dark-" : "light-") + active + ".webp";
    if (!poster.hidden && poster.getAttribute("src") !== src) poster.src = src;
  }
  syncWorkbench();
  const arm = import("./robot")
    .then(({ robot }) => robot(stage, sections.slice(0, nav.length).map(sign)))
    .catch(() => null);
  // The 4:3 fallback is letterboxed. Match the point on the base in the actual displayed image.
  const posterControl = new ResizeObserver(() => {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    const unit = Math.min(w / 11, h / 8.25);
    const left = stage.offsetLeft + w / 2 + 3.97 * unit;
    const top = stage.offsetTop + h / 2 + 2.78 * unit;
    lamp.style.left = left + "px";
    lamp.style.top = top + "px";
    lamp.dataset.dx = String(-1.28 * unit);
    lamp.dataset.dy = String(-4.25 * unit);
  });
  arm.then((model) => {
    if (!model) posterControl.observe(stage);
    stage.dataset.ready = model ? "3d" : "poster";
  });
  lamp.disabled = false;
  function switchLight() {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    syncWorkbench();
    arm.then((model) => model?.setLamp(dark));
  }
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && dark !== (document.documentElement.dataset.theme !== "light")) {
      dark = !dark;
      switchLight();
    }
  });
  let wipe: ViewTransition | undefined;
  lamp.onclick = () => {
    dark = !dark;
    // Wipe between two legible palettes instead of interpolating text through grey.
    if (wipe) {
      wipe.skipTransition();
      switchLight();
    } else if (!reduced.matches && document.startViewTransition) {
      const bulb = lamp.getBoundingClientRect();
      const x = bulb.left + bulb.width / 2 + Number(lamp.dataset.dx || 0),
        y = bulb.top + bulb.height / 2 + Number(lamp.dataset.dy || 0);
      const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
      const style = document.documentElement.style;
      style.setProperty("--source", x + "px " + y + "px");
      style.setProperty("--reach", radius + "px");
      wipe = document.startViewTransition(switchLight);
      // Skipping an in-flight wipe rejects ready, but still runs the DOM update.
      void wipe.ready.catch((error) => {
        if (error.name !== "AbortError") console.warn(error);
      });
      void wipe.finished.then(() => {
        wipe = undefined;
      });
    } else {
      switchLight();
    }
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // Switching still works when the browser blocks storage.
    }
  };
  const go = (index: number, push: boolean) => {
    if (index < 0 || index === active) return;
    active = index;
    if (push) {
      const url = new URL(location.href);
      url.hash = sheets[index].id;
      history.pushState(null, "", url);
      window.dispatchEvent(new Event("gnaroshi:locationchange"));
    }
    nav.forEach((link, j) => {
      if (j === index) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    turns.forEach((link) => {
      const step = Number(link.dataset.step);
      const next = (index + step + nav.length) % nav.length;
      link.href = nav[next].href;
      link.title =
        (ko ? (step < 0 ? "이전: " : "다음: ") : step < 0 ? "Previous: " : "Next: ") + sections[next];
      link.setAttribute("aria-label", link.title);
    });
    page.dataset.section = String(index);
    if (!poster.hidden) syncWorkbench();
    chapter.querySelector(".number")!.textContent = "0" + (index + 1);
    chapter.querySelector<HTMLAnchorElement>(".chapter-link")!.href = nav[index].pathname;
    chapter.querySelector(".chapter-name")!.textContent = sections[index];
    sheets.forEach((sheet, j) => (sheet.hidden = j !== index));
    if (!reduced.matches) {
      sheets[index].getAnimations().forEach((a) => a.cancel());
      chapter.animate([{ translate: "0 6px" }, { translate: "0 0" }], {
        duration: 260,
        easing: "ease-out",
      });
      sheets[index].animate([{ translate: "0 14px" }, { translate: "0 0" }], {
        duration: 380,
        easing: "cubic-bezier(.2,.8,.25,1)",
      });
    }
    arm.then((model) => model?.pick(index));
    if (push && chapter.getBoundingClientRect().top < 100) {
      chapter.scrollIntoView({
        block: "start",
        behavior: reduced.matches ? "instant" : "smooth",
      });
    } else if (push && chapter.getBoundingClientRect().bottom > innerHeight - 80) {
      chapter.scrollIntoView({
        block: "center",
        behavior: reduced.matches ? "instant" : "smooth",
      });
    }
  };
  stage.addEventListener("pick-block", (event) => go((event as CustomEvent<number>).detail, true));
  stage.addEventListener(
    "webglcontextlost",
    () => {
      posterControl.observe(stage);
      queueMicrotask(syncWorkbench);
    },
    true,
  );
  document.addEventListener("click", (event) => {
    const a = (event.target as Element).closest("a");
    if (
      !a ||
      event.defaultPrevented ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    const i = nav.findIndex((item) => item.href === a.href);
    if (i < 0 || !a.matches("[data-chapter], [data-step], .topic .outlinks a")) return;
    event.preventDefault();
    if (i === active)
      chapter.scrollIntoView({
        behavior: reduced.matches ? "instant" : "smooth",
      });
    else go(i, true);
  });
  const restore = () => {
    const index = nav.findIndex((link) => "#" + link.dataset.chapter === location.hash);
    if (!location.hash || index >= 0) go(Math.max(0, index), false);
  };
  nav[active].setAttribute("aria-current", "location");
  restore();
  window.addEventListener("hashchange", restore);
  window.addEventListener("popstate", restore);
  bindGallery(page);
  bindSpecimens(page, reduced);
  for (const dialog of page.querySelectorAll<HTMLDialogElement>(".desk-tool")) {
    dialog.onclick = (event) => {
      if (event.target !== dialog) return;
      const b = dialog.getBoundingClientRect();
      if (
        event.clientX < b.left ||
        event.clientX > b.right ||
        event.clientY < b.top ||
        event.clientY > b.bottom
      )
        dialog.close();
    };
  }
  for (const copy of page.querySelectorAll<HTMLButtonElement>("[data-copy]")) {
    const citation = copy.parentElement!.querySelector("p")!;
    const dialog = copy.closest("dialog")!;
    const status = dialog.querySelector<HTMLElement>("[role=status]")!;
    dialog.addEventListener("close", () => (status.textContent = ""));
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(citation.innerText);
        status.textContent = ko ? "인용을 복사했습니다." : "Citation copied.";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(citation);
        getSelection()?.removeAllRanges();
        getSelection()?.addRange(range);
        status.textContent = ko ? "선택된 인용문을 복사하세요." : "Copy the selected citation.";
      }
    };
  }
  const search = page.querySelector<HTMLInputElement>("#tool-typewriter input")!;
  const results = page.querySelector<HTMLElement>("[data-results]")!;
  const articles = [...page.querySelectorAll<HTMLElement>(".journal article")];
  const matches = articles.map((article) => {
    const link = article.querySelector<HTMLAnchorElement>("h3 a")!;
    const result = link.cloneNode(true) as HTMLAnchorElement;
    result.lang = link.hreflang;
    results.append(result);
    return { result, terms: article.textContent.toLowerCase() };
  });
  function filter() {
    const term = search.value.trim().toLowerCase();
    for (const { result, terms } of matches) result.hidden = !terms.includes(term);
    results.nextElementSibling!.toggleAttribute(
      "hidden",
      matches.some(({ result }) => !result.hidden),
    );
  }
  search.oninput = filter;
  search.onkeydown = (event) => {
    if (event.key === "Enter" && !event.isComposing)
      results.querySelector<HTMLAnchorElement>("a:not([hidden])")?.click();
  };
  filter();
  revealRows(page, reduced);
}
