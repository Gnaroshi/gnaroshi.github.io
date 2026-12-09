export function mountSelectedWork(root: HTMLElement) {
  const index = root.querySelector<HTMLOListElement>(".selected-work__index")!;
  const links = [...index.querySelectorAll<HTMLAnchorElement>("[data-work-choice]")];
  const panels = [...root.querySelectorAll<HTMLElement>("[data-work-panel]")];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const vertical = window.matchMedia("(min-width: 768px)");
  let selected = 0;

  function reveal(panel: HTMLElement, step: number, animate: boolean) {
    const frames = [...panel.querySelectorAll<HTMLElement>("[data-work-frame]")];
    const frame = frames[step]!;
    const template = frame.querySelector("template");
    if (template) template.replaceWith(template.content.cloneNode(true));
    frames.forEach((element, i) => { element.hidden = i !== step; });
    panel.querySelectorAll<HTMLButtonElement>("[data-work-screen]").forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === step))
    );
    panel.querySelector("[data-work-caption]")!.textContent = frame.dataset.disclosure ?? "";
    panel.querySelector<HTMLAnchorElement>("[data-work-original]")!.href = frame.dataset.original!;
    const photo = frame.querySelector("picture")!;
    for (const motion of photo.getAnimations()) motion.cancel();
    if (animate && !reduced.matches) photo.animate(
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }],
      { duration: 270, easing: "cubic-bezier(.25,.75,.35,1)" }
    );
  }

  function select(next: number, animate = true) {
    const panel = panels[next]!;
    links.forEach((link, i) => {
      link.setAttribute("aria-selected", String(i === next));
      link.tabIndex = i === next ? 0 : -1;
    });
    panels.forEach((element, i) => { element.hidden = i !== next; });
    const activeStep = panel.querySelector<HTMLButtonElement>('[data-work-screen][aria-pressed="true"]');
    reveal(panel, Number(activeStep?.dataset.workScreen ?? 0), animate);
    selected = next;
  }

  index.setAttribute("role", "tablist");
  const setOrientation = () => index.setAttribute("aria-orientation", vertical.matches ? "vertical" : "horizontal");
  setOrientation();
  vertical.addEventListener("change", setOrientation);
  links.forEach((link, position) => {
    const panel = panels[position]!;
    link.closest("li")!.setAttribute("role", "presentation");
    link.setAttribute("role", "tab");
    link.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", link.id);
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (selected !== position) select(position);
    });
    panel.querySelectorAll<HTMLElement>("[data-work-screens]").forEach(group => { group.hidden = false; });
    panel.querySelectorAll<HTMLButtonElement>("[data-work-screen]").forEach((button, step) => {
      button.addEventListener("click", () => {
        if (button.getAttribute("aria-pressed") !== "true") reveal(panel, step, true);
      });
    });
  });
  index.addEventListener("keydown", event => {
    const position = links.indexOf(event.target as HTMLAnchorElement);
    if (position < 0) return;
    const previous = event.key === "ArrowLeft" || event.key === "ArrowUp";
    const next = event.key === "ArrowRight" || event.key === "ArrowDown";
    const target = event.key === "Home" ? 0 : event.key === "End" ? links.length - 1
      : previous || next ? (position + (next ? 1 : links.length - 1)) % links.length : -1;
    if (target < 0 && event.key !== " ") return;
    event.preventDefault();
    if (target < 0) links[position]!.click();
    else {
      select(target);
      links[target]!.focus();
    }
  });
  reduced.addEventListener("change", () => {
    if (reduced.matches) root.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
  });
  select(0, false);
}
