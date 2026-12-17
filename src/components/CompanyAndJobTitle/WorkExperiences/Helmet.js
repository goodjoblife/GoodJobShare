import PropTypes from 'prop-types';
import React from 'react';

import HelmetMeta from 'common/HelmetMeta';
import { generateTabURL, PageType, TabType } from 'constants/companyJobTitle';
import { formatCanonicalPath } from 'utils/helmetHelper';

const CompanyWorkExperienceHelmet = ({ companyName, page, totalCount }) => {
  // title
  const title =
    page === 1 ? `${companyName} 評價` : `${companyName} 評價 - 第${page}頁`;

  // description
  let description = `目前還沒有${companyName}的評價。分享你的評價，一起讓職場更透明！`;
  if (totalCount > 0) {
    description = `在${companyName}工作好嗎？由${companyName}員工分享工作心得與狀況，${companyName}工時、升遷、福利狀況一次看。`;
  }

  // canonical url
  const path = generateTabURL({
    pageType: PageType.COMPANY,
    pageName: companyName,
    tabType: TabType.WORK_EXPERIENCE,
  });
  const url = formatCanonicalPath(path);

  return (
    <HelmetMeta
      title={title}
      description={description}
      keywords={`${companyName}評價, ${companyName}內部實況, ${companyName}企業文化, ${companyName}職場甘苦談`}
      url={url}
    />
  );
};

CompanyWorkExperienceHelmet.propTypes = {
  companyName: PropTypes.string.isRequired,
  page: PropTypes.number.isRequired,
  totalCount: PropTypes.number.isRequired,
};

const JobTitleWorkExperienceHelmet = ({ jobTitle, page, totalCount }) => {
  // title
  const title = `${jobTitle} 評價列表 - 第${page}頁`;

  // description
  let description = `目前還沒有${jobTitle}的評價。分享你的評價，一起讓職場更透明！`;
  if (totalCount > 0) {
    description = `查看${totalCount}篇${jobTitle}評價`;
  }

  // canonical url
  const path = generateTabURL({
    pageType: PageType.JOB_TITLE,
    pageName: jobTitle,
    tabType: TabType.WORK_EXPERIENCE,
  });
  const url = formatCanonicalPath(path);

  return (
    <HelmetMeta
      title={title}
      description={description}
      keywords={`${jobTitle}評價, ${jobTitle}職場甘苦談`}
      url={url}
    />
  );
};

JobTitleWorkExperienceHelmet.propTypes = {
  jobTitle: PropTypes.string.isRequired,
  page: PropTypes.number.isRequired,
  totalCount: PropTypes.number.isRequired,
};

const WorkExperienceHelmet = props => {
  if (props.pageType === PageType.JOB_TITLE) {
    return (
      <JobTitleWorkExperienceHelmet {...props} jobTitle={props.pageName} />
    );
  } else if (props.pageType === PageType.COMPANY) {
    return (
      <CompanyWorkExperienceHelmet {...props} companyName={props.pageName} />
    );
  } else {
    return null;
  }
};

WorkExperienceHelmet.propTypes = {
  page: PropTypes.number.isRequired,
  pageName: PropTypes.string.isRequired,
  pageType: PropTypes.string.isRequired,
  totalCount: PropTypes.number.isRequired,
};

export default WorkExperienceHelmet;
