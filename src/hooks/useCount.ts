import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { queryExperienceCount } from 'actions/experiences';
import { queryPolicyReviewCount } from 'actions/policyReview';
import { querySalaryWorkTimeCount } from 'actions/salaryWorkTime';
import {
  experienceCountSelector,
  policyReviewCountSelector,
  salaryWorkTimeCountSelector,
} from 'selectors/countSelector';

export const useExperienceCount = (): number => {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(queryExperienceCount());
  }, [dispatch]);

  return useSelector(experienceCountSelector);
};

export const useSalaryWorkTimeCount = (): number => {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(querySalaryWorkTimeCount());
  }, [dispatch]);

  return useSelector(salaryWorkTimeCountSelector);
};

export const usePolicyReviewCount = (): number => {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(queryPolicyReviewCount());
  }, [dispatch]);

  return useSelector(policyReviewCountSelector);
};

export const useTotalCount = (): number => {
  const experienceCount = useExperienceCount();
  const salaryWorkTimeCount = useSalaryWorkTimeCount();
  const policyReviewCount = usePolicyReviewCount();

  return experienceCount + salaryWorkTimeCount + policyReviewCount;
};
