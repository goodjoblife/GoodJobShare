import graphqlClient from 'utils/graphqlClient';

const createInterviewExperienceWithRatingGql = /* GraphQL */ `
  mutation($input: CreateInterviewExperienceWithRatingInput!) {
    createInterviewExperienceWithRating(input: $input) {
      success
      experience {
        id
      }
    }
  }
`;

export const postInterviewExperience = ({ body, token }) =>
  graphqlClient({
    query: createInterviewExperienceWithRatingGql,
    token,
    variables: {
      input: body,
    },
  }).then(
    ({ createInterviewExperienceWithRating }) =>
      createInterviewExperienceWithRating,
  );
