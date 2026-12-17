import { useCallback, useMemo, useRef, useState } from 'react';
import { LESSON_CATEGORIES, LESSONS } from '../../learn/curriculum.ts';
import {
  computeCategorySummaries,
  computeOverallProgress,
  createProgressStorage,
  recordLessonAttempt,
} from '../../learn/progressStorage.ts';
import type { LearningProgressMap } from '../../learn/types.ts';
import { LearningDashboard } from './LearningDashboard.tsx';
import { LessonPlayer } from './LessonPlayer.tsx';

export function LearnWorkspace() {
  const storageRef = useRef(createProgressStorage());
  const [progress, setProgress] = useState<LearningProgressMap>(() =>
    storageRef.current.load()
  );
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  const summaries = useMemo(
    () => computeCategorySummaries(LESSON_CATEGORIES, LESSONS, progress),
    [progress]
  );

  const overall = useMemo(
    () => computeOverallProgress(LESSONS, progress),
    [progress]
  );

  const activeIndex = useMemo(() => {
    if (!activeLessonId) {
      return -1;
    }
    return LESSONS.findIndex((lesson) => lesson.id === activeLessonId);
  }, [activeLessonId]);

  const activeLesson = activeIndex >= 0 ? LESSONS[activeIndex] ?? null : null;
  const activeCategory = useMemo(() => {
    if (!activeLesson) {
      return null;
    }
    return (
      LESSON_CATEGORIES.find((cat) => cat.id === activeLesson.categoryId) ?? null
    );
  }, [activeLesson]);

  const handleAttempt = useCallback((lessonId: string, completed: boolean) => {
    setProgress((prev) => {
      const next = recordLessonAttempt(prev, lessonId, completed);
      storageRef.current.save(next);
      return next;
    });
  }, []);

  const handleResetProgress = useCallback(() => {
    storageRef.current.clear();
    setProgress({});
  }, []);

  if (activeLesson && activeCategory) {
    return (
      <LessonPlayer
        lesson={activeLesson}
        category={activeCategory}
        isCompleted={Boolean(progress[activeLesson.id]?.completed)}
        hasPrevious={activeIndex > 0}
        hasNext={activeIndex < LESSONS.length - 1}
        onBack={() => setActiveLessonId(null)}
        onPrevious={() => {
          const prev = LESSONS[activeIndex - 1];
          if (prev) setActiveLessonId(prev.id);
        }}
        onNext={() => {
          const next = LESSONS[activeIndex + 1];
          if (next) setActiveLessonId(next.id);
        }}
        onAttempt={handleAttempt}
      />
    );
  }

  return (
    <LearningDashboard
      summaries={summaries}
      overall={overall}
      progress={progress}
      storageLabel={storageRef.current.modeLabel}
      onSelectLesson={(lessonId) => setActiveLessonId(lessonId)}
      onResetProgress={handleResetProgress}
    />
  );
}

