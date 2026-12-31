export const redirectUrlSelector = state => state.paymentPersist.redirectUrl;
export const paymentRecordSelector = state => state.payment.paymentRecord;
export const subscriptionPlansSelector = state =>
  state.payment.subscriptionPlans;
export const myCurrentSubscriptionSelector = state =>
  state.payment.myCurrentSubscription;
