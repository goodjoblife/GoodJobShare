import PropTypes from 'prop-types';
import R from 'ramda';
import React from 'react';
import { useWindowSize } from 'react-use';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';

import breakpoints from 'constants/breakpoints';

// 兩軸的刻度與標籤共用同一個顏色
const AXIS_TEXT_FILL = '#666';

const maxNameLength = R.pipe(
  R.map(
    R.pipe(
      R.path(['job_title', 'name']),
      R.length,
    ),
  ),
  R.reduce(R.max, -Infinity),
);

const YAxisTickFormatter = (str, perNWord = 4) => {
  let newStr = '';
  let count = 0;
  for (let i = 0; i < str.length; i += 1) {
    const char = str.charAt(i);
    if (char === ' ') {
      newStr += char;
      count = 0;
    } else {
      if (count === perNWord) {
        newStr += ' ';
        newStr = newStr + char;
        count = 1;
      } else {
        newStr = newStr + char;
        count += 1;
      }
    }
  }
  return newStr;
};

const JobTitleDistributionChart = ({ data }) => {
  const { width } = useWindowSize();
  return (
    <ResponsiveContainer>
      <BarChart
        data={data}
        layout="vertical"
        margin={{
          left: width < breakpoints.xs ? null : maxNameLength(data) * 10,
          bottom: -25,
        }}
      >
        <XAxis
          type="number"
          label={{ value: '平均月薪', fill: AXIS_TEXT_FILL }}
          height={70}
        />
        <YAxis
          type="category"
          dataKey="job_title.name"
          tickFormatter={width < breakpoints.xs ? YAxisTickFormatter : null}
          tick={{ fontSize: width < breakpoints.xs ? '12px' : null }}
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
