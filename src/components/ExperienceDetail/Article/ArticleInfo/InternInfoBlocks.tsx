import faLock from '@fortawesome/fontawesome-free-solid/faLock';
import FontAwesomeIcon from '@fortawesome/react-fontawesome';
import React from 'react';

import { InternExperience } from 'apis/experience';
import { formatSalary, formatSalaryRange } from 'common/formatter';

import styles from '../Article.module.css';
import InfoBlock, { InfoBlocks } from '../InfoBlock';

type InternInfoBlocksProps = {
  experience: InternExperience;
  hideContent: boolean;
};

const InternInfoBlocks: React.FC<InternInfoBlocksProps> = ({
  experience,
  hideContent,
}) => (
  <InfoBlocks>
    <InfoBlock label="地區">{experience.region}</InfoBlock>
    <InfoBlock label="學歷">{experience.education}</InfoBlock>
    <InfoBlock label="薪水">
      {experience.salary ? (
        hideContent ? (
          <React.Fragment>
            <FontAwesomeIcon icon={faLock} className={styles.lock} />
            {formatSalaryRange(experience.salary)}
          </React.Fragment>
        ) : (
          formatSalary(experience.salary)
        )
      ) : (
        '-'
      )}
    </InfoBlock>
  </InfoBlocks>
);

export default InternInfoBlocks;
