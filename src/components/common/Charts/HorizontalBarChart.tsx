import React from 'react';
import { useWindowSize } from 'react-use';
import {
  Bar,
  BarChart,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';

import breakpoints from 'constants/breakpoints';

import { axisWidthOfLabels } from './axisWidth';
import { AXIS_TEXT_FILL, BAR_FILL, BARE_AXIS_TEXT_FILL } from './chartStyles';

export type HorizontalBarDatum = {
  label: string;
  value: number;
};

type HorizontalBarChartProps = {
  data: HorizontalBarDatum[];
  // 給了就畫出數值軸並以它為標籤；沒給則整條軸隱藏
  valueAxisLabel?: string;
  // 給了就把數值標在長條右側，回傳空字串可以不標
  formatValue?: (value: number) => string;
  valueDomain?: [number, number];
  barSize?: number;
  tickFontSize?: number;
};

const TICK_FONT_SIZE_ON_SMALL_DEVICE = 12;
const TICK_FONT_SIZE = 16;
const VALUE_LABEL_MARGIN_RIGHT = 25;
const VALUE_AXIS_HEIGHT = 70;
// 數值軸的標籤已經佔掉 height，再把圖往下拉回來貼齊卡片
const VALUE_AXIS_MARGIN_BOTTOM = -25;

const HorizontalBarChart: React.FC<HorizontalBarChartProps> = ({
  data,
  valueAxisLabel,
  formatValue,
  valueDomain,
  barSize,
  tickFontSize,
}) => {
  const { width } = useWindowSize();
  const responsiveFontSize =
    width < breakpoints.xs ? TICK_FONT_SIZE_ON_SMALL_DEVICE : TICK_FONT_SIZE;
  const fontSize =
    tickFontSize === undefined ? responsiveFontSize : tickFontSize;
  const hasValueAxis = valueAxisLabel !== undefined;

  return (
    <ResponsiveContainer>
      <BarChart
        data={data}
        layout="vertical"
        margin={{
          right: formatValue ? VALUE_LABEL_MARGIN_RIGHT : 0,
          bottom: hasValueAxis ? VALUE_AXIS_MARGIN_BOTTOM : 0,
        }}
      >
        <XAxis
          type="number"
          hide={!hasValueAxis}
          domain={valueDomain}
          label={
            hasValueAxis
              ? { value: valueAxisLabel, fill: AXIS_TEXT_FILL }
              : undefined
          }
          height={VALUE_AXIS_HEIGHT}
        />
        <YAxis
          type="category"
          dataKey="label"
          width={axisWidthOfLabels(data.map(({ label }) => label), fontSize)}
          axisLine={hasValueAxis}
          tickLine={hasValueAxis}
          tick={{
            fill: hasValueAxis ? AXIS_TEXT_FILL : BARE_AXIS_TEXT_FILL,
            fontSize: `${fontSize}px`,
          }}
        />
        <Bar dataKey="value" fill={BAR_FILL} barSize={barSize} minPointSize={1}>
          {formatValue && (
            <LabelList
              dataKey="value"
              position="right"
              formatter={formatValue}
              style={{
                fill: BARE_AXIS_TEXT_FILL,
                fontSize: `${fontSize}px`,
              }}
            />
          )}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

export default HorizontalBarChart;
