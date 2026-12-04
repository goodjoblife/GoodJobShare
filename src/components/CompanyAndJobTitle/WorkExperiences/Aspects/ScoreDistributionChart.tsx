import React from 'react';

import HorizontalBarChart from 'common/Charts/HorizontalBarChart';

type ScoreDistribution = {
  count: number;
  rating: number;
};

type ScoreDistributionChartProps = {
  data: ScoreDistribution[];
};

const ScoreDistributionChart: React.FC<ScoreDistributionChartProps> = ({
  data,
}) => (
  <HorizontalBarChart
    data={data.map(({ rating, count }) => ({
      label: `${rating}分`,
      value: count,
    }))}
    formatValue={(count: number): string => (count ? `${count}` : '')}
  />
);

export default ScoreDistributionChart;
