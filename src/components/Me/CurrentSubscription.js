import PropTypes from 'prop-types';
import React from 'react';

import SubscriptionPeriod from 'components/Subscription/SubscriptionPeriod';
import UnlockScope from 'components/Subscription/UnlockScope';

import styles from './CurrentSubscription.module.css';
import PlanCard from '../PlanPage/PlanCard';

const CurrentSubscription = ({ subscriptionPlan, expiredAt }) => (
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
    <SubscriptionPeriod endAt={expiredAt} />
  </div>
);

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
