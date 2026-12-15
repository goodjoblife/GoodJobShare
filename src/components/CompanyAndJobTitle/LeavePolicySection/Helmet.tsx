import React from 'react';
import { generatePath } from 'react-router';

import HelmetMeta from 'common/HelmetMeta';
import {
  companyFamilyChildcareFamilyCareLeave,
  companyFamilyChildcareFlexibleHoursPath,
  companyFamilyChildcareParentalLeavePath,
  companyFamilyChildcareRemoteWorkPath,
  companyGenderFriendlyMenstrualLeavePath,
} from 'constants/linkTo';
import { Policy, policyTranslation } from 'constants/policy';
import { formatCanonicalPath } from 'utils/helmetHelper';

import {
  dominantItemOf,
  formatAvailabilityPhrase,
  formatCompliancePhrase,
} from '../policyHelmetHelper';
import { LeaveSection } from '../policyTypes';

const POLICY_PATH_MAP: Record<Policy, string> = {
  [Policy.PARENTAL_LEAVE]: companyFamilyChildcareParentalLeavePath,
  [Policy.FAMILY_CARE_LEAVE]: companyFamilyChildcareFamilyCareLeave,
  [Policy.FLEXIBLE_WORKING_HOUR]: companyFamilyChildcareFlexibleHoursPath,
  [Policy.REMOTE_WORK]: companyFamilyChildcareRemoteWorkPath,
  [Policy.MENSTRUAL_LEAVE]: companyGenderFriendlyMenstrualLeavePath,
};

const POLICY_KEYWORDS_MAP: Record<Policy, string[]> = {
  [Policy.PARENTAL_LEAVE]: [
    '育嬰假',
    '育嬰留職停薪',
    '請得到嗎',
    '性別平等工作法',
    '福利',
  ],
  [Policy.FAMILY_CARE_LEAVE]: ['家庭照顧假', '請假', '性別平等工作法', '福利'],
  [Policy.FLEXIBLE_WORKING_HOUR]: [
    '彈性上下班',
    '彈性工時',
    '上下班時間',
    '工作生活平衡',
  ],
  [Policy.REMOTE_WORK]: ['遠端工作', 'WFH', '居家辦公', '混合辦公'],
  [Policy.MENSTRUAL_LEAVE]: ['生理假', '女性友善', '性別平等工作法', '請假'],
};

type LeavePolicyHelmetProps = {
  companyName: string;
  policy: Policy;
  page: number;
  section: LeaveSection;
};

const formatDescription = (
  companyName: string,
  policy: Policy,
  section: LeaveSection,
): string => {
  const policyName = policyTranslation[policy];
  const dominantAvailability = dominantItemOf(section.availability);
  if (section.dataCount === 0 || !dominantAvailability) {
    return `目前還沒有${companyName}的${policyName}分享。匿名分享你的公司制度實況，一起讓職場更透明！`;
  }

  const availabilityText = `${
    dominantAvailability.percentage
  }% 回報${formatAvailabilityPhrase(policy, dominantAvailability.label)}`;

  if (policy === Policy.REMOTE_WORK) {
    const dominantRemote =
      dominantAvailability.label === '是' && section.compliance
        ? dominantItemOf(section.compliance)
        : null;
    const remoteNote = dominantRemote
      ? `（多數為每週${dominantRemote.label}）`
      : '';
    return `${companyName}${policyName}實況：共 ${section.dataCount} 筆員工分享，${availabilityText}${remoteNote}。`;
  }

  const dominantCompliance = section.compliance
    ? dominantItemOf(section.compliance)
    : null;
  const complianceText = dominantCompliance
    ? `、${dominantCompliance.percentage}% 回報${formatCompliancePhrase(
        dominantCompliance.label,
      )}`
    : '';

  return `${companyName}${policyName}實況：共 ${section.dataCount} 筆員工分享，${availabilityText}${complianceText}。`;
};

const LeavePolicyHelmet: React.FC<LeavePolicyHelmetProps> = ({
  companyName,
  policy,
  page,
  section,
}) => {
  const policyName = policyTranslation[policy];
  const title =
    page === 1
      ? `${companyName} ${policyName}`
      : `${companyName} ${policyName} - 第${page}頁`;

  const description = formatDescription(companyName, policy, section);

  const keywords = POLICY_KEYWORDS_MAP[policy]
    .map(k => `${companyName}${k}`)
    .join(', ');

  const url = formatCanonicalPath(
    generatePath(POLICY_PATH_MAP[policy], { companyName }),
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

export default LeavePolicyHelmet;
