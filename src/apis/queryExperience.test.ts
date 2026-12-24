import queryExperienceRecommendation, {
  AlgoId,
} from 'apis/queryExperienceRecommendation';
import graphqlClient from 'utils/graphqlClient';

import queryExperience from './queryExperience';

jest.mock('utils/graphqlClient');

const mockGraphqlClient = graphqlClient as jest.MockedFunction<
  typeof graphqlClient
>;

describe('queryExperience', () => {
  it.each([
    ['WorkExperience', 'work', 'work_subtitle'],
    ['InterviewExperience', 'interview', 'interview_subtitle'],
    ['InternExperience', 'intern', 'intern_subtitle'],
  ])('resolves section subtitles of %s', async (__typename, type, key) => {
    mockGraphqlClient.mockResolvedValue({
      experience: {
        __typename,
        type,
        id: '1',
        sections: [{ [key]: '標題', content: '內容' }],
      },
    });

    expect(await queryExperience({ id: '1' })).toEqual({
      __typename,
      type,
      id: '1',
      sections: [{ subtitle: '標題', content: '內容' }],
    });
  });
});

describe('queryExperienceRecommendation', () => {
  it('keeps other experiences when the list contains an intern one', async () => {
    mockGraphqlClient.mockResolvedValue({
      experienceRecommendation: {
        experiences: [
          { __typename: 'InternExperience', type: 'intern', id: '1' },
          {
            __typename: 'WorkExperience',
            type: 'work',
            id: '2',
            sections: [{ work_subtitle: '標題', content: '內容' }],
          },
        ],
      },
    });

    expect(
      await queryExperienceRecommendation({
        id: '0',
        start: 0,
        limit: 5,
        algoId: AlgoId.ERNIE_TWO_TOWER_V1,
      }),
    ).toEqual([
      { type: 'intern', id: '1' },
      {
        type: 'work',
        id: '2',
        sections: [{ subtitle: '標題', content: '內容' }],
      },
    ]);
  });
});
