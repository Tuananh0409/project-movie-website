import React from "react";

interface InputCommentProps {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  className?: string; // 
}

const InputComment: React.FC<InputCommentProps> = ({
  value,
  onChange,
  placeholder = "Bình luận của bạn",
  className = "", 
}) => (
  <textarea
    className={`w-full min-h-[90px] p-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded text-white placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition text-sm ${className}`}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
  />
);

export default InputComment;
