import { RootState } from 'reducers';
import FetchBox, { isFetched } from 'utils/fetchBox';

export const experienceCountBoxSelector = (
  state: RootState,
): FetchBox<number> => {
  return state.experiences.countBox;
};

export const experienceCountSelector = (state: RootState): number => {
  const countBox = experienceCountBoxSelector(state);
  if (isFetched(countBox)) {
    return countBox.data;
  }
  return 0;
};

export const salaryWorkTimeCountBoxSelector = (
  state: RootState,
): FetchBox<number> => {
  return state.salaryWorkTime.countBox;
};

export const salaryWorkTimeCountSelector = (state: RootState): number => {
  const countBox = salaryWorkTimeCountBoxSelector(state);
  if (isFetched(countBox)) {
    return countBox.data;
  }
  return 0;
};

export const policyReviewCountBoxSelector = (
  state: RootState,
): FetchBox<number> => {
  return state.policyReview.countBox;
};

export const policyReviewCountSelector = (state: RootState): number => {
  const countBox = policyReviewCountBoxSelector(state);
  if (isFetched(countBox)) {
    return countBox.data;
  }
  return 0;
};
