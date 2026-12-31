import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { queryCompanyJobTitles } from 'actions/company';
import { CompanyJobTitles } from 'apis/queryCompanyJobTitles';
import { companyJobTitlesBoxSelectorByName } from 'selectors/companyAndJobTitle';

const emptyJobTitles: CompanyJobTitles = {
  salary: [],
  work: [],
  interview: [],
};

export const useCompanyJobTitles = (companyName: string): CompanyJobTitles => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(queryCompanyJobTitles({ companyName }));
  }, [dispatch, companyName]);

  const selector = useMemo(
    () => companyJobTitlesBoxSelectorByName(companyName),
    [companyName],
  );
  return useSelector(selector).data || emptyJobTitles;
};
