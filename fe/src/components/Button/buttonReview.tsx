import { Navigation } from 'lucide-react';
const ButtonReview = ({ onClick }: { onClick?: () => void }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-white font-semibold rounded shadow-md shadow-red-600/20 transition-all duration-300 hover:shadow-lg hover:shadow-red-600/30 border border-amber-400/30 text-xs uppercase tracking-wide"
  >
    <Navigation size={14}/>
    Gửi bình luận
  </button>
);

export default ButtonReview;