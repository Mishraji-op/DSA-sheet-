import { Menu, User, LogOut, LogIn, Code2 } from 'lucide-react';

interface HeaderProps {
  user: { email?: string } | null;
  onMenuToggle: () => void;
  onAuthClick: () => void;
  onSignOut: () => void;
}

export function Header({ user, onMenuToggle, onAuthClick, onSignOut }: HeaderProps) {
  return (
    <header className="h-14 bg-[#0a0d12]/80 backdrop-blur-xl border-b border-white/[0.07] flex items-center px-4 gap-3 flex-shrink-0 sticky top-0 z-30">
      {/* Mobile menu toggle */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition-all"
      >
        <Menu size={18} />
      </button>

      {/* Logo in header for mobile */}
      <div className="lg:hidden flex items-center gap-2">
        <div className="w-6 h-6 rounded-md bg-sky-500 flex items-center justify-center">
          <Code2 size={12} className="text-white" />
        </div>
        <span className="text-white font-bold text-sm">Mishraji DSA Sheet</span>
      </div>

      <div className="flex-1" />

      {/* Auth section */}
      {user ? (
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-1.5">
            <div className="w-5 h-5 rounded-full bg-sky-500/30 border border-sky-500/40 flex items-center justify-center">
              <User size={11} className="text-sky-400" />
            </div>
            <span className="text-xs text-gray-300 max-w-[120px] truncate">{user.email}</span>
          </div>
          <button
            onClick={onSignOut}
            className="flex items-center gap-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 px-3 py-1.5 rounded-lg transition-all text-xs font-medium border border-transparent hover:border-red-500/20"
          >
            <LogOut size={14} />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      ) : (
        <button
          onClick={onAuthClick}
          className="flex items-center gap-1.5 bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-all"
        >
          <LogIn size={14} />
          Sign in
        </button>
      )}
    </header>
  );
}
