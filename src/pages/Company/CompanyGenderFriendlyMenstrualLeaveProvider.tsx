import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import { queryRatingStatistics } from 'actions/company';
import Glike from 'common/icons/Glike';
import CompanyAndJobTitleWrapper from 'components/CompanyAndJobTitle/CompanyAndJobTitleWrapper';
import LeavePolicySection, {
  FilterOption,
} from 'components/CompanyAndJobTitle/LeavePolicySection';
import LeavePolicyHelmet from 'components/CompanyAndJobTitle/LeavePolicySection/Helmet';
import menstrualLeaveIcon from 'components/CompanyAndJobTitle/menstrualLeaveIcon.svg';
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
  是: { text: '請得到生理假', icon: <Glike /> },
  否: '請不到生理假',
  不知道: '不確定是否請得到生理假',
};

const COMPLIANCE_BULLET_BY_LABEL: LeaveBulletByLabel = {
  符合勞基法: { text: '生理假符合勞基法', icon: <Glike /> },
  優於勞基法: { text: '生理假優於勞基法', icon: <Glike /> },
  不符合勞基法: '生理假不符合勞基法',
  不知道: '不確定生理假是否符合勞基法',
};

const FILTER_OPTIONS: FilterOption[] = [
  { value: 'yes', label: '請得到生理假' },
  { value: 'no', label: '請不到生理假' },
  { value: 'unknown', label: '不知道' },
];

type Params = { companyName: string };

const CompanyGenderFriendlyMenstrualLeaveProvider: React.FC &
  ServerSideRender<Params> = () => {
  const dispatch = useDispatch();
  const companyName = useCompanyNameParam();
  const page = usePage();
  const [selectedHasPolicy, toggleHasPolicy] = useHasPolicyFilter();
  const reviewsBox = useCompanyPolicyReviewsBox({
    companyName,
    policy: 'MENSTRUAL_LEAVE',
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
      tabType={TabType.GENDER_FRIENDLY}
    >
      <PageBoxRenderer
        pageType={PageType.COMPANY}
        pageName={companyName}
        tabType={TabType.GENDER_FRIENDLY}
        box={statisticsBox}
        render={({ policyReviewStatistics }): React.ReactNode => {
          const section = toLeaveSection(
            policyReviewStatistics,
            Policy.MENSTRUAL_LEAVE,
          );

          return (
            <>
              <LeavePolicyHelmet
                companyName={companyName}
                policy={Policy.MENSTRUAL_LEAVE}
                page={page}
                section={section}
              />
              <LeavePolicySection
                title="生理假"
                icon={menstrualLeaveIcon}
                availabilityTitle="是否請得到生理假"
                availabilityBulletByLabel={AVAILABILITY_BULLET_BY_LABEL}
                complianceTitle="生理假法規符合度"
                complianceBulletByLabel={COMPLIANCE_BULLET_BY_LABEL}
                section={section}
                availabilityColumnTitle="是否請得到生理假"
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

CompanyGenderFriendlyMenstrualLeaveProvider.fetchData = createLeavePolicyFetchData(
  'MENSTRUAL_LEAVE',
);

export default CompanyGenderFriendlyMenstrualLeaveProvider;
