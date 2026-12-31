import {
  Experience,
  experiencePartialGql,
  InternExperience,
  internExperiencePartialGql,
  InterviewExperience,
  interviewExperiencePartialGql,
  WorkExperience,
  workExperiencesPartialGql,
} from 'apis/experience';
import graphqlClient from 'utils/graphqlClient';

const queryExperienceGql = /* GraphQL */ `
  query($id: ID!) {
    experience(id: $id) {
      ${experiencePartialGql}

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
        sections: RawWorkExperienceSection[];
      })
    | (Omit<InterviewExperience, 'sections'> & {
        sections: RawInterviewExperienceSection[];
      })
    | (Omit<InternExperience, 'sections'> & {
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
      const { sections, ...rest } = experience;
      return {
        ...rest,
        sections: resolveWorkExperienceSections(sections),
      };
    }

    if (experience.__typename === 'InternExperience') {
      const { sections, ...rest } = experience;
      return {
        ...rest,
        sections: resolveInternExperienceSections(sections),
      };
    }

    const { sections, ...rest } = experience;
    return {
      ...rest,
      sections: resolveInterviewExperienceSections(sections),
    };
  });

export default queryExperience;
