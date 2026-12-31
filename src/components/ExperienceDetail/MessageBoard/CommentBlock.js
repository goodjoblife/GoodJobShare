import PropTypes from 'prop-types';
import React from 'react';

import { P } from 'common/base';
import ThumbsUp from 'common/reaction/ThumbsUp';
import { formatPaddedDate } from 'utils/dateUtil';

import styles from './CommentBlock.module.css';

const CommentBlock = ({ reply, toggleReplyLike }) => {
  return (
    <section className={styles.container} id={`reply-${reply.id}`}>
      <div className={styles.reaction}>
        <ThumbsUp
          count={reply.like_count}
          toggled={reply.liked}
          onClick={toggleReplyLike}
        />
      </div>
      <div className={styles.heading}>
        <P size="m" bold className={styles.serialNo}>
          {`${reply.floor + 1}F`}
        </P>
        <P size="s">{formatPaddedDate(new Date(reply.created_at))}</P>
      </div>
      <P size="m" className={styles.comment}>
        {reply.content}
      </P>
    </section>
  );
};

CommentBlock.propTypes = {
  reply: PropTypes.shape({
    content: PropTypes.string.isRequired,
    created_at: PropTypes.string.isRequired,
    floor: PropTypes.number.isRequired,
    id: PropTypes.string.isRequired,
    like_count: PropTypes.number.isRequired,
    liked: PropTypes.bool,
  }).isRequired,
  toggleReplyLike: PropTypes.func.isRequired,
};

export default CommentBlock;
