import React, { useEffect } from 'react';
import Skeleton from 'react-loading-skeleton';
import { useDispatch, useSelector } from 'react-redux';

import { queryRatingStatistics } from 'actions/company';
import { RatingStatistics } from 'apis/queryCompanyRatingStatistics';
import ThumbImage from 'common/icons/thumb.svg';
import { companyRatingStatisticsBoxSelectorByName } from 'selectors/companyAndJobTitle';
import FetchBox, { isFetching } from 'utils/fetchBox';

import styles from './StatisticsCard.module.css';
import { useCompanyName } from '../PageContextProvider';

const useRatingStatisticsBox = (
  companyName: string,
): FetchBox<RatingStatistics | null> => {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(queryRatingStatistics(companyName));
  }, [dispatch, companyName]);

  return useSelector(companyRatingStatisticsBoxSelectorByName(companyName));
};

// 只在公司頁渲染，由呼叫端判斷 pageType
const StatisticsCard: React.FC = () => {
  const companyName = useCompanyName();
  const ratingStatisticsBox = useRatingStatisticsBox(companyName);

  const data = ratingStatisticsBox.data;
  const isLoading = isFetching(ratingStatisticsBox);
  if (!data && !isLoading) {
    return null;
  }

  const { averageRating, ratingCount } = data || {};
  const statBlocks = [
    {
      statLabel: '評分',
      statItems: [
        averageRating ? averageRating.toFixed(1) : null,
        <img src={ThumbImage} className={styles.blackThumb} alt="blackThumb" />,
      ],
    },
    { statLabel: '評分數', statItems: [ratingCount] },
  ];

  return (
    <div className={styles.statisticsCard}>
      {statBlocks.map(({ statLabel, statItems }) => (
        <div className={styles.statBlock} key={statLabel}>
          <div className={styles.statLabel}>{statLabel}</div>
          <div className={styles.statContent}>
            {isLoading ? (
              <Skeleton width={33} height={18} />
            ) : (
              statItems.map((statItem, index) => (
                <span key={index}>{statItem}</span>
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatisticsCard;
