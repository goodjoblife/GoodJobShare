import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import changeExperienceStatus from 'apis/changeExperienceStatus';
import changeSalaryWorkTimeStatus from 'apis/changeSalaryWorkTimeStatus';
import { PublishStatus } from 'constants/publishStatus';
import { NOTIFICATION_TYPE } from 'constants/toastNotification';

import HideButton from '.';
import { REPORT_TYPE } from '../ReportForm/constants';

const mockPushToast = jest.fn();

jest.mock('apis/changeExperienceStatus');
jest.mock('apis/changeSalaryWorkTimeStatus');
jest.mock('hooks/auth', () => ({ useToken: (): string => 'test-token' }));
jest.mock('hooks/toastNotification/usePushToast', () => (): jest.Mock =>
  mockPushToast,
);

const clickHide = async (): Promise<void> => {
  await act(async () => {
    fireEvent.click(screen.getByText('隱藏'));
  });
};

describe('HideButton', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it.each([
    [REPORT_TYPE.EXPERIENCE, changeExperienceStatus],
    [REPORT_TYPE.SALARY, changeSalaryWorkTimeStatus],
  ])('hides the %s and becomes disabled', async (reportType, api) => {
    (api as jest.Mock).mockResolvedValue(undefined);
    const onHidden = jest.fn();
    render(
      <HideButton id="my-id" reportType={reportType} onHidden={onHidden} />,
    );
    await clickHide();

    expect(api).toHaveBeenCalledWith({
      id: 'my-id',
      status: PublishStatus.HIDDEN,
      token: 'test-token',
    });
    expect(onHidden).toHaveBeenCalledTimes(1);
    expect(screen.getByText('已隱藏')).toBeDisabled();
  });

  it('shows an error and stays hideable when the API fails', async () => {
    (changeExperienceStatus as jest.Mock).mockRejectedValue(new Error('fail'));
    const onHidden = jest.fn();
    render(
      <HideButton
        id="my-id"
        reportType={REPORT_TYPE.EXPERIENCE}
        onHidden={onHidden}
      />,
    );
    await clickHide();

    expect(mockPushToast).toHaveBeenCalledWith(
      NOTIFICATION_TYPE.ALERT,
      '隱藏失敗，請稍後再試',
    );
    expect(onHidden).not.toHaveBeenCalled();
    expect(screen.getByText('隱藏')).toBeEnabled();
  });
});
