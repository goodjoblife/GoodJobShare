import cn from 'classnames';
import PropTypes from 'prop-types';
import React, { useRef } from 'react';

import Select from 'common/form/Select';
import TextInput from 'common/form/TextInput';

import focusNextEmptyInput from './focusNextEmptyInput';
import styles from './SelectText.module.css';
import commonStyles from './styles.module.css';

const SelectText = ({
  value: [selected, text],
  onChange,
  onConfirm,
  hint,
  warning,
  placeholder,
  suffix,
  footnote,
  options,
}) => {
  const textRef = useRef(null);
  const inputs = [
    { isEmpty: selected === null },
    { isEmpty: text === '', ref: textRef },
  ];
  return (
    <div className={cn({ [commonStyles.hasWarning]: !!warning })}>
      <div className={cn(styles.inputRow, commonStyles.warnableContainer)}>
        <Select
          options={options}
          value={selected}
          onChange={e => {
            const selected = e.target.value ? e.target.value : null;
            onChange([selected, text]);
            if (selected !== null) focusNextEmptyInput(inputs, 0);
          }}
        />
        <div className={cn(styles.inputGroup, styles.text)}>
          <div className={styles.inputWrapper}>
            <TextInput
              ref={textRef}
              placeholder={placeholder}
              value={text}
              onChange={e => onChange([selected, e.target.value])}
              onEnter={onConfirm}
            />
          </div>
          <div className={cn(styles.suffixLabel, 'pS')}>{suffix}</div>
        </div>
      </div>
      {footnote && <p className={commonStyles.footnote}>{footnote}</p>}
      <p className={cn(commonStyles.warning, commonStyles.inlineWarning, 'pS')}>
        {warning ||
          (hint &&
            (typeof hint === 'function' ? hint([selected, text]) : hint))}
      </p>
    </div>
  );
};

export const ValuePropType = PropTypes.oneOfType([PropTypes.string]);
export const OptionPropType = PropTypes.oneOfType([
  ValuePropType,
  PropTypes.shape({
    label: PropTypes.oneOfType([PropTypes.string, PropTypes.node]).isRequired,
    value: ValuePropType.isRequired,
  }),
]);

SelectText.propTypes = {
  footnote: PropTypes.string,
  hint: PropTypes.oneOfType([PropTypes.string, PropTypes.func]),
  onChange: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  options: PropTypes.arrayOf(OptionPropType).isRequired,
  placeholder: PropTypes.string,
  suffix: PropTypes.string,
  value: PropTypes.arrayOf(ValuePropType).isRequired,
  warning: PropTypes.string,
};

SelectText.defaultProps = {
  value: [null, ''],
  options: [],
};

export default SelectText;
