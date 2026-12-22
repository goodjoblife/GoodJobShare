import { axisWidthOfLabels, estimateTextWidth } from './axisWidth';

describe('estimateTextWidth', () => {
  test('全形字的寬等於字高', () => {
    expect(estimateTextWidth('工程師', 12)).toBe(36);
  });

  test('半形字的寬是字高的 0.6 倍', () => {
    expect(estimateTextWidth('QA', 12)).toBeCloseTo(14.4);
  });

  test('全半形混用時分開計算', () => {
    expect(estimateTextWidth('QA工程師', 12)).toBeCloseTo(50.4);
  });
});

describe('axisWidthOfLabels', () => {
  test('寬到足以容納最長的標籤', () => {
    expect(axisWidthOfLabels(['工程師', '資深軟體工程師'], 12)).toBe(96);
  });

  test('標籤太長時收在上限', () => {
    expect(axisWidthOfLabels(['資深軟體工程師兼產品經理與技術主管'], 16)).toBe(
      160,
    );
  });

  test('標籤很短時仍保留下限', () => {
    expect(axisWidthOfLabels(['PM'], 12)).toBe(60);
  });

  test('沒有標籤時用下限', () => {
    expect(axisWidthOfLabels([], 12)).toBe(60);
  });

  test('上下限與留白可以自訂', () => {
    expect(
      axisWidthOfLabels(['工程師'], 14, {
        minWidth: 20,
        maxWidth: 120,
        padding: 0,
      }),
    ).toBe(42);
  });
});
