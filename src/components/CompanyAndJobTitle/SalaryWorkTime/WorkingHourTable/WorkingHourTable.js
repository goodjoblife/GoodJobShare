import PropTypes from 'prop-types';
import R from 'ramda';
import React, { useCallback, useMemo, useState } from 'react';

import ReportBadge from 'common/button/ReportBadge';
import { InfoButton } from 'common/Modal';
import Table from 'common/table/Table';
import ReportZone from 'components/ExperienceDetail/ReportZone';
import { REPORT_TYPE } from 'components/ExperienceDetail/ReportZone/ReportForm/constants';
import HidePublishButton, { PublishType } from 'components/HidePublishButton';
import { PageType } from 'constants/companyJobTitle';
import { genderTranslation } from 'constants/gender';
import useIsMyPublishId from 'hooks/useIsMyPublishId';
import usePermission from 'hooks/usePermission';

import {
  formatDate,
  formatWage,
  getEmploymentType,
  getFrequency,
  getNameAsCompanyName,
  getNameAsJobTitle,
  getSalary,
  getWeekWorkTime,
  getWorkingHour,
  getYear,
} from './formatter';
import { InfoSalaryModal, InfoTimeModal } from './InfoModal';
import injectHideContentBlock from './injectHideContentBlock';
import styles from './WorkingHourTable.module.css';

const formatGender = gender => genderTranslation[gender] ?? '-';

const SalaryHeader = ({ isInfoSalaryModalOpen, toggleInfoSalaryModal }) => (
  <React.Fragment>
    <InfoSalaryModal
      isOpen={isInfoSalaryModalOpen}
      close={toggleInfoSalaryModal}
    />
    <InfoButton onClick={toggleInfoSalaryModal}>估計時薪</InfoButton>
  </React.Fragment>
);

SalaryHeader.propTypes = {
  isInfoSalaryModalOpen: PropTypes.bool.isRequired,
  toggleInfoSalaryModal: PropTypes.func.isRequired,
};

const TimeHeader = ({ isInfoTimeModalOpen, toggleInfoTimeModal }) => (
  <React.Fragment>
    <InfoTimeModal isOpen={isInfoTimeModalOpen} close={toggleInfoTimeModal} />
    <InfoButton onClick={toggleInfoTimeModal}>參考時間</InfoButton>
  </React.Fragment>
);

TimeHeader.propTypes = {
  isInfoTimeModalOpen: PropTypes.bool.isRequired,
  toggleInfoTimeModal: PropTypes.func.isRequired,
};

const columnProps = [
  {
    className: styles.colPosition,
    title: '職稱',
    dataField: 'job_title',
    dataFormatter: getNameAsJobTitle,
    Children: () => '職稱',
    isEnabled: ({ pageType }) => pageType === PageType.COMPANY,
  },
  {
    className: styles.colPosition,
    title: '公司名稱',
    dataField: 'company',
    dataFormatter: getNameAsCompanyName,
    Children: () => '公司名稱',
    isEnabled: ({ pageType }) => pageType === PageType.JOB_TITLE,
  },
  {
    className: styles.colType,
    title: '職務型態',
    dataField: 'employment_type',
    dataFormatter: getEmploymentType,
    Children: () => '職務型態',
  },
  {
    className: styles.colDayTime,
    title: '表訂 / 實際工時',
    dataField: 'day_promised_work_time',
    dataFormatter: getWorkingHour,
    Children: () => '表訂 / 實際工時',
  },
  {
    className: styles.colWeekTime,
    title: '一週總工時',
    dataField: getWeekWorkTime,
    Children: () => '一週總工時',
  },
  {
    className: styles.colFrequency,
    title: '加班頻率',
    dataField: getFrequency,
    Children: () => '加班頻率',
  },
  {
    className: styles.colExperience,
    title: '業界工作經歷',
    dataField: 'experience_in_year',
    dataFormatter: getYear,
    Children: () => '業界工作經歷',
  },
  {
    className: styles.colGender,
    title: '性別',
    dataField: 'gender',
    dataFormatter: formatGender,
    Children: () => '性別',
  },
  {
    className: styles.colSalary,
    title: '薪資',
    dataField: getSalary,
    alignRight: true,
    Children: () => '薪資',
    permissionRequiredStart: true,
  },
  {
    className: styles.colHourly,
    title: '估計時薪',
    dataField: R.compose(
      formatWage,
      R.prop('estimated_hourly_wage'),
    ),
    alignRight: true,
    Children: SalaryHeader,
    permissionRequiredEnd: true,
  },
  {
    className: styles.colDataTime,
    title: '參考時間',
    dataField: R.compose(
      formatDate,
      R.prop('data_time'),
    ),
    Children: TimeHeader,
  },
  {
    className: styles.colDataTime,
    title: '回報',
    dataField: ({ id, isMine, reportCount, reports, onCloseReport }) =>
      isMine ? (
        <HidePublishButton
          id={id}
          publishType={PublishType.SALARY_WORK_TIME}
          onHidden={onCloseReport}
        />
      ) : (
        <ReportZone
          reportType={REPORT_TYPE.SALARY}
          id={id}
          reports={reports}
          reportCount={reportCount}
          onCloseReport={onCloseReport}
        >
          <ReportBadge reportCount={reportCount} />
        </ReportZone>
      ),
    Children: () => '回報',
  },
];

