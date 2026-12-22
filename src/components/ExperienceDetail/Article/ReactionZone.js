import cn from 'classnames';
import PropTypes from 'prop-types';
import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';

import { queryExperience } from 'actions/experience';
import ReportBadge from 'common/button/ReportBadge';
import Comment from 'common/icons/Comment';
import Like from 'common/icons/Like';
import HidePublishButton, { PublishType } from 'components/HidePublishButton';
import useIsMyPublishId from 'hooks/useIsMyPublishId';

import styles from './ReactionZone.module.css';
import useLoginFlow from '../hooks/useLoginFlow';
import useQueryLiked from '../hooks/useQueryLiked';
import useToggleLike from '../hooks/useToggleLike';
import ReportZone from '../ReportZone';
import { REPORT_TYPE } from '../ReportZone/ReportForm/constants';

const ReactionButton = ({ className, Icon, active, children, ...props }) => (
  <button
    className={cn(
      styles.reactionButton,
      { [styles.active]: !!active },
      className,
    )}
    {...props}
  >
    {Icon && <Icon className={cn(styles.icon)} />}
    {children}
  </button>
);

ReactionButton.propTypes = {
  Icon: PropTypes.func,
  active: PropTypes.bool,
  children: PropTypes.node,
  className: PropTypes.string,
};

const ReactionZone = ({
  experienceId,
  onClickMsgButton,
  reportCount,
  reports,
}) => {
  // use state to quick response to toggle
  const [liked, setLiked] = useState(false);

  const [likeState, queryLike] = useQueryLiked(experienceId);
  const dispatch = useDispatch();
  const isMyPublishId = useIsMyPublishId();

  const toggleLike = useToggleLike(experienceId);
  const handleLikeCallback = useCallback(async () => {
    setLiked(!liked);
    await toggleLike(liked);
    await queryLike();
  }, [liked, queryLike, toggleLike]);
  const [handleLike] = useLoginFlow(handleLikeCallback);

  useEffect(() => {
    queryLike();
  }, [queryLike]);

  // update state when api ready
  useEffect(() => {
    if (!likeState.loading) {
      setLiked(likeState.value ? true : false);
    }
  }, [likeState.loading, likeState.value]);

  return (
    <div className={styles.reactionZone}>
      <ReactionButton
        className={styles.reactionButton}
        Icon={Like}
        active={liked}
        onClick={handleLike}
      >
        實用
      </ReactionButton>
      <ReactionButton
        className={styles.reactionButton}
        Icon={Comment}
        onClick={onClickMsgButton}
      >
        留言
      </ReactionButton>
      {isMyPublishId(experienceId) ? (
        <HidePublishButton
          key={experienceId}
          id={experienceId}
          publishType={PublishType.EXPERIENCE}
          className={cn(styles.reactionButton, styles.report)}
        />
      ) : (
        <ReportZone
          reportType={REPORT_TYPE.EXPERIENCE}
          id={experienceId}
          reports={reports}
          reportCount={reportCount}
          renderButton={props => (
            <ReactionButton className={styles.report} {...props} />
          )}
          onCloseReport={() => {
            dispatch(queryExperience(experienceId));
          }}
        >
          <ReportBadge
            reportCount={reportCount}
            isHighlighted={reportCount > 0}
            reportText="回報"
          />
        </ReportZone>
      )}
    </div>
  );
};

ReactionZone.propTypes = {
  experienceId: PropTypes.string.isRequired,
  onClickMsgButton: PropTypes.func.isRequired,
  reportCount: PropTypes.number,
  reports: PropTypes.arrayOf(PropTypes.object),
};

export default ReactionZone;
