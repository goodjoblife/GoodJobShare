import { useSelector } from 'react-redux';

import { AuthStatus } from 'constants/authStatus';
import { User } from 'reducers/auth';
import {
  statusSelector,
  tokenSelector,
  userSelector,
} from 'selectors/authSelector';

export const useIsLoggedIn = (): boolean => {
  // ssr-client-only: 登入狀態只存在客戶端，SSR 時一律是未登入
  const status = useSelector(statusSelector);
  return status === AuthStatus.CONNECTED;
};
// ssr-client-only: 登入狀態只存在客戶端，SSR 時一律是未登入
export const useAuthUser = (): User | undefined => useSelector(userSelector);
// ssr-client-only: 登入狀態只存在客戶端，SSR 時一律是未登入
export const useToken = (): string | undefined => useSelector(tokenSelector);
