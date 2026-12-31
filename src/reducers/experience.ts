import {
  SET_EXPERIENCE,
  SET_POPULAR_EXPERIENCES,
  SET_RELATED_EXPERIENCES,
} from 'actions/experience';
import { Experience } from 'apis/experience';
import { ExperienceInRelatedExperiences } from 'apis/queryExperienceRecommendation';
import { PopularExperience } from 'apis/queryPopularExperiences';
import createReducer from 'utils/createReducer';
import FetchBox, { getUnfetched } from 'utils/fetchBox';

export type RelatedExperiencesState = {
  experienceId: string | null;
  page: number;
  state: FetchBox<{
    relatedExperiences: ExperienceInRelatedExperiences[];
    hasMore: boolean;
  }>;
};

type State = {
  // id --> box
  experienceById: Record<string, FetchBox<Experience | null>>;

  relatedExperiences: RelatedExperiencesState;

  popularExperiences: FetchBox<PopularExperience[]>;
};

const preloadedState: State = {
  experienceById: {},

  relatedExperiences: {
    experienceId: null,
    page: 0,
    // state is related to experienceId, page
    state: getUnfetched(),
  },

  popularExperiences: getUnfetched(),
};

export default createReducer(preloadedState, {
  [SET_EXPERIENCE]: (
    state,
    {
      experienceId,
      box,
    }: {
      experienceId: string;
      box: FetchBox<Experience | null>;
    },
  ) => ({
    ...state,
    experienceById: {
      ...state.experienceById,
      [experienceId]: box,
    },
  }),
  [SET_RELATED_EXPERIENCES]: (
    state,
    {
      relatedExperiences,
    }: {
      relatedExperiences: RelatedExperiencesState;
    },
  ) => ({
    ...state,
    relatedExperiences,
  }),
  [SET_POPULAR_EXPERIENCES]: (
    state,
    {
      popularExperiences,
    }: {
      popularExperiences: FetchBox<PopularExperience[]>;
    },
  ) => ({
    ...state,
    popularExperiences,
  }),
});
