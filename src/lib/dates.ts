/** Turns a deadline into plain words, for example "Closes in 5 days" or "Closed". */
export function describeDeadline(deadline: string, now: Date = new Date()): string {
  const ms = new Date(deadline).getTime() - now.getTime();
  if (ms <= 0) return "Closed";
  const hours = Math.floor(ms / 3_600_000);
  if (hours < 1) return "Closes in less than an hour";
  if (hours < 24) return `Closes in ${hours} ${hours === 1 ? "hour" : "hours"}`;
  const days = Math.floor(hours / 24);
  return `Closes in ${days} ${days === 1 ? "day" : "days"}`;
}
