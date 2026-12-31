import React from 'react';

import { Heading, P } from 'common/base';
import Button from 'common/button/Button';
import DividedList, { DividedListItem } from 'common/DividedList';

import HideButton from './HideButton';
import styles from './ReportList.module.css';

type Report = {
  reasonCategory: string;
  reason: string;
};

type Props = {
  id: string;
  reportType: string;
  reports: Report[];
  reportCount?: number;
  isMine: boolean;
  onHidden: () => void;
  onShowReportForm: () => void;
};

const ReportList: React.FC<Props> = ({
  id,
  reportType,
  reports,
  reportCount,
  isMine,
  onHidden,
  onShowReportForm,
}) => {
  return (
    <div className={styles.reportList}>
      {reportCount === 0 ? (
        <span className={styles.noReport}>沒有回報記錄</span>
      ) : (
        <div className={styles.headerContainer}>
          <Heading size="l" Tag="div" className={styles.header}>
            查看其他人回報
          </Heading>
          <P className={styles.totalReport}>共 {reportCount} 個回報</P>
        </div>
      )}
      {reports.length > 0 && (
        <DividedList>
          {reports.map(({ reasonCategory, reason }, i) => (
            <DividedListItem key={i} label={reasonCategory}>
              <P size="m" className={styles.reason}>
                {reason}
              </P>
            </DividedListItem>
          ))}
        </DividedList>
      )}
      {isMine ? (
        <HideButton
          key={id}
          id={id}
          reportType={reportType}
          onHidden={onHidden}
        />
      ) : (
        <Button
          className={styles.reportButton}
          circleSize="md"
          btnStyle="black"
          onClick={onShowReportForm}
        >
          我要回報
        </Button>
      )}
    </div>
  );
};

export default ReportList;
