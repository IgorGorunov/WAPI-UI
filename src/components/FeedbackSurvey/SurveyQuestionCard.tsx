import React, { forwardRef } from 'react';
import styles from './styles.module.scss';
import Icon from "@/components/Icon";

export interface SurveyQuestionCardProps {
  questionNumber: number | string;
  label: string;
  hint?: string;
  required?: boolean;
  optional?: boolean;
  isAnswered?: boolean;
  error?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

const SurveyQuestionCard = forwardRef<HTMLDivElement, SurveyQuestionCardProps>(
  (
    {
      questionNumber,
      label,
      hint,
      required = false,
      optional = false,
      isAnswered = false,
      error,
      headerRight,
      children,
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={`${styles['question-block']} ${error ? styles['has-error'] : ''} ${
          isAnswered ? styles['is-answered'] : ''
        }`}
      >
        <div className={styles['question-block__header']}>
          <span
            className={`${styles['question-badge']} ${
              isAnswered ? styles['question-badge--done'] : ''
            }`}
          >
            {questionNumber}
          </span>
          <div className={styles['question-block__titles']}>
            <div className={styles['question-block__top-row']}>
              <label className={styles['question-block__label']}>
                {label}
                {required && <span className={styles['required-star']}>*</span>}
                {optional && <span className={styles['optional-tag']}>Optional</span>}
              </label>
              {headerRight}
            </div>
            {hint && <span className={styles['question-block__hint']}>{hint}</span>}
          </div>
        </div>

        {error && <p className={styles['question-error-text']}>
            {/*<Icon name='error' className={styles['icon-error']}/>*/}
            {error}
        </p>}

        {children}
      </div>
    );
  }
);

SurveyQuestionCard.displayName = 'SurveyQuestionCard';

export default SurveyQuestionCard;
