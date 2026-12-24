import { ExperienceType } from 'apis/experience';
import graphqlClient from 'utils/graphqlClient';

export enum AlgoId {
  ERNIE_TWO_TOWER_V1 = 'ERNIE_TWO_TOWER_V1',
  LATEST_EXPERIENCE_OF_SAME_COMPANY_OR_JOB_TITLE = 'LatestExperienceOfSameCompanyOrJobTitle',
}

const queryExperienceRecommendationGql = /* GraphQL */ `
  query($experienceId: ID!, $start: Int!, $limit: Int!, $algoId: AlgoIdEnum!) {
    experienceRecommendation(
      experienceId: $experienceId
      start: $start
      limit: $limit
      algoId: $algoId
    ) {
      experiences {
        id
        type
        originalCompanyName
        company {
          name
        }
        job_title {
          name
        }
        created_at

        __typename

        ... on InterviewExperience {
          salary {
            type
            amount
          }
          sections {
            interview_subtitle: subtitle
            content
          }
          averageSectionRating
        }

        ... on WorkExperience {
          salary {
            type
            amount
          }
          sections {
            work_subtitle: subtitle
            content
            aspect
            rating
          }
          week_work_time
          recommend_to_others
          averageSectionRating
        }
      }
    }
  }
`;

// Same schema type as SectionWithRating, but this query does not select
// `aspect` or `rating` for interview sections.
type InterviewSection = {
  subtitle: string;
  content: string;
};

type WorkSection = {
  subtitle: string;
  content: string;
  aspect: string;
  rating: number | null;
};

export type WorkExperienceInRelatedExperiences = {
  id: string;
  type: ExperienceType.WORK;
  originalCompanyName: string;
  company: { name: string };
  job_title: { name: string };
  created_at: string;
  salary: { type: string; amount: number } | null;
  sections: WorkSection[];
  week_work_time: number | null;
  recommend_to_others: string | null;
  averageSectionRating: number | null;
};

export type InterviewExperienceInRelatedExperiences = {
  id: string;
  type: ExperienceType.INTERVIEW;
  originalCompanyName: string;
  company: { name: string };
  job_title: { name: string };
  created_at: string;
  salary: { type: string; amount: number } | null;
  sections: InterviewSection[];
  averageSectionRating: number | null;
};

// 相關經驗不顯示實習，所以只有共用欄位
export type InternExperienceInRelatedExperiences = {
  id: string;
  type: ExperienceType.INTERN;
  originalCompanyName: string;
  company: { name: string };
  job_title: { name: string };
  created_at: string;
};

export type ExperienceInRelatedExperiences =
  | WorkExperienceInRelatedExperiences
  | InterviewExperienceInRelatedExperiences
  | InternExperienceInRelatedExperiences;

type RawWorkExperience = Omit<
  WorkExperienceInRelatedExperiences,
  'sections'
> & {
  __typename: 'WorkExperience';
  sections: {
    work_subtitle: string;
    content: string;
    aspect: string;
    rating: number | null;
  }[];
};

type RawInterviewExperience = Omit<
  InterviewExperienceInRelatedExperiences,
  'sections'
> & {
  __typename: 'InterviewExperience';
  sections: { interview_subtitle: string; content: string }[];
};

type RawInternExperience = InternExperienceInRelatedExperiences & {
  __typename: 'InternExperience';
};

type RawExperience =
  | RawWorkExperience
  | RawInterviewExperience
  | RawInternExperience;

type QueryExperienceRecommendationData = {
  experienceRecommendation: {
    experiences: RawExperience[] | null;
  };
};

const resolveWorkExperience = (
  raw: RawWorkExperience,
): WorkExperienceInRelatedExperiences => {
  const { __typename, sections, ...rest } = raw;
  return {
    ...rest,
    sections: sections.map(({ work_subtitle, ...section }) => ({
      ...section,
      subtitle: work_subtitle,
    })),
  };
};

const resolveInterviewExperience = (
  raw: RawInterviewExperience,
): InterviewExperienceInRelatedExperiences => {
  const { __typename, sections, ...rest } = raw;
  return {
    ...rest,
    sections: sections.map(({ interview_subtitle, ...section }) => ({
      ...section,
      subtitle: interview_subtitle,
    })),
  };
};

const resolveInternExperience = (
  raw: RawInternExperience,
): InternExperienceInRelatedExperiences => {
  const { __typename, ...rest } = raw;
  return rest;
};

const resolveExperience = (
  raw: RawExperience,
): ExperienceInRelatedExperiences => {
  switch (raw.__typename) {
    case 'WorkExperience':
      return resolveWorkExperience(raw);
    case 'InterviewExperience':
      return resolveInterviewExperience(raw);
    case 'InternExperience':
      return resolveInternExperience(raw);
  }
};

const queryExperienceRecommendation = ({
  id,
  start,
  limit,
  algoId,
}: {
  id: string;
  start: number;
  limit: number;
  algoId: AlgoId;
}): Promise<ExperienceInRelatedExperiences[]> =>
  graphqlClient<QueryExperienceRecommendationData>({
    query: queryExperienceRecommendationGql,
    variables: { experienceId: id, start, limit, algoId },
  }).then(({ experienceRecommendation: { experiences } }) => {
    if (experiences === null) {
      return [];
    }

    return experiences.map(resolveExperience);
  });

export default queryExperienceRecommendation;
