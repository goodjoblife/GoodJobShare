import graphqlClient from 'utils/graphqlClient';

const createWorkExperienceWithRatingGql = /* GraphQL */ `
  mutation CreateWorkExperienceWithRating(
    $input: CreateWorkExperienceWithRatingInput!
  ) {
    createWorkExperienceWithRating(input: $input) {
      success
      experience {
        id
        company {
          name
        }
      }
    }
  }
`;

export const postWorkExperienceWithRating = ({ body, token }) =>
  graphqlClient({
    query: createWorkExperienceWithRatingGql,
    token,
    variables: {
      input: body,
    },
  }).then(
    ({ createWorkExperienceWithRating }) => createWorkExperienceWithRating,
  );
