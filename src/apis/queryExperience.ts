import {
  Experience,
  InternExperience,
  InterviewExperience,
  WorkExperience,
} from 'apis/experience';
import {
  experiencePartialGql,
  internExperiencePartialGql,
  interviewExperiencePartialGql,
  workExperiencesPartialGql,
} from 'graphql/experience';
import graphqlClient from 'utils/graphqlClient';

const queryExperienceGql = /* GraphQL */ `
  query($id: ID!) {
    experience(id: $id) {
      ${experiencePartialGql}

      __typename

      ... on InterviewExperience {
        ${interviewExperiencePartialGql({
          sectionTitleKey: 'interview_subtitle',
        })}
      }

      ... on WorkExperience {
        ${workExperiencesPartialGql({ sectionTitleKey: 'work_subtitle' })}
      }

      ... on InternExperience {
        ${internExperiencePartialGql({ sectionTitleKey: 'intern_subtitle' })}
      }
    }
  }
`;

type RawWorkExperienceSection = {
  work_subtitle: string;
  content: string;
  aspect: string;
  rating: number | null;
};

type RawInterviewExperienceSection = {
  interview_subtitle: string;
  content: string;
  rating: number | null;
};

type RawInternExperienceSection = {
  intern_subtitle: string;
  content: string;
};

type QueryExperienceData = {
  experience:
    | (Omit<WorkExperience, 'sections'> & {
        __typename: 'WorkExperience';
        sections: RawWorkExperienceSection[];
      })
    | (Omit<InterviewExperience, 'sections'> & {
        __typename: 'InterviewExperience';
        sections: RawInterviewExperienceSection[];
      })
    | (Omit<InternExperience, 'sections'> & {
        __typename: 'InternExperience';
        sections: RawInternExperienceSection[];
      })
    | null;
};

const resolveWorkExperienceSections = (
  sections: RawWorkExperienceSection[],
): WorkExperience['sections'] =>
  sections.map(({ work_subtitle, ...rest }) => ({
    ...rest,
    subtitle: work_subtitle,
  }));

const resolveInterviewExperienceSections = (
  sections: RawInterviewExperienceSection[],
): InterviewExperience['sections'] =>
  sections.map(({ interview_subtitle, ...rest }) => ({
    ...rest,
    subtitle: interview_subtitle,
  }));

const resolveInternExperienceSections = (
  sections: RawInternExperienceSection[],
): InternExperience['sections'] =>
  sections.map(({ intern_subtitle, ...rest }) => ({
    ...rest,
    subtitle: intern_subtitle,
  }));

const queryExperience = ({
  id,
  token,
}: {
  id: string;
  token?: string;
}): Promise<Experience | null> =>
  graphqlClient<QueryExperienceData>({
    query: queryExperienceGql,
    variables: { id },
    token,
  }).then(({ experience }) => {
    if (experience === null) {
      return null;
    }

    if (experience.__typename === 'WorkExperience') {
      const { __typename, sections, ...rest } = experience;
      return {
        ...rest,
        sections: resolveWorkExperienceSections(sections),
      };
    }

    if (experience.__typename === 'InternExperience') {
      const { __typename, sections, ...rest } = experience;
      return {
        ...rest,
        sections: resolveInternExperienceSections(sections),
      };
    }

    const { __typename, sections, ...rest } = experience;
    return {
      ...rest,
      sections: resolveInterviewExperienceSections(sections),
    };
  });

export default queryExperience;
