import React from 'react';
import Icon from '@/components/Icon';
import styles from './styles.module.scss';

export interface SurveyChoiceOption<T extends string | number = string> {
  value: T;
  label: string;
  hint?: string;
}

export interface SurveyChoiceCardsProps<T extends string | number> {
  name: string;
  options: SurveyChoiceOption<T>[];
  value: unknown;
  onChange: (val: [T][T extends unknown ? 0 : never]) => void;
  columns?: 2 | 3;
}

function SurveyChoiceCards<T extends string | number>({
  name,
  options,
  value,
  onChange,
  columns = 2,
}: SurveyChoiceCardsProps<T>) {
  return (
    <div
      className={`${styles['choice-grid']} ${columns === 3 ? styles['choice-grid--3'] : ''}`}
      role="radiogroup"
      aria-label={name}
    >
      {options.map((opt) => {
        const isSelected = value === opt.value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="radio"
            aria-checked={isSelected}
            className={`${styles['choice-card']} ${
              isSelected ? styles['choice-card--active'] : ''
            }`}
            onClick={() => onChange(opt.value as [T][T extends unknown ? 0 : never])}
          >
            <span className={styles['choice-card__body']}>
              <span className={styles['choice-card__text']}>{opt.label}</span>
              {opt.hint ? <span className={styles['choice-card__hint']}>{opt.hint}</span> : null}
            </span>
            <span className={styles['choice-card__indicator']}>
              {isSelected ? <Icon name="biggest-check" /> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default SurveyChoiceCards;
