import React from 'react';
import Checkbox from '@/components/FormBuilder/Checkbox';
import TextField from '@/components/FormBuilder/TextInput/TextField';
import styles from './styles.module.scss';

export interface SurveyCheckboxGroupProps {
  namePrefix: string;
  options: string[];
  selectedValues: string[];
  onChangeSelected: (nextValues: string[]) => void;
  layout?: 'list' | 'grid';
  maxSelections?: number;
  exclusiveOption?: {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
  };
  otherOption?: {
    label?: string;
    placeholder?: string;
    checked: boolean;
    textValue: string;
    errorMessage?: string;
    onToggle: (checked: boolean) => void;
    onChangeText: (val: string) => void;
  };
}

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '_');

const SurveyCheckboxGroup: React.FC<SurveyCheckboxGroupProps> = ({
  namePrefix,
  options,
  selectedValues,
  onChangeSelected,
  layout = 'list',
  maxSelections,
  exclusiveOption,
  otherOption,
}) => {
  const totalSelectedCount = selectedValues.length + (otherOption?.checked ? 1 : 0);

  const handleToggleOption = (option: string) => {
    if (exclusiveOption?.checked) {
      exclusiveOption.onChange(false);
    }

    if (selectedValues.includes(option)) {
      onChangeSelected(selectedValues.filter((item) => item !== option));
      return;
    }

    if (maxSelections !== undefined && totalSelectedCount >= maxSelections) {
      return;
    }

    onChangeSelected([...selectedValues, option]);
  };

  const handleToggleOther = (checked: boolean) => {
    if (!otherOption) return;
    if (checked) {
      if (exclusiveOption?.checked) {
        exclusiveOption.onChange(false);
      }
      if (maxSelections !== undefined && totalSelectedCount >= maxSelections) {
        return;
      }
    }
    otherOption.onToggle(checked);
  };

  const handleToggleExclusive = (checked: boolean) => {
    if (!exclusiveOption) return;
    if (checked) {
      onChangeSelected([]);
      if (otherOption?.checked) {
        otherOption.onToggle(false);
        otherOption.onChangeText('');
      }
    }
    exclusiveOption.onChange(checked);
  };

  return (
    <div>
      <div
        className={`${styles['checkboxes-list']} ${
          layout === 'grid' ? styles['checkboxes-list--grid'] : ''
        }`}
      >
        {options.map((option) => {
          const isChecked = selectedValues.includes(option);
          const isDisabled =
            !isChecked && maxSelections !== undefined && totalSelectedCount >= maxSelections;

          return (
            <Checkbox
              key={option}
              name={`${namePrefix}_${slugify(option)}`}
              label={option}
              hasHover={true}
              checked={isChecked}
              disabled={isDisabled}
              classNames={isDisabled ? 'survey-checkbox-disabled' : ''}
              onChange={() => handleToggleOption(option)}
            />
          );
        })}

        {otherOption && (
          <Checkbox
            name={`${namePrefix}_other`}
            label={otherOption.label || 'Other'}
            hasHover={true}
            checked={otherOption.checked}
            disabled={
              !otherOption.checked &&
              maxSelections !== undefined &&
              totalSelectedCount >= maxSelections
            }
            classNames={
              !otherOption.checked &&
              maxSelections !== undefined &&
              totalSelectedCount >= maxSelections
                ? 'survey-checkbox-disabled'
                : ''
            }
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              handleToggleOther(e.target.checked)
            }
          />
        )}
      </div>

      {otherOption?.checked && (
        <div className={styles['other-text']}>
          <TextField
            name={`${namePrefix}_other_text`}
            isRequired={true}
            placeholder={otherOption.placeholder || 'Please specify...'}
            value={otherOption.textValue}
            errorMessage={otherOption.errorMessage}
            onChange={(val: string) => otherOption.onChangeText(val)}
          />
        </div>
      )}

      {exclusiveOption && (
        <div className={`${styles['checkboxes-list']} ${styles['exclusive-divider']}`}>
          <Checkbox
            name={`${namePrefix}_exclusive`}
            label={exclusiveOption.label}
            hasHover={true}
            checked={exclusiveOption.checked}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              handleToggleExclusive(e.target.checked)
            }
          />
        </div>
      )}
    </div>
  );
};

export default SurveyCheckboxGroup;
