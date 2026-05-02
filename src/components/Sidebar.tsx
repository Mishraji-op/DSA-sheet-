import {
  Layers, Type, Link2, List, Search, GitBranch,
  ArrowUpDown, Hash, Network, Zap, TrendingUp, Cpu,
  MoveHorizontal, ChevronsRight, Binary, X, Code2
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Topic, Problem, UserProgress } from '../lib/supabase';

const iconMap: Record<string, LucideIcon> = {
  layers: Layers,
  type: Type,
  link: Link2,
  stack: List,
  search: Search,
  'git-branch': GitBranch,
  'arrow-up-down': ArrowUpDown,
  hash: Hash,
  network: Network,
  binary: Binary,
  zap: Zap,
  'trending-up': TrendingUp,
  cpu: Cpu,
  'move-horizontal': MoveHorizontal,
  'chevrons-right': ChevronsRight,
};

interface SidebarProps {
  topics: Topic[];
  problems: Problem[];
  progress: Record<string, UserProgress>;
  selectedTopicId: string | null;
  onSelectTopic: (id: string) => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({
  topics, problems, progress, selectedTopicId, onSelectTopic, mobileOpen, onMobileClose
}: SidebarProps) {
  const getTopicStats = (topicId: string) => {
    const topicProblems = problems.filter((p) => p.topic_id === topicId);
    const done = topicProblems.filter((p) => progress[p.id]?.status === 'done').length;
    return { total: topicProblems.length, done };
  };

  const totalProblems = problems.length;
  const totalDone = problems.filter((p) => progress[p.id]?.status === 'done').length;
  const totalRevision = problems.filter((p) => progress[p.id]?.status === 'revision').length;
  const overallPct = totalProblems > 0 ? Math.round((totalDone / totalProblems) * 100) : 0;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 pt-6 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center">
            <Code2 size={16} className="text-white" />
          </div>
          <div>
            <span className="text-white font-bold text-base leading-none">Mishraji</span>
            <span className="text-sky-400 font-bold text-base leading-none"> DSA Sheet</span>
          </div>
        </div>
        <p className="text-[11px] text-gray-500 mt-2 italic leading-snug px-0.5">
          "The goal isn't to solve more — it's to think better"
        </p>
      </div>

      {/* Overall progress card */}
      <div className="mx-4 mt-4 mb-5 p-4 rounded-xl bg-white/[0.03] border border-white/[0.07]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400 font-medium">Overall Progress</span>
          <span className="text-xs font-bold text-sky-400">{overallPct}%</span>
        </div>
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mb-3">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-cyan-400 rounded-full transition-all duration-500"
            style={{ width: `${overallPct}%` }}
          />
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-xs text-gray-400">{totalDone} done</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="text-xs text-gray-400">{totalRevision} revision</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-white/20" />
            <span className="text-xs text-gray-400">{totalProblems - totalDone - totalRevision} left</span>
          </div>
        </div>
      </div>

      {/* Topic list */}
      <div className="flex-1 overflow-y-auto px-3 space-y-0.5 pb-6 scrollbar-hide">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 px-2 mb-2">
          Topics
        </p>
        {topics.map((topic) => {
          const Icon = iconMap[topic.icon] ?? Layers;
          const { total, done } = getTopicStats(topic.id);
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
          const isActive = selectedTopicId === topic.id;

          return (
            <button
              key={topic.id}
              onClick={() => { onSelectTopic(topic.id); onMobileClose(); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-150 group ${
                isActive
                  ? 'bg-sky-500/15 text-sky-300'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/[0.04]'
              }`}
            >
              <Icon
                size={15}
                className={`flex-shrink-0 transition-colors ${isActive ? 'text-sky-400' : 'text-gray-500 group-hover:text-gray-300'}`}
              />
              <span className="flex-1 text-sm font-medium truncate">{topic.name}</span>
              <div className="flex items-center gap-2">
                <div className="w-12 h-1 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      pct === 100 ? 'bg-emerald-400' : isActive ? 'bg-sky-400' : 'bg-gray-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className={`text-[10px] font-medium min-w-[28px] text-right ${
                  pct === 100 ? 'text-emerald-400' : isActive ? 'text-sky-400' : 'text-gray-600'
                }`}>
                  {done}/{total}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:flex flex-col w-64 h-screen bg-[#0a0d12] border-r border-white/[0.07] flex-shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/70" onClick={onMobileClose} />
          <aside className="relative w-72 h-full bg-[#0a0d12] border-r border-white/[0.07] flex flex-col overflow-hidden">
            <button
              onClick={onMobileClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-white z-10"
            >
              <X size={20} />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
