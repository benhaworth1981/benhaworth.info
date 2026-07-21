/** Toggles the project-info overlay (button label + Esc to close). */
export function setupProjectInfo(): () => void {
  const toggle =
    document.querySelector<HTMLButtonElement>("[data-info-toggle]");
  const panel = document.querySelector<HTMLElement>("[data-info-panel]");
  if (!(toggle && panel)) {
    return () => {
      // no-op
    };
  }

  const setOpen = (open: boolean) => {
    panel.classList.toggle("is-open", open);
    panel.setAttribute("aria-hidden", open ? "false" : "true");
    toggle.textContent = open ? "Close" : "Project info";
  };

  const onToggle = () => setOpen(!panel.classList.contains("is-open"));
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      setOpen(false);
    }
  };

  toggle.addEventListener("click", onToggle);
  document.addEventListener("keydown", onKey);

  return () => {
    toggle.removeEventListener("click", onToggle);
    document.removeEventListener("keydown", onKey);
  };
}
