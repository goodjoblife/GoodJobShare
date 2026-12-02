import PropTypes from 'prop-types';
import R from 'ramda';
import React from 'react';
import { useWindowSize } from 'react-use';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';

import breakpoints from 'constants/breakpoints';

// 兩軸的刻度與標籤共用同一個顏色
const AXIS_TEXT_FILL = '#666';

const Y_AXIS_TICK_FONT_SIZE_ON_SMALL_DEVICE = 12;
const Y_AXIS_TICK_FONT_SIZE = 16;
const Y_AXIS_TICK_PADDING = 12;
const Y_AXIS_MIN_WIDTH = 60;
const Y_AXIS_MAX_WIDTH = 160;

// 全形字的寬約等於字高，半形約 0.6 倍。這張圖也會在 server 上 render，
// 沒有 canvas 可以實際量測，只能這樣估算
const estimateTextWidth = (text, fontSize) =>
  Array.from(text).reduce(
    (width, char) =>
      width + (/[　-鿿＀-￯]/.test(char) ? fontSize : fontSize * 0.6),
    0,
  );

// 讓 Y 軸寬到足以完整顯示最長的職稱，超過上限才讓 recharts 折行
const yAxisWidthOf = (data, fontSize) =>
  R.clamp(
    Y_AXIS_MIN_WIDTH,
    Y_AXIS_MAX_WIDTH,
    Math.ceil(
      Math.max(
        0,
        ...data.map(({ job_title: jobTitle }) =>
          estimateTextWidth(jobTitle.name, fontSize),
        ),
      ),
    ) + Y_AXIS_TICK_PADDING,
  );

const JobTitleDistributionChart = ({ data }) => {
  const { width } = useWindowSize();
  const tickFontSize =
    width < breakpoints.xs
      ? Y_AXIS_TICK_FONT_SIZE_ON_SMALL_DEVICE
      : Y_AXIS_TICK_FONT_SIZE;

  return (
    <ResponsiveContainer>
      <BarChart data={data} layout="vertical" margin={{ bottom: -25 }}>
        <XAxis
          type="number"
          label={{ value: '平均月薪', fill: AXIS_TEXT_FILL }}
          height={70}
        />
        <YAxis
          type="category"
          dataKey="job_title.name"
          width={yAxisWidthOf(data, tickFontSize)}
          tick={{ fontSize: `${tickFontSize}px` }}
        />
        <Bar dataKey="average_salary.amount" fill="#fcd406" />
      </BarChart>
    </ResponsiveContainer>
  );
};

JobTitleDistributionChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      average_salary: PropTypes.shape({
        amount: PropTypes.number,
      }),
      job_title: PropTypes.shape({
        name: PropTypes.string,
      }),
    }),
  ).isRequired,
};

export default JobTitleDistributionChart;
