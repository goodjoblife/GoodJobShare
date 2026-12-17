import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import {
  queryCompanyPolicyReviews,
  queryCompanyPolicyReviewStatistics,
  queryRatingStatistics,
} from 'actions/company';
import {
  HasPolicy,
  Policy,
  PolicyReview,
  RemoteWorkPolicy,
} from 'apis/queryCompanyPolicyReviews';
import { paramsSelector, querySelector } from 'common/routing/selectors';
import { LeavePolicyRecord } from 'components/CompanyAndJobTitle/LeavePolicySection';
import { PAGE_SIZE } from 'constants/companyJobTitle';
import { CompanyPolicyReviewsResult } from 'reducers/companyIndex';
import { companyPolicyReviewsStateSelectorByName } from 'selectors/companyAndJobTitle';
import { hasPolicyFromQuerySelector } from 'selectors/policyFilter';
import { pageFromQuerySelector } from 'selectors/routing';
import { ServerSideRender } from 'types/serverSideRender';
import FetchBox, {
  getError,
  getFetched,
  getUnfetched,
  isError,
  isFetched,
  isFetching,
  toFetching,
} from 'utils/fetchBox';

import { companyNameSelector } from './useCompanyNameParam';

const HAS_POLICY_LABELS: Record<HasPolicy, string> = {
  yes: '是',
  no: '否',
  unknown: '不知道',
};

const COMPLIANCE_LABELS: Record<HasPolicy, string> = {
  yes: '符合勞基法',
  no: '不符合勞基法',
  unknown: '不知道',
};

const REMOTE_WORK_LABELS: Record<RemoteWorkPolicy, string> = {
  ONE_DAY_PER_WEEK: '1天',
  TWO_DAYS_PER_WEEK: '2天',
  THREE_DAYS_PER_WEEK: '3天',
  FOUR_DAYS_PER_WEEK: '大於3天',
  NO_LIMIT: '大於3天',
};

const toDate = (value: string): string =>
  new Intl.DateTimeFormat('zh-TW', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(new Date(value))
    .replace(/\//g, '.');

const toRecord = (review: PolicyReview): LeavePolicyRecord => ({
  id: review.id,
  jobTitle: review.jobTitle,
  region: review.sector || '',
  availability: HAS_POLICY_LABELS[review.hasPolicy],
  compliance: review.compliance
    ? COMPLIANCE_LABELS[review.compliance]
    : review.remoteWorkPolicy
    ? REMOTE_WORK_LABELS[review.remoteWorkPolicy]
    : undefined,
  experience: review.review || '',
  sharedAt: toDate(review.createdAt),
});

export type PolicyReviewsResult = {
  records: LeavePolicyRecord[];
  totalCount: number;
};

const EMPTY_RESULT: PolicyReviewsResult = { records: [], totalCount: 0 };

const toPolicyReviewsResult = (
  data: CompanyPolicyReviewsResult,
): PolicyReviewsResult => ({
  records: data.policyReviews.map(toRecord),
  totalCount: data.count,
});

export const createLeavePolicyFetchData = (
  policy: Policy,
): ServerSideRender<{ companyName: string }>['fetchData'] => ({
  store: { dispatch },
  ...props
}): Promise<unknown> => {
  const params = paramsSelector<{ companyName: string }>(props);
  const companyName = companyNameSelector(params);
  const query = querySelector(props);
  const hasPolicy = hasPolicyFromQuerySelector(query);
  const page = pageFromQuerySelector(query) as number;
  return Promise.all([
    // 讓 SSR 的 HTML 就有標題下的評分（SEO）；客戶端由 StatisticsCard 自己抓
    dispatch(queryRatingStatistics(companyName)),
    dispatch(queryCompanyPolicyReviewStatistics(companyName)),
    dispatch(
      queryCompanyPolicyReviews({
        companyName,
        policy,
        hasPolicy,
        start: (page - 1) * PAGE_SIZE,
        limit: PAGE_SIZE,
      }),
    ),
  ]);
};

const useCompanyPolicyReviewsBox = ({
  companyName,
  policy,
  hasPolicy,
  start,
  limit,
}: {
  companyName: string;
  policy: Policy;
  hasPolicy: HasPolicy[];
  start: number;
  limit: number;
}): FetchBox<PolicyReviewsResult> => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(
      queryCompanyPolicyReviews({
        companyName,
        policy,
        hasPolicy,
        start,
        limit,
      }),
    );
  }, [dispatch, companyName, policy, hasPolicy, start, limit]);

  const current = useSelector(
    companyPolicyReviewsStateSelectorByName(companyName),
  );

  return useMemo((): FetchBox<PolicyReviewsResult> => {
    if (!current || current.params.policy !== policy) {
      return getUnfetched();
    }
    const { box } = current;
    if (isFetching(box)) {
      return toFetching(
        box.data ? getFetched(toPolicyReviewsResult(box.data)) : undefined,
      );
    }
    if (isError(box)) {
      return getError(box.error);
    }
    if (isFetched(box)) {
      return getFetched(
        box.data ? toPolicyReviewsResult(box.data) : EMPTY_RESULT,
      );
    }
    return getUnfetched();
  }, [current, policy]);
};

export default useCompanyPolicyReviewsBox;
