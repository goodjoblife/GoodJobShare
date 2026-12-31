import React, { useCallback, useState } from 'react';
import { useMountedState } from 'react-use';

import changeExperienceStatus from 'apis/changeExperienceStatus';
import changeSalaryWorkTimeStatus from 'apis/changeSalaryWorkTimeStatus';
import { P } from 'common/base';
import Button from 'common/button/Button';
import { PublishStatus } from 'constants/publishStatus';
import { NOTIFICATION_TYPE } from 'constants/toastNotification';
import { useToken } from 'hooks/auth';
import usePushToast from 'hooks/toastNotification/usePushToast';

import styles from './HideButton.module.css';
import { REPORT_TYPE } from '../ReportForm/constants';

type Props = {
  id: string;
  reportType: string;
  onHidden: () => void;
};

const changeStatusApis = {
  [REPORT_TYPE.EXPERIENCE]: changeExperienceStatus,
  [REPORT_TYPE.SALARY]: changeSalaryWorkTimeStatus,
};

const HideButton: React.FC<Props> = ({ id, reportType, onHidden }) => {
  const token = useToken();
  const pushToast = usePushToast();
  const isMounted = useMountedState();
  const [isSubmitting, setSubmitting] = useState(false);
  const [isHidden, setHidden] = useState(false);

  const handleClick = useCallback(async () => {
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
      }
      onHidden();
    } catch (error) {
      pushToast(NOTIFICATION_TYPE.ALERT, '隱藏失敗，請稍後再試');
    } finally {
      if (isMounted()) {
        setSubmitting(false);
      }
    }
  }, [id, isMounted, onHidden, pushToast, reportType, token]);

  return (
    <div className={styles.container}>
      <P size="m" className={styles.description}>
        隱藏後其他人將無法看到這筆資料，可至「管理我的資料」重新發佈
      </P>
      <Button
        circleSize="md"
        btnStyle={isHidden ? 'gray' : 'black'}
        disabled={isSubmitting || isHidden}
        onClick={handleClick}
      >
        {isHidden ? '已隱藏' : '隱藏'}
      </Button>
    </div>
  );
};

export default HideButton;
