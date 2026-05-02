import { useState } from 'react';
import { CheckCircle2, Star, Filter, ChevronDown } from 'lucide-react';
import type { Topic, Problem, UserProgress } from '../lib/supabase';
import { ProblemRow } from './ProblemRow';
import { NoteModal } from './NoteModal';

type FilterType = 'all' | 'done' | 'revision' | 'starred' | 'undone';

interface TopicViewProps {
  topic: Topic;
  problems: Problem[];
  progress: Record<string, UserProgress>;
  onUpdateProgress: (
    problemId: string,
    fields: { status?: 'done' | 'revision' | null; note?: string; starred?: boolean }
  ) => void;
  isAuthenticated: boolean;
}

export function TopicView({ topic, problems, progress, onUpdateProgress, isAuthenticated }: TopicViewProps) {
  const [noteTarget, setNoteTarget] = useState<Problem | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');
  const [showFilter, setShowFilter] = useState(false);

  const done = problems.filter((p) => progress[p.id]?.status === 'done').length;
  const starred = problems.filter((p) => progress[p.id]?.starred).length;
  const pct = problems.length > 0 ? Math.round((done / problems.length) * 100) : 0;

  const filteredProblems = problems.filter((p) => {
    if (filter === 'done') return progress[p.id]?.status === 'done';
    if (filter === 'starred') return progress[p.id]?.starred;
    if (filter === 'undone') return !progress[p.id]?.status;
    return true;
  });

  const handleStatusToggle = (problem: Problem, clickedStatus: 'done' | 'revision') => {
    const current = progress[problem.id]?.status ?? null;
    const newStatus = current === clickedStatus ? null : clickedStatus;
    onUpdateProgress(problem.id, { status: newStatus });
  };

  const filterOptions: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'All Problems' },
    { value: 'undone', label: 'Not Done' },
    { value: 'done', label: 'Done' },
    { value: 'starred', label: 'Starred' },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Topic header */}
      <div className="px-6 pt-6 pb-5 border-b border-white/[0.06]">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-white">{topic.name}</h1>
            <p className="text-gray-500 text-sm mt-1">
              {problems.length} problems &middot; {done} completed
            </p>
          </div>

          {/* Stats chips */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
              <CheckCircle2 size={13} className="text-emerald-400" />
              <span className="text-emerald-400 text-xs font-semibold">{done}</span>
              <span className="text-emerald-400/60 text-xs">done</span>
            </div>
            <div className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/20 px-3 py-1.5 rounded-lg">
              <Star size={13} className="text-yellow-400" />
              <span className="text-yellow-400 text-xs font-semibold">{starred}</span>
              <span className="text-yellow-400/60 text-xs">starred</span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-gray-500">Progress</span>
            <span className="text-xs font-bold text-sky-400">{pct}%</span>
          </div>
          <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-500 to-cyan-400 rounded-full transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Table header row */}
      <div className="px-6 pt-4 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-wider font-semibold">
          <span className="w-6 text-center">#</span>
          <span className="w-6" />
          <span>Problem</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500 uppercase tracking-wider font-semibold">
            <span>Difficulty</span>
            <span className="w-20 text-center">Resource</span>
            <span className="w-20 text-center">Practice</span>
            <span className="w-8 text-center">Note</span>
            <span className="w-8 text-center">Rev</span>
            <span className="w-8 text-center">Star</span>
          </div>

          {/* Filter dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowFilter(!showFilter)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                filter !== 'all'
                  ? 'bg-sky-500/15 border-sky-500/30 text-sky-400'
                  : 'bg-white/[0.03] border-white/10 text-gray-400 hover:text-white hover:border-white/20'
              }`}
            >
              <Filter size={12} />
              {filterOptions.find((f) => f.value === filter)?.label}
              <ChevronDown size={12} className={`transition-transform ${showFilter ? 'rotate-180' : ''}`} />
            </button>

            {showFilter && (
              <div className="absolute right-0 top-full mt-1.5 w-40 bg-[#0f1117] border border-white/10 rounded-xl shadow-xl z-20 overflow-hidden">
                {filterOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => { setFilter(opt.value); setShowFilter(false); }}
                    className={`w-full text-left px-4 py-2.5 text-xs transition-colors ${
                      filter === opt.value
                        ? 'bg-sky-500/15 text-sky-400'
                        : 'text-gray-400 hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Problem list */}
      <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-1.5">
        {filteredProblems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-600">
            <Filter size={32} className="mb-3 opacity-50" />
            <p className="text-sm">No problems match this filter</p>
          </div>
        ) : (
          filteredProblems.map((problem) => (
            <ProblemRow
              key={problem.id}
              problem={problem}
              progress={progress[problem.id]}
              onStatusToggle={(status) => handleStatusToggle(problem, status)}
              onNoteClick={() => setNoteTarget(problem)}
              onStarToggle={() =>
                onUpdateProgress(problem.id, { starred: !(progress[problem.id]?.starred ?? false) })
              }
              isAuthenticated={isAuthenticated}
            />
          ))
        )}
      </div>

      {noteTarget && (
        <NoteModal
          problemTitle={noteTarget.title}
          initialNote={progress[noteTarget.id]?.note ?? ''}
          onSave={(note) => onUpdateProgress(noteTarget.id, { note })}
          onClose={() => setNoteTarget(null)}
        />
      )}
    </div>
  );
}
