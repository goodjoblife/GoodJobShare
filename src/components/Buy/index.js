import { contains, head, prop } from 'ramda';
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';

import { fetchSubscriptionPlans } from 'actions/payment';
import { Section, Wrapper } from 'common/base';
import Loading from 'common/Loader';
import { subscriptionType } from 'constants/subscription';
import useSubscriptionPlans from 'hooks/payment/useSubscriptionPlans';
import { useQuery } from 'hooks/routing';
import { isFetched } from 'utils/fetchBox';

import styles from './Buy.module.css';
import PaymentSection from './PaymentSection';
import SubscriptionsSection from './SubscriptionsSection';
import TitleSection from './TitleSection';

const sanitizeSkuId = plans => skuId => {
  const skuIds = plans.map(prop('skuId'));
  if (contains(skuId, skuIds)) {
    return skuId;
  }
  return head(skuIds);
};

const Buy = () => {
  const query = useQuery();
  const plansBox = useSubscriptionPlans();
  const ready = isFetched(plansBox);
  const plans = useMemo(() => {
    if (!ready) {
      return [];
    }
    return plansBox.data.filter(
      d => d.type === subscriptionType.buySubscription,
    );
  }, [plansBox.data, ready]);
  const [selectedId, setSelectedId] = useState(null);
  const dispatch = useDispatch();

  useEffect(() => {
    if (ready) {
      setSelectedId(sanitizeSkuId(plans)(query.sku_id));
    }
  }, [plans, query.sku_id, ready]);

  useEffect(() => {
    if (!ready) {
      dispatch(fetchSubscriptionPlans());
    }
  }, [dispatch, ready]);

  if (!ready) {
    return <Loading size="l" />;
  }

  return (
    <Section>
      <Wrapper size="s">
        <TitleSection paddingTop />
        <SubscriptionsSection
          paddingTop
          paddingBottom
          plans={plans}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
        />
        <PaymentSection
          className={styles.topDivider}
          paddingTop
          paddingBottom
          skuId={selectedId}
        />
      </Wrapper>
    </Section>
  );
};

// ssr-skip: payment.subscriptionPlans 購買流程不需要 SSR
Buy.fetchData = () => Promise.resolve();

export default Buy;
