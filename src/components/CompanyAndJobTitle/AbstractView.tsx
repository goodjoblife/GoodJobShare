import cn from 'classnames';
import React, { FC } from 'react';

import { Link } from 'common/base';

import styles from './AbstractView.module.css';

type AbstractViewProps = {
  title: string;
  value: string;
  valueSuffix: string;
  footer?: string;
  linkTo?: string;
  linkClassName?: string;
};

const AbstractView: FC<AbstractViewProps> = ({
  title,
  value,
  valueSuffix,
  footer,
  linkTo,
  linkClassName,
}) => (
  <div className={styles.abstractView}>
    <span className={styles.title}>{title}</span>
    <span className={styles.body}>
      <em>{value}</em>
      {valueSuffix}
    </span>
    <span className={cn(styles.footer, { [styles.link]: linkTo })}>
      {linkTo ? (
        <Link to={linkTo} className={cn(styles.link, linkClassName)}>
          {footer}
        </Link>
      ) : (
        footer || '　'
      )}
    </span>
  </div>
);

export default AbstractView;
