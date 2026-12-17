import { withShape } from 'airbnb-prop-types';
import cn from 'classnames';
import PropTypes from 'prop-types';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import { NavigatorButton } from 'common/FormBuilder/NavigatorBlock';

import Option from './Option';
import formStyles from '../../FormBuilder.module.css';
import { OptionPropType } from '../Checkbox/PropTypes';
import focusNextEmptyInput from '../focusNextEmptyInput';
import Rating from '../Rating';
import styles from './styles.module.css';
import commonStyles from '../styles.module.css';
import Text from '../Text';
import Textarea from '../TextArea';

const ActiveItem = ({
  page,
  title,
  dataKey,
  defaultValue,
  onChange,
  onCancel,
  option: { value: optionValue },
  isElseOption,
  placeholder,
  hasRating,
  ratingLabels,
  footnote,
  validateOrWarnItem,
}) => {
  const [defaultSubject, defaultRating, defaultText] = defaultValue || [
    isElseOption ? '' : optionValue,
    0,
    '',
  ];

  const [subject, setSubject] = useState(defaultSubject);
  const [rating, setRating] = useState(defaultRating);
  const [text, setText] = useState(defaultText);

  const [warning, setWarning] = useState(null);

  const subjectRef = useRef(null);
  const textRef = useRef(null);
  const inputs = [
    { isEmpty: isElseOption && subject === '', ref: subjectRef },
    { isEmpty: hasRating([subject, rating, text]) && rating === 0 },
    { isEmpty: text === '', ref: textRef },
  ];

  useEffect(() => {
    focusNextEmptyInput(inputs, -1);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onClear = useCallback(() => {
    onChange(null);
  }, [onChange]);

  useEffect(() => {
    setWarning(null);
  }, [subject, rating, text]);

  const onConfirm = useCallback(() => {
    const warning = validateOrWarnItem([subject, rating, text]);
    if (warning) {
      setWarning(warning);
      return;
    }
    if ((isElseOption && subject) || rating || text) {
      onChange([subject, rating, text]);
    } else {
      onClear();
    }
  }, [
    validateOrWarnItem,
    isElseOption,
    onChange,
    onClear,
    rating,
    subject,
    text,
  ]);

  placeholder =
    typeof placeholder === 'function'
      ? placeholder([subject, rating, text])
      : placeholder;

  ratingLabels =
    typeof ratingLabels === 'function'
      ? ratingLabels([subject, rating, text])
      : ratingLabels;

  return (
    <div
      className={cn(styles.root, commonStyles.warnableContainer, {
        [commonStyles.hasWarning]: !!warning,
      })}
    >
      <div className={styles.container}>
        <div className={styles.cell}>
          <Option selected>{optionValue}</Option>
        </div>
        {isElseOption && (
          <Text
            className={styles.subject}
            page={page}
            title={title}
            dataKey={dataKey}
            defaultValue={defaultSubject}
            value={subject}
            onChange={setSubject}
            onConfirm={() => focusNextEmptyInput(inputs, 0)}
            inputRef={subjectRef}
            placeholder={isElseOption ? placeholder : null}
          />
        )}
        {hasRating([subject, rating, text]) && (
          <Rating
            page={page}
            title={title}
            dataKey={dataKey}
            defaultValue={defaultRating}
            value={rating}
            onChange={rating => {
              setRating(rating);
              focusNextEmptyInput(inputs, 1);
            }}
            ratingLabels={ratingLabels}
          />
        )}
        <Textarea
          className={styles.textarea}
          page={page}
          title={title}
          dataKey={dataKey}
          defaultValue={defaultText}
          placeholder={!isElseOption ? placeholder : null}
          value={text}
          onChange={setText}
          inputRef={textRef}
          footnote={footnote}
          warning={warning}
        />
        <div
          className={cn(formStyles.navigationBar, styles.activeCtaButtonGroup)}
        >
          <NavigatorButton
            style={{ visibility: defaultValue ? 'visible' : 'hidden' }}
            onClick={onClear}
          >
            清除
          </NavigatorButton>
          <NavigatorButton onClick={onCancel}>取消</NavigatorButton>
          <NavigatorButton onClick={onConfirm}>儲存</NavigatorButton>
        </div>
      </div>
    </div>
  );
};

ActiveItem.propTypes = {
  dataKey: PropTypes.string.isRequired,
  defaultValue: withShape(PropTypes.array, {
    0: PropTypes.string,
    1: PropTypes.number,
    2: PropTypes.string,
  }),
  footnote: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.node,
    PropTypes.func,
  ]),
  hasRating: PropTypes.func.isRequired,
  isElseOption: PropTypes.bool.isRequired,
  onCancel: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
  option: OptionPropType.isRequired,
  page: PropTypes.number.isRequired,
  placeholder: PropTypes.oneOfType([PropTypes.string, PropTypes.func]),
  ratingLabels: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.string),
    PropTypes.func,
  ]).isRequired,
  title: PropTypes.oneOfType([PropTypes.string, PropTypes.func]).isRequired,
  validateOrWarnItem: PropTypes.func.isRequired,
};

ActiveItem.defaultProps = {
  hasRating: () => true,
};

export default ActiveItem;
