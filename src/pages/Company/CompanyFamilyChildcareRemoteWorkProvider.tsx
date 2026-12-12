import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import {
  queryCompanyPolicyReviewStatistics,
  queryRatingStatistics,
} from 'actions/company';
import { paramsSelector } from 'common/routing/selectors';
import CompanyAndJobTitleWrapper from 'components/CompanyAndJobTitle/CompanyAndJobTitleWrapper';
import {
  REMOTE_WORK_AVAILABILITY_BULLET_BY_LABEL,
  REMOTE_WORK_FREQUENCY_BULLET_BY_LABEL,
} from 'components/CompanyAndJobTitle/constants';
import LeavePolicySection, {
  FilterOption,
} from 'components/CompanyAndJobTitle/LeavePolicySection';
import LeavePolicyHelmet from 'components/CompanyAndJobTitle/LeavePolicySection/Helmet';
import { toLeaveSection } from 'components/CompanyAndJobTitle/policyReviewStatistics';
import remoteWorkIcon from 'components/CompanyAndJobTitle/remoteWorkIcon.svg';
import { PAGE_SIZE, PageType, TabType } from 'constants/companyJobTitle';
import { Policy } from 'constants/policy';
import { usePage } from 'hooks/routing/page';
import { ServerSideRender } from 'types/serverSideRender';

import useCompanyNameParam, {
  companyNameSelector,
} from './useCompanyNameParam';
import useCompanyPolicyReviewsBox from './useCompanyPolicyReviewsBox';
import useCompanyPolicyReviewStatistics from './useCompanyPolicyReviewStatistics';
import useHasPolicyFilter from './useHasPolicyFilter';

const FILTER_OPTIONS: FilterOption[] = [
  { value: 'yes', label: '可以遠端工作' },
  { value: 'no', label: '無法遠端工作' },
  { value: 'unknown', label: '不知道' },
];

type Params = { companyName: string };

const CompanyFamilyChildcareRemoteWorkProvider: React.FC &
  ServerSideRender<Params> = () => {
  const dispatch = useDispatch();
  const companyName = useCompanyNameParam();
  const page = usePage();
  const [selectedHasPolicy, toggleHasPolicy] = useHasPolicyFilter();
  const reviewsBox = useCompanyPolicyReviewsBox({
    companyName,
    policy: 'REMOTE_WORK',
    hasPolicy: selectedHasPolicy,
    start: (page - 1) * PAGE_SIZE,
    limit: PAGE_SIZE,
  });

  useEffect(() => {
    dispatch(queryRatingStatistics(companyName));
  }, [dispatch, companyName]);

  const policyReviewStatistics = useCompanyPolicyReviewStatistics(companyName);
  const section = toLeaveSection(policyReviewStatistics, Policy.REMOTE_WORK);

  return (
    <CompanyAndJobTitleWrapper
      pageType={PageType.COMPANY}
      pageName={companyName}
      tabType={TabType.FAMILY_CHILDCARE}
    >
      <LeavePolicyHelmet
        companyName={companyName}
        policy={Policy.REMOTE_WORK}
        page={page}
        section={section}
      />
      <LeavePolicySection
        title="遠端工作制度"
        icon={remoteWorkIcon}
        availabilityTitle="是否可以遠端工作？"
        availabilityBulletByLabel={REMOTE_WORK_AVAILABILITY_BULLET_BY_LABEL}
        complianceTitle="遠端工作每週天數？"
        complianceBulletByLabel={REMOTE_WORK_FREQUENCY_BULLET_BY_LABEL}
        section={section}
        availabilityColumnTitle="是否可以遠端工作"
        complianceColumnTitle="每週遠端工作天數"
        filterOptions={FILTER_OPTIONS}
        selectedHasPolicy={selectedHasPolicy}
        onToggleHasPolicy={toggleHasPolicy}
        reviewsBox={reviewsBox}
        page={page}
        pageSize={PAGE_SIZE}
      />
    </CompanyAndJobTitleWrapper>
  );
};

CompanyFamilyChildcareRemoteWorkProvider.fetchData = async ({
  store: { dispatch },
  ...props
}): Promise<unknown> => {
  const params = paramsSelector<Params>(props);
  const companyName = companyNameSelector(params);
  return Promise.all([
    dispatch(queryRatingStatistics(companyName)),
    dispatch(queryCompanyPolicyReviewStatistics(companyName)),
  ]);
};

export default CompanyFamilyChildcareRemoteWorkProvider;
