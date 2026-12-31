import { Company } from 'graphql/company';
import graphqlClient from 'utils/graphqlClient';

const queryCompanyJobTitlesGql = /* GraphQL */ `
  query($companyName: String!) {
    company(name: $companyName) {
      name
      jobTitles {
        salary {
          id
          name
        }
        work {
          id
          name
        }
        interview {
          id
          name
        }
      }
    }
  }
`;

export type JobTitleOption = {
  id: string;
  name: string;
};

export type CompanyJobTitles = {
  salary: JobTitleOption[];
  work: JobTitleOption[];
  interview: JobTitleOption[];
};

type QueryCompanyJobTitlesData = {
  company:
    | (Company & {
        jobTitles: CompanyJobTitles;
      })
    | null;
};

const queryCompanyJobTitles = ({
  companyName,
}: {
  companyName: string;
}): Promise<QueryCompanyJobTitlesData['company']> =>
  graphqlClient<QueryCompanyJobTitlesData>({
    query: queryCompanyJobTitlesGql,
    variables: { companyName },
  }).then(data => data.company);

export default queryCompanyJobTitles;
