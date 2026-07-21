const MONTHS = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
];

const pad = (value: number) => String(value).padStart(2, "0");

/** Ticks the About-page clock (uppercase date + 24h HH:MM:SS) once per second. */
export function setupClock(): () => void {
  const dateEl = document.querySelector<HTMLElement>("[data-clock-date]");
  const timeEl = document.querySelector<HTMLElement>("[data-clock-time]");
  if (!(dateEl && timeEl)) {
    return () => {
      // no-op
    };
  }

  const update = () => {
    const now = new Date();
    dateEl.textContent = `${MONTHS[now.getMonth()]} ${now.getDate()}`;
    timeEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  };

  update();
  const id = window.setInterval(update, 1000);
  return () => window.clearInterval(id);
}
