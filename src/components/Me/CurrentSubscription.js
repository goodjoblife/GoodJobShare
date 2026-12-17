import PropTypes from 'prop-types';
import React from 'react';

import { P } from 'common/base';
import UnlockScope from 'common/UnlockScope';

import styles from './CurrentSubscription.module.css';
import PlanCard from '../PlanPage/PlanCard';

const CurrentSubscription = ({ subscriptionPlan, expiredAt }) => {
  const expiredDate = new Date(expiredAt);

  return (
    <div>
      <div className={styles.card}>
        <PlanCard
          title={subscriptionPlan.title}
          description={subscriptionPlan.description}
          amount={subscriptionPlan.amount}
          type={subscriptionPlan.type}
          hideCta={true}
        />
      </div>
      <UnlockScope />
      <P tag="p">{`使用期間：現在 ~ ${expiredDate.toLocaleString('zh-TW')}`}</P>
    </div>
  );
};

CurrentSubscription.propTypes = {
  expiredAt: PropTypes.string,
  subscriptionPlan: PropTypes.shape({
    amount: PropTypes.number,
    description: PropTypes.string,
    title: PropTypes.string,
    type: PropTypes.string,
  }),
};

export default CurrentSubscription;
