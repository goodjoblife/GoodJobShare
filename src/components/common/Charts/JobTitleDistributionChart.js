import PropTypes from 'prop-types';
import React from 'react';

import HorizontalBarChart from './HorizontalBarChart';

const JobTitleDistributionChart = ({ data }) => (
  <HorizontalBarChart
    data={data.map(
      ({ job_title: jobTitle, average_salary: averageSalary }) => ({
        label: jobTitle.name,
        value: averageSalary.amount,
      }),
    )}
    valueAxisLabel="平均月薪"
  />
);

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
