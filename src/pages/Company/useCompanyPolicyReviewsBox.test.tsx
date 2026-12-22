import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import React from 'react';
import { Provider } from 'react-redux';
import { applyMiddleware, combineReducers, createStore } from 'redux';
import thunk from 'redux-thunk';

import queryCompanyPolicyReviewsApi, {
  HasPolicy,
} from 'apis/queryCompanyPolicyReviews';
import companyIndex from 'reducers/companyIndex';
import { isFetched } from 'utils/fetchBox';

import useCompanyPolicyReviewsBox from './useCompanyPolicyReviewsBox';

jest.mock('apis/queryCompanyPolicyReviews');

const mockQueryPolicyReviews = queryCompanyPolicyReviewsApi as jest.MockedFunction<
  typeof queryCompanyPolicyReviewsApi
>;

const COMPANY_NAME = '好工作股份有限公司';
const HAS_POLICY: HasPolicy[] = ['yes'];

const JobTitles: React.FC = () => {
  const box = useCompanyPolicyReviewsBox({
    companyName: COMPANY_NAME,
    policy: 'PARENTAL_LEAVE',
    hasPolicy: HAS_POLICY,
    start: 0,
    limit: 10,
  });
  if (!isFetched(box) || !box.data) return null;
  return (
    <ul>
      {box.data.records.map(({ id, jobTitle }) => (
        <li key={id}>{jobTitle}</li>
      ))}
    </ul>
  );
};

describe('useCompanyPolicyReviewsBox', () => {
  it('gives each record the name of its job title', async () => {
    mockQueryPolicyReviews.mockResolvedValue({
      name: COMPANY_NAME,
      policyReviewsResult: {
        count: 1,
        policyReviews: [
          {
            id: 'review-1',
            job_title: { name: '前端工程師' },
            sector: null,
            review: null,
            hasPolicy: 'yes',
            compliance: 'yes',
            remoteWorkPolicy: null,
            createdAt: '2026-01-02T00:00:00.000Z',
          },
        ],
      },
    });

    await act(async () => {
      render(
        <Provider
          store={createStore(
            combineReducers({ companyIndex }),
            applyMiddleware(thunk),
          )}
        >
          <JobTitles />
        </Provider>,
      );
    });

    expect(screen.getByText('前端工程師')).toBeInTheDocument();
  });
});
