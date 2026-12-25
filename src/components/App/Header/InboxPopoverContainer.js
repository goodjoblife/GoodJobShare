import PropTypes from 'prop-types';
import React from 'react';
import { useSelector } from 'react-redux';

import PopoverToggle from 'common/PopoverToggle';
import { messagesSelector } from 'selectors/inbox';

import popoverStyles from './Header.module.css';
import InboxContent from './InboxContent';
import styles from './InboxIcon.module.css';

const InboxPopoverContainer = ({ children }) => {
  // ssr-client-only: 站內信因登入者而異，SSR 沒有登入資訊
  const messages = useSelector(messagesSelector);

  return (
    <PopoverToggle
      className={styles.inboxIconContainer}
      popoverClassName={popoverStyles.popover}
      popoverContent={({ isOpen }) => (
        <InboxContent
          className={styles.InboxContent}
          messages={messages}
          isOpen={isOpen}
        />
      )}
    >
      {children}
    </PopoverToggle>
  );
};

InboxPopoverContainer.propTypes = {
  children: PropTypes.node.isRequired,
};

export default InboxPopoverContainer;
