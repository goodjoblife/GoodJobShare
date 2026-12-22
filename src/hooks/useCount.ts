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

  return useSelector(experienceCountSelector);
};

export const useSalaryWorkTimeCount = (): number => {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(querySalaryWorkTimeCount());
  }, [dispatch]);

  return useSelector(salaryWorkTimeCountSelector);
};

export const useTotalCount = (): number => {
  const experienceCount = useExperienceCount();
  const salaryWorkTimeCount = useSalaryWorkTimeCount();

  return experienceCount + salaryWorkTimeCount;
};
