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

import styles from './HideZone.module.css';
import { REPORT_TYPE } from '../ReportForm/constants';

type Props = {
  id: string;
  reportType: string;
  renderButton?: React.ElementType;
  onHidden?: () => void;
};

const changeStatusApis = {
  [REPORT_TYPE.EXPERIENCE]: changeExperienceStatus,
  [REPORT_TYPE.SALARY]: changeSalaryWorkTimeStatus,
};

const HideZone: React.FC<Props> = ({
  id,
  reportType,
  renderButton: Button = 'button',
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
      await changeStatusApis[reportType]({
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
  }, [id, isMounted, isSubmitting, onHidden, reportType, pushToast, token]);

  return (
    <>
      <Button disabled={isHidden} onClick={(): void => setConfirming(true)}>
        <span className={cn(styles.label, { [styles.hidden]: isHidden })}>
          <span className={styles.icon}>
            <FontAwesomeIcon icon={faEyeSlash} />
          </span>
          {isHidden ? '已隱藏' : '隱藏'}
        </span>
      </Button>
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

export default HideZone;
