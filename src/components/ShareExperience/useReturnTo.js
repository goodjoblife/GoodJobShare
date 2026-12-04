import { useCallback, useEffect } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

let returnTo = { pathname: '/' };

// 記住進 /share 之前的頁面，/share 的關閉鈕要回去那裡
export const useRememberReturnTo = () => {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    if (!pathname.startsWith('/share')) {
      returnTo = { pathname, search, hash };
    }
  }, [pathname, search, hash]);
};

export const useReturnTo = () => {
  const history = useHistory();
  return useCallback(() => history.push(returnTo), [history]);
};
