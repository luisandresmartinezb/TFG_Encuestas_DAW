export function calculateReward(stars, comment, progress, goal) {
  if (stars <= 1) return { credit: 0, progress };
  if (stars <= 3) return { credit: 500, progress };
  if (!comment.trim()) return { credit: 0, progress };
  const next = progress + 1;
  return next >= goal ? { credit: 2000, progress: 0 } : { credit: 0, progress: next };
}
