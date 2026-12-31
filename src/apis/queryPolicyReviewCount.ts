import graphqlClient from 'utils/graphqlClient';

const queryPolicyReviewCountGql = /* GraphQL */ `
  query {
    policyReviewCount
  }
`;

type QueryPolicyReviewCountData = {
  policyReviewCount: number;
};

const queryPolicyReviewCount = async (): Promise<number> => {
  const data = await graphqlClient<QueryPolicyReviewCountData>({
    query: queryPolicyReviewCountGql,
  });
  return data.policyReviewCount;
};

export default queryPolicyReviewCount;
