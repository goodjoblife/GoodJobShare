import { applyMiddleware, combineReducers, createStore } from 'redux';
import thunk from 'redux-thunk';

import queryCompanyPolicyReviewsApi, {
  HasPolicy,
  Policy,
} from 'apis/queryCompanyPolicyReviews';
import queryCompanyPolicyReviewStatisticsApi, {
  CompanyPolicyReviewStatistics,
  PolicyReviewStatistics,
} from 'apis/queryCompanyPolicyReviewStatistics';
import companyIndex, { CompanyPolicyReviewsState } from 'reducers/companyIndex';
import {
  companyPolicyReviewsStateSelectorByName,
  companyPolicyReviewStatisticsBoxSelectorByName,
} from 'selectors/companyAndJobTitle';
import FetchBox, { getFetched, isError, isFetched } from 'utils/fetchBox';

import {
  queryCompanyPolicyReviews,
  queryCompanyPolicyReviewStatistics,
  SET_POLICY_REVIEW_STATISTICS,
} from './company';

jest.mock('apis/queryCompanyPolicyReviews');
jest.mock('apis/queryCompanyPolicyReviewStatistics');

const mockQueryPolicyReviews = queryCompanyPolicyReviewsApi as jest.MockedFunction<
  typeof queryCompanyPolicyReviewsApi
>;

const mockQuery = queryCompanyPolicyReviewStatisticsApi as jest.MockedFunction<
  typeof queryCompanyPolicyReviewStatisticsApi
>;

const COMPANY_NAME = 'TEST COMPANY';

const statistics = (yes: number): CompanyPolicyReviewStatistics => ({
  name: COMPANY_NAME,
  policyReviewStatistics: [
    {
      policy: 'MENSTRUAL_LEAVE',
      hasPolicyCount: { yes, no: 0, unknown: 0 },
      complianceCount: null,
      remoteWorkPolicyCount: null,
    } as PolicyReviewStatistics,
  ],
});

const setup = (
  initialData?: CompanyPolicyReviewStatistics,
): {
  select: () => FetchBox<CompanyPolicyReviewStatistics | null>;
  query: (options?: { force?: boolean }) => Promise<unknown>;
} => {
  const reducer = combineReducers({ companyIndex });
  const store = createStore(reducer, applyMiddleware(thunk));
  if (initialData) {
    store.dispatch({
      type: SET_POLICY_REVIEW_STATISTICS,
      companyName: COMPANY_NAME,
      box: getFetched(initialData),
    });
  }
  const select = (): FetchBox<CompanyPolicyReviewStatistics | null> =>
    companyPolicyReviewStatisticsBoxSelectorByName(COMPANY_NAME)(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      store.getState() as any,
    );
  const query = (options?: { force?: boolean }): Promise<unknown> =>
    (store.dispatch(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      queryCompanyPolicyReviewStatistics(COMPANY_NAME, options) as any,
    ) as unknown) as Promise<unknown>;
  return { select, query };
};

describe('queryCompanyPolicyReviewStatistics', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  it('fetches when there is no cached data', async () => {
    mockQuery.mockResolvedValue(statistics(1));
    const { select, query } = setup();

    await query();

    expect(mockQuery).toHaveBeenCalledWith({ companyName: COMPANY_NAME });
    const box = select();
    expect(isFetched(box) && box.data).toEqual(statistics(1));
  });

  it('skips fetching when the data is already cached', async () => {
    const { select, query } = setup(statistics(1));

    await query();

    expect(mockQuery).not.toHaveBeenCalled();
    const box = select();
    expect(isFetched(box) && box.data).toEqual(statistics(1));
  });

  describe('with force', () => {
    it('refetches and replaces the cached data', async () => {
      mockQuery.mockResolvedValue(statistics(2));
      const { select, query } = setup(statistics(1));

      await query({ force: true });

      expect(mockQuery).toHaveBeenCalledWith({ companyName: COMPANY_NAME });
      const box = select();
      expect(isFetched(box) && box.data).toEqual(statistics(2));
    });

    it('stores the error when the request fails', async () => {
      mockQuery.mockRejectedValue(new Error('network error'));
      const { select, query } = setup(statistics(1));

      await query({ force: true });

      expect(isError(select())).toBe(true);
    });
  });
});

