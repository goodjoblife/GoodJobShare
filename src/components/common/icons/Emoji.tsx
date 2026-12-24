import cn from 'classnames';
import React from 'react';

import emoji0 from './emoji-0.svg';
import emoji1 from './emoji-1.svg';
import emoji2 from './emoji-2.svg';
import emoji3 from './emoji-3.svg';
import styles from './Emoji.module.css';

type EmojiName = 'emoji-0' | 'emoji-1' | 'emoji-2' | 'emoji-3';

type Props = {
  className?: string;
  emoji: EmojiName;
  style?: React.CSSProperties;
};

const emojiImages: Record<EmojiName, string> = {
  'emoji-0': emoji0,
  'emoji-1': emoji1,
  'emoji-2': emoji2,
  'emoji-3': emoji3,
};

const Emoji: React.FC<Props> = ({ className, emoji, style }) => (
  <i
    className={cn(styles.radioSquareIcon, className)}
    style={{
      backgroundImage: `url("${emojiImages[emoji]}")`,
      ...style,
    }}
  />
);

export default Emoji;
