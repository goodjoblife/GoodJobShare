import React from 'react';

import HorizontalBarChart from 'common/Charts/HorizontalBarChart';

type ScoreDistribution = {
  count: number;
  rating: number;
};

type ScoreDistributionChartProps = {
  data: ScoreDistribution[];
};

const BAR_SIZE = 10;
const TICK_FONT_SIZE = 12;

const ScoreDistributionChart: React.FC<ScoreDistributionChartProps> = ({
  data,
}) => (
  <HorizontalBarChart
    data={data.map(({ rating, count }) => ({
      label: `${rating}分`,
      value: count,
    }))}
    formatValue={(count: number): string => (count ? `${count}` : '')}
    barSize={BAR_SIZE}
    tickFontSize={TICK_FONT_SIZE}
  />
);

export default ScoreDistributionChart;
