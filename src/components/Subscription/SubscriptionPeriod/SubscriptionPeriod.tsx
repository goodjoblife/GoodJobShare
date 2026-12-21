import React from 'react';

import { P } from 'common/base';

import { formatSubscriptionDateTime } from '../formatSubscriptionDateTime';

type Props = {
  endAt: Date | string;
};

const SubscriptionPeriod: React.FC<Props> = ({ endAt }) => (
  <P>使用期間：現在 ~ {formatSubscriptionDateTime(endAt)}</P>
);

export default SubscriptionPeriod;
