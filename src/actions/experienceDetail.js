import createExperienceReplyApi from 'apis/createExperienceReply';
import { tokenSelector } from 'selectors/authSelector';

export const createReply = (experienceId, comment) => (dispatch, getState) => {
  const state = getState();
  const token = tokenSelector(state);

  return createExperienceReplyApi({
    experienceId,
    content: comment,
    token,
  });
};
