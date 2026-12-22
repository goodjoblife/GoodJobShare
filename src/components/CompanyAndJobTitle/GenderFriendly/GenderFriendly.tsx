import React from 'react';

import { Wrapper } from 'common/base';
import { generateTabURL } from 'constants/companyJobTitle';

import { usePageContext } from '../PageContextProvider';
import GenderFriendlySection, {
  FemaleManagerItem,
  GenderFriendlyData,
} from './GenderFriendlySection';
import GenderFriendlyHelmet from './Helmet';

type Props = {
  policyStatistics: GenderFriendlyData;
  femaleManagerStatisticsItem: FemaleManagerItem | null;
};

const GenderFriendly: React.FC<Props> = ({
  policyStatistics,
  femaleManagerStatisticsItem,
}) => {
  const { pageType, pageName, tabType } = usePageContext();
  const tabBase = generateTabURL({ pageType, pageName, tabType });
  return (
    <Wrapper size="l">
      <GenderFriendlyHelmet
        companyName={pageName}
        data={policyStatistics}
        femaleManagerStatisticsItem={femaleManagerStatisticsItem}
      />
      <GenderFriendlySection
        policyStatistics={policyStatistics}
        femaleManagerStatisticsItem={femaleManagerStatisticsItem}
        menstrualLeaveLinkTo={`${tabBase}/menstrual-leave`}
      />
    </Wrapper>
  );
};

export default GenderFriendly;
