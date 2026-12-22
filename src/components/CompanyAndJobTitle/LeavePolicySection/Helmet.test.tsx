import React from 'react';
import ReactDOM from 'react-dom';
import Helmet from 'react-helmet';

import { Policy } from 'constants/policy';

import FamilyChildcareHelmet from '../FamilyChildcare/Helmet';
import { LeaveSection } from '../policyTypes';
import LeavePolicyHelmet from './Helmet';

type PeekedHelmet = ReturnType<typeof Helmet.peek>;

const renderHelmet = (element: React.ReactElement): PeekedHelmet => {
  const container = document.createElement('div');
  ReactDOM.render(element, container);
  const head = Helmet.peek();
  ReactDOM.unmountComponentAtNode(container);
  return head;
};

const metaContent = (
  head: PeekedHelmet,
  attr: 'name' | 'property',
  key: string,
): string | undefined => {
  const found = head.metaTags.find(
    tag => ((tag as unknown) as Record<string, string>)[attr] === key,
  );
  return found ? found.content : undefined;
};

describe('LeavePolicyHelmet', () => {
  it('renders dominant negative and non-compliant summary in description', () => {
    const section: LeaveSection = {
      dataCount: 10,
      availability: {
        dataCount: 10,
        items: [
          { label: '是', percentage: 10 },
          { label: '否', percentage: 80 },
          { label: '不知道', percentage: 10 },
        ],
      },
      compliance: {
        dataCount: 10,
        items: [
          { label: '符合勞基法', percentage: 20 },
          { label: '不符合勞基法', percentage: 70 },
          { label: '不知道', percentage: 10 },
        ],
      },
    };

    const head = renderHelmet(
      <LeavePolicyHelmet
        companyName="測試公司"
        policy={Policy.PARENTAL_LEAVE}
        page={1}
        section={section}
      />,
    );

    expect(head.title).toBe('測試公司 育嬰假');
    expect(metaContent(head, 'name', 'description')).toBe(
      '測試公司育嬰假實況：共 10 筆員工分享，80% 回報請不到育嬰假、70% 回報不符合勞基法。',
    );
    const canonical = head.linkTags.find(l => l.rel === 'canonical');
    expect(canonical && canonical.href).toContain(
      '/companies/%E6%B8%AC%E8%A9%A6%E5%85%AC%E5%8F%B8/family-childcare/parental-leave',
    );
  });

  it('appends page number on page > 1 and handles remote work frequency', () => {
    const section: LeaveSection = {
      dataCount: 5,
      availability: {
        dataCount: 5,
        items: [
          { label: '是', percentage: 80 },
          { label: '否', percentage: 20 },
          { label: '不知道', percentage: 0 },
        ],
      },
      compliance: {
        dataCount: 4,
        items: [
          { label: '1天', percentage: 25 },
          { label: '2天', percentage: 50 },
          { label: '3天', percentage: 25 },
          { label: '大於3天', percentage: 0 },
        ],
      },
    };

    const head = renderHelmet(
      <LeavePolicyHelmet
        companyName="測試公司"
        policy={Policy.REMOTE_WORK}
        page={2}
        section={section}
      />,
    );

    expect(head.title).toBe('測試公司 遠端工作 - 第2頁');
    expect(metaContent(head, 'name', 'description')).toBe(
      '測試公司遠端工作實況：共 5 筆員工分享，80% 回報有遠端工作制度（多數為每週2天）。',
    );
  });

  it('renders fallback description when there is no data', () => {
    const emptySection: LeaveSection = {
      dataCount: 0,
      availability: {
        dataCount: 0,
        items: [
          { label: '是', percentage: 0 },
          { label: '否', percentage: 0 },
          { label: '不知道', percentage: 0 },
        ],
      },
    };

    const head = renderHelmet(
      <LeavePolicyHelmet
        companyName="測試公司"
        policy={Policy.FLEXIBLE_WORKING_HOUR}
        page={1}
        section={emptySection}
      />,
    );

    expect(metaContent(head, 'name', 'description')).toBe(
      '目前還沒有測試公司的彈性上下班分享。匿名分享你的公司制度實況，一起讓職場更透明！',
    );
  });
});

describe('FamilyChildcareHelmet', () => {
  it('uses updated title and dominant summary items', () => {
    const head = renderHelmet(
      <FamilyChildcareHelmet
        companyName="測試公司"
        data={{
          parentalLeave: {
            dataCount: 10,
            availability: {
              dataCount: 10,
              items: [
                { label: '是', percentage: 20 },
                { label: '否', percentage: 80 },
                { label: '不知道', percentage: 0 },
              ],
            },
          },
          familyCareLeave: {
            dataCount: 0,
            availability: { dataCount: 0, items: [] },
          },
          flexibleHours: {
            dataCount: 5,
            items: [
              { label: '是', percentage: 60 },
              { label: '否', percentage: 40 },
              { label: '不知道', percentage: 0 },
            ],
          },
          remoteWork: {
            dataCount: 0,
            availability: { dataCount: 0, items: [] },
          },
        }}
      />,
    );

    expect(head.title).toBe('測試公司 家庭與育兒制度與福利');
    expect(metaContent(head, 'name', 'description')).toBe(
      '測試公司家庭與育兒制度與福利實況：育嬰假 10 筆分享（80% 回報請不到）、彈性上下班 5 筆分享（60% 回報有）。',
    );
  });
});
