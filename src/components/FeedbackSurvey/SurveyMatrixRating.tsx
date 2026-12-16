import React from 'react';
import styles from './styles.module.scss';

export interface SurveyMatrixColumn<T extends string | number = string | number> {
  value: T;
  label: string;
  description: string;
}

export interface SurveyMatrixRow {
  key: string;
  label: string;
}

export interface SurveyMatrixRatingProps<T extends string | number> {
  rows: SurveyMatrixRow[];
  columns: SurveyMatrixColumn<T>[];
  values: Record<string, T | null>;
  onChange: (rowKey: string, value: T) => void;
  showRowErrors?: boolean;
}

function SurveyMatrixRating<T extends string | number>({
  rows,
  columns,
  values,
  onChange,
  showRowErrors = false,
}: SurveyMatrixRatingProps<T>) {
  return (
    <div className={styles['matrix-block']}>
      <div className={styles['matrix-legend']}>
        {columns.map((col) => (
          <span key={String(col.value)} className={styles['matrix-legend__item']}>
            <strong>{col.label}</strong> — {col.description}
          </span>
        ))}
      </div>

      <div className={styles['matrix-table-wrap']}>
        <table className={styles['matrix-table']}>
          <thead>
            <tr>
              <th className={styles['matrix-table__label-col']}>Aspect</th>
              {columns.map((col) => (
                <th
                  key={String(col.value)}
                  className={styles['matrix-table__rating-col']}
                  title={col.description}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const currentVal = values[row.key];
              const isRowInvalid = showRowErrors && (currentVal === null || currentVal === undefined);

              return (
                <tr
                  key={row.key}
                  className={isRowInvalid ? styles['matrix-row--error'] : undefined}
                >
                  <td className={styles['matrix-table__row-label']}>{row.label}</td>
                  {columns.map((col) => {
                    const isSelected = currentVal === col.value;
                    return (
                      <td key={String(col.value)} className={styles['matrix-table__cell']}>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          aria-label={`${row.label} — ${col.label} (${col.description})`}
                          className={`${styles['matrix-radio']} ${
                            isSelected ? styles['matrix-radio--selected'] : ''
                          }`}
                          onClick={() => onChange(row.key, col.value)}
                        >
                          {col.label}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SurveyMatrixRating;
