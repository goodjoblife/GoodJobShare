import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import {
  queryCompanyAspectStatistics,
  queryCompanyPolicyReviewStatistics,
  queryRatingStatistics,
} from 'actions/company';
import { paramsSelector } from 'common/routing/selectors';
import CompanyAndJobTitleWrapper from 'components/CompanyAndJobTitle/CompanyAndJobTitleWrapper';
import FamilyChildcare from 'components/CompanyAndJobTitle/FamilyChildcare';
import PageBoxRenderer from 'components/CompanyAndJobTitle/PageBoxRenderer';
import { toFamilyChildcareData } from 'components/CompanyAndJobTitle/policyReviewStatistics';
import { PageType, TabType } from 'constants/companyJobTitle';
import { ServerSideRender } from 'types/serverSideRender';

import useCompanyNameParam, {
  companyNameSelector,
} from './useCompanyNameParam';
import useCompanyPolicyReviewStatisticsBox from './useCompanyPolicyReviewStatisticsBox';

type Params = { companyName: string };

const CompanyFamilyChildcareProvider: React.FC &
  ServerSideRender<Params> = () => {
  const dispatch = useDispatch();
  const companyName = useCompanyNameParam();

  useEffect(() => {
    dispatch(queryCompanyAspectStatistics({ companyName }));
  }, [dispatch, companyName]);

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
        render={({ policyReviewStatistics }): React.ReactNode => (
          <FamilyChildcare
            policyStatistics={toFamilyChildcareData(policyReviewStatistics)}
          />
        )}
      />
    </CompanyAndJobTitleWrapper>
  );
};

CompanyFamilyChildcareProvider.fetchData = async ({
  store: { dispatch },
  ...props
}): Promise<unknown> => {
  const params = paramsSelector<Params>(props);
  const companyName = companyNameSelector(params);
  return Promise.all([
    dispatch(queryCompanyAspectStatistics({ companyName })),
    dispatch(queryRatingStatistics(companyName)),
    dispatch(queryCompanyPolicyReviewStatistics(companyName)),
  ]);
};

export default CompanyFamilyChildcareProvider;
