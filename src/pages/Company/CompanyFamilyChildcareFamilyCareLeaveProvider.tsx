import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import { queryRatingStatistics } from 'actions/company';
import Glike from 'common/icons/Glike';
import CompanyAndJobTitleWrapper from 'components/CompanyAndJobTitle/CompanyAndJobTitleWrapper';
import familyCareLeaveIcon from 'components/CompanyAndJobTitle/familyCareLeaveIcon.svg';
import LeavePolicySection, {
  FilterOption,
} from 'components/CompanyAndJobTitle/LeavePolicySection';
import LeavePolicyHelmet from 'components/CompanyAndJobTitle/LeavePolicySection/Helmet';
import PageBoxRenderer from 'components/CompanyAndJobTitle/PageBoxRenderer';
import { toLeaveSection } from 'components/CompanyAndJobTitle/policyReviewStatistics';
import { LeaveBulletByLabel } from 'components/CompanyAndJobTitle/policyTypes';
import { PAGE_SIZE, PageType, TabType } from 'constants/companyJobTitle';
import { Policy } from 'constants/policy';
import { usePage } from 'hooks/routing/page';
import { ServerSideRender } from 'types/serverSideRender';

import useCompanyNameParam from './useCompanyNameParam';
import useCompanyPolicyReviewsBox, {
  createLeavePolicyFetchData,
} from './useCompanyPolicyReviewsBox';
import useCompanyPolicyReviewStatisticsBox from './useCompanyPolicyReviewStatisticsBox';
import useHasPolicyFilter from './useHasPolicyFilter';

const AVAILABILITY_BULLET_BY_LABEL: LeaveBulletByLabel = {
  是: { text: '請得到家庭照顧假', icon: <Glike /> },
  否: '請不到家庭照顧假',
  不知道: '不確定是否請得到家庭照顧假',
};

const COMPLIANCE_BULLET_BY_LABEL: LeaveBulletByLabel = {
  符合勞基法: { text: '家庭照顧假符合勞基法', icon: <Glike /> },
  優於勞基法: { text: '家庭照顧假優於勞基法', icon: <Glike /> },
  不符合勞基法: '家庭照顧假不符合勞基法',
  不知道: '不確定家庭照顧假是否符合勞基法',
};

const FILTER_OPTIONS: FilterOption[] = [
  { value: 'yes', label: '請得到家庭照顧假' },
  { value: 'no', label: '請不到家庭照顧假' },
  { value: 'unknown', label: '不知道' },
];

type Params = { companyName: string };

const CompanyFamilyChildcareFamilyCareLeaveProvider: React.FC &
  ServerSideRender<Params> = () => {
  const dispatch = useDispatch();
  const companyName = useCompanyNameParam();
  const page = usePage();
  const [selectedHasPolicy, toggleHasPolicy] = useHasPolicyFilter();
  const reviewsBox = useCompanyPolicyReviewsBox({
    companyName,
    policy: 'FAMILY_CARE_LEAVE',
    hasPolicy: selectedHasPolicy,
    start: (page - 1) * PAGE_SIZE,
    limit: PAGE_SIZE,
  });

  useEffect(() => {
    dispatch(queryRatingStatistics(companyName));
  }, [dispatch, companyName]);

  const statisticsBox = useCompanyPolicyReviewStatisticsBox(companyName);

  return (
    <CompanyAndJobTitleWrapper
      pageType={PageType.COMPANY}
      pageName={companyName}
      tabType={TabType.FAMILY_CHILDCARE}
    >
      <PageBoxRenderer
        pageType={PageType.COMPANY}
        pageName={companyName}
        tabType={TabType.FAMILY_CHILDCARE}
        box={statisticsBox}
        render={({ policyReviewStatistics }): React.ReactNode => {
          const section = toLeaveSection(
            policyReviewStatistics,
            Policy.FAMILY_CARE_LEAVE,
          );

          return (
            <>
              <LeavePolicyHelmet
                companyName={companyName}
                policy={Policy.FAMILY_CARE_LEAVE}
                page={page}
                section={section}
              />
              <LeavePolicySection
                title="家庭照顧假"
                icon={familyCareLeaveIcon}
                availabilityTitle="是否請得到家庭照顧假？"
                availabilityBulletByLabel={AVAILABILITY_BULLET_BY_LABEL}
                complianceTitle="家庭照顧假法規符合度"
                complianceBulletByLabel={COMPLIANCE_BULLET_BY_LABEL}
                section={section}
                availabilityColumnTitle="是否請得到家庭照顧假"
                complianceColumnTitle="勞基法符合度"
                filterOptions={FILTER_OPTIONS}
                selectedHasPolicy={selectedHasPolicy}
                onToggleHasPolicy={toggleHasPolicy}
                reviewsBox={reviewsBox}
                page={page}
                pageSize={PAGE_SIZE}
              />
            </>
          );
        }}
      />
    </CompanyAndJobTitleWrapper>
  );
};

CompanyFamilyChildcareFamilyCareLeaveProvider.fetchData = createLeavePolicyFetchData(
  'FAMILY_CARE_LEAVE',
);

export default CompanyFamilyChildcareFamilyCareLeaveProvider;
