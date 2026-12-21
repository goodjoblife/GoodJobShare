import { AnyAction } from 'redux';

import queryPolicyReviewCountApi from 'apis/queryPolicyReviewCount';
import { Thunk } from 'reducers';
import { policyReviewCountBoxSelector } from 'selectors/countSelector';
import FetchBox, {
  getError,
  getFetched,
  isFetched,
  isFetching,
  toFetching,
} from 'utils/fetchBox';

export const SET_COUNT = '@@POLICY_REVIEW/SET_COUNT';

const setCount = (countBox: FetchBox<number>): AnyAction => ({
  type: SET_COUNT,
  countBox,
});

export const queryPolicyReviewCount = (): Thunk => async (
  dispatch,
  getState,
): Promise<void> => {
  const box = policyReviewCountBoxSelector(getState());
  if (isFetching(box) || isFetched(box)) {
    return;
  }

  dispatch(setCount(toFetching()));
  try {
    const count = await queryPolicyReviewCountApi();
    dispatch(setCount(getFetched(count)));
  } catch (error) {
    dispatch(setCount(getError(error)));
  }
};
