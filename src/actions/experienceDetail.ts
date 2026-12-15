import createExperienceReplyApi from 'apis/createExperienceReply';
import { AppThunk } from 'reducers';
import { tokenSelector } from 'selectors/authSelector';

export const createReply = (
  experienceId: string,
  comment: string,
): AppThunk<ReturnType<typeof createExperienceReplyApi>> => (
  dispatch,
  getState,
) => {
  const token = tokenSelector(getState());

  return createExperienceReplyApi({
    experienceId,
    content: comment,
    token,
  });
};
