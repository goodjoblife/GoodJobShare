import PropTypes from 'prop-types';
import React from 'react';

import { Link, P, Section } from 'common/base';
import SubscriptionPeriod from 'components/Subscription/SubscriptionPeriod';
import UnlockScope from 'components/Subscription/UnlockScope';

import styles from './SubscriptionsSection.module.css';

const Captain = ({ endDateTime }) => (
  <Section className={styles.captain}>
    <UnlockScope />
    <SubscriptionPeriod endAt={endDateTime || new Date()} />
    <P>
      進行付款即代表同意本站
      <Link to="/product-and-refund" target="_blank" rel="noreferrer noopenner">
        商品及退款政策
      </Link>
    </P>
  </Section>
);

Captain.propTypes = {
  endDateTime: PropTypes.instanceOf(Date).isRequired,
};

export default Captain;
