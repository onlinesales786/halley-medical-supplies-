"use client";

import React, { useId } from 'react';

const StarIcon: React.FC<{ fill: string; id: string }> = ({ fill, id }) => (
    <svg className="w-4 h-4" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={id}>
          <stop offset="50%" stopColor="#FBBF24" />
          <stop offset="50%" stopColor="#D1D5DB" />
        </linearGradient>
      </defs>
      <path fill={fill} d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);

const Rating: React.FC<{ rating: number; reviews: number; }> = ({ rating, reviews }) => {
    const baseId = useId();
    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, index) => {
          const starValue = index + 1;
          const uniqueId = `${baseId}-${index}`;
          let fill;
          if (starValue <= rating) {
            fill = "#FBBF24"; // amber-400
          } else if (starValue - 0.5 <= rating) {
            fill = `url(#${uniqueId})`;
          } else {
            fill = "#D1D5DB"; // gray-300
          }
          
          return <StarIcon key={uniqueId} fill={fill} id={uniqueId}/>;
        })}
        <span className="text-xs text-blue-600 ml-2 font-medium">{reviews.toLocaleString()}</span>
      </div>
    );
};

export default Rating;
