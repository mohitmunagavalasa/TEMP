import { DISABLED_FEATURES } from '@utils/constants';
import React, { ReactNode } from 'react';

type FeatureGatewayProps = {
  featureKey: (typeof DISABLED_FEATURES)[number];
  children: ReactNode;
};

export const FeatureGateway: React.FC<FeatureGatewayProps> = ({ featureKey, children }) => {
  const isFeatureDisabled = DISABLED_FEATURES.includes(featureKey);

  if (isFeatureDisabled) {
    return null;
  }

  return <>{children}</>;
};
