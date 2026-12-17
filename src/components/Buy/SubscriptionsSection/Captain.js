import { format } from 'date-fns';
import PropTypes from 'prop-types';
import React from 'react';

import { Link, P, Section } from 'common/base';
import { formatCommaSeparatedNumber } from 'utils/stringUtil';

import styles from './SubscriptionsSection.module.css';

const Captain = ({ dataCount, endDateTime }) => (
  <Section className={styles.captain}>
    <P>
      解鎖範圍：全站 {formatCommaSeparatedNumber(dataCount || 0)}{' '}
      筆面試經驗、評價、薪資工時、制度資料，及期間內新增的資料
    </P>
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
  dataCount: PropTypes.number.isRequired,
  endDateTime: PropTypes.instanceOf(Date).isRequired,
};

export default Captain;
