import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { queryExperienceCount } from 'actions/experiences';
import { querySalaryWorkTimeCount } from 'actions/salaryWorkTime';
import {
  experienceCountSelector,
  salaryWorkTimeCountSelector,
} from 'selectors/countSelector';

export const useExperienceCount = (): number => {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(queryExperienceCount());
  }, [dispatch]);

  // ssr-client-only: 全站分享數只用在付費牆、表單等提示文字，不需要 SSR
  return useSelector(experienceCountSelector);
};

export const useSalaryWorkTimeCount = (): number => {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(querySalaryWorkTimeCount());
  }, [dispatch]);

  // ssr-client-only: 全站分享數只用在付費牆、表單等提示文字，不需要 SSR
  return useSelector(salaryWorkTimeCountSelector);
};

export const useTotalCount = (): number => {
  const experienceCount = useExperienceCount();
  const salaryWorkTimeCount = useSalaryWorkTimeCount();

  return experienceCount + salaryWorkTimeCount;
};
