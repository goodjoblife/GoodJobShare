import { format } from 'date-fns';
import PropTypes from 'prop-types';
import React from 'react';

import { Link, P, Section } from 'common/base';
import UnlockScope from 'common/UnlockScope';

import styles from './SubscriptionsSection.module.css';

const Captain = ({ endDateTime }) => (
  <Section className={styles.captain}>
    <UnlockScope />
    <P>
      使用期間：現在 ~ {format(endDateTime || new Date(), 'yyyy-MM-dd hh:mm a')}
    </P>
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
