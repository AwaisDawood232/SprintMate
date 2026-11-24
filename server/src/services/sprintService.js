const DAY = 24 * 60 * 60 * 1000;

// Returns midnight (UTC) of a date as a timestamp.
export const dayStart = (date) => {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d.getTime();
};

// Finds the moment an issue was last moved to Done.
const doneTime = (issue) => {
  const entry = [...issue.history].reverse().find((h) => h.field === 'status' && h.to === 'done');
  return new Date(entry?.at || issue.updatedAt).getTime();
};

// Builds the burndown data: one point per day with the ideal and the remaining story points.
export const computeBurndown = (sprint, issues) => {
  const work = issues.filter((i) => i.type !== 'epic');
  const scope = work.reduce((sum, i) => sum + (i.storyPoints || 0), 0);
  const start = dayStart(sprint.startDate);
  const end = Math.max(dayStart(sprint.endDate), start);
  const today = sprint.status === 'completed' ? dayStart(sprint.completedAt) : dayStart(Date.now());
  const days = Math.min(Math.round((end - start) / DAY), 120);
  const finished = work.filter((i) => i.status === 'done').map((i) => ({ points: i.storyPoints || 0, at: doneTime(i) }));

  const points = [];
  for (let n = 0; n <= days; n++) {
    const t = start + n * DAY;
    const burned = finished.filter((f) => f.at < t + DAY).reduce((sum, f) => sum + f.points, 0);
    points.push({
      date: new Date(t).toISOString().slice(0, 10),
      ideal: days ? Math.round((scope - (scope * n) / days) * 10) / 10 : 0,
      remaining: t <= today ? scope - burned : null,
    });
  }
  return points;
};

