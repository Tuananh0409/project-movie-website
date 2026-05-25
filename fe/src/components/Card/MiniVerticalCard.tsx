import { CONFIG } from "@/configs";
import { Eye, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";

export interface MiniVerticalCardProps {
  thumbnail: string;
  title: string;
  views: number;
  slug: string;
}

const MiniVerticalCard = ({
  thumbnail,
  title,
  views,
  slug,
}: MiniVerticalCardProps) => {
  const [imageError, setImageError] = useState(false);
  const imageSrc = thumbnail ? `${CONFIG.BACKEND_URL}${thumbnail}` : "";
  const fallbackImg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='140'%3E%3Crect fill='%23222' width='100' height='140'/%3E%3Ctext x='50%25' y='50%25' font-size='10' fill='%23666' text-anchor='middle' dy='.3em'%3EKhông có ảnh%3C/text%3E%3C/svg%3E";
  
  return (
    <Link
      to={`/movie-detail/${slug}`}
      className="group relative flex gap-4 p-3 rounded-xl bg-gradient-to-br from-white/8 to-white/3 backdrop-blur-md border border-white/15 hover:border-amber-500/50 hover:from-white/12 hover:to-white/5 hover:shadow-lg hover:shadow-amber-500/20 transition-all duration-300 overflow-hidden"
    >
      {/* Background gradient effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-amber-500/0 via-amber-500/0 to-amber-500/0 group-hover:from-amber-500/5 group-hover:via-amber-500/5 group-hover:to-amber-500/0 transition duration-300 pointer-events-none"></div>

      {/* Thumbnail container */}
      <div className="relative flex-shrink-0 w-24 h-32 rounded-lg overflow-hidden bg-gradient-to-br from-gray-800 to-black shadow-lg">
        <img
          src={imageError ? fallbackImg : imageSrc}
          onError={() => setImageError(true)}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-115"
        />
        
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition duration-300"></div>

        {/* Play icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300 hover:bg-white/25">
            <Play size={18} className="text-white fill-white ml-0.5" />
          </div>
        </div>

        {/* Views badge - always visible */}
        <div className="absolute bottom-2 left-2 right-2 text-xs text-white">
          <div className="bg-black/40 backdrop-blur-sm px-2 py-1 rounded-md border border-white/20 flex items-center gap-1 justify-center">
            <Eye size={11} />
            <span className="font-medium">{views > 999 ? (views / 1000).toFixed(1) + 'k' : views}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col justify-between relative z-10">
        {/* Title */}
        <div>
          <p className="text-sm font-bold text-white line-clamp-2 group-hover:text-amber-300 transition duration-300 leading-snug">
            {title} 
          </p>
        </div>

        {/* Bottom section */}
        <div className="space-y-2">
          {/* Status Badges */}
          <div className="flex gap-2 flex-wrap">
            <span className="text-xs px-2 py-0.5 rounded-full bg-red-600/30 text-red-300 border border-red-500/50 whitespace-nowrap flex-shrink-0 font-medium">
              Đang chiếu
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-600/30 text-blue-300 border border-blue-500/50 whitespace-nowrap flex-shrink-0 font-medium">
              Phim
            </span>
          </div>

          {/* Views info on hover */}
          <div className="text-xs text-gray-300 opacity-0 group-hover:opacity-100 transition duration-300 flex items-center gap-1">
            <Eye size={12} className="text-amber-400" />
            <span>{views > 999 ? (views / 1000).toFixed(1) + 'k' : views} lượt xem</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default MiniVerticalCard;
