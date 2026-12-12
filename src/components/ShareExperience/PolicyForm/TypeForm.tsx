import { LocationDescriptor } from 'history';
import React, { useCallback, useEffect } from 'react';
import ReactGA from 'react-ga4';

import { createPolicyReviewGroup } from 'actions/policyReviewGroup';
import {
  CreatePolicyReviewGroupResult,
  PolicyReviewInput,
} from 'apis/createPolicyReviewGroup';
import { generatePolicyReviewGroupModal } from 'common/ShareExpSection/shareLinkTo';
import { GA_MEASUREMENT_ID } from 'config';
import { generatePageURL, PageType } from 'constants/companyJobTitle';
import { GA_ACTION, GA_CATEGORY } from 'constants/gaConstants';
import {
  Policy,
  policyByLabel,
  remoteWorkPolicyByLabel,
  YesNoOrUnknown,
} from 'constants/policy';
import useAppDispatch from 'hooks/useAppDispatch';
import usePermission from 'hooks/usePermission';
import { getUserPseudoId } from 'utils/GAUtils';
import { sendEvent } from 'utils/hotjarUtil';

import SubmittableFormBuilder from '../common/SubmittableFormBuilder';
import Header, { CompanyJobTitleHeader } from '../common/TypeFormHeader';
import {
  DATA_KEY_COMPANY_NAME,
  DATA_KEY_JOB_TITLE,
  DATA_KEY_POLICIES,
  DATA_KEY_SECTOR,
} from '../constants';
import {
  createCompanyQuestion,
  createJobTitleQuestion,
  createPoliciesQuestion,
  createSectorQuestion,
  createSubmitQuestion,
} from '../questionCreators';

type CreatedPolicyReviewGroup = CreatePolicyReviewGroupResult['policyReviewGroup'];

const header = <Header title="請分享你的公司制度實況" />;

const renderCompanyJobTitleHeader = ({
  companyName,
  jobTitle,
}: {
  companyName: string;
  jobTitle: string;
}): React.ReactElement => (
  <CompanyJobTitleHeader
    label="制度"
    companyName={companyName}
    jobTitle={jobTitle}
  />
);

const questions = [
  createCompanyQuestion({ header }),
  createJobTitleQuestion({ header }),
  createSectorQuestion(),
  createPoliciesQuestion(),
  createSubmitQuestion({ label: '制度' }),
];

const hasPolicyMap: Record<string, YesNoOrUnknown> = {
  是: YesNoOrUnknown.yes,
  有: YesNoOrUnknown.yes,
  否: YesNoOrUnknown.no,
  沒有: YesNoOrUnknown.no,
  不知道: YesNoOrUnknown.unknown,
};

const complianceMap: Record<string, YesNoOrUnknown> = {
  '有，優於或符合性別平等工作法': YesNoOrUnknown.yes,
  '有，不符合性別平等工作法': YesNoOrUnknown.no,
  '有，不清楚是否符合性別平等工作法': YesNoOrUnknown.unknown,
};

export const toPolicyReviewInput = ([
  optionValue,
  radioValue,
  elseOptionValue,
  textValue,
]: unknown[]): PolicyReviewInput => {
  const policy = policyByLabel[optionValue as string];
  const hasPolicy = hasPolicyMap[radioValue as string];
  const review = (textValue as string) || undefined;

  if (policy === Policy.REMOTE_WORK) {
    return {
      policy,
      hasPolicy,
      review,
      remoteWorkPolicy: elseOptionValue
        ? remoteWorkPolicyByLabel[elseOptionValue as string]
        : undefined,
    };
  }

  if (policy === Policy.FLEXIBLE_WORKING_HOUR) {
    return { policy, hasPolicy, review };
  }

  return {
    policy,
    hasPolicy,
    review,
    compliance: elseOptionValue
      ? complianceMap[elseOptionValue as string]
      : undefined,
  };
};

const companyOverviewPathnameOf = (companyName: string): string =>
  generatePageURL({ pageType: PageType.COMPANY, pageName: companyName });

export const companyOverviewWithPolicyReviewGroupOf = ({
  company,
  groupId,
}: CreatedPolicyReviewGroup): LocationDescriptor => ({
  pathname: companyOverviewPathnameOf(company.name),
  ...generatePolicyReviewGroupModal(groupId),
});

const TypeForm = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}): React.ReactElement => {
  const dispatch = useAppDispatch();
  const [, fetchPermission] = usePermission();

  useEffect(() => {
    if (open) {
      sendEvent('enter_policy_form');
      ReactGA.event({
        category: GA_CATEGORY.SHARE_POLICY_TYPE_FORM,
        action: GA_ACTION.START_WRITING,
      });
    }
  }, [open]);

  const onSubmit = useCallback(
    async (draft: Record<string, unknown>) => {
      const ga_user_pseudo_id = await getUserPseudoId(GA_MEASUREMENT_ID);
      const { policyReviewGroup } = await dispatch(
        createPolicyReviewGroup({
          company: { query: draft[DATA_KEY_COMPANY_NAME] as string },
          jobTitle: draft[DATA_KEY_JOB_TITLE] as string,
          sector: (draft[DATA_KEY_SECTOR] as string) || undefined,
          policyReviews: (draft[DATA_KEY_POLICIES] as unknown[][]).map(
            toPolicyReviewInput,
          ),
          extra: {
            form_type: GA_CATEGORY.SHARE_POLICY_TYPE_FORM,
            ga_user_pseudo_id,
          },
        }),
      );
      ReactGA.event({
        category: GA_CATEGORY.SHARE_POLICY_TYPE_FORM,
        action: GA_ACTION.UPLOAD_SUCCESS,
        label: policyReviewGroup.groupId,
      });
      // 送出成功不再 reload，需自行重抓權限（填完制度會解鎖全站）
      fetchPermission();
      return policyReviewGroup;
    },
    [dispatch, fetchPermission],
  );

  const onSubmitError = useCallback(() => {
    ReactGA.event({
      category: GA_CATEGORY.SHARE_POLICY_TYPE_FORM,
      action: GA_ACTION.UPLOAD_FAIL,
    });
  }, []);

  return (
    <SubmittableFormBuilder
      open={open}
      questions={questions}
      header={renderCompanyJobTitleHeader}
      onSubmit={onSubmit}
      onSubmitError={onSubmitError}
      onClose={onClose}
      hideProgressBar={false}
      redirectLocationOnSuccess={companyOverviewWithPolicyReviewGroupOf}
      reloadOnSuccess={false}
    />
  );
};

export default TypeForm;
