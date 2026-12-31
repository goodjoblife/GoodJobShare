import { useSelector } from 'react-redux';

import { subscriptionPlansSelector } from 'selectors/payment';

const useSubscriptionPlans = () => useSelector(subscriptionPlansSelector);

export default useSubscriptionPlans;
