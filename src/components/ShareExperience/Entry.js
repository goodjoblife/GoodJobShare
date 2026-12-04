import React, { useEffect, useRef } from 'react';
import { useHistory } from 'react-router';

import { Wrapper } from 'common/base';
import X from 'common/icons/X';
import ShareExpSection from 'common/ShareExpSection';
import StaticHelmet from 'common/StaticHelmet';

import styles from './Entry.module.css';

// 表單開關都會 push 新的 history，所以要記住 /share 之後走了幾步，關閉時一次退回進 /share 之前
const useStepsFromEntry = () => {
  const history = useHistory();
  const steps = useRef(new Map([[history.location.key, 0]]));
  const current = useRef(0);

  useEffect(
    () =>
      history.listen((location, action) => {
        const known = steps.current.get(location.key);
        switch (action) {
          case 'PUSH':
            current.current += 1;
            steps.current.set(location.key, current.current);
            break;
          case 'REPLACE':
            steps.current.set(location.key, current.current);
            break;
          default:
            current.current = known;
        }
      }),
    [history],
  );

  return current;
};

const Entry = () => {
  const history = useHistory();
  const stepsFromEntry = useStepsFromEntry();

  const close = () => {
    const steps = stepsFromEntry.current;
    history.go(typeof steps === 'number' ? -(steps + 1) : -1);
  };

  return (
    <div>
      <StaticHelmet.Share />
      <Wrapper size="l" className={styles.wrapper}>
        <button onClick={close} className={styles.closeBtn}>
          <X />
        </button>
      </Wrapper>
      <ShareExpSection />
    </div>
  );
};

export default Entry;
