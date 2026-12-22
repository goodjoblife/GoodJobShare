import React from 'react';

import HelmetMeta from 'common/HelmetMeta';
import { generateTabURL, PageType, TabType } from 'constants/companyJobTitle';
import { Policy } from 'constants/policy';
import { formatCanonicalPath } from 'utils/helmetHelper';

import { formatPolicySummaryItem } from '../policyHelmetHelper';
import { FamilyChildcareData } from './FamilyChildcareSection';

type FamilyChildcareHelmetProps = {
  companyName: string;
  data: FamilyChildcareData;
};

const FamilyChildcareHelmet: React.FC<FamilyChildcareHelmetProps> = ({
  companyName,
  data,
}) => {
  const title = `${companyName} 家庭與育兒制度與福利`;

  const summaryItems = [
    formatPolicySummaryItem(
      Policy.PARENTAL_LEAVE,
      data.parentalLeave.availability,
    ),
    formatPolicySummaryItem(
      Policy.FAMILY_CARE_LEAVE,
      data.familyCareLeave.availability,
    ),
    formatPolicySummaryItem(Policy.FLEXIBLE_WORKING_HOUR, data.flexibleHours),
    formatPolicySummaryItem(Policy.REMOTE_WORK, data.remoteWork.availability),
  ].filter((item): item is string => item !== null);

  const description =
    summaryItems.length > 0
      ? `${companyName}家庭與育兒制度與福利實況：${summaryItems.join('、')}。`
      : `目前還沒有${companyName}的家庭與育兒制度分享。匿名分享你的公司制度實況，一起讓職場更透明！`;

  const keywords = [
    '家庭與育兒',
    '育嬰假',
    '家庭照顧假',
    '彈性上下班',
    '遠端工作',
    '福利',
  ]
    .map(k => `${companyName}${k}`)
    .join(', ');

  const url = formatCanonicalPath(
    generateTabURL({
      pageType: PageType.COMPANY,
      pageName: companyName,
      tabType: TabType.FAMILY_CHILDCARE,
    }),
  );

  return (
    <HelmetMeta
      title={title}
      description={description}
      keywords={keywords}
      url={url}
    />
  );
};

export default FamilyChildcareHelmet;
