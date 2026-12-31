import { useSelector } from 'react-redux';

import {
  myCurrentSubscriptionSelector,
  paymentRecordSelector,
} from 'selectors/payment';

// ssr-client-only: 付款紀錄因登入者而異，SSR 沒有登入資訊
export const usePaymentRecord = () => useSelector(paymentRecordSelector);
// ssr-client-only: 訂閱狀態因登入者而異，SSR 沒有登入資訊
export const useMyCurrentSubscription = () =>
  useSelector(myCurrentSubscriptionSelector);
