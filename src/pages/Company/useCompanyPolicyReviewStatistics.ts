import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { queryCompanyPolicyReviewStatistics } from 'actions/company';
import { PolicyReviewStatistics } from 'apis/queryCompanyPolicyReviewStatistics';
import { companyPolicyReviewStatisticsBoxSelectorByName } from 'selectors/companyAndJobTitle';
import { isFetched } from 'utils/fetchBox';

type CompanyPolicyReviewStatisticsResult = {
  // 後端的正式公司名稱；還沒取得或查無公司時為 null
  canonicalName: string | null;
  policyReviewStatistics: PolicyReviewStatistics[] | null;
};

const useCompanyPolicyReviewStatistics = (
  companyName: string,
): CompanyPolicyReviewStatisticsResult => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(queryCompanyPolicyReviewStatistics(companyName));
  }, [dispatch, companyName]);

  const box = useSelector(
    companyPolicyReviewStatisticsBoxSelectorByName(companyName),
  );
  const company = isFetched(box) ? box.data : null;
  return {
    canonicalName: company ? company.name : null,
    policyReviewStatistics: company ? company.policyReviewStatistics : null,
  };
};

export default useCompanyPolicyReviewStatistics;
