import {
  calcEndTime,
  formatDashedDate,
  formatDateTime,
  formatLongDate,
  formatPaddedDate,
  formatSimpleDate,
  formatYearMonth,
} from './dateUtil';

describe('date formatters', () => {
  const beforeTaipeiMidnight = new Date('2026-12-31T15:59:59Z');
  const atTaipeiMidnight = new Date('2026-12-31T16:00:00Z');

  it.each([
    ['formatSimpleDate', formatSimpleDate, '2026.12.31', '2027.1.1'],
    ['formatPaddedDate', formatPaddedDate, '2026.12.31', '2027.01.01'],
    ['formatDashedDate', formatDashedDate, '2026-12-31', '2027-01-01'],
    [
      'formatLongDate',
      formatLongDate,
      '2026 年 12 月 31 日',
      '2027 年 1 月 1 日',
    ],
    ['formatYearMonth', formatYearMonth, '2026 年 12 月', '2027 年 1 月'],
    [
      'formatDateTime',
      formatDateTime,
      '2026-12-31 11:59 PM',
      '2027-01-01 12:00 AM',
    ],
  ])('%s switches date at Taipei midnight', (_, format, before, after) => {
    expect(format(beforeTaipeiMidnight)).toBe(before);
    expect(format(atTaipeiMidnight)).toBe(after);
  });
});

describe('calcEndTime', () => {
  const current = new Date('2026-12-04T00:00:00Z');

  it('adds the given number of days', () => {
    expect(calcEndTime(current, 'Day', 30)).toEqual(
      new Date('2027-01-03T00:00:00Z'),
    );
  });

  it('returns undefined for an unsupported unit or a non-integer amount', () => {
    expect(calcEndTime(current, 'Month', 1)).toBeUndefined();
    expect(calcEndTime(current, 'Day', 1.5)).toBeUndefined();
  });
});
