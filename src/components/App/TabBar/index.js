import cn from 'classnames';
import PropTypes from 'prop-types';
import React, { useCallback } from 'react';
import { Link, NavLink } from 'react-router-dom';

import PlusCircle from 'common/icons/PlusCircle';
import Search from 'common/icons/Search';

import styles from './TabBar.module.css';
import InboxIcon from '../Header/InboxIcon';
import inboxIconStyles from '../Header/InboxIcon.module.css';

const ShareButton = ({ className, ...props }) => {
  return <PlusCircle className={cn(styles.share, className)} {...props} />;
};

ShareButton.propTypes = {
  className: PropTypes.string,
};

const TabBar = ({ focusSearch, className }) => {
  const search = useCallback(() => {
    focusSearch();
  }, [focusSearch]);

  return (
    <nav className={cn(styles.tabBar, className)}>
      <NavLink
        to="/inbox"
        className={styles.tabItem}
        activeClassName={styles.active}
      >
        <InboxIcon
          className={cn(inboxIconStyles.tabBarIcon, styles.tabBarIcon)}
        />
        <span className={styles.label}>通知</span>
      </NavLink>
      <Link to="/share" className={styles.tabItem}>
        <ShareButton className={styles.icon} />
        <span className={styles.label}>分享</span>
      </Link>
      <button to="/search" className={styles.tabItem} onClick={search}>
        <Search className={styles.icon} />
        <span className={styles.label}>搜尋</span>
      </button>
    </nav>
  );
};

TabBar.propTypes = {
  className: PropTypes.string,
  focusSearch: PropTypes.func.isRequired,
};

export default TabBar;
