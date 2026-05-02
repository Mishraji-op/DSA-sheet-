import { CheckCircle2, RefreshCw, Star, Target, Flame, TrendingUp, Code2 } from 'lucide-react';
import type { Topic, Problem, UserProgress } from '../lib/supabase';

interface DashboardProps {
  topics: Topic[];
  problems: Problem[];
  progress: Record<string, UserProgress>;
  onSelectTopic: (id: string) => void;
  isAuthenticated: boolean;
}

const difficultyConfig = {
  Easy: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', dot: 'bg-emerald-400' },
  Medium: { color: 'text-amber-400', bg: 'bg-amber-500/10', dot: 'bg-amber-400' },
  Hard: { color: 'text-red-400', bg: 'bg-red-500/10', dot: 'bg-red-400' },
};

export function Dashboard({ topics, problems, progress, onSelectTopic, isAuthenticated }: DashboardProps) {
  const totalProblems = problems.length;
  const totalDone = problems.filter((p) => progress[p.id]?.status === 'done').length;
  const totalRevision = problems.filter((p) => progress[p.id]?.status === 'revision').length;
  const totalStarred = problems.filter((p) => progress[p.id]?.starred).length;
  const overallPct = totalProblems > 0 ? Math.round((totalDone / totalProblems) * 100) : 0;

  const easyProblems = problems.filter((p) => p.difficulty === 'Easy');
  const mediumProblems = problems.filter((p) => p.difficulty === 'Medium');
  const hardProblems = problems.filter((p) => p.difficulty === 'Hard');
  const easyDone = easyProblems.filter((p) => progress[p.id]?.status === 'done').length;
  const mediumDone = mediumProblems.filter((p) => progress[p.id]?.status === 'done').length;
  const hardDone = hardProblems.filter((p) => progress[p.id]?.status === 'done').length;

  const recentlyDone = problems
    .filter((p) => progress[p.id]?.status === 'done')
    .sort((a, b) =>
      new Date(progress[b.id]?.updated_at ?? 0).getTime() -
      new Date(progress[a.id]?.updated_at ?? 0).getTime()
    )
    .slice(0, 5);

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6">
      {/* Hero */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">
          {isAuthenticated ? 'Your DSA Dashboard' : 'DSA Sheet'}
        </h1>
        <p className="text-gray-400 mt-1.5">
          {isAuthenticated
            ? `${totalDone} of ${totalProblems} problems solved — keep going!`
            : 'Track your Data Structures & Algorithms journey'}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: 'Solved',
            value: totalDone,
            total: totalProblems,
            icon: CheckCircle2,
            color: 'text-emerald-400',
            bg: 'from-emerald-500/10 to-emerald-500/5',
            border: 'border-emerald-500/20',
          },
          {
            label: 'Revision',
            value: totalRevision,
            total: totalProblems,
            icon: RefreshCw,
            color: 'text-amber-400',
            bg: 'from-amber-500/10 to-amber-500/5',
            border: 'border-amber-500/20',
          },
          {
            label: 'Starred',
            value: totalStarred,
            total: totalProblems,
            icon: Star,
            color: 'text-yellow-400',
            bg: 'from-yellow-500/10 to-yellow-500/5',
            border: 'border-yellow-500/20',
          },
          {
            label: 'Remaining',
            value: totalProblems - totalDone - totalRevision,
            total: totalProblems,
            icon: Target,
            color: 'text-sky-400',
            bg: 'from-sky-500/10 to-sky-500/5',
            border: 'border-sky-500/20',
          },
        ].map(({ label, value, total, icon: Icon, color, bg, border }) => (
          <div
            key={label}
            className={`bg-gradient-to-br ${bg} border ${border} rounded-2xl p-5`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-400 text-sm font-medium">{label}</span>
              <Icon size={16} className={color} />
            </div>
            <div className="flex items-end gap-1.5">
              <span className={`text-3xl font-bold ${color}`}>{value}</span>
              <span className="text-gray-600 text-sm pb-1">/ {total}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Difficulty breakdown */}
        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-5">
            <Flame size={16} className="text-orange-400" />
            <h2 className="text-white font-semibold text-sm">Difficulty Breakdown</h2>
          </div>
          <div className="space-y-4">
            {(
              [
                { label: 'Easy', done: easyDone, total: easyProblems.length },
                { label: 'Medium', done: mediumDone, total: mediumProblems.length },
                { label: 'Hard', done: hardDone, total: hardProblems.length },
              ] as const
            ).map(({ label, done, total }) => {
              const cfg = difficultyConfig[label];
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              return (
                <div key={label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                      <span className={`text-sm font-medium ${cfg.color}`}>{label}</span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {done}/{total}
                    </span>
                  </div>
                  <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${cfg.bg} border-0`}
                      style={{
                        width: `${pct}%`,
                        background: label === 'Easy' ? '#34d399' : label === 'Medium' ? '#fbbf24' : '#f87171',
                        opacity: 0.8,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Overall circular indicator */}
          <div className="mt-6 flex items-center justify-center">
            <div className="relative w-24 h-24">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2.5" />
                <circle
                  cx="18" cy="18" r="15.5"
                  fill="none"
                  stroke="url(#grad)"
                  strokeWidth="2.5"
                  strokeDasharray={`${overallPct * 0.974} 100`}
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-white font-bold text-lg leading-none">{overallPct}%</span>
                <span className="text-gray-500 text-[10px] mt-0.5">complete</span>
              </div>
            </div>
          </div>
        </div>

        {/* Topic progress */}
        <div className="lg:col-span-2 bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={16} className="text-sky-400" />
            <h2 className="text-white font-semibold text-sm">Topic Progress</h2>
          </div>
          <div className="space-y-3 overflow-y-auto max-h-64 pr-1">
            {topics.map((topic) => {
              const topicProblems = problems.filter((p) => p.topic_id === topic.id);
              const topicDone = topicProblems.filter((p) => progress[p.id]?.status === 'done').length;
              const pct = topicProblems.length > 0 ? Math.round((topicDone / topicProblems.length) * 100) : 0;

              return (
                <button
                  key={topic.id}
                  onClick={() => onSelectTopic(topic.id)}
                  className="w-full group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-300 group-hover:text-white transition-colors text-left">
                      {topic.name}
                    </span>
                    <span className={`text-xs font-semibold ${pct === 100 ? 'text-emerald-400' : 'text-gray-500'}`}>
                      {topicDone}/{topicProblems.length}
                    </span>
                  </div>
                  <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700 group-hover:opacity-100"
                      style={{
                        width: `${pct}%`,
                        background: pct === 100 ? '#34d399' : 'linear-gradient(to right, #38bdf8, #22d3ee)',
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recently solved */}
      {recentlyDone.length > 0 && (
        <div className="mt-6 bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Code2 size={16} className="text-emerald-400" />
            <h2 className="text-white font-semibold text-sm">Recently Solved</h2>
          </div>
          <div className="space-y-2">
            {recentlyDone.map((problem) => {
              const diff = difficultyConfig[problem.difficulty];
              return (
                <div key={problem.id} className="flex items-center gap-3 py-2">
                  <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                  <span className="text-sm text-gray-300 flex-1">{problem.title}</span>
                  <span className={`text-xs font-medium ${diff.color}`}>{problem.difficulty}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!isAuthenticated && (
        <div className="mt-6 bg-sky-500/5 border border-sky-500/20 rounded-2xl p-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center mx-auto mb-3">
            <Target size={20} className="text-sky-400" />
          </div>
          <h3 className="text-white font-semibold mb-1">Track Your Progress</h3>
          <p className="text-gray-400 text-sm">Sign in to save your progress, add notes, and track revisions across all devices.</p>
        </div>
      )}
    </div>
  );
}
