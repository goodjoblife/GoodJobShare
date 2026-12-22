import React from 'react';

import { Wrapper } from 'common/base';
import X from 'common/icons/X';
import ShareExpSection from 'common/ShareExpSection';
import StaticHelmet from 'common/StaticHelmet';

import styles from './Entry.module.css';
import { useReturnTo } from './useReturnTo';

const Entry = () => {
  const returnToPrevious = useReturnTo();

  return (
    <div>
      <StaticHelmet.Share />
      <Wrapper size="l" className={styles.wrapper}>
        <button onClick={returnToPrevious} className={styles.closeBtn}>
          <X />
        </button>
      </Wrapper>
      <ShareExpSection />
    </div>
  );
};

export default Entry;
