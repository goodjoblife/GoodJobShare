import PropTypes from 'prop-types';
import React from 'react';
import { useWindowSize } from 'react-use';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';

import breakpoints from 'constants/breakpoints';

import { AXIS_TEXT_FILL, BAR_FILL } from './chartStyles';

const LabelOnSmallDevice = ({ viewBox: { x, y, width, height } }) => {
  return (
    <g transform={`translate(${x + width / 2},${y + height - 20})`}>
      <text x={0} y={0} dy={16} fill={AXIS_TEXT_FILL}>
        <tspan textAnchor="middle" x="0">
          月薪
        </tspan>
      </text>
    </g>
  );
};

LabelOnSmallDevice.propTypes = {
  viewBox: PropTypes.shape({
    height: PropTypes.number.isRequired,
    width: PropTypes.number.isRequired,
    x: PropTypes.number.isRequired,
    y: PropTypes.number.isRequired,
  }).isRequired,
};

LabelOnSmallDevice.defaultProps = {
  viewBox: {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  },
};

const XAxisOnSmallDevice = ({ x, y, payload }) => {
  const [from, to] = payload.value.split('~');
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={0} dy={16} fill={AXIS_TEXT_FILL}>
        <tspan textAnchor="middle" x="0">
          {from}~
        </tspan>
        <tspan textAnchor="middle" x="0" dy="20">
          {to}
        </tspan>
      </text>
    </g>
  );
};

XAxisOnSmallDevice.propTypes = {
  payload: PropTypes.shape({
    value: PropTypes.string.isRequired,
  }).isRequired,
  x: PropTypes.number.isRequired,
  y: PropTypes.number.isRequired,
};

XAxisOnSmallDevice.defaultProps = {
  x: 0,
  y: 0,
  payload: {
    value: '',
  },
};

const SalaryDistributionChart = ({ data }) => {
  const { width } = useWindowSize();
  return (
    <ResponsiveContainer>
      <BarChart
        data={data}
        margin={{ left: -30, bottom: width < breakpoints.xs ? 0 : -25 }}
      >
        <XAxis
          type="category"
          dataKey={({ range: { from, to } }) =>
            `${Math.floor(from / 1000) / 10}萬~${Math.floor(to / 1000) / 10}萬`
          }
          label={
            width < breakpoints.xs ? (
              <LabelOnSmallDevice />
            ) : (
              { value: '月薪', fill: AXIS_TEXT_FILL }
            )
          }
          height={70}
          tick={width < breakpoints.xs ? <XAxisOnSmallDevice /> : {}}
          interval={0}
        />
        <YAxis
          type="number"
          label={{ value: '人數', fill: AXIS_TEXT_FILL }}
          width={100}
        />
        <Bar dataKey="data_count" fill={BAR_FILL} />
      </BarChart>
    </ResponsiveContainer>
  );
};

SalaryDistributionChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      data_count: PropTypes.number,
      range: PropTypes.shape({
        from: PropTypes.number,
        to: PropTypes.number,
        type: PropTypes.string,
      }),
    }),
  ).isRequired,
};

export default SalaryDistributionChart;
