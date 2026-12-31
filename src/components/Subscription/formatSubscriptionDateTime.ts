import { formatDateTime } from 'utils/dateUtil';

export const formatSubscriptionDateTime = (date: Date | string): string =>
  formatDateTime(new Date(date));
