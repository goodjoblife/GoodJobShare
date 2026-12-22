import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import changeExperienceStatus from 'apis/changeExperienceStatus';
import changeSalaryWorkTimeStatus from 'apis/changeSalaryWorkTimeStatus';
import { PublishStatus } from 'constants/publishStatus';
import { NOTIFICATION_TYPE } from 'constants/toastNotification';

import HidePublishButton, { PublishType } from '.';

const mockPushToast = jest.fn();

jest.mock('apis/changeExperienceStatus');
jest.mock('apis/changeSalaryWorkTimeStatus');
jest.mock('hooks/auth', () => ({ useToken: (): string => 'test-token' }));
jest.mock('hooks/toastNotification/usePushToast', () => (): jest.Mock =>
  mockPushToast,
);

const clickConfirm = async (): Promise<void> => {
  await act(async () => {
    fireEvent.click(screen.getByText('確定隱藏'));
  });
};

const hiddenInput = {
  id: 'my-id',
  status: PublishStatus.HIDDEN,
  token: 'test-token',
};

describe('HidePublishButton', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('does not hide until confirmed', () => {
    render(
      <HidePublishButton id="my-id" publishType={PublishType.EXPERIENCE} />,
    );
    fireEvent.click(screen.getByText('隱藏'));
    fireEvent.click(screen.getByText('取消'));

    expect(changeExperienceStatus).not.toHaveBeenCalled();
  });

  it('hides an experience and becomes disabled', async () => {
    (changeExperienceStatus as jest.Mock).mockResolvedValue(undefined);
    render(
      <HidePublishButton id="my-id" publishType={PublishType.EXPERIENCE} />,
    );
    fireEvent.click(screen.getByText('隱藏'));
    await clickConfirm();

    expect(screen.getByText('已隱藏')).toBeDisabled();
    expect(changeExperienceStatus).toHaveBeenCalledWith(hiddenInput);
  });

  it('hides a salary work time and notifies the caller', async () => {
    (changeSalaryWorkTimeStatus as jest.Mock).mockResolvedValue(undefined);
    const onHidden = jest.fn();
    render(
      <HidePublishButton
        id="my-id"
        publishType={PublishType.SALARY_WORK_TIME}
        onHidden={onHidden}
      />,
    );
    fireEvent.click(screen.getByText('隱藏'));
    await clickConfirm();

    expect(onHidden).toHaveBeenCalledTimes(1);
    expect(changeSalaryWorkTimeStatus).toHaveBeenCalledWith(hiddenInput);
  });

  it('shows an error and stays hideable when the API fails', async () => {
    (changeExperienceStatus as jest.Mock).mockRejectedValue(new Error('fail'));
    const onHidden = jest.fn();
    render(
      <HidePublishButton
        id="my-id"
        publishType={PublishType.EXPERIENCE}
        onHidden={onHidden}
      />,
    );
    fireEvent.click(screen.getByText('隱藏'));
    await clickConfirm();

    expect(mockPushToast).toHaveBeenCalledWith(
      NOTIFICATION_TYPE.ALERT,
      '隱藏失敗，請稍後再試',
    );
    expect(onHidden).not.toHaveBeenCalled();
    expect(screen.getByText('隱藏')).toBeEnabled();
  });
});
