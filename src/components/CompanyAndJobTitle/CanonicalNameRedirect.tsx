import React from 'react';
import { useLocation } from 'react-router-dom';

import Redirect from 'common/routing/Redirect';
import { replacePageNameInPath } from 'constants/companyJobTitle';

import { usePageContext } from './PageContextProvider';

type Props = React.PropsWithChildren<{
  // 後端回傳的正式名稱；還沒取得或查無此頁時為 null，照常渲染 children
  canonicalName: string | null;
}>;

// 網址用的是別名時，301 到正式名稱的同一頁（含子頁路徑）
const CanonicalNameRedirect: React.FC<Props> = ({
  canonicalName,
  children,
}) => {
  const { pageType, pageName } = usePageContext();
  const { pathname } = useLocation();

  if (canonicalName !== null && canonicalName !== pageName) {
    return (
      <Redirect
        to={replacePageNameInPath({
          pathname,
          pageType,
          pageName: canonicalName,
        })}
      />
    );
  }
  return <>{children}</>;
};

export default CanonicalNameRedirect;
