import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import ActiveItem from './ActiveItem';

const renderActiveItem = props =>
  render(
    <ActiveItem
      page={0}
      title="至少評價兩個面向"
      dataKey="sections"
      onChange={jest.fn()}
      onCancel={jest.fn()}
      option={{ label: '工作內容', value: '工作內容' }}
      isElseOption={false}
      placeholder="內容"
      ratingLabels={['1', '2', '3', '4', '5']}
      validateOrWarnItem={() => null}
      {...props}
    />,
  );

describe('自動聚焦下一個空白輸入框', () => {
  it('自訂面向先聚焦標題，按 Enter 後停在還沒選的滿意度', () => {
    renderActiveItem({
      option: { label: '自訂面向', value: '自訂面向' },
      isElseOption: true,
      placeholder: '標題',
    });
    const subject = screen.getByPlaceholderText('標題');
    expect(subject).toHaveFocus();

    fireEvent.change(subject, { target: { value: '環境整潔度' } });
    fireEvent.keyDown(subject, { key: 'Enter', keyCode: 13 });

    expect(document.body).toHaveFocus();
  });

  it('選完滿意度後聚焦內容', () => {
    renderActiveItem();
    expect(document.body).toHaveFocus();

    fireEvent.click(screen.getAllByRole('checkbox')[3]);

    expect(screen.getByPlaceholderText('內容')).toHaveFocus();
  });

  it('不需要滿意度時直接聚焦內容', () => {
    renderActiveItem({ hasRating: () => false });

    expect(screen.getByPlaceholderText('內容')).toHaveFocus();
  });

  it('內容已填時選滿意度不搶焦點', () => {
    renderActiveItem({ defaultValue: ['工作內容', 0, '已經寫好了'] });

    fireEvent.click(screen.getAllByRole('checkbox')[3]);

    expect(screen.getByPlaceholderText('內容')).not.toHaveFocus();
  });
});
