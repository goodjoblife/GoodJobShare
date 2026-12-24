import cn from 'classnames';
import React from 'react';

import ThumbImage from 'common/icons/thumb.svg';

import styles from './Thumbs.module.css';

type GrayThumbProps = {
  className?: string;
};

type YellowThumbProps = {
  className?: string;
  style?: React.CSSProperties;
};

type RatingThumbProps = {
  className?: string;
  rating: number;
  order: number;
};

type ThumbsProps = {
  rating: number;
  maxRating?: number;
  size?: 's' | 'm';
  className?: string;
};

const GrayThumb: React.FC<GrayThumbProps> = ({ className }) => {
  return (
    <img
      src={ThumbImage}
      alt="grayThumb"
      className={cn(styles.thumb, styles.grayThumb, className)}
    />
  );
};

const YellowThumb: React.FC<YellowThumbProps> = ({ className, style }) => {
  return (
    <img
      src={ThumbImage}
      alt="yellowThumb"
      style={style}
      className={cn(styles.thumb, styles.yellowThumb, className)}
    />
  );
};

const calculateClipX = ({
  rating,
  order,
}: {
  rating: number;
  order: number;
}): number => {
  const fraction = Math.round((rating % 1) * 100);
  if (order <= rating) return 100;
  if (rating + 1 > order) return fraction;
  return 0;
};

const RatingThumb: React.FC<RatingThumbProps> = ({
  className,
  rating,
  order,
}) => {
  const clipX = calculateClipX({ rating, order });
  return (
    <div className={styles.thumbContainer}>
      <GrayThumb className={className} />
      <YellowThumb
        className={className}
        style={{ '--clip-x': `${clipX}%` } as React.CSSProperties}
      />
    </div>
  );
};

const Thumbs: React.FC<ThumbsProps> = ({
  rating,
  maxRating = 5,
  size = 'm',
  className,
}) => {
  const thumbs = Array.from({ length: maxRating }, (_, i) => i + 1);
  const renderThumbs = thumbs.map(order => (
    <RatingThumb
      key={order}
      className={styles[size]}
      rating={rating}
      order={order}
    />
  ));

  return (
    <div className={cn(styles.thumbsContainer, className)}>{renderThumbs}</div>
  );
};

export default Thumbs;
