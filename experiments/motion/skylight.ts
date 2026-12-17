import { root, sections, sectionUrl } from "../routes";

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
  const apps = [...page.querySelectorAll<HTMLAnchorElement>("[data-app-index]")];
  const slides = page.querySelectorAll<HTMLElement>(".gallery article");
  apps.forEach((link, i) => {
    link.setAttribute("role", "button");
    link.setAttribute("aria-pressed", String(i === 0));
    link.onkeydown = (event) => {
      if (event.key === " ") {
        event.preventDefault();
        link.click();
      }
    };
    link.onclick = (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      apps.forEach((a, j) => a.setAttribute("aria-pressed", String(j === i)));
      slides.forEach((slide, j) => (slide.hidden = j !== i));
    };
  });
  slides.forEach((slide) => {
    const frames = slide.querySelectorAll<HTMLButtonElement>("[data-frame]");
    const shots = slide.querySelectorAll("figure");
    frames.forEach(
      (btn, i) =>
        (btn.onclick = () => {
          frames.forEach((f, j) => f.setAttribute("aria-pressed", String(i === j)));
          shots.forEach((f, j) => (f.hidden = i !== j));
        }),
    );
  });
  const zoom = page.querySelector<HTMLDialogElement>(".lightbox")!;
  page.querySelectorAll<HTMLButtonElement>("[data-zoom]").forEach((button) => {
    button.onclick = () => {
      const large = zoom.querySelector("img")!;
      large.src = button.dataset.zoom!;
      large.alt = button.querySelector("img")!.alt;
      zoom.querySelector("figcaption")!.textContent = button
        .closest("figure")!
        .querySelector("figcaption")!.textContent;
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
      if (!dragged || !e.detail) turn(4);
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

export function mountSkylight(page: HTMLElement) {
  const ko = document.documentElement.lang === "ko";
  const nav = [...document.querySelectorAll<HTMLAnchorElement>(".paths a")];
  const turns = page.querySelectorAll<HTMLAnchorElement>("[data-step]");
  const sheets = page.querySelectorAll<HTMLElement>(".chapter");
  const chapter = page.querySelector<HTMLElement>("#chapter")!;
  const stage = page.querySelector<HTMLElement>("[data-machine]")!;
  const arm = import("./robot").then(({ robot }) => robot(stage, sections.map(sign))).catch(() => null);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let active = Number(page.dataset.section);
  const go = (index: number, push: boolean) => {
    if (index < 0 || index === active) return;
    active = index;
    if (push) history.pushState(null, "", nav[index].href);
    document.title = sections[index] + " / " + document.querySelector(".brand")!.textContent.trim();
    document.querySelector<HTMLLinkElement>('[rel="canonical"]')!.href = nav[index].href;
    document.querySelector<HTMLAnchorElement>(".language")!.href = sectionUrl(index, !ko);
    nav.forEach((link, j) => {
      if (j === index) link.setAttribute("aria-current", "page");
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
    const poster = stage.querySelector("img")!;
    if (!poster.hidden) poster.src = root + "sky/workbench-" + index + ".webp";
    chapter.querySelector(".number")!.textContent = "0" + (index + 1);
    chapter.querySelector(".chapter-name")!.textContent = sections[index];
    sheets.forEach((sheet, j) => (sheet.hidden = j !== index));
    if (!reduced.matches) {
      sheets[index].getAnimations().forEach((a) => a.cancel());
      sheets[index].animate([{ transform: "translateY(10px)" }, { transform: "none" }], {
        duration: 245,
        easing: "ease-out",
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
      stage.querySelector("img")!.src = root + "sky/workbench-" + active + ".webp";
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
    if (i < 0 || a.closest("dialog")) return;
    event.preventDefault();
    if (i === active)
      chapter.scrollIntoView({
        behavior: reduced.matches ? "instant" : "smooth",
      });
    else go(i, true);
  });
  window.addEventListener("popstate", () =>
    go(
      nav.findIndex((a) => a.pathname === location.pathname),
      false,
    ),
  );
  bindGallery(page);
  bindSpecimens(page, reduced);
}
