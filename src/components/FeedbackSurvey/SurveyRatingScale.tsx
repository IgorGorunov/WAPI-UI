import React from 'react';
import styles from './styles.module.scss';

export interface SurveyScaleOption<T extends string | number = string | number> {
  value: T;
  shortLabel: string;
  label: string;
}

export interface SurveyRatingScaleProps<T extends string | number> {
  name: string;
  options: SurveyScaleOption<T>[];
  value: unknown;
  onChange: (val: [T][T extends unknown ? 0 : never]) => void;
}

function SurveyRatingScale<T extends string | number>({
  name,
  options,
  value,
  onChange,
}: SurveyRatingScaleProps<T>) {
  return (
    <div
      className={`${styles['rating-row']} ${options.length === 6 ? styles['rating-row--6'] : ''}`}
      role="radiogroup"
      aria-label={name}
    >
      {options.map((opt) => {
        const isActive = value === opt.value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="radio"
            aria-checked={isActive}
            className={`${styles['rating-btn']} ${isActive ? styles['rating-btn--active'] : ''}`}
            onClick={() => onChange(opt.value as [T][T extends unknown ? 0 : never])}
          >
            <span className={styles['rating-btn__number']}>{opt.shortLabel}</span>
            <span className={styles['rating-btn__desc']}>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default SurveyRatingScale;
