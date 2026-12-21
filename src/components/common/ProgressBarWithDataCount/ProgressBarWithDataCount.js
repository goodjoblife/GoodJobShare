import React from 'react';

import ProgressBar from 'common/ProgressBar';
import { goalNum } from 'constants/dataProgress';
import { useTotalCount } from 'hooks/useCount';

const ProgressBarWithDataCount = props => {
  const totalCount = useTotalCount();

  return <ProgressBar dataNum={totalCount} goalNum={goalNum} {...props} />;
};

export default ProgressBarWithDataCount;
