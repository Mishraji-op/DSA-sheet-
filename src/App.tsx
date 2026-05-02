import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { useDSAData } from './hooks/useDSAData';
import { Header } from './components/Header';
import { AuthModal } from './components/AuthModal';
import { CheckCircle2, RefreshCw, Star, Filter, ChevronDown, StickyNote, Code2 } from 'lucide-react';
import type { Problem, ProgressStatus, Subcategory } from './lib/supabase';
import { ProblemRow } from './components/ProblemRow';
import { NoteModal } from './components/NoteModal';

type FilterType = 'all' | 'done' | 'revision' | 'starred' | 'undone';

const subcategories: Subcategory[] = ['Easy', 'Medium', 'Hard', 'Expert'];

const subcatConfig: Record<Subcategory, { color: string; text: string }> = {
  Easy: { color: '#34d399', text: 'text-emerald-400' },
  Medium: { color: '#fbbf24', text: 'text-amber-400' },
  Hard: { color: '#f87171', text: 'text-red-400' },
  Expert: { color: '#d946ef', text: 'text-fuchsia-400' },
};

export default function App() {
  const { user, loading: authLoading, signIn, signUp, signOut } = useAuth();
  const { topics, problems, progress, loading: dataLoading, updateProgress } = useDSAData(user?.id ?? null);

  const [showAuth, setShowAuth] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');
  const [showFilter, setShowFilter] = useState(false);
  const [noteTarget, setNoteTarget] = useState<Problem | null>(null);
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(() => new Set(topics.map((t) => t.id)));
  const [expandedSubcats, setExpandedSubcats] = useState<Set<string>>(new Set());

  const isLoading = authLoading || dataLoading;

  const totalProblems = problems.length;
  const totalDone = problems.filter((p) => progress[p.id]?.status === 'done').length;
  const totalRevision = problems.filter((p) => progress[p.id]?.status === 'revision').length;
  const totalStarred = problems.filter((p) => progress[p.id]?.starred).length;
  const overallPct = totalProblems > 0 ? Math.round((totalDone / totalProblems) * 100) : 0;

  const easyProblems = problems.filter((p) => p.subcategory === 'Easy');
  const mediumProblems = problems.filter((p) => p.subcategory === 'Medium');
  const hardProblems = problems.filter((p) => p.subcategory === 'Hard');
  const expertProblems = problems.filter((p) => p.subcategory === 'Expert');
  const easyDone = easyProblems.filter((p) => progress[p.id]?.status === 'done').length;
  const mediumDone = mediumProblems.filter((p) => progress[p.id]?.status === 'done').length;
  const hardDone = hardProblems.filter((p) => progress[p.id]?.status === 'done').length;
  const expertDone = expertProblems.filter((p) => progress[p.id]?.status === 'done').length;

  const toggleTopic = (id: string) => {
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSubcat = (key: string) => {
    setExpandedSubcats((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleStatusToggle = (problem: Problem, clickedStatus: 'done' | 'revision') => {
    const current = progress[problem.id]?.status ?? null;
    const newStatus: ProgressStatus = current === clickedStatus ? null : clickedStatus;
    updateProgress(problem.id, { status: newStatus });
  };

  const filterOptions: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'All Problems' },
    { value: 'undone', label: 'Not Done' },
    { value: 'done', label: 'Done' },
    { value: 'revision', label: 'Revision' },
    { value: 'starred', label: 'Starred' },
  ];

  const applyFilter = (probs: Problem[]) => {
    if (filter === 'done') return probs.filter((p) => progress[p.id]?.status === 'done');
    if (filter === 'revision') return probs.filter((p) => progress[p.id]?.status === 'revision');
    if (filter === 'starred') return probs.filter((p) => progress[p.id]?.starred);
    if (filter === 'undone') return probs.filter((p) => !progress[p.id]?.status);
    return probs;
  };

  return (
    <div className="flex h-screen bg-[#080b10] text-white overflow-hidden font-sans">
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header
          user={user}
          onMenuToggle={() => {}}
          onAuthClick={() => setShowAuth(true)}
          onSignOut={signOut}
        />

        <main className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex flex-col items-center gap-3">
                <div className="relative w-10 h-10">
                  <div className="absolute inset-0 rounded-full border-2 border-sky-500/20" />
                  <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-sky-500 animate-spin" />
                </div>
                <span className="text-gray-500 text-sm">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
              {/* Page header */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-9 h-9 rounded-lg bg-sky-500 flex items-center justify-center">
                      <Code2 size={18} className="text-white" />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-white">Mishraji DSA Sheet</h1>
                  </div>
                  <p className="text-gray-500 text-sm italic mt-1">
                    "The goal isn't to solve more — it's to think better"
                  </p>
                  <p className="text-gray-600 text-xs mt-1">
                    {totalDone} of {totalProblems} solved &middot; {overallPct}% complete
                  </p>
                  {/* Overall progress bar */}
                  <div className="mt-3 w-64">
                    <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-sky-500 to-cyan-400 rounded-full transition-all duration-700"
                        style={{ width: `${overallPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Difficulty breakdown - top right */}
                <div className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-4 min-w-[220px]">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-3">Difficulty Breakdown</p>
                  <div className="space-y-3">
                    {(
                      [
                        { label: 'Easy', done: easyDone, total: easyProblems.length, color: '#34d399', text: 'text-emerald-400' },
                        { label: 'Medium', done: mediumDone, total: mediumProblems.length, color: '#fbbf24', text: 'text-amber-400' },
                        { label: 'Hard', done: hardDone, total: hardProblems.length, color: '#f87171', text: 'text-red-400' },
                        { label: 'Expert', done: expertDone, total: expertProblems.length, color: '#d946ef', text: 'text-fuchsia-400' },
                      ] as const
                    ).map(({ label, done, total, color, text }) => {
                      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                      return (
                        <div key={label}>
                          <div className="flex items-center justify-between mb-1">
                            <span className={`text-xs font-medium ${text}`}>{label}</span>
                            <span className="text-[10px] text-gray-500">{done}/{total}</span>
                          </div>
                          <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-700"
                              style={{ width: `${pct}%`, background: color, opacity: 0.8 }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Stats row + filter */}
              <div className="flex items-center gap-2 flex-wrap mb-6">
                <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
                  <CheckCircle2 size={13} className="text-emerald-400" />
                  <span className="text-emerald-400 text-xs font-semibold">{totalDone}</span>
                  <span className="text-emerald-400/60 text-xs">done</span>
                </div>
                <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg">
                  <RefreshCw size={13} className="text-amber-400" />
                  <span className="text-amber-400 text-xs font-semibold">{totalRevision}</span>
                  <span className="text-amber-400/60 text-xs">revision</span>
                </div>
                <div className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/20 px-3 py-1.5 rounded-lg">
                  <Star size={13} className="text-yellow-400" />
                  <span className="text-yellow-400 text-xs font-semibold">{totalStarred}</span>
                  <span className="text-yellow-400/60 text-xs">starred</span>
                </div>

                <div className="flex-1" />

                {/* Filter */}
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

              {/* All topics with subcategory sections */}
              <div className="space-y-6">
                {topics.map((topic) => {
                  const topicProblems = problems.filter((p) => p.topic_id === topic.id);
                  const topicDone = topicProblems.filter((p) => progress[p.id]?.status === 'done').length;
                  const topicPct = topicProblems.length > 0 ? Math.round((topicDone / topicProblems.length) * 100) : 0;
                  const isExpandedTopic = expandedTopics.has(topic.id);

                  return (
                    <div key={topic.id} id={`topic-${topic.id}`} className="scroll-mt-4">
                      {/* Topic header - collapsible */}
                      <button
                        onClick={() => toggleTopic(topic.id)}
                        className="w-full flex items-center gap-3 px-4 py-3 bg-white/[0.02] border border-white/[0.06] rounded-xl hover:bg-white/[0.04] transition-all group"
                      >
                        <ChevronDown
                          size={16}
                          className={`text-gray-500 transition-transform duration-200 ${isExpandedTopic ? '' : '-rotate-90'}`}
                        />
                        <span className="text-sm font-semibold text-gray-200 group-hover:text-white transition-colors">
                          {topic.name}
                        </span>
                        <div className="flex-1" />
                        <div className="flex items-center gap-3">
                          <div className="w-20 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${topicPct}%`,
                                background: topicPct === 100 ? '#34d399' : 'linear-gradient(to right, #38bdf8, #22d3ee)',
                              }}
                            />
                          </div>
                          <span className={`text-xs font-medium min-w-[36px] text-right ${
                            topicPct === 100 ? 'text-emerald-400' : 'text-gray-500'
                          }`}>
                            {topicDone}/{topicProblems.length}
                          </span>
                        </div>
                      </button>

                      {/* Subcategory sections */}
                      {isExpandedTopic && (
                        <div className="mt-3 space-y-4 pl-2">
                          {subcategories.map((subcat) => {
                            const subcatProblems = topicProblems.filter((p) => p.subcategory === subcat);
                            if (subcatProblems.length === 0) return null;

                            const filteredProblems = applyFilter(subcatProblems);
                            if (filteredProblems.length === 0 && filter !== 'all') return null;

                            const subcatDone = subcatProblems.filter((p) => progress[p.id]?.status === 'done').length;
                            const subcatKey = `${topic.id}-${subcat}`;
                            const isExpandedSubcat = expandedSubcats.has(subcatKey);
                            const cfg = subcatConfig[subcat];

                            return (
                              <div key={subcatKey}>
                                {/* Subcategory header */}
                                <button
                                  onClick={() => toggleSubcat(subcatKey)}
                                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg border transition-all ${
                                    isExpandedSubcat
                                      ? `bg-white/[0.04] border-white/[0.08]`
                                      : `bg-white/[0.01] border-white/[0.04] hover:bg-white/[0.03]`
                                  }`}
                                >
                                  <ChevronDown
                                    size={14}
                                    className={`transition-transform duration-200 ${isExpandedSubcat ? '' : '-rotate-90'}`}
                                    style={{ color: cfg.color }}
                                  />
                                  <span className={`text-xs font-semibold uppercase tracking-wider ${cfg.text}`}>
                                    {subcat}
                                  </span>
                                  <span className={`text-xs font-medium ${cfg.text} ml-auto`}>
                                    {subcatDone}/{subcatProblems.length}
                                  </span>
                                </button>

                                {/* Problems in subcategory */}
                                {isExpandedSubcat && (
                                  <div className="mt-2 space-y-1 ml-2">
                                    {/* Column headers */}
                                    <div
                                      className="hidden sm:grid items-center px-4 py-2 text-[10px] font-semibold uppercase tracking-widest text-gray-600"
                                      style={{ gridTemplateColumns: '64px 1fr 80px 80px 40px 40px 72px' }}
                                    >
                                      <span className="text-center">Status</span>
                                      <span className="pl-1">Problem</span>
                                      <span className="text-center">Resources</span>
                                      <span className="text-center">Practice</span>
                                      <span className="text-center">Notes</span>
                                      <span className="text-center">Star</span>
                                      <span className="text-center">Difficulty</span>
                                    </div>

                                    {filteredProblems.map((problem) => (
                                      <div key={problem.id} className="space-y-1">
                                        {/* Problem row */}
                                        <ProblemRow
                                          problem={problem}
                                          progress={progress[problem.id]}
                                          onStatusToggle={(status) => handleStatusToggle(problem, status)}
                                          onNoteClick={() => setNoteTarget(problem)}
                                          onStarToggle={() =>
                                            updateProgress(problem.id, { starred: !(progress[problem.id]?.starred ?? false) })
                                          }
                                          isAuthenticated={!!user}
                                        />
                                      </div>
                                    ))}

                                    {filteredProblems.length === 0 && (
                                      <div className="text-center py-4 text-gray-600 text-xs">
                                        No problems match this filter
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Sign in prompt */}
              {!user && (
                <div className="mt-8 bg-sky-500/5 border border-sky-500/20 rounded-2xl p-6 text-center">
                  <StickyNote size={20} className="text-sky-400 mx-auto mb-2" />
                  <h3 className="text-white font-semibold mb-1">Track Your Progress</h3>
                  <p className="text-gray-400 text-sm">Sign in to save your progress, add notes, and track revisions across all devices.</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onSignIn={async (email, password) => {
            const result = await signIn(email, password);
            return { error: result.error };
          }}
          onSignUp={async (email, password) => {
            const result = await signUp(email, password);
            return { error: result.error };
          }}
        />
      )}

      {noteTarget && (
        <NoteModal
          problemTitle={noteTarget.title}
          initialNote={progress[noteTarget.id]?.note ?? ''}
          onSave={(note) => updateProgress(noteTarget.id, { note })}
          onClose={() => setNoteTarget(null)}
        />
      )}
    </div>
  );
}
