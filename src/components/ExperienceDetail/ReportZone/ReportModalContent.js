import PropTypes from 'prop-types';
import React from 'react';

import ReportForm from './ReportForm';
import ApiErrorFeedback from './ReportForm/ApiErrorFeedback';
import { MODAL_TYPE } from './ReportForm/constants';
import ReportSuccessFeedback from './ReportForm/ReportSuccessFeedback';
import ReportList from './ReportList';

const ReportModalContent = ({
  modalType,
  modalPayload,
  reportType,
  id,
  reports,
  reportCount,
  isMine,
  onHidden,
  onCloseReport,
  onShowReportForm,
  onShowReportList,
  onReportFormError,
  onReportFormSuccess,
}) => {
  switch (modalType) {
    case MODAL_TYPE.REPORT_LIST:
      return (
        <ReportList
          id={id}
          reportType={reportType}
          reports={reports}
          reportCount={reportCount}
          isMine={isMine}
          onHidden={onHidden}
          onShowReportForm={onShowReportForm}
        />
      );
    case MODAL_TYPE.REPORT_FORM:
      return (
        <ReportForm
          reportType={reportType}
          close={onCloseReport}
          id={id}
          onApiError={payload => onReportFormError(payload)}
          onSuccess={payload => onReportFormSuccess(payload)}
        />
      );

    case MODAL_TYPE.REPORT_API_ERROR:
      return (
        <ApiErrorFeedback
          buttonClick={onShowReportList}
          message={modalPayload?.message}
        />
      );

    case MODAL_TYPE.REPORT_SUCCESS:
      return <ReportSuccessFeedback buttonClick={onCloseReport} />;

    default:
      return null;
  }
};

ReportModalContent.propTypes = {
  id: PropTypes.string,
  isMine: PropTypes.bool.isRequired,
  modalPayload: PropTypes.object,
  modalType: PropTypes.string.isRequired,
  onCloseReport: PropTypes.func,
  onHidden: PropTypes.func.isRequired,
  onReportFormError: PropTypes.func,
  onReportFormSuccess: PropTypes.func,
  onShowReportForm: PropTypes.func,
  onShowReportList: PropTypes.func,
  reportCount: PropTypes.number,
  reportType: PropTypes.string,
  reports: PropTypes.array,
};

export default ReportModalContent;
