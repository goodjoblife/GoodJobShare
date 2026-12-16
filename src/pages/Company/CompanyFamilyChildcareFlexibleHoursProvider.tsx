import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import { queryRatingStatistics } from 'actions/company';
import CanonicalNameRedirect from 'components/CompanyAndJobTitle/CanonicalNameRedirect';
import CompanyAndJobTitleWrapper from 'components/CompanyAndJobTitle/CompanyAndJobTitleWrapper';
import { FLEXIBLE_HOURS_AVAILABILITY_BULLET_BY_LABEL } from 'components/CompanyAndJobTitle/constants';
import flexibleHoursIcon from 'components/CompanyAndJobTitle/flexibleHoursIcon.svg';
import LeavePolicySection, {
  FilterOption,
} from 'components/CompanyAndJobTitle/LeavePolicySection';
import LeavePolicyHelmet from 'components/CompanyAndJobTitle/LeavePolicySection/Helmet';
import { toLeaveSection } from 'components/CompanyAndJobTitle/policyReviewStatistics';
import { PAGE_SIZE, PageType, TabType } from 'constants/companyJobTitle';
import { Policy } from 'constants/policy';
import { usePage } from 'hooks/routing/page';
import { ServerSideRender } from 'types/serverSideRender';

import useCompanyNameParam from './useCompanyNameParam';
import useCompanyPolicyReviewsBox, {
  createLeavePolicyFetchData,
} from './useCompanyPolicyReviewsBox';
import useCompanyPolicyReviewStatistics from './useCompanyPolicyReviewStatistics';
import useHasPolicyFilter from './useHasPolicyFilter';

const FILTER_OPTIONS: FilterOption[] = [
  { value: 'yes', label: '有彈性上下班時間' },
  { value: 'no', label: '沒有彈性上下班時間' },
  { value: 'unknown', label: '不知道' },
];

type Params = { companyName: string };

const CompanyFamilyChildcareFlexibleHoursProvider: React.FC &
  ServerSideRender<Params> = () => {
  const dispatch = useDispatch();
  const companyName = useCompanyNameParam();
  const page = usePage();
  const [selectedHasPolicy, toggleHasPolicy] = useHasPolicyFilter();
  const reviewsBox = useCompanyPolicyReviewsBox({
    companyName,
    policy: 'FLEXIBLE_WORKING_HOUR',
    hasPolicy: selectedHasPolicy,
    start: (page - 1) * PAGE_SIZE,
    limit: PAGE_SIZE,
  });

  useEffect(() => {
    dispatch(queryRatingStatistics(companyName));
  }, [dispatch, companyName]);

  const {
    canonicalName,
    policyReviewStatistics,
  } = useCompanyPolicyReviewStatistics(companyName);
  const section = toLeaveSection(
    policyReviewStatistics,
    Policy.FLEXIBLE_WORKING_HOUR,
  );

  return (
    <CompanyAndJobTitleWrapper
      pageType={PageType.COMPANY}
      pageName={companyName}
      tabType={TabType.FAMILY_CHILDCARE}
    >
      <CanonicalNameRedirect canonicalName={canonicalName}>
        <LeavePolicyHelmet
          companyName={companyName}
          policy={Policy.FLEXIBLE_WORKING_HOUR}
          page={page}
          section={section}
        />
        <LeavePolicySection
          title="彈性上下班時間制度"
          icon={flexibleHoursIcon}
          availabilityTitle="是否有彈性上下班時間制度？"
          availabilityBulletByLabel={
            FLEXIBLE_HOURS_AVAILABILITY_BULLET_BY_LABEL
          }
          section={section}
          availabilityColumnTitle="是否有彈性上下班時間制度"
          filterOptions={FILTER_OPTIONS}
          selectedHasPolicy={selectedHasPolicy}
          onToggleHasPolicy={toggleHasPolicy}
          reviewsBox={reviewsBox}
          page={page}
          pageSize={PAGE_SIZE}
        />
      </CanonicalNameRedirect>
    </CompanyAndJobTitleWrapper>
  );
};

CompanyFamilyChildcareFlexibleHoursProvider.fetchData = createLeavePolicyFetchData(
  'FLEXIBLE_WORKING_HOUR',
);

export default CompanyFamilyChildcareFlexibleHoursProvider;
