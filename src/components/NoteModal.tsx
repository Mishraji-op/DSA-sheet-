import { useState } from 'react';
import { X, StickyNote, Save } from 'lucide-react';

interface NoteModalProps {
  problemTitle: string;
  initialNote: string;
  onSave: (note: string) => void;
  onClose: () => void;
}

export function NoteModal({ problemTitle, initialNote, onSave, onClose }: NoteModalProps) {
  const [note, setNote] = useState(initialNote);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-[#0f1117] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />

        <div className="p-6">
          <div className="flex items-start justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                <StickyNote size={16} className="text-amber-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm">Add Note</h3>
                <p className="text-gray-400 text-xs mt-0.5 max-w-xs truncate">{problemTitle}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Write your notes, approach, key insights..."
            rows={7}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/40 focus:ring-1 focus:ring-amber-500/20 transition-all text-sm resize-none leading-relaxed"
            autoFocus
          />

          <div className="flex gap-3 mt-4">
            <button
              onClick={onClose}
              className="flex-1 border border-white/10 hover:border-white/20 text-gray-400 hover:text-white py-2.5 rounded-xl transition-all text-sm font-medium"
            >
              Cancel
            </button>
            <button
              onClick={() => { onSave(note); onClose(); }}
              className="flex-1 bg-amber-500/90 hover:bg-amber-400 text-black font-semibold py-2.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2"
            >
              <Save size={14} />
              Save Note
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
