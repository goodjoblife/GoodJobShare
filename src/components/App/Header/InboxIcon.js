import cn from 'classnames';
import PropTypes from 'prop-types';
import React from 'react';
import { useSelector } from 'react-redux';

import Bell from 'common/icons/Bell';
import { unreadCountSelector } from 'selectors/inbox';

import styles from './InboxIcon.module.css';

const InboxIcon = ({ isActivating, className }) => {
  // ssr-client-only: 站內信因登入者而異，SSR 沒有登入資訊
  const count = useSelector(unreadCountSelector);

  return (
    <div
      className={cn(
        styles.inboxIcon,
        { [styles.activating]: isActivating },
        className,
      )}
      data-count={count}
    >
      <Bell />
    </div>
  );
};

InboxIcon.propTypes = {
  className: PropTypes.string,
  isActivating: PropTypes.bool,
};

export default InboxIcon;
