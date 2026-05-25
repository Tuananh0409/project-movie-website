import React, { useState, useEffect } from 'react';
import { FaStar } from 'react-icons/fa';

interface StarRatingProps {
  movieId: number;
  initialRating: number;
  onRatingChange?: (rating: number) => void;
  disabled?: boolean;
}

const StarRating: React.FC<StarRatingProps> = ({
  movieId,
  initialRating,
  onRatingChange,
  disabled = false,
}) => {
  const [hoveredRating, setHoveredRating] = useState(0);
  const [currentRating, setCurrentRating] = useState(initialRating);

  useEffect(() => {
    setCurrentRating(initialRating);
  }, [initialRating]);

  const handleStarClick = (rating: number) => {
    if (!disabled) {
      setCurrentRating(rating);
      onRatingChange?.(rating);
    }
  };

  const displayRating = hoveredRating || currentRating;

  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
          <button
            key={star}
            onClick={() => handleStarClick(star)}
            onMouseEnter={() => !disabled && setHoveredRating(star)}
            onMouseLeave={() => setHoveredRating(0)}
            className={`transition-all ${disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:scale-110'}`}
            disabled={disabled}
            type="button"
          >
            <FaStar
              size={24}
              color={star <= displayRating ? '#fbbf24' : '#9ca3af'}
              className="transition-colors"
            />
          </button>
        ))}
      </div>
      {currentRating > 0 && (
        <span className="text-white text-sm ml-2">
          {currentRating}/10
        </span>
      )}
    </div>
  );
};

export default StarRating;
