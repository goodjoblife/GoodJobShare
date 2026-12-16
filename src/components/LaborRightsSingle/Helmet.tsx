import React from 'react';
import { generatePath } from 'react-router';

import { LaborRightEntry } from 'apis/queryLaborRights';
import HelmetMeta from 'common/HelmetMeta';
import { formatCanonicalPath, formatUrl } from 'utils/helmetHelper';

type EntryHelmetProps = {
  entry: LaborRightEntry;
};

const EntryHelmet: React.FC<EntryHelmetProps> = ({ entry }) => {
  const seoTitle = entry.seoTitle || entry.title;
  const seoDescription = entry.seoDescription || entry.description;
  const path = generatePath('/labor-rights/:entryId', { entryId: entry.id });

  return (
    <HelmetMeta
      title={seoTitle}
      description={seoDescription}
      url={formatCanonicalPath(path)}
      image={entry.coverUrl ? formatUrl(entry.coverUrl) : undefined}
    />
  );
};

export default EntryHelmet;
