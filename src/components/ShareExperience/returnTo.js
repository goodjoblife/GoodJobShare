let returnTo = { pathname: '/' };

// 記住進 /share 之前的頁面，/share 的關閉鈕要回去那裡
export const rememberReturnTo = ({ pathname, search, hash }) => {
  if (!pathname.startsWith('/share')) {
    returnTo = { pathname, search, hash };
  }
};

export const getReturnTo = () => returnTo;
