import { format } from 'date-fns';
import React from 'react';

import { P } from 'common/base';

type Props = {
  endAt: Date | string;
};

const SubscriptionPeriod: React.FC<Props> = ({ endAt }) => (
  <P>使用期間：現在 ~ {format(new Date(endAt), 'yyyy-MM-dd hh:mm a')}</P>
);

export default SubscriptionPeriod;
