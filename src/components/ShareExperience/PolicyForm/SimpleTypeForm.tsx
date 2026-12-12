import { LocationDescriptor } from 'history';
import React, { useCallback, useEffect } from 'react';
import ReactGA from 'react-ga4';

import { createPolicyReviewGroup } from 'actions/policyReviewGroup';
import { PolicyReviewInput } from 'apis/createPolicyReviewGroup';
import { GA_MEASUREMENT_ID } from 'config';
import { GA_ACTION, GA_CATEGORY } from 'constants/gaConstants';
import useAppDispatch from 'hooks/useAppDispatch';
import usePermission from 'hooks/usePermission';
import { getUserPseudoId } from 'utils/GAUtils';
import { sendEvent } from 'utils/hotjarUtil';

import {
  companyOverviewWithPolicyReviewGroupOf,
  toPolicyReviewInput,
} from './TypeForm';
import SubmittableFormBuilder from '../common/SubmittableFormBuilder';
import { CompanyJobTitleHeader } from '../common/TypeFormHeader';
import {
  createPolicyQuestions,
  createSubmitQuestion,
} from '../questionCreators';

const policyQuestions = createPolicyQuestions();

const questions = [...policyQuestions, createSubmitQuestion({ label: '制度' })];

const toPolicyReviews = (draft: Record<string, unknown>): PolicyReviewInput[] =>
  policyQuestions.map(({ label, dataKey }) => {
    const answer = draft[dataKey];
    const [hasPolicy, detail] = Array.isArray(answer) ? answer : [answer, null];
    return toPolicyReviewInput([label, hasPolicy, detail, null]);
  });

type Props = {
  open: boolean;
  onClose: () => void;
  companyName: string;
  jobTitle: string;
  sector?: string;
  redirectLocationOnQuit: LocationDescriptor | (() => LocationDescriptor);
};

const SimpleTypeForm = ({
  open,
  onClose,
  companyName,
  jobTitle,
  sector,
  redirectLocationOnQuit,
}: Props): React.ReactElement => {
  const dispatch = useAppDispatch();
  const [, fetchPermission] = usePermission();

  useEffect(() => {
    if (open) {
      sendEvent('enter_simple_policy_form');
      ReactGA.event({
        category: GA_CATEGORY.SHARE_POLICY_SIMPLE_TYPE_FORM,
        action: GA_ACTION.START_WRITING,
      });
    }
  }, [open]);

  const onSubmit = useCallback(
    async (draft: Record<string, unknown>) => {
      const ga_user_pseudo_id = await getUserPseudoId(GA_MEASUREMENT_ID);
      const { policyReviewGroup } = await dispatch(
        createPolicyReviewGroup({
          company: { query: companyName },
          jobTitle,
          sector: sector || undefined,
          policyReviews: toPolicyReviews(draft),
          extra: {
            form_type: GA_CATEGORY.SHARE_POLICY_SIMPLE_TYPE_FORM,
            ga_user_pseudo_id,
          },
        }),
      );
      ReactGA.event({
        category: GA_CATEGORY.SHARE_POLICY_SIMPLE_TYPE_FORM,
        action: GA_ACTION.UPLOAD_SUCCESS,
        label: policyReviewGroup.groupId,
      });
      // 送出成功不再 reload，需自行重抓權限（填完制度會解鎖全站）
      fetchPermission();
      return policyReviewGroup;
    },
    [companyName, dispatch, fetchPermission, jobTitle, sector],
  );

  const onSubmitError = useCallback(() => {
    ReactGA.event({
      category: GA_CATEGORY.SHARE_POLICY_SIMPLE_TYPE_FORM,
      action: GA_ACTION.UPLOAD_FAIL,
    });
  }, []);

  return (
    <SubmittableFormBuilder
      open={open}
      questions={questions}
      header={
        <CompanyJobTitleHeader
          label="制度"
          companyName={companyName}
          jobTitle={jobTitle}
        />
      }
      onSubmit={onSubmit}
      onSubmitError={onSubmitError}
      onClose={onClose}
      hideProgressBar={false}
      redirectLocationOnSuccess={companyOverviewWithPolicyReviewGroupOf}
      reloadOnSuccess={false}
      redirectLocationOnQuit={redirectLocationOnQuit}
    />
  );
};

export default SimpleTypeForm;
