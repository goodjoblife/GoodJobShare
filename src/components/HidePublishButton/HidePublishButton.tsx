import faEyeSlash from '@fortawesome/fontawesome-free-solid/faEyeSlash';
import FontAwesomeIcon from '@fortawesome/react-fontawesome';
import cn from 'classnames';
import React, { useCallback, useState } from 'react';
import { useMountedState } from 'react-use';

import changeExperienceStatus from 'apis/changeExperienceStatus';
import changeSalaryWorkTimeStatus from 'apis/changeSalaryWorkTimeStatus';
import ConfirmModal from 'common/FormBuilder/Modals/ConfirmModal';
import { PublishStatus } from 'constants/publishStatus';
import { NOTIFICATION_TYPE } from 'constants/toastNotification';
import { useToken } from 'hooks/auth';
import usePushToast from 'hooks/toastNotification/usePushToast';

import styles from './HidePublishButton.module.css';

export enum PublishType {
  EXPERIENCE = 'experience',
  SALARY_WORK_TIME = 'salaryWorkTime',
}

type Props = {
  id: string;
  publishType: PublishType;
  className?: string;
  onHidden?: () => void;
};

const changeStatusApis = {
  [PublishType.EXPERIENCE]: changeExperienceStatus,
  [PublishType.SALARY_WORK_TIME]: changeSalaryWorkTimeStatus,
};

const HidePublishButton: React.FC<Props> = ({
  id,
  publishType,
  className,
  onHidden,
}) => {
  const token = useToken();
  const pushToast = usePushToast();
  const isMounted = useMountedState();
  const [isConfirming, setConfirming] = useState(false);
  const [isSubmitting, setSubmitting] = useState(false);
  const [isHidden, setHidden] = useState(false);

  const handleDismiss = useCallback(() => setConfirming(false), []);

  const handleConfirm = useCallback(async () => {
    if (isSubmitting) return;

    setSubmitting(true);
    try {
      await changeStatusApis[publishType]({
        id,
        status: PublishStatus.HIDDEN,
        token,
      });
      pushToast(NOTIFICATION_TYPE.INFO, '已隱藏，可至「管理我的資料」重新發佈');
      if (isMounted()) {
        setHidden(true);
        setConfirming(false);
      }
      if (onHidden) {
        onHidden();
      }
    } catch (error) {
      pushToast(NOTIFICATION_TYPE.ALERT, '隱藏失敗，請稍後再試');
    } finally {
      if (isMounted()) {
        setSubmitting(false);
      }
    }
  }, [id, isMounted, isSubmitting, onHidden, publishType, pushToast, token]);

  return (
    <>
      <button
        type="button"
        className={cn(styles.button, className)}
        disabled={isHidden}
        onClick={(): void => setConfirming(true)}
      >
        <span className={styles.icon}>
          <FontAwesomeIcon icon={faEyeSlash} />
        </span>
        {isHidden ? '已隱藏' : '隱藏'}
      </button>
      <ConfirmModal
        isOpen={isConfirming}
        title="確定要隱藏？"
        description="隱藏後其他人將無法看到這筆資料，你可以隨時到「管理我的資料」重新發佈"
        close={handleDismiss}
        closableOnClickOutside
        actions={[
          ['確定隱藏', handleConfirm],
          ['取消', handleDismiss, 'white'],
        ]}
      />
    </>
  );
};

export default HidePublishButton;
