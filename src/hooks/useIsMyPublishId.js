import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { queryMyPublishIdsIfNeeded } from 'actions/me';
import { myPublishIdsSelector } from 'selectors/me';
import { isFetched } from 'utils/fetchBox';

import { useLogin } from './login';

const useIsMyPublishId = () => {
  const [isLoggedIn] = useLogin();
  // ssr-client-only: 自己發布的經驗因登入者而異，SSR 沒有登入資訊
  const myPublishIdsBox = useSelector(myPublishIdsSelector);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(queryMyPublishIdsIfNeeded());
  }, [dispatch, isLoggedIn]);

  const isMyPublishId = useCallback(
    publishId => {
      if (!isFetched(myPublishIdsBox)) {
        return false;
      }

      const myPublishIds = myPublishIdsBox.data;
      return myPublishIds.includes(publishId);
    },
    [myPublishIdsBox],
  );

  return isMyPublishId;
};

export default useIsMyPublishId;
