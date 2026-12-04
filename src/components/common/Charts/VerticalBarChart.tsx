import React from 'react';
import { useWindowSize } from 'react-use';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';

import breakpoints from 'constants/breakpoints';

import { AXIS_TEXT_FILL, BAR_FILL } from './chartStyles';

export type VerticalBarDatum = {
  label: string;
  value: number;
};

type VerticalBarChartProps = {
  data: VerticalBarDatum[];
  categoryAxisLabel: string;
  valueAxisLabel: string;
  breakLabelOnSmallDevice?: (label: string) => string[];
};

type ViewBox = { x: number; y: number; width: number; height: number };

type CategoryAxisLabelOnSmallDeviceProps = {
  value: string;
  viewBox?: ViewBox;
};

type CategoryTickOnSmallDeviceProps = {
  breakLabelOnSmallDevice: (label: string) => string[];
  x?: number;
  y?: number;
  payload?: { value: string };
};

const CATEGORY_AXIS_HEIGHT = 70;
const VALUE_AXIS_WIDTH = 100;
const MARGIN_LEFT = -30;
// 類別軸的標籤已經佔掉 height，再把圖往下拉回來貼齊卡片
const CATEGORY_AXIS_MARGIN_BOTTOM = -25;
const TICK_LINE_HEIGHT = 20;

const CategoryAxisLabelOnSmallDevice: React.FC<
  CategoryAxisLabelOnSmallDeviceProps
> = ({
  value,
  viewBox: { x, y, width, height } = { x: 0, y: 0, width: 0, height: 0 },
}) => (
  <g transform={`translate(${x + width / 2},${y + height - 20})`}>
    <text x={0} y={0} dy={16} fill={AXIS_TEXT_FILL}>
      <tspan textAnchor="middle" x="0">
        {value}
      </tspan>
    </text>
  </g>
);

const CategoryTickOnSmallDevice: React.FC<CategoryTickOnSmallDeviceProps> = ({
  breakLabelOnSmallDevice,
  x = 0,
  y = 0,
  payload = { value: '' },
}) => (
  <g transform={`translate(${x},${y})`}>
    <text x={0} y={0} dy={16} fill={AXIS_TEXT_FILL}>
      {breakLabelOnSmallDevice(payload.value).map((line, index) => (
        <tspan
          key={index}
          textAnchor="middle"
          x="0"
          dy={index === 0 ? undefined : TICK_LINE_HEIGHT}
        >
          {line}
        </tspan>
      ))}
    </text>
  </g>
);

const VerticalBarChart: React.FC<VerticalBarChartProps> = ({
  data,
  categoryAxisLabel,
  valueAxisLabel,
  breakLabelOnSmallDevice,
}) => {
  const { width } = useWindowSize();
  const isSmallDevice = width < breakpoints.xs;

  return (
    <ResponsiveContainer>
      <BarChart
        data={data}
        margin={{
          left: MARGIN_LEFT,
          bottom: isSmallDevice ? 0 : CATEGORY_AXIS_MARGIN_BOTTOM,
        }}
      >
        <XAxis
          type="category"
          dataKey="label"
          label={
            isSmallDevice ? (
              <CategoryAxisLabelOnSmallDevice value={categoryAxisLabel} />
            ) : (
              { value: categoryAxisLabel, fill: AXIS_TEXT_FILL }
            )
          }
          height={CATEGORY_AXIS_HEIGHT}
          tick={
            isSmallDevice && breakLabelOnSmallDevice ? (
              <CategoryTickOnSmallDevice
                breakLabelOnSmallDevice={breakLabelOnSmallDevice}
              />
            ) : (
              {}
            )
          }
          interval={0}
        />
        <YAxis
          type="number"
          label={{ value: valueAxisLabel, fill: AXIS_TEXT_FILL }}
          width={VALUE_AXIS_WIDTH}
        />
        <Bar dataKey="value" fill={BAR_FILL} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default VerticalBarChart;
