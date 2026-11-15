// Own scoring logic (Progress and Scoring extension). No external code used.

/** Points needed per level. Level 1 starts at 0 points. */
export const POINTS_PER_LEVEL = 50;

export function getLevelInfo(points: number) {
    const level = Math.floor(points / POINTS_PER_LEVEL) + 1;
    const pointsIntoLevel = points % POINTS_PER_LEVEL;
    return {
        level,
        pointsIntoLevel,
        pointsForNext: POINTS_PER_LEVEL,
        progress: pointsIntoLevel / POINTS_PER_LEVEL, // 0..1, drives the progress bar
    };
}