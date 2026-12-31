import cn from 'classnames';
import { formatDistance } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import PropTypes from 'prop-types';
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import { openInbox, readInboxMessage } from 'actions/inbox';
import { useIsLoggedIn } from 'hooks/auth';
import { messagesSelector } from 'selectors/inbox';

import popoverStyles from './Header.module.css';
import styles from './InboxContent.module.css';

const Button = ({ active, ...props }) => (
  <button
    className={cn(styles.button, { [styles.active]: active })}
    {...props}
  />
);

Button.propTypes = {
  active: PropTypes.bool,
};

const InboxContent = ({ className, isOpen = true }) => {
  // ssr-client-only: 站內信因登入者而異，SSR 沒有登入資訊
  const allMessages = useSelector(messagesSelector);

  const [showsUnread, setShowsUnread] = useState(false);
  const [count, setCount] = useState(5);

  const dispatch = useDispatch();
  const filteredMessages = useMemo(
    () =>
      allMessages
        .filter(({ read }) => (showsUnread ? !read : true))
        .map(message => ({
          ...message,
          onClick: () => {
            dispatch(readInboxMessage({ id: message.id }));
          },
        })),
    [allMessages, showsUnread, dispatch],
  );

  const displayedFilteredMessages = useMemo(
    () => filteredMessages.slice(0, count),
    [filteredMessages, count],
  );

  const isLoggedIn = useIsLoggedIn();

  useEffect(() => {
    if (isLoggedIn && isOpen) {
      dispatch(openInbox());
    }
  }, [dispatch, isLoggedIn, isOpen]);

  return (
    <div className={cn(styles.InboxContainer, className)}>
      <div className={styles.header}>
        <div className={styles.title}>通知</div>
        <div className={styles.buttons}>
          <Button active={!showsUnread} onClick={() => setShowsUnread(false)}>
            全部
          </Button>
          <Button active={showsUnread} onClick={() => setShowsUnread(true)}>
            未讀
          </Button>
        </div>
      </div>
      <ul className={popoverStyles.popoverItems}>
        {filteredMessages.map(({ id, link, title, date, read, onClick }) => (
          <li key={id}>
            <Link
              to={link}
              onClick={onClick}
              className={cn(popoverStyles.popoverItem, {
                [styles.unread]: !read,
              })}
            >
              <div>{title}</div>
              <div className={styles.date}>
                {formatDistance(date, new Date(), {
                  locale: zhTW,
                  addSuffix: true,
                })}
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {displayedFilteredMessages.length < filteredMessages.length && (
        <div className={styles.loadMore}>
          <Button onClick={() => setCount(count => count + 5)}>載入更多</Button>
        </div>
      )}
    </div>
  );
};

InboxContent.propTypes = {
  className: PropTypes.string,
  isOpen: PropTypes.bool,
};

export default InboxContent;
