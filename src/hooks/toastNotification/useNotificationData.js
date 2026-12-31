import { useSelector } from 'react-redux';

import { notificationsSelector } from 'selectors/toastNotification';

// ssr-client-only: 提示訊息是使用者操作後的 UI 狀態
const useNotificationData = () => useSelector(notificationsSelector);

export default useNotificationData;
