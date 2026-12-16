import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { queryCompanyPolicyReviewStatistics } from 'actions/company';
import { CompanyPolicyReviewStatistics } from 'apis/queryCompanyPolicyReviewStatistics';
import { companyPolicyReviewStatisticsBoxSelectorByName } from 'selectors/companyAndJobTitle';
import FetchBox from 'utils/fetchBox';

const useCompanyPolicyReviewStatisticsBox = (
  companyName: string,
): FetchBox<CompanyPolicyReviewStatistics | null> => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(queryCompanyPolicyReviewStatistics(companyName));
  }, [dispatch, companyName]);

  return useSelector(
    companyPolicyReviewStatisticsBoxSelectorByName(companyName),
  );
};

export default useCompanyPolicyReviewStatisticsBox;
