/** Toggles the project-info drawer (button label + Esc to close). */
export function setupProjectInfo(): () => void {
  const toggle =
    document.querySelector<HTMLButtonElement>("[data-info-toggle]");
  const panel = document.querySelector<HTMLElement>("[data-info-panel]");
  if (!(toggle && panel)) {
    return () => {
      // no-op
    };
  }

  // Label lives in a child span so the button's white bar and hover-dim target
  // the text, not the whole bar. Fall back to the button if the span is absent.
  const label =
    toggle.querySelector<HTMLElement>("[data-info-label]") ?? toggle;

  const setOpen = (open: boolean) => {
    panel.classList.toggle("is-open", open);
    panel.setAttribute("aria-hidden", open ? "false" : "true");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    label.textContent = open ? "Close info" : "Project info";
  };

  const onToggle = () => {
    setOpen(!panel.classList.contains("is-open"));
    // Focus stays on the toggle (not trapped in the drawer) so Esc/Enter
    // keep working immediately after a click.
    toggle.focus();
  };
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
