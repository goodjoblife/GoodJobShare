import formatFemaleManagerPercentage from './formatFemaleManagerPercentage';

describe('formatFemaleManagerPercentage', () => {
  it('converts the ratio to a percentage', () => {
    expect(formatFemaleManagerPercentage(0.15)).toBe('15');
    expect(formatFemaleManagerPercentage(0.2)).toBe('20');
  });

  it('keeps one decimal place', () => {
    expect(formatFemaleManagerPercentage(0.189)).toBe('18.9');
    expect(formatFemaleManagerPercentage(0.1234)).toBe('12.3');
  });

  it('handles 0 and 1', () => {
    expect(formatFemaleManagerPercentage(0)).toBe('0');
    expect(formatFemaleManagerPercentage(1)).toBe('100');
  });
});
