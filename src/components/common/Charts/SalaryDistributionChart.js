import PropTypes from 'prop-types';
import React from 'react';

import VerticalBarChart from './VerticalBarChart';

const toWan = amount => `${Math.floor(amount / 1000) / 10}萬`;

const breakRange = label => {
  const [from, to] = label.split('~');
  return [`${from}~`, to];
};

const SalaryDistributionChart = ({ data }) => (
  <VerticalBarChart
    data={data.map(({ range: { from, to }, data_count: dataCount }) => ({
      label: `${toWan(from)}~${toWan(to)}`,
      value: dataCount,
    }))}
    categoryAxisLabel="月薪"
    valueAxisLabel="人數"
    breakLabelOnSmallDevice={breakRange}
  />
);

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
