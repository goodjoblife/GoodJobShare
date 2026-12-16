import {
  generateTabURL,
  PageType,
  replacePageNameInPath,
  TabType,
} from './companyJobTitle';

const CANONICAL_NAME = '台灣積體電路製造股份有限公司(台積電) TSMC';

describe('replacePageNameInPath', () => {
  it.each([
    [
      '/companies/TSMC',
      generateTabURL({
        pageType: PageType.COMPANY,
        pageName: CANONICAL_NAME,
        tabType: TabType.OVERVIEW,
      }),
    ],
    [
      '/companies/TSMC/salary-work-times',
      generateTabURL({
        pageType: PageType.COMPANY,
        pageName: CANONICAL_NAME,
        tabType: TabType.TIME_AND_SALARY,
      }),
    ],
    [
      '/companies/TSMC/family-childcare',
      generateTabURL({
        pageType: PageType.COMPANY,
        pageName: CANONICAL_NAME,
        tabType: TabType.FAMILY_CHILDCARE,
      }),
    ],
  ])('%s 換成正式名稱後與 generateTabURL 一致', (pathname, expected) => {
    expect(
      replacePageNameInPath({
        pathname,
        pageType: PageType.COMPANY,
        pageName: CANONICAL_NAME,
      }),
    ).toBe(expected);
  });

  it.each([
    'family-childcare/parental-leave',
    'family-childcare/family-care-leave',
    'family-childcare/flexible-hours',
    'family-childcare/remote-work',
    'gender-friendly/menstrual-leave',
    'work-experiences/work-life-balance',
  ])('保留子頁路徑 %s', subPath => {
    const tabURL = generateTabURL({
      pageType: PageType.COMPANY,
      pageName: CANONICAL_NAME,
      tabType: TabType.OVERVIEW,
    });
    expect(
      replacePageNameInPath({
        pathname: `/companies/TSMC/${subPath}`,
        pageType: PageType.COMPANY,
        pageName: CANONICAL_NAME,
      }),
    ).toBe(`${tabURL}/${subPath}`);
  });

  it('職稱頁同樣只換名稱', () => {
    expect(
      replacePageNameInPath({
        pathname: '/job-titles/軟體工程師/interview-experiences',
        pageType: PageType.JOB_TITLE,
        pageName: 'Software Engineer',
      }),
    ).toBe('/job-titles/Software%20Engineer/interview-experiences');
  });
});
