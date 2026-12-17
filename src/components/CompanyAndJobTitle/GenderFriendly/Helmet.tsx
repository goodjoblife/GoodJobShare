import React from 'react';
import { useSelector } from 'react-redux';

import HelmetMeta from 'common/HelmetMeta';
import {
  Aspect,
  generateTabURL,
  PageType,
  TabType,
} from 'constants/companyJobTitle';
import { Policy } from 'constants/policy';
import { companyWorkExperiencesAspectStatisticsBoxSelectorByName } from 'selectors/companyAndJobTitle';
import { isFetched } from 'utils/fetchBox';
import { formatCanonicalPath } from 'utils/helmetHelper';

import { formatPolicySummaryItem } from '../policyHelmetHelper';
import formatFemaleManagerPercentage from './formatFemaleManagerPercentage';
import { FemaleManagerItem, GenderFriendlyData } from './GenderFriendly';

type GenderFriendlyHelmetProps = {
  companyName: string;
  data: GenderFriendlyData;
  femaleManagerStatisticsItem: FemaleManagerItem | null;
};

const GenderFriendlyHelmet: React.FC<GenderFriendlyHelmetProps> = ({
  companyName,
  data,
  femaleManagerStatisticsItem,
}) => {
  const title = `${companyName} 性別友善度`;

  const aspectStatisticsBox = useSelector(
    companyWorkExperiencesAspectStatisticsBoxSelectorByName(companyName),
  );
  const genderAspect =
    isFetched(aspectStatisticsBox) && aspectStatisticsBox.data
      ? aspectStatisticsBox.data.companyAspectRatingStatistics.find(
          item => item.aspect === Aspect.GENDER,
        )
      : undefined;

  const summaryItems = [
    formatPolicySummaryItem(
      Policy.MENSTRUAL_LEAVE,
      data.menstrualLeave.availability,
    ),
    femaleManagerStatisticsItem
      ? `女性主管比例 ${formatFemaleManagerPercentage(
          femaleManagerStatisticsItem.percentage,
        )}%`
      : null,
    genderAspect && genderAspect.ratingCount > 0
      ? `性別友善度平均 ${genderAspect.averageRating.toFixed(1)} 分（${
          genderAspect.ratingCount
        } 筆評價）`
      : null,
  ].filter((item): item is string => item !== null);

  const description =
    summaryItems.length > 0
      ? `${companyName}性別友善度實況：${summaryItems.join('、')}。`
      : `目前還沒有${companyName}的性別友善度與生理假分享。匿名分享你的職場觀察，一起讓職場更透明！`;

  const keywords = [
    '性別友善',
    '生理假',
    '女性主管比例',
    '性別平等',
    '職場環境',
  ]
    .map(k => `${companyName}${k}`)
    .join(', ');

  const url = formatCanonicalPath(
    generateTabURL({
      pageType: PageType.COMPANY,
      pageName: companyName,
      tabType: TabType.GENDER_FRIENDLY,
    }),
  );

  return (
    <HelmetMeta
      title={title}
      description={description}
      keywords={keywords}
      url={url}
    />
  );
};

export default GenderFriendlyHelmet;