const WorkingHourTable = ({ data, pageType, onCloseReport }) => {
  const [isInfoSalaryModalOpen, setInfoSalaryModalOpen] = useState(false);
  const [isInfoTimeModalOpen, setInfoTiimeModalOpen] = useState(false);

  const toggleInfoSalaryModal = useCallback(() => {
    setInfoSalaryModalOpen(!isInfoSalaryModalOpen);
  }, [isInfoSalaryModalOpen]);

  const toggleInfoTimeModal = useCallback(() => {
    setInfoTiimeModalOpen(!isInfoTimeModalOpen);
  }, [isInfoTimeModalOpen]);

  const filteredColumnProps = useMemo(
    () =>
      columnProps.filter(({ isEnabled }) =>
        isEnabled ? isEnabled({ pageType }) : true,
      ),
    [pageType],
  );

  const [fromCol, toCol] = useMemo(
    () => [
      R.findIndex(R.propEq('permissionRequiredStart', true))(
        filteredColumnProps,
      ),
      R.findIndex(R.propEq('permissionRequiredEnd', true))(filteredColumnProps),
    ],
    [filteredColumnProps],
  );

  const [, , canViewPublishId] = usePermission();
  const isMyPublishId = useIsMyPublishId();

  const postProcessRows = useCallback(
    (rows, data) => {
      injectHideContentBlock({
        rows,
        data,
        fromCol,
        toCol,
        canViewPublishId,
      });
      return rows;
    },
    [canViewPublishId, fromCol, toCol],
  );

  const memoizedData = useMemo(
    () =>
      data.map(row => ({
        ...row,
        onCloseReport,
        isMine: isMyPublishId(row.id),
      })),
    [data, isMyPublishId, onCloseReport],
  );

  return (
    <Table
      className={styles.companyTable}
      data={memoizedData}
      primaryKey="created_at"
      postProcessRows={postProcessRows}
    >
      {columnProps
        .filter(({ isEnabled }) => (isEnabled ? isEnabled({ pageType }) : true))
        .map(({ Children, ...props }) => (
          // eslint-disable-next-line react/prop-types
          <Table.Column key={props.title} {...props}>
            <Children
              isInfoSalaryModalOpen={isInfoSalaryModalOpen}
              toggleInfoSalaryModal={toggleInfoSalaryModal}
              isInfoTimeModalOpen={isInfoTimeModalOpen}
              toggleInfoTimeModal={toggleInfoTimeModal}
            />
          </Table.Column>
        ))}
    </Table>
  );
};

WorkingHourTable.propTypes = {
  data: PropTypes.array.isRequired,
  onCloseReport: PropTypes.func.isRequired,
  pageType: PropTypes.oneOf([PageType.COMPANY, PageType.JOB_TITLE]),
};

export default WorkingHourTable;
