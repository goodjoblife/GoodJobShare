import graphqlClient from 'utils/graphqlClient';

const createExperienceReplyGql = /* GraphQL */ `
  mutation($input: CreateExperienceReplyInput!) {
    createExperienceReply(input: $input) {
      id
    }
  }
`;

type CreateExperienceReplyData = {
  createExperienceReply: { id: string };
};

const createExperienceReply = ({
  experienceId,
  content,
  token,
}: {
  experienceId: string;
  content: string;
  token?: string;
}): Promise<CreateExperienceReplyData['createExperienceReply']> =>
  graphqlClient<CreateExperienceReplyData>({
    query: createExperienceReplyGql,
    variables: { input: { experienceId, content } },
    token,
  }).then(data => data.createExperienceReply);

export default createExperienceReply;
