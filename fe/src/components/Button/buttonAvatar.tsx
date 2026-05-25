import { useState } from "react";
import { getMediaUrl } from "@/helpers/media";

interface AvatarCircleProps {
  src?: string | null;
  username: string;
  size?: number;
}

const AvatarCircle = ({ src, username, size = 40 }: AvatarCircleProps) => {
  const [imageError, setImageError] = useState(false);

  const imageSrc = getMediaUrl(src);
  const fallbackSrc = `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=7c3aed&color=fff&size=${size * 2}`;
  const displaySrc = !imageError && imageSrc ? imageSrc : fallbackSrc;

  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-violet-600 to-red-600 ring-2 ring-white/15"
      style={{ width: size, height: size }}
    >
      <img
        src={displaySrc}
        alt={username}
        onError={() => setImageError(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
};

export default AvatarCircle;
