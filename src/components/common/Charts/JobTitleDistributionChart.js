import PropTypes from 'prop-types';
import React from 'react';
import { useWindowSize } from 'react-use';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';

import breakpoints from 'constants/breakpoints';

import { axisWidthOfLabels } from './axisWidth';
import { AXIS_TEXT_FILL, BAR_FILL } from './chartStyles';

const Y_AXIS_TICK_FONT_SIZE_ON_SMALL_DEVICE = 12;
const Y_AXIS_TICK_FONT_SIZE = 16;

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
          width={axisWidthOfLabels(
            data.map(({ job_title: jobTitle }) => jobTitle.name),
            tickFontSize,
          )}
          tick={{ fontSize: `${tickFontSize}px` }}
        />
        <Bar dataKey="average_salary.amount" fill={BAR_FILL} />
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
