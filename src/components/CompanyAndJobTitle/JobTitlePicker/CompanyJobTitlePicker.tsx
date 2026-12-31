import React, { useState } from 'react';

import { JobTitleOption } from 'apis/queryCompanyJobTitles';

import JobTitlePicker from './JobTitlePicker';

type Props = {
  jobTitles: JobTitleOption[];
};

const CompanyJobTitlePicker: React.FC<Props> = ({ jobTitles }) => {
  const [appliedIds, setAppliedIds] = useState<string[]>([]);

  return (
    <JobTitlePicker
      jobTitles={jobTitles}
      appliedIds={appliedIds}
      onApply={setAppliedIds}
      onClearAll={(): void => setAppliedIds([])}
    />
  );
};

export default CompanyJobTitlePicker;
