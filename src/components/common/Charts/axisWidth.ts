import R from 'ramda';

type AxisWidthOptions = {
  minWidth?: number;
  maxWidth?: number;
  padding?: number;
};

const DEFAULT_MIN_WIDTH = 60;
const DEFAULT_MAX_WIDTH = 160;
const DEFAULT_PADDING = 12;

// 全形字的寬約等於字高，半形約 0.6 倍。圖表也會在 server 上 render，
// 沒有 canvas 可以實際量測，只能這樣估算
export const estimateTextWidth = (text: string, fontSize: number): number =>
  Array.from(text).reduce(
    (width, char) =>
      width + (/[　-鿿＀-￯]/.test(char) ? fontSize : fontSize * 0.6),
    0,
  );

// 讓類別軸寬到足以完整顯示最長的標籤，超過上限才讓 recharts 折行
export const axisWidthOfLabels = (
  labels: string[],
  fontSize: number,
  {
    minWidth = DEFAULT_MIN_WIDTH,
    maxWidth = DEFAULT_MAX_WIDTH,
    padding = DEFAULT_PADDING,
  }: AxisWidthOptions = {},
): number =>
  R.clamp(
    minWidth,
    maxWidth,
    Math.ceil(
      Math.max(0, ...labels.map(label => estimateTextWidth(label, fontSize))),
    ) + padding,
  );
