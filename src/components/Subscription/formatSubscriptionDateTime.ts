import { format } from 'date-fns';

export const formatSubscriptionDateTime = (date: Date | string): string =>
  format(new Date(date), 'yyyy-MM-dd hh:mm a');
