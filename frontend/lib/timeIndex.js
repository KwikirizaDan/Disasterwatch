/** Index of the latest step at or before `value` ("live" or ISO). Steps are oldest first. */
export function indexForTime(steps, value) {
  if (!steps.length) return 0;
  if (value === "live" || value == null) return steps.length - 1;
  const t = new Date(value).getTime();
  let idx = 0;
  steps.forEach((s, i) => {
    if (new Date(s.at).getTime() <= t) idx = i;
  });
  return idx;
}
