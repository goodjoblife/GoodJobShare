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
