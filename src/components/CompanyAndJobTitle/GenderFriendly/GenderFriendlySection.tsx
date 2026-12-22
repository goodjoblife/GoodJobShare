import React from 'react';

import { ESGSalaryData } from 'apis/queryCompanyEsgSalaryData';
import { Heading, Section } from 'common/base';
import NotFoundStatus from 'common/routing/NotFound';
import { Aspect } from 'constants/companyJobTitle';

import menstrualLeaveIcon from '../menstrualLeaveIcon.svg';
import { isLeaveSectionEmpty, LeaveSection } from '../policyTypes';
import styles from './GenderFriendlySection.module.css';
import AspectScoreCard, { useAspectsData } from '../AspectScoreCard';
import {
  MENSTRUAL_LEAVE_AVAILABILITY_BULLET_BY_LABEL,
  MENSTRUAL_LEAVE_COMPLIANCE_BULLET_BY_LABEL,
} from '../constants';
import EmptyView from '../EmptyView';
import { useCompanyName, usePageContext } from '../PageContextProvider';
import PolicySection from '../PolicySection';
import { EsgItemBlock } from '../SalaryWorkTime/EsgBlock/EsgBlock';
import { EsgIndicator } from '../SalaryWorkTime/EsgBlock/esgIndicator';

export type GenderFriendlyData = {
  menstrualLeave: LeaveSection;
};

export type FemaleManagerItem = ESGSalaryData['femaleManagerStatistics'][number];

type GenderFriendlySectionProps = {
  policyStatistics: GenderFriendlyData;
  femaleManagerStatisticsItem: FemaleManagerItem | null;
  menstrualLeaveLinkTo?: string;
};

const SCORE_ASPECTS = [Aspect.GENDER];

const GenderFriendlySection: React.FC<GenderFriendlySectionProps> = ({
  policyStatistics,
  femaleManagerStatisticsItem,
  menstrualLeaveLinkTo,
}) => {
  const { tabType } = usePageContext();
  const companyName = useCompanyName();
  const hasAspectScores = useAspectsData(companyName, SCORE_ASPECTS).length > 0;
  const hasScoreRow = hasAspectScores || femaleManagerStatisticsItem !== null;

  if (!hasScoreRow && isLeaveSectionEmpty(policyStatistics.menstrualLeave)) {
    return (
      <NotFoundStatus>
        <EmptyView pageName={companyName} tabType={tabType} />
      </NotFoundStatus>
    );
  }

  return (
    <Section Tag="main" paddingBottom>
      {hasScoreRow && (
        <div className={styles.section}>
          <Heading className={styles.sectionTitle} Tag="h2">
            性別友善
          </Heading>
          <div className={styles.scoreRow}>
            <AspectScoreCard aspect={Aspect.GENDER} showEmptyState />
            {femaleManagerStatisticsItem && (
              <EsgItemBlock
                className={styles.femaleManagerCard}
                title={EsgIndicator.FEMALE_MANAGER_PERCENTAGE}
                year={femaleManagerStatisticsItem.year}
                value={femaleManagerStatisticsItem.percentage * 100}
                unit="%"
              />
            )}
          </div>
        </div>
      )}
      <PolicySection
        className={styles.section}
        title="生理假"
        icon={menstrualLeaveIcon}
        availabilityTitle="是否請得到生理假"
        availabilityBulletByLabel={MENSTRUAL_LEAVE_AVAILABILITY_BULLET_BY_LABEL}
        complianceTitle="生理假法規符合度"
        complianceBulletByLabel={MENSTRUAL_LEAVE_COMPLIANCE_BULLET_BY_LABEL}
        section={policyStatistics.menstrualLeave}
        linkTo={menstrualLeaveLinkTo}
      />
    </Section>
  );
};

export default GenderFriendlySection;
