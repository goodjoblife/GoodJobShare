import React from 'react';

import { P } from 'common/base';
import { useTotalCount } from 'hooks/useCount';
import { formatCommaSeparatedNumber } from 'utils/stringUtil';

const UnlockScope: React.FC = () => {
  const count = useTotalCount();

  return (
    <P>
      解鎖範圍：全站 {formatCommaSeparatedNumber(count)}{' '}
      筆面試經驗、評價、薪資工時、制度資料，及期間內新增的資料
    </P>
  );
};

export default UnlockScope;
