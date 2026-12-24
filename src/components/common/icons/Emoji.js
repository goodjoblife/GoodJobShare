import cn from 'classnames';
import PropTypes from 'prop-types';
import React from 'react';

import emoji0 from './emoji-0.svg';
import emoji1 from './emoji-1.svg';
import emoji2 from './emoji-2.svg';
import emoji3 from './emoji-3.svg';
import styles from './Emoji.module.css';

const EMOJI_IMAGES = {
  'emoji-0': emoji0,
  'emoji-1': emoji1,
  'emoji-2': emoji2,
  'emoji-3': emoji3,
};

const Emoji = ({ className, emoji, style }) => (
  <i
    className={cn(styles.radioSquareIcon, className)}
    style={{
      backgroundImage: `url("${EMOJI_IMAGES[emoji]}")`,
      ...style,
    }}
  />
);

Emoji.propTypes = {
  className: PropTypes.string,
  emoji: PropTypes.oneOf(Object.keys(EMOJI_IMAGES)).isRequired,
  style: PropTypes.object,
};

export default Emoji;
