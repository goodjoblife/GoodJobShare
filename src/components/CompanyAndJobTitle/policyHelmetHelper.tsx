import React from 'react';
import Helmet from 'react-helmet';

import { SITE_NAME } from 'constants/helmetData';
import { Policy, policyTranslation } from 'constants/policy';
import { formatTitle } from 'utils/helmetHelper';

import { PolicyDistribution } from './policyTypes';

export const dominantItemOf = (
  distribution: PolicyDistribution,
): PolicyDistribution['items'][number] | null => {
  if (distribution.dataCount === 0 || distribution.items.length === 0) {
    return null;
  }
  return distribution.items.reduce((best, item) =>
    item.percentage > best.percentage ? item : best,
  );
};

const LEAVE_POLICIES: ReadonlySet<Policy> = new Set([
  Policy.PARENTAL_LEAVE,
  Policy.FAMILY_CARE_LEAVE,
  Policy.MENSTRUAL_LEAVE,
]);

export const formatAvailabilityPhrase = (
  policy: Policy,
  label: string,
  withPolicyName = true,
): string => {
  const name = withPolicyName ? policyTranslation[policy] : '';
  if (LEAVE_POLICIES.has(policy)) {
    if (label === '是') return `請得到${name}`;
    if (label === '否') return `請不到${name}`;
    return withPolicyName ? `不確定是否請得到${name}` : '不確定';
  }
  const suffix = withPolicyName ? '制度' : '';
  if (label === '是') return `有${name}${suffix}`;
  if (label === '否') return `沒有${name}${suffix}`;
  return withPolicyName ? `不確定是否有${name}制度` : '不確定';
};

export const formatCompliancePhrase = (label: string): string => {
  if (label === '符合勞基法' || label === '不符合勞基法') {
    return label;
  }
  return '不確定是否符合勞基法';
};

export const formatPolicySummaryItem = (
  policy: Policy,
  distribution: PolicyDistribution,
): string | null => {
  const dominant = dominantItemOf(distribution);
  if (!dominant) return null;
  const phrase = formatAvailabilityPhrase(policy, dominant.label, false);
  return `${policyTranslation[policy]} ${distribution.dataCount} 筆分享（${dominant.percentage}% 回報${phrase}）`;
};

type PolicyHelmetMetaProps = {
  title: string;
  description: string;
  keywords: string;
  url: string;
};

export const PolicyHelmetMeta: React.FC<PolicyHelmetMetaProps> = ({
  title,
  description,
  keywords,
  url,
}) => (
  <Helmet>
    <title itemProp="name" lang="zh-TW">
      {title}
    </title>
    <meta name="description" content={description} />
    <meta property="og:title" content={formatTitle(title, SITE_NAME)} />
    <meta property="og:description" content={description} />
    <meta name="keywords" content={keywords} />
    <meta property="og:url" content={url} />
    <link rel="canonical" href={url} />
  </Helmet>
);
