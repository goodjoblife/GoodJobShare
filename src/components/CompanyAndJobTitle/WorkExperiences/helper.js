import { formatYearMonth } from 'utils/dateUtil';

export const formatCreatedAt = createdAt =>
  formatYearMonth(new Date(createdAt));

export const formatWeekWorkTime = weekWorkTime => `${weekWorkTime} 小時 / 週`;

export const formatRecommendToOthers = recommendToOthers =>
  recommendToOthers === 'yes' ? '推' : '不推';