describe('queryCompanyPolicyReviews', () => {
  beforeEach(() => {
    mockQueryPolicyReviews.mockReset();
  });

  const makeResponse = (
    id: string,
    count = 1,
  ): NonNullable<Awaited<ReturnType<typeof queryCompanyPolicyReviewsApi>>> => ({
    name: COMPANY_NAME,
    policyReviewsResult: {
      count,
      policyReviews: [
        {
          id,
          job_title: { name: 'Engineer' },
          sector: null,
          hasPolicy: 'yes' as HasPolicy,
          compliance: 'yes' as HasPolicy,
          remoteWorkPolicy: null,
          review: 'good',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
    },
  });

  const setupPolicyReviews = (): {
    select: () => CompanyPolicyReviewsState | undefined;
    query: (params: {
      policy: Policy;
      hasPolicy: HasPolicy[];
      start: number;
      limit: number;
    }) => Promise<unknown>;
  } => {
    const reducer = combineReducers({ companyIndex });
    const store = createStore(reducer, applyMiddleware(thunk));
    const select = (): CompanyPolicyReviewsState | undefined =>
      companyPolicyReviewsStateSelectorByName(COMPANY_NAME)(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        store.getState() as any,
      );
    const query = (params: {
      policy: Policy;
      hasPolicy: HasPolicy[];
      start: number;
      limit: number;
    }): Promise<unknown> => {
      const action = queryCompanyPolicyReviews({
        companyName: COMPANY_NAME,
        ...params,
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (store.dispatch(action as any) as unknown) as Promise<unknown>;
    };
    return { select, query };
  };

  it('fetches and caches policy reviews, skipping duplicate requests with identical params', async () => {
    mockQueryPolicyReviews.mockResolvedValue(makeResponse('r1', 1));
    const { select, query } = setupPolicyReviews();

    await query({
      policy: 'PARENTAL_LEAVE',
      hasPolicy: ['yes', 'no', 'unknown'],
      start: 0,
      limit: 10,
    });

    expect(mockQueryPolicyReviews).toHaveBeenCalledTimes(1);
    expect(mockQueryPolicyReviews).toHaveBeenCalledWith({
      companyName: COMPANY_NAME,
      policy: 'PARENTAL_LEAVE',
      hasPolicy: null,
      start: 0,
      limit: 10,
    });
    const state = select();
    expect(
      state && isFetched(state.box) && state.box.data && state.box.data.count,
    ).toBe(1);

    await query({
      policy: 'PARENTAL_LEAVE',
      hasPolicy: ['yes', 'no', 'unknown'],
      start: 0,
      limit: 10,
    });
    expect(mockQueryPolicyReviews).toHaveBeenCalledTimes(1);
  });

  it('returns empty result without calling API when hasPolicy is empty', async () => {
    const { select, query } = setupPolicyReviews();

    await query({
      policy: 'PARENTAL_LEAVE',
      hasPolicy: [],
      start: 0,
      limit: 10,
    });

    expect(mockQueryPolicyReviews).not.toHaveBeenCalled();
    const state = select();
    expect(state && isFetched(state.box) && state.box.data).toEqual({
      policyReviews: [],
      count: 0,
    });
  });

  it('ignores stale response when all filters are unchecked while a request is in flight', async () => {
    let resolveFirst!: (value: ReturnType<typeof makeResponse>) => void;
    mockQueryPolicyReviews.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          resolveFirst = resolve;
        }),
    );
    const { select, query } = setupPolicyReviews();

    const firstPromise = query({
      policy: 'PARENTAL_LEAVE',
      hasPolicy: ['yes'],
      start: 0,
      limit: 10,
    });

    await query({
      policy: 'PARENTAL_LEAVE',
      hasPolicy: [],
      start: 0,
      limit: 10,
    });

    resolveFirst(makeResponse('stale', 1));
    await firstPromise;

    const state = select();
    expect(state && state.params.hasPolicy).toEqual([]);
    expect(state && isFetched(state.box) && state.box.data).toEqual({
      policyReviews: [],
      count: 0,
    });
  });

  it('fires new request and discards stale response when params change while fetching', async () => {
    let resolveFirst!: (value: ReturnType<typeof makeResponse>) => void;
    let resolveSecond!: (value: ReturnType<typeof makeResponse>) => void;
    mockQueryPolicyReviews
      .mockImplementationOnce(
        () =>
          new Promise(resolve => {
            resolveFirst = resolve;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise(resolve => {
            resolveSecond = resolve;
          }),
      );
    const { select, query } = setupPolicyReviews();

    const firstPromise = query({
      policy: 'PARENTAL_LEAVE',
      hasPolicy: ['yes'],
      start: 0,
      limit: 10,
    });
    const secondPromise = query({
      policy: 'REMOTE_WORK',
      hasPolicy: ['yes', 'no', 'unknown'],
      start: 0,
      limit: 10,
    });

    expect(mockQueryPolicyReviews).toHaveBeenCalledTimes(2);

    resolveSecond(makeResponse('remote-1', 2));
    await secondPromise;

    resolveFirst(makeResponse('parental-stale', 1));
    await firstPromise;

    const state = select();
    expect(state && state.params.policy).toBe('REMOTE_WORK');
    expect(
      state &&
        isFetched(state.box) &&
        state.box.data &&
        state.box.data.policyReviews[0].id,
    ).toBe('remote-1');
  });

  it('ignores stale error when params change while fetching', async () => {
    let rejectFirst!: (reason?: unknown) => void;
    mockQueryPolicyReviews
      .mockImplementationOnce(
        () =>
          new Promise((_, reject) => {
            rejectFirst = reject;
          }),
      )
      .mockResolvedValueOnce(makeResponse('fresh', 1));
    const { select, query } = setupPolicyReviews();

    const firstPromise = query({
      policy: 'PARENTAL_LEAVE',
      hasPolicy: ['yes'],
      start: 0,
      limit: 10,
    });
    await query({
      policy: 'PARENTAL_LEAVE',
      hasPolicy: ['no'],
      start: 0,
      limit: 10,
    });

    rejectFirst(new Error('stale network error'));
    await firstPromise;

    const state = select();
    expect(state && isFetched(state.box)).toBe(true);
    expect(
      state &&
        isFetched(state.box) &&
        state.box.data &&
        state.box.data.policyReviews[0].id,
    ).toBe('fresh');
  });
});
