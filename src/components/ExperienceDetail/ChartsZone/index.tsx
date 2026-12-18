import loadable from '@loadable/component';
import cn from 'classnames';
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { queryCompanyOverviewStatistics } from 'actions/company';
import { queryJobTitleOverviewStatistics } from 'actions/jobTitle';
import BoxesRenderer from 'common/StatusRenderer/BoxesRenderer';
import { generatePageURL, PageType } from 'constants/companyJobTitle';
import {
  companyOverviewStatisticsBoxSelectorByName,
  jobTitleOverviewStatisticsBoxSelectorByName,
} from 'selectors/companyAndJobTitle';

import moduleStyles from './ChartsZone.module.css';
import ChartWrapper from '../../LandingPage/ChartWrapper';
import styles from '../../LandingPage/SummarySection.module.css';

const SalaryDistributionChart = loadable(() =>
  import('common/Charts/SalaryDistributionChart'),
);
const JobTitleDistributionChart = loadable(() =>
  import('common/Charts/JobTitleDistributionChart'),
);

type ChartsZoneProps = {
  companyName: string;
  jobTitle: string;
};

const ChartsZone: React.FC<ChartsZoneProps> = ({ companyName, jobTitle }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(queryCompanyOverviewStatistics(companyName));
  }, [dispatch, companyName]);

  useEffect(() => {
    dispatch(queryJobTitleOverviewStatistics(jobTitle));
  }, [dispatch, jobTitle]);

  // ssr-client-only: 圖表不需要出現在 SSR 的 HTML
  const companyStatisticsBox = useSelector(
    companyOverviewStatisticsBoxSelectorByName(companyName),
  );
  // ssr-client-only: 圖表不需要出現在 SSR 的 HTML
  const jobTitleStatisticsBox = useSelector(
    jobTitleOverviewStatisticsBoxSelectorByName(jobTitle),
  );

  return (
    <BoxesRenderer
      boxes={[companyStatisticsBox, jobTitleStatisticsBox]}
      render={([companyStatistics, jobTitleStatistics]): React.ReactNode => {
        // data is null when the company or job title does not exist
        if (!companyStatistics || !jobTitleStatistics) {
          return null;
        }

        const jobAverageSalaries = companyStatistics.jobAverageSalaries;
        const salaryDistributionBins = jobTitleStatistics.salaryDistribution;

        if (
          jobAverageSalaries.length === 0 &&
          salaryDistributionBins.length === 0
        ) {
          return null;
        }

        return (
          <div className={cn(styles.page, moduleStyles.container)}>
            {jobAverageSalaries.length > 0 && (
              <ChartWrapper
                className={styles.chartWrapper}
                title={`${companyName}的薪水`}
                to={generatePageURL({
                  pageType: PageType.COMPANY,
                  pageName: companyName,
                })}
              >
                <React.Fragment>
                  <div className={styles.barChart}>
                    <JobTitleDistributionChart data={jobAverageSalaries} />
                  </div>
                </React.Fragment>
              </ChartWrapper>
            )}
            {salaryDistributionBins.length > 0 && (
              <ChartWrapper
                className={styles.chartWrapper}
                title={`${jobTitle}的薪水分佈`}
                to={generatePageURL({
                  pageType: PageType.JOB_TITLE,
                  pageName: jobTitle,
                })}
              >
                <React.Fragment>
                  <div className={styles.barChart}>
                    <SalaryDistributionChart data={salaryDistributionBins} />
                  </div>
                </React.Fragment>
              </ChartWrapper>
            )}
          </div>
        );
      }}
    />
  );
};

export default ChartsZone;
