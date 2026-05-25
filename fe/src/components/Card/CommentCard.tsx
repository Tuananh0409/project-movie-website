import { useState } from "react";
import { Edit, Trash2, Check, X } from "lucide-react";
import ConfirmDialog from "../Modal/ModalDialog";
import AvatarCircle from "@/components/Button/buttonAvatar";

interface CommentCardProps {
  username: string;
  time: string;
  content: string;
  avatar?: string;
  onDelete?: () => void;
  onEdit?: (newContent: string) => void;
}

const CommentCard: React.FC<CommentCardProps> = ({
  username,
  time,
  content,
  avatar,
  onDelete,
  onEdit,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(content);

  const handleSave = () => {
    if (onEdit) onEdit(editContent.trim());
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditContent(content);
    setIsEditing(false);
  };

  return (
    <div className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 transition-all duration-300 hover:border-white/20 hover:bg-white/8">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex flex-1 items-start gap-3">
          <AvatarCircle src={avatar} username={username} size={40} />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white text-sm">{username}</span>
              <span className="text-gray-400 text-xs">•</span>
              <span className="text-gray-400 text-xs">{time}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {(onDelete || onEdit) && (
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {onEdit && !isEditing && (
              <button
                title="Edit"
                onClick={() => setIsEditing(true)}
                className="p-1.5 hover:bg-blue-600/20 rounded-lg transition text-blue-400 hover:text-blue-300 border border-transparent hover:border-blue-600/30"
              >
                <Edit size={16} />
              </button>
            )}

            {onDelete && !isEditing && (
              <ConfirmDialog
                title="Xoá comment"
                description="Bạn có chắc chắn muốn xoá comment này không?"
                onConfirm={onDelete}
                trigger={
                  <button
                    title="Delete"
                    className="p-1.5 hover:bg-red-600/20 rounded-lg transition text-red-400 hover:text-red-300 border border-transparent hover:border-red-600/30"
                  >
                    <Trash2 size={16} />
                  </button>
                }
              />
            )}

            {isEditing && (
              <>
                <button
                  title="Save"
                  onClick={handleSave}
                  className="p-1.5 hover:bg-green-600/20 rounded-lg transition text-green-400 hover:text-green-300 border border-transparent hover:border-green-600/30"
                >
                  <Check size={16} />
                </button>
                <button
                  title="Cancel"
                  onClick={handleCancel}
                  className="p-1.5 hover:bg-gray-600/20 rounded-lg transition text-gray-400 hover:text-gray-300 border border-transparent hover:border-gray-600/30"
                >
                  <X size={16} />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="ml-12">
        {isEditing ? (
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent placeholder-gray-500"
            rows={3}
            placeholder="Chỉnh sửa bình luận..."
          />
        ) : (
          <p className="text-gray-300 text-sm leading-relaxed">{content}</p>
        )}
      </div>
    </div>
  );
};

export default CommentCard;
