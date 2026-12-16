import React from 'react';
import { useSelector } from 'react-redux';
import { generatePath } from 'react-router';

import {
  Aspect,
  TabType,
  tabTypeDetailTranslation as TAB_TYPE_DETAIL_TRANSLATION,
} from 'constants/companyJobTitle';
import { companyGenderFriendlyMenstrualLeavePath } from 'constants/linkTo';
import { companyPolicyReviewStatisticsBoxSelectorByName } from 'selectors/companyAndJobTitle';
import { isFetched } from 'utils/fetchBox';

import AspectScoreCard from '../AspectScoreCard';
import {
  MENSTRUAL_LEAVE_AVAILABILITY_BULLET_BY_LABEL,
  MENSTRUAL_LEAVE_COMPLIANCE_BULLET_BY_LABEL,
} from '../constants';
import useFemaleManagerStatisticsItem from '../GenderFriendly/useFemaleManagerStatisticsItem';
import menstrualLeaveIcon from '../menstrualLeaveIcon.svg';
import { useCompanyName } from '../PageContextProvider';
import { toGenderFriendlyData } from '../policyReviewStatistics';
import PolicySummaryCard from '../PolicySummaryCard';
import styles from './PolicySnippetBlock.module.css';
import { EsgItemBlock } from '../SalaryWorkTime/EsgBlock/EsgBlock';
import { EsgIndicator } from '../SalaryWorkTime/EsgBlock/esgIndicator';
import SnippetBlock from '../SnippetBlock';

const GenderFriendlySnippetBlock: React.FC = () => {
  const companyName = useCompanyName();
  const femaleManagerStatisticsItem = useFemaleManagerStatisticsItem(
    companyName,
  );
  const box = useSelector(
    companyPolicyReviewStatisticsBoxSelectorByName(companyName),
  );
  const { menstrualLeave } = toGenderFriendlyData(
    isFetched(box) && box.data ? box.data.policyReviewStatistics : null,
  );

  return (
    <SnippetBlock
      title={TAB_TYPE_DETAIL_TRANSLATION[TabType.GENDER_FRIENDLY]}
      pageName={companyName}
    >
      <div className={styles.row}>
        <AspectScoreCard aspect={Aspect.GENDER} showEmptyState />
        {femaleManagerStatisticsItem && (
          <EsgItemBlock
            className={styles.fixedCard}
            title={EsgIndicator.FEMALE_MANAGER_PERCENTAGE}
            year={femaleManagerStatisticsItem.year}
            value={femaleManagerStatisticsItem.percentage * 100}
            unit="%"
          />
        )}
        {menstrualLeave.dataCount > 0 && (
          <PolicySummaryCard
            title="生理假"
            icon={menstrualLeaveIcon}
            availabilityBulletByLabel={
              MENSTRUAL_LEAVE_AVAILABILITY_BULLET_BY_LABEL
            }
            complianceBulletByLabel={MENSTRUAL_LEAVE_COMPLIANCE_BULLET_BY_LABEL}
            section={menstrualLeave}
            linkTo={generatePath(companyGenderFriendlyMenstrualLeavePath, {
              companyName,
            })}
          />
        )}
      </div>
    </SnippetBlock>
  );
};

export default GenderFriendlySnippetBlock;
