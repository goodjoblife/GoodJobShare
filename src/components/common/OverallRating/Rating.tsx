import cn from 'classnames';
import React from 'react';

import { overallRatingDialogMap } from 'components/ShareExperience/common/optionMap';

import styles from './Rating.module.css';

type RatingProps = {
  rating: number;
  textYellow?: boolean;
};

type RatingLabelProps = {
  rating: number;
  size?: 's' | 'm';
};

const Rating: React.FC<RatingProps> = ({ rating, textYellow }) => (
  <div
    className={cn(styles.rating, {
      [styles.textYellow]: !textYellow,
    })}
  >
    {rating.toFixed(1)} 分
  </div>
);

const RatingLabel: React.FC<RatingLabelProps> = ({ size = 'm', rating }) => {
  return (
    <div className={cn(styles.ratingLabel, styles[size])}>
      {
        overallRatingDialogMap[
          Math.floor(rating) as keyof typeof overallRatingDialogMap
        ]
      }
    </div>
  );
};

export { Rating, RatingLabel };
