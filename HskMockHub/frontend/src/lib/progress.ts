"use client";

export interface LearningProgress {
  completedUnitIds: string[];
  xp: number;
  streak: number;
}

const STORAGE_KEY = "hskmockhub_learning_progress_v1";

const DEFAULT_PROGRESS: LearningProgress = {
  completedUnitIds: [],
  xp: 0,
  streak: 1,
};

export function loadProgress(): LearningProgress {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return {
      completedUnitIds: Array.isArray(parsed.completedUnitIds) ? parsed.completedUnitIds : [],
      xp: typeof parsed.xp === "number" ? parsed.xp : 0,
      streak: typeof parsed.streak === "number" ? parsed.streak : 1,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function markUnitCompleted(unitId: string, xpReward: number): LearningProgress {
  const current = loadProgress();
  const alreadyDone = current.completedUnitIds.includes(unitId);
  const next: LearningProgress = {
    completedUnitIds: alreadyDone ? current.completedUnitIds : [...current.completedUnitIds, unitId],
    xp: alreadyDone ? current.xp + 5 : current.xp + xpReward,
    streak: alreadyDone ? current.streak : current.streak + 1,
  };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("hsk-progress-updated"));
  }
  return next;
}
