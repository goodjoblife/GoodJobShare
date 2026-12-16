import { YesNoOrUnknownCount } from 'apis/salaryWorkTime';
import { Policy, RemoteWorkPolicy } from 'constants/policy';
import { Company } from 'graphql/company';
import graphqlClient from 'utils/graphqlClient';

const queryCompanyPolicyReviewStatisticsGql = /* GraphQL */ `
  query($companyName: String!) {
    company(name: $companyName) {
      name
      policyReviewStatistics {
        policy
        hasPolicyCount {
          yes
          no
          unknown
        }
        complianceCount {
          yes
          no
          unknown
        }
        remoteWorkPolicyCount {
          remoteWorkPolicy
          count
        }
      }
    }
  }
`;

export type RemoteWorkPolicyCount = {
  remoteWorkPolicy: RemoteWorkPolicy;
  count: number;
};

export type PolicyReviewStatistics = {
  policy: Policy;
  hasPolicyCount: YesNoOrUnknownCount;
  // policy 為 FLEXIBLE_WORKING_HOUR、REMOTE_WORK 時為 null
  complianceCount: YesNoOrUnknownCount | null;
  // 僅 policy 為 REMOTE_WORK 時有值
  remoteWorkPolicyCount: RemoteWorkPolicyCount[] | null;
};

export type CompanyPolicyReviewStatistics = Company & {
  policyReviewStatistics: PolicyReviewStatistics[];
};

type QueryCompanyPolicyReviewStatisticsData = {
  company: CompanyPolicyReviewStatistics | null;
};

const queryCompanyPolicyReviewStatistics = ({
  companyName,
}: {
  companyName: string;
}): Promise<QueryCompanyPolicyReviewStatisticsData['company']> =>
  graphqlClient<QueryCompanyPolicyReviewStatisticsData>({
    query: queryCompanyPolicyReviewStatisticsGql,
    variables: { companyName },
  }).then(data => data.company);

export default queryCompanyPolicyReviewStatistics;
