import { CheckCircle2, Circle, StickyNote, Youtube, FileText, Star, ExternalLink } from 'lucide-react';
import type { Problem, UserProgress } from '../lib/supabase';

interface ProblemRowProps {
  problem: Problem;
  progress: UserProgress | undefined;
  onStatusToggle: (status: 'done' | 'revision') => void;
  onNoteClick: () => void;
  onStarToggle: () => void;
  isAuthenticated: boolean;
}

export function ProblemRow({
  problem, progress, onStatusToggle, onNoteClick, onStarToggle, isAuthenticated
}: ProblemRowProps) {
  const status = progress?.status ?? null;
  const isDone = status === 'done';
  const hasNote = progress?.note && progress.note.trim().length > 0;
  const isStarred = progress?.starred ?? false;

  const practiceUrl =
    (problem as Problem & { practice_url?: string | null }).practice_url ||
    // Fallback: open a LeetCode search for the title if no explicit practice link exists.
    `https://leetcode.com/problemset/?search=${encodeURIComponent(problem.title)}`;

  const youtubeUrl =
    problem.youtube_url ||
    // Fallback: YouTube search
    `https://www.youtube.com/results?search_query=${encodeURIComponent(problem.title + ' dsa')}`;

  const notesUrl =
    problem.notes_url ||
    // Fallback: Google search for notes
    `https://www.google.com/search?q=${encodeURIComponent(problem.title + ' dsa notes')}`;

  const rowBg = isDone
    ? 'bg-emerald-500/[0.04] border-emerald-500/[0.08]'
    : 'bg-transparent border-white/[0.05] hover:bg-white/[0.02]';

  const difficultyChip =
    problem.difficulty === 'Easy'
      ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
      : problem.difficulty === 'Medium'
      ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
      : 'text-red-400 bg-red-500/10 border-red-500/20';

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3.5 border rounded-xl transition-all duration-200 group ${rowBg} sm:gap-0 sm:grid`}
      style={{
        gridTemplateColumns: '64px 1fr 80px 80px 40px 40px 72px',
      }}
    >
      {/* Status checkbox */}
      <button
        onClick={() => isAuthenticated && onStatusToggle('done')}
        title={isAuthenticated ? (isDone ? 'Mark undone' : 'Mark done') : 'Sign in to track'}
        className={`flex-shrink-0 w-8 flex items-center justify-center transition-all duration-200 sm:w-auto sm:justify-self-center sm:ml-1 ${
          isAuthenticated ? 'hover:scale-110' : 'cursor-not-allowed opacity-50'
        }`}
      >
        {isDone ? (
          <CheckCircle2 size={20} className="text-emerald-400" />
        ) : (
          <Circle size={20} className="text-gray-600 group-hover:text-gray-400 transition-colors" />
        )}
      </button>

      {/* Problem title */}
      <div className="flex-1 min-w-0 sm:pr-3">
        <span className={`text-sm font-medium transition-colors ${
          isDone ? 'text-emerald-300' : 'text-gray-200'
        }`}>
          {problem.title}
        </span>
        {hasNote && (
          <div className="flex items-center gap-1 mt-0.5">
            <div className="w-1 h-1 rounded-full bg-amber-400" />
            <span className="text-[10px] text-amber-400/70 truncate max-w-[200px]">{progress!.note}</span>
          </div>
        )}
      </div>

      {/* Resources (external): YouTube + Notes */}
  <div className="hidden sm:flex items-center justify-center gap-1">
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={problem.youtube_url ? 'YouTube' : 'YouTube (search)'}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <Youtube size={14} />
        </a>

        <a
          href={notesUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={problem.notes_url ? 'Notes' : 'Notes (search)'}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-sky-400 hover:bg-sky-500/10 transition-all"
        >
          <FileText size={14} />
        </a>
      </div>

      {/* Practice */}
  <div className="hidden sm:flex items-center justify-center">
        <a
          href={practiceUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="Practice"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all"
        >
          <ExternalLink size={14} />
        </a>
      </div>

      {/* Note (personal) */}
      <button
        onClick={() => isAuthenticated && onNoteClick()}
        title={isAuthenticated ? 'Add note' : 'Sign in to add notes'}
        className={`hidden sm:flex w-8 h-8 rounded-lg items-center justify-center transition-all ${
          hasNote
            ? 'text-amber-400 bg-amber-500/10'
            : isAuthenticated
            ? 'text-gray-500 hover:text-amber-400 hover:bg-amber-500/10'
            : 'text-gray-600 cursor-not-allowed'
        }`}
      >
        <StickyNote size={14} />
      </button>

      {/* Star */}
      <button
        onClick={() => isAuthenticated && onStarToggle()}
        title={isAuthenticated ? (isStarred ? 'Unstar' : 'Star') : 'Sign in to star'}
        className={`hidden sm:flex w-8 h-8 rounded-lg items-center justify-center transition-all ${
          isStarred
            ? 'text-yellow-400 bg-yellow-500/10'
            : isAuthenticated
            ? 'text-gray-500 hover:text-yellow-400 hover:bg-yellow-500/10'
            : 'text-gray-600 cursor-not-allowed'
        }`}
      >
        <Star size={14} className={isStarred ? 'fill-yellow-400' : ''} />
      </button>

      {/* Difficulty */}
      <span
        className={`hidden sm:inline-flex items-center justify-center px-2 py-1 text-[10px] font-semibold rounded-md border ${difficultyChip} justify-self-center`}
        title={`Difficulty: ${problem.difficulty}`}
      >
        {problem.difficulty}
      </span>
    </div>
  );
}
