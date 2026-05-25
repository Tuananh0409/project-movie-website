interface EpisodeButtonProps {
  label: string;
  onClick?: () => void;
  isActive?: boolean;
}

const EpisodeButton = ({ label, onClick, isActive }: EpisodeButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex h-10 w-full items-center justify-center rounded-lg text-sm font-semibold transition sm:h-11 sm:text-base ${
      isActive
        ? "bg-gradient-to-br from-red-600 to-violet-600 text-white shadow-md shadow-violet-900/30 ring-1 ring-violet-400/40"
        : "bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10 hover:text-white hover:ring-violet-400/30"
    }`}
  >
    {label}
  </button>
);

export default EpisodeButton;
