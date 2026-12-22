import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import useIsMyPublishId from 'hooks/useIsMyPublishId';

import ReportZone from '.';
import { REPORT_TYPE } from './ReportForm/constants';

jest.mock('hooks/useIsMyPublishId');
jest.mock('hooks/auth', () => ({ useToken: (): string => 'test-token' }));
jest.mock('hooks/toastNotification/usePushToast', () => (): jest.Mock =>
  jest.fn(),
);
jest.mock('./ReportForm', () => (): null => null);

const props = {
  id: 'my-id',
  reportType: REPORT_TYPE.EXPERIENCE,
  reports: [],
  reportCount: 0,
  onCloseReport: jest.fn(),
  onHidden: jest.fn(),
};

const mockIsMine = (isMine: boolean): void => {
  (useIsMyPublishId as jest.Mock).mockReturnValue(() => isMine);
};

describe('ReportZone', () => {
  it('lets others report', () => {
    mockIsMine(false);
    render(<ReportZone {...props}>回報</ReportZone>);
    fireEvent.click(screen.getByText('回報'));

    expect(screen.getByText('我要回報')).toBeInTheDocument();
    expect(screen.queryByText('隱藏')).toBeNull();
  });

  it('turns into a hide button for the author', () => {
    mockIsMine(true);
    render(<ReportZone {...props}>回報</ReportZone>);

    expect(screen.getByText('隱藏')).toBeInTheDocument();
    expect(screen.queryByText('回報')).toBeNull();
  });

  it('shows the author the reports without a report button when asked to', () => {
    mockIsMine(true);
    render(
      <ReportZone {...props} showReportsToAuthor>
        回報
      </ReportZone>,
    );
    fireEvent.click(screen.getByText('回報'));

    expect(screen.getByText('沒有回報記錄')).toBeInTheDocument();
    expect(screen.queryByText('我要回報')).toBeNull();
  });
});
