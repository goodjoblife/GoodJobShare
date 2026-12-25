import { formatInTimeZone } from 'date-fns-tz';

const TIME_ZONE = 'Asia/Taipei';

export const calcEndTime = (
  current: Date,
  unit: string,
  amount: number,
): Date | undefined => {
  // TODO: subscriptionPlans 的 duration.type 有明確型別後，收窄 unit 並拿掉這裡的判斷
  const allowedUnits = ['Day'];
  if (!allowedUnits.includes(unit) || !Number.isInteger(amount)) {
    return;
  }
  if (unit === 'Day') {
    return new Date(current.getTime() + amount * 24 * 60 * 60 * 1000);
  }
  return;
};

export const formatSimpleDate = (date: Date): string =>
  formatInTimeZone(date, TIME_ZONE, 'yyyy.M.d');

export const formatPaddedDate = (date: Date): string =>
  formatInTimeZone(date, TIME_ZONE, 'yyyy.MM.dd');

export const formatDashedDate = (date: Date): string =>
  formatInTimeZone(date, TIME_ZONE, 'yyyy-MM-dd');

export const formatLongDate = (date: Date): string =>
  formatInTimeZone(date, TIME_ZONE, 'yyyy 年 M 月 d 日');

export const formatYearMonth = (date: Date): string =>
  formatInTimeZone(date, TIME_ZONE, 'yyyy 年 M 月');

export const formatDateTime = (date: Date): string =>
  formatInTimeZone(date, TIME_ZONE, 'yyyy-MM-dd hh:mm a');
