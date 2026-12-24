import cn from 'classnames';
import React from 'react';

import { Rating, RatingLabel } from './Rating';
import styles from './Rating.module.css';
import Thumbs from './Thumbs';

type OverallRatingProps = {
  rating: number;
  size?: 's' | 'm';
  hasRatingLabel?: boolean;
  hasRatingNumber?: boolean;
};

const OverallRating: React.FC<OverallRatingProps> = ({
  size,
  rating,
  hasRatingLabel = false,
  hasRatingNumber = false,
}) => {
  return (
    <div className={cn(styles.overallRating)}>
      {hasRatingNumber && (
        <Rating rating={rating} textYellow={hasRatingLabel} />
      )}
      <div className={styles.ratingInfo}>
        <Thumbs size={size} rating={rating} />
        {hasRatingLabel ? <RatingLabel size={size} rating={rating} /> : null}
      </div>
    </div>
  );
};

export default OverallRating;
