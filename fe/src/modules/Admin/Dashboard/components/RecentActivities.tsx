import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, MessageCircle, Film } from "lucide-react";
import { getFullImageUrl } from "../utils/imageUrl";

interface Activity {
  id: number;
  type: "user" | "comment" | "movie";
  username?: string;
  title?: string;
  action: string;
  time: string;
  avatar?: string;
}

interface RecentActivitiesProps {
  activities: Activity[];
}

const RecentActivities: React.FC<RecentActivitiesProps> = ({ activities }) => {
  const navigate = useNavigate();
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  const getIcon = (type: string) => {
    switch (type) {
      case "user":
        return <UserPlus size={18} className="text-green-500" />;
      case "comment":
        return <MessageCircle size={18} className="text-blue-500" />;
      case "movie":
        return <Film size={18} className="text-purple-500" />;
      default:
        return null;
    }
  };

  const getName = (activity: Activity) => {
    return activity.username || activity.title || "N/A";
  };

  const handleImageError = (id: string) => {
    setFailedImages(prev => new Set([...prev, id]));
  };

  const renderAvatar = (activity: Activity) => {
    const hasImageFailed = failedImages.has(activity.id.toString());
    
    // Show icon for movies if image fails
    if (activity.type === "movie" && hasImageFailed) {
      return (
        <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
          <Film size={18} className="text-purple-500" />
        </div>
      );
    }

    // Show user/comment avatar
    if (activity.type !== "movie" && hasImageFailed) {
      return (
        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
          {activity.type === "user" ? (
            <UserPlus size={18} className="text-green-500" />
          ) : (
            <MessageCircle size={18} className="text-blue-500" />
          )}
        </div>
      );
    }

    // Try to display image
    return (
      <img
        src={getFullImageUrl(activity.avatar)}
        alt={getName(activity)}
        className="w-10 h-10 rounded-full object-cover flex-shrink-0"
        onError={() => handleImageError(activity.id.toString())}
      />
    );
  };

  return (
    <div className="col-span-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/80">
      <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
        Hoạt động gần đây
      </h3>
      <div className="space-y-2">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-500/30 dark:hover:bg-indigo-500/10"
            onClick={() => {
              if (activity.type === "movie") {
                // TODO: Navigate to movie detail when ID available
                console.log("Navigate to movie detail");
              }
            }}
          >
            {/* Avatar */}
            {renderAvatar(activity)}

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {getName(activity)}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {activity.action}
              </p>
            </div>

            {/* Icon & Time */}
            <div className="flex items-center gap-2 flex-shrink-0">
              {getIcon(activity.type)}
              <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                {activity.time}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentActivities;
