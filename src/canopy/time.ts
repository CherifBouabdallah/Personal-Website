/**
 * Now, unless the address says otherwise: ?light=18.5 shows the site as it looks
 * at 18:30 today. For checking the light at other hours.
 */
const forced = new URLSearchParams(window.location.search).get("light");

export function siteTime(): Date {
  const now = new Date();
  if (forced === null || Number.isNaN(Number(forced))) return now;
  const [hour, minute] = lausanneTime(now).split(":").map(Number);
  return new Date(now.getTime() + (Number(forced) - hour - minute / 60) * 3_600_000);
}

export const lausanneTime = (date: Date) =>
  date.toLocaleTimeString("en-GB", { timeZone: "Europe/Zurich", hour: "2-digit", minute: "2-digit" });
