import type {
  CategoryProgressSummary,
  LearningProgressMap,
  LessonDifficulty,
} from '../../learn/types.ts';

interface LearningDashboardProps {
  summaries: readonly CategoryProgressSummary[];
  overall: { completed: number; total: number; percentage: number };
  progress: LearningProgressMap;
  storageLabel: string;
  onSelectLesson: (lessonId: string) => void;
  onResetProgress: () => void;
}

const DIFFICULTY_LABELS: Record<LessonDifficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export function LearningDashboard({
  summaries,
  overall,
  progress,
  storageLabel,
  onSelectLesson,
  onResetProgress,
}: LearningDashboardProps) {
  return (
    <div className="space-y-8">
      <section className="border border-[#E4E2DC] bg-[#FFFFFF] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-[#18181B]">
              Learn Chess
            </h1>
            <p className="mt-1 text-xs text-[#71717A]">
              Structured curriculum with interactive board exercises.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-mono text-sm font-semibold text-[#18181B]">
                {overall.completed} / {overall.total} lessons
              </p>
              <p className="text-xs text-[#71717A]">{overall.percentage}% complete</p>
            </div>
            {overall.completed > 0 && (
              <button
                type="button"
                onClick={onResetProgress}
                className="border border-[#D4D4D8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]"
              >
                Reset Progress
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 h-2 w-full bg-[#ECEAE4]">
          <div
            className="h-full bg-[#3F6212]"
            style={{ width: `${overall.percentage}%` }}
          />
        </div>

        <p className="mt-3 font-mono text-[11px] text-[#71717A]">
          Progress storage: {storageLabel}
        </p>
      </section>

      <div className="space-y-6">
        {summaries.map(({ category, lessons, completedCount, totalCount }) => (
          <section
            key={category.id}
            className="border border-[#E4E2DC] bg-[#FFFFFF]"
          >
            <div className="flex flex-col gap-1 border-b border-[#E4E2DC] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#18181B]">
                  {category.code}. {category.title}
                </h2>
                <p className="text-xs text-[#71717A]">{category.description}</p>
              </div>
              <span className="font-mono text-xs text-[#52525B]">
                {completedCount}/{totalCount} completed
              </span>
            </div>

            <div className="divide-y divide-[#E4E2DC]">
              {lessons.map((lesson) => {
                const record = progress[lesson.id];
                const isCompleted = Boolean(record?.completed);
                const isInProgress = !isCompleted && Boolean(record && record.attempts > 0);

                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => onSelectLesson(lesson.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-3.5 text-left hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#18181B]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#18181B]">
                        {lesson.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#71717A]">
                        {lesson.description}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden font-mono text-[11px] text-[#71717A] sm:inline">
                        {lesson.estimatedMinutes} min
                      </span>
                      <span className="border border-[#E4E2DC] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#52525B]">
                        {DIFFICULTY_LABELS[lesson.difficulty]}
                      </span>
                      <span
                        className={`min-w-[5.5rem] text-right font-mono text-xs font-medium ${
                          isCompleted
                            ? 'text-[#3F6212]'
                            : isInProgress
                              ? 'text-[#A16207]'
                              : 'text-[#71717A]'
                        }`}
                      >
                        {isCompleted
                          ? 'Completed'
                          : isInProgress
                            ? 'In progress'
                            : 'Not started'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

