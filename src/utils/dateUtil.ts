const taipeiDateFormatter = new Intl.DateTimeFormat('zh-TW', {
  timeZone: 'Asia/Taipei',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

export const calcEndTime = (
  current: Date,
  unit: string,
  amount: number,
): Date | undefined => {
  const allowedUnits = ['Day'];
  if (
    !(current instanceof Date) ||
    !allowedUnits.includes(unit) ||
    !Number.isInteger(amount)
  ) {
    return;
  }
  if (unit === 'Day') {
    return new Date(current.getTime() + amount * 24 * 60 * 60 * 1000);
  }
  return;
};

export const formatSimpleDate = (date: Date): string =>
  taipeiDateFormatter.format(date).replace(/\//g, '.');
