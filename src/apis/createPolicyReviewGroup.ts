import { Policy, RemoteWorkPolicy, YesNoOrUnknown } from 'constants/policy';
import graphqlClient from 'utils/graphqlClient';

const createPolicyReviewGroupGql = /* GraphQL */ `
  mutation CreatePolicyReviewGroup($input: CreatePolicyReviewGroupInput!) {
    createPolicyReviewGroup(input: $input) {
      success
      policyReviewGroup {
        groupId
        company {
          name
        }
      }
    }
  }
`;

type CreatePolicyReviewGroupData = {
  createPolicyReviewGroup: {
    success: boolean;
    policyReviewGroup: {
      groupId: string;
      company: {
        name: string;
      };
    };
  };
};

export type PolicyReviewInput = {
  policy: Policy;
  review?: string;
  hasPolicy: YesNoOrUnknown;
  compliance?: YesNoOrUnknown;
  remoteWorkPolicy?: RemoteWorkPolicy;
};

export type PolicyReviewExtraInput = {
  form_type?: string;
  ga_user_pseudo_id?: string | null;
};

export type CreatePolicyReviewGroupResult = CreatePolicyReviewGroupData['createPolicyReviewGroup'];

const createPolicyReviewGroup = ({
  company,
  jobTitle,
  sector,
  policyReviews,
  extra,
  token,
}: {
  company: { query: string };
  jobTitle: string;
  sector?: string;
  policyReviews: PolicyReviewInput[];
  extra?: PolicyReviewExtraInput;
  token?: string;
}): Promise<CreatePolicyReviewGroupResult> =>
  graphqlClient<CreatePolicyReviewGroupData>({
    query: createPolicyReviewGroupGql,
    variables: {
      input: { company, jobTitle, sector, policyReviews, extra },
    },
    token,
  }).then(data => data.createPolicyReviewGroup);

export default createPolicyReviewGroup;
