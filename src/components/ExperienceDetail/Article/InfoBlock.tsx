import cn from 'classnames';
import React from 'react';

import styles from './InfoBlock.module.css';

type InfoBlocksProps = {
  children: React.ReactElement | React.ReactElement[];
};

type InfoBlockProps = {
  children?: React.ReactNode;
  className?: string;
  label?: string;
};

export const InfoBlocks: React.FC<InfoBlocksProps> = ({ children }) => {
  const tds = React.Children.map(
    children,
    child => child && <td>{child}</td>,
  ).filter(Boolean);

  if (tds.length === 0) return null;

  return (
    <div className={styles.infoBlocks}>
      <table>
        <tbody>
          <tr>{tds}</tr>
        </tbody>
      </table>
    </div>
  );
};

const InfoBlock: React.FC<InfoBlockProps> = ({
  className,
  label,
  children,
}) => (
  <div className={styles.infoBlock}>
    <span className={styles.label}>{label}</span>
    <span className={cn(styles.value, className)}>{children || '-'}</span>
  </div>
);

export default InfoBlock;
