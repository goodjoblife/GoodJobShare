import cn from 'classnames';
import React from 'react';

import styles from './NavigatorBlock.module.css';

const isTouchInside = (e: React.TouchEvent<HTMLElement>): boolean => {
  const touch = e.changedTouches[0];
  if (!touch) return false;
  const rect = e.currentTarget.getBoundingClientRect();
  return (
    touch.clientX >= rect.left &&
    touch.clientX <= rect.right &&
    touch.clientY >= rect.top &&
    touch.clientY <= rect.bottom
  );
};

const clickOnTouchEnd = (e: React.TouchEvent<HTMLButtonElement>): void => {
  if (!isTouchInside(e)) return;
  e.preventDefault();
  e.currentTarget.click();
};

export type NavigatorButtonProps = {
  children?: React.ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  style?: React.CSSProperties;
};

export const NavigatorButton = ({
  className,
  ...restProps
}: NavigatorButtonProps): React.ReactElement => (
  <button
    {...restProps}
    onMouseDown={(e): void => e.preventDefault()}
    onTouchEnd={clickOnTouchEnd}
    className={cn(className, styles.btn)}
  />
);

type NavigatorBlockProps = {
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  skippable: boolean;
};

const NavigatorBlock = ({
  skippable,
  onPrevious,
  onNext,
  hasPrevious,
  hasNext,
}: NavigatorBlockProps): React.ReactElement => (
  <div className={styles.container}>
    <NavigatorButton onClick={onPrevious} disabled={!hasPrevious}>
      上一題
    </NavigatorButton>
    <NavigatorButton onClick={onNext} disabled={!hasNext}>
      {skippable ? '跳過' : '下一題'}
    </NavigatorButton>
  </div>
);

export default NavigatorBlock;
