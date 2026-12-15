import cn from 'classnames';
import PropTypes from 'prop-types';
import React from 'react';

import styles from './TextInput/TextInput.module.css';

const TextInput = ({
  isWarning,
  warningWording,
  wrapperClassName,
  className,
  inputRef,
  ...props
}) => (
  <div className={cn(styles.wrapper, wrapperClassName)}>
    <textarea
      ref={inputRef}
      className={cn(isWarning ? styles.warning : styles.input, className)}
      {...props}
    />
    {warningWording && (
      <p
        className={cn('pS', styles.warning__text, {
          [styles.isWarning]: isWarning,
        })}
      >
        {warningWording}
      </p>
    )}
  </div>
);

TextInput.propTypes = {
  className: PropTypes.string,
  inputRef: PropTypes.object,
  isWarning: PropTypes.bool,
  warningWording: PropTypes.string,
  wrapperClassName: PropTypes.string,
};

TextInput.defaultProps = {
  type: 'text',
};

export default TextInput;
