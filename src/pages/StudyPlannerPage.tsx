import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, Flame } from 'lucide-react';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

const ALL_SUBJECTS = [
  'Indian Polity',
  'Indian Economy',
  'Modern History',
  'Geography & Environment',
  'CSAT Paper II',
  'GS-IV Ethics',
  'Current Affairs',
];

export function StudyPlannerPage() {
  const plannerConfig = useMarketplaceStore((s) => s.plannerConfig);
  const plannerTasks = useMarketplaceStore((s) => s.plannerTasks);
  const generatePlannerTasks = useMarketplaceStore((s) => s.generatePlannerTasks);
  const togglePlannerTask = useMarketplaceStore((s) => s.togglePlannerTask);

  const [subjects, setSubjects] = useState<string[]>(plannerConfig.subjects);
  const [hoursPerDay, setHoursPerDay] = useState<number>(plannerConfig.hoursPerDay);
  const [examDate, setExamDate] = useState<string>(plannerConfig.examDate);
  const [nowMs] = useState(() => Date.now());

  const toggleSubject = (subj: string) => {
    setSubjects((prev) =>
      prev.includes(subj) ? prev.filter((s) => s !== subj) : [...prev, subj]
    );
  };

  const completedCount = plannerTasks.filter((t) => t.done).length;
  const daysToExam = Math.max(
    1,
    Math.ceil((new Date(examDate).getTime() - nowMs) / (1000 * 60 * 60 * 24))
  );

  return (
    <div>
      <section className="bg-[#60cdff] text-[#000000] py-10 sm:py-12">
        <div className="container-page max-w-[1040px] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <Link
              to="/study"
              className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to My study</span>
            </Link>
            <h1 className="type-heading-xl text-[#000000]">Daily study planner</h1>
            <p className="type-body-lg text-[#000000]">
              Balance lectures, DPPs, and timed tests around your daily study budget.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-[12px] bg-[#ffffff] border border-[#000000] inline-flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#000000]" aria-hidden="true" />
              <span className="type-body-strong text-[#000000]">
                {plannerConfig.streakDays}-day streak
              </span>
            </div>
            <div className="px-4 py-2.5 rounded-[12px] bg-[#000000] text-[#ffffff]">
              <span className="type-body-strong">{daysToExam} days</span>{' '}
              <span className="type-caption text-[#60cdff]">to target</span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#f0f2f9] py-12 sm:py-16 min-h-[calc(100vh-220px)]">
        <div className="container-page max-w-[1040px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Configurator */}
            <div className="lg:col-span-5 bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-6 space-y-5">
              <h2 className="type-card-title text-[#000000]">Configure daily schedule</h2>

              <div className="space-y-2">
                <p className="type-body-strong text-[#000000]">Active subjects</p>
                <div className="flex flex-wrap gap-2">
                  {ALL_SUBJECTS.map((subj) => {
                    const active = subjects.includes(subj);
                    return (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => toggleSubject(subj)}
                        className={`px-3.5 py-2 min-h-[44px] rounded-[4px] type-caption font-bold cursor-pointer border ${
                          active
                            ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                            : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc]'
                        }`}
                      >
                        {subj}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <label htmlFor="planner-hours" className="type-body-strong text-[#000000]">
                    Study hours / day
                  </label>
                  <span className="type-body-strong text-[#000000]">{hoursPerDay} hrs</span>
                </div>
                <input
                  id="planner-hours"
                  type="range"
                  min={2}
                  max={12}
                  value={hoursPerDay}
                  onChange={(e) => setHoursPerDay(Number(e.target.value))}
                  className="w-full accent-[#000000]"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="planner-date" className="block type-body-strong text-[#000000]">
                  Target exam date
                </label>
                <input
                  id="planner-date"
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="input-plain w-full px-3.5 py-2.5"
                />
              </div>

              <button
                type="button"
                onClick={() => generatePlannerTasks({ subjects, hoursPerDay, examDate })}
                className="button-primary w-full py-3"
              >
                Generate today&apos;s plan
              </button>
            </div>

            {/* Daily Checklist */}
            <div className="lg:col-span-7 bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="type-card-title text-[#000000]">Today&apos;s to-do</h2>
                <span className="type-caption text-[#545d68]">
                  {completedCount} of {plannerTasks.length} completed
                </span>
              </div>

              <div className="divide-y divide-[#cccccc]">
                {plannerTasks.map((task) => (
                  <label
                    key={task.id}
                    className="py-4 flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={task.done}
                        onClick={() => togglePlannerTask(task.id)}
                        className={`w-6 h-6 rounded-full border inline-flex items-center justify-center shrink-0 mt-0.5 cursor-pointer ${
                          task.done
                            ? 'bg-[#000000] border-[#000000] text-[#ffffff]'
                            : 'bg-[#ffffff] border-[#929496]'
                        }`}
                      >
                        {task.done && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      </button>
                      <div>
                        <span className="px-2.5 py-0.5 rounded-[6px] bg-[#f0f2f9] border border-[#cccccc] type-ui-small text-[#000000]">
                          {task.kind} • {task.subject}
                        </span>
                        <p
                          className={`type-body-md mt-1.5 ${
                            task.done ? 'line-through text-[#696969]' : 'text-[#000000]'
                          }`}
                        >
                          {task.title}
                        </p>
                      </div>
                    </div>
                    <span className="type-caption text-[#545d68] whitespace-nowrap">
                      {task.durationMinutes} min
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
