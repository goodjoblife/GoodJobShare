import { calcEndTime, formatSimpleDate } from './dateUtil';

describe('formatSimpleDate', () => {
  it('formats without zero padding', () => {
    expect(formatSimpleDate(new Date('2026-01-02T04:00:00Z'))).toBe('2026.1.2');
  });

  it('uses the Taipei date on both sides of Taipei midnight', () => {
    expect(formatSimpleDate(new Date('2026-12-31T15:59:59Z'))).toBe(
      '2026.12.31',
    );
    expect(formatSimpleDate(new Date('2026-12-31T16:00:00Z'))).toBe('2027.1.1');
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
