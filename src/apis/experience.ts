export enum ExperienceType {
  WORK = 'work',
  INTERVIEW = 'interview',
  INTERN = 'intern',
}

type PartialGqlOptions = {
  sectionTitleKey?: string;
};

export const experiencePartialGql = /* GraphQL */ `
  __typename
  id
  type
  originalCompanyName
  reportCount
  reports {
    id
    reasonCategory
    reason
    createdAt
  }
  company {
    name
  }
  job_title {
    name
  }
  region
  experience_in_year
  education
  salary {
    type
    amount
  }
  title
  created_at
`;

type ExperienceReport = {
  id: string;
  reasonCategory: string;
  reason: string | null;
  createdAt: string;
};

type Salary = {
  type: string;
  amount: number;
};

type SectionWithRating = {
  aspect: string;
  subtitle: string;
  content: string;
  rating: number | null;
};

// Same schema type as SectionWithRating, but interviewExperiencePartialGql
// does not select `aspect`.
type InterviewSection = {
  subtitle: string;
  content: string;
  rating: number | null;
};

export const workExperiencesPartialGql = ({
  sectionTitleKey = 'subtitle',
}: PartialGqlOptions = {}): string => /* GraphQL */ `
  sections {
    ${sectionTitleKey}: subtitle
    content
    aspect
    rating
  }
  week_work_time
  recommend_to_others
  averageSectionRating
  reply_count
  like_count
  sector
  gender
  jobLevel
`;

// Must be the same schema as
// ${experiencePartialGql}
// ${workExperiencesPartialGql()}
export type WorkExperience = {
  __typename: 'WorkExperience';
  id: string;
  type: ExperienceType.WORK;
  originalCompanyName: string;
  reportCount: number;
  reports: ExperienceReport[];
  company: {
    name: string;
  };
  job_title: {
    name: string;
  };
  region: string;
  experience_in_year: number | null;
  education: string | null;
  salary: Salary | null;
  title: string | null;
  created_at: string;
  sections: SectionWithRating[];
  week_work_time: number | null;
  recommend_to_others: string | null;
  averageSectionRating: number | null;
  reply_count: number;
  like_count: number;
  sector: string | null;
  gender: string | null;
  jobLevel: string | null;
};

export const interviewExperiencePartialGql = ({
  sectionTitleKey = 'subtitle',
}: PartialGqlOptions = {}): string => /* GraphQL */ `
  sections {
    ${sectionTitleKey}: subtitle
    content
    rating
  }
  interview_time {
    year
    month
  }
  interview_result
  averageSectionRating
  interview_qas {
    question
    answer
  }
  interview_sensitive_questions
  reply_count
  like_count
`;

// Must be the same schema as
// ${experiencePartialGql}
// ${interviewExperiencePartialGql()}
export type InterviewExperience = {
  __typename: 'InterviewExperience';
  id: string;
  type: ExperienceType.INTERVIEW;
  originalCompanyName: string;
  reportCount: number;
  reports: ExperienceReport[];
  company: {
    name: string;
  };
  job_title: {
    name: string;
  };
  region: string;
  experience_in_year: number | null;
  education: string | null;
  salary: Salary | null;
  title: string | null;
  created_at: string;
  sections: InterviewSection[];
  interview_time: {
    year: number;
    month: number;
  };
  interview_result: string;
  averageSectionRating: number | null;
  interview_qas:
    | {
        question: string;
        answer: string | null;
      }[]
    | null;
  interview_sensitive_questions: string[] | null;
  reply_count: number;
  like_count: number;
};

type InternSection = {
  subtitle: string;
  content: string;
};

export const internExperiencePartialGql = ({
  sectionTitleKey = 'subtitle',
}: PartialGqlOptions = {}): string => /* GraphQL */ `
  sections {
    ${sectionTitleKey}: subtitle
    content
  }
  reply_count
  like_count
`;

// Must be the same schema as
// ${experiencePartialGql}
// ${internExperiencePartialGql()}
export type InternExperience = {
  __typename: 'InternExperience';
  id: string;
  type: ExperienceType.INTERN;
  originalCompanyName: string;
  reportCount: number;
  reports: ExperienceReport[];
  company: {
    name: string;
  };
  job_title: {
    name: string;
  };
  region: string;
  experience_in_year: number | null;
  education: string | null;
  salary: Salary | null;
  title: string | null;
  created_at: string;
  sections: InternSection[];
  reply_count: number;
  like_count: number;
};

export type Experience =
  | WorkExperience
  | InterviewExperience
  | InternExperience;
