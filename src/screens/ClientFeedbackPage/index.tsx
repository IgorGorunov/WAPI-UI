import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Cookie from 'js-cookie';
import Layout from '@/components/Layout/Layout';
import Header from '@/components/Header';
import SeoHead from '@/components/SeoHead';
import Loader from '@/components/Loader';
import Icon from '@/components/Icon';
import TextArea from '@/components/FormBuilder/TextArea';
import {
  SurveyCheckboxGroup,
  SurveyChoiceCards,
  SurveyMatrixRating,
  SurveyQuestionCard,
  SurveyRatingScale,
} from '@/components/FeedbackSurvey';
import useAuth from '@/context/authContext';
import useTenant from '@/context/tenantContext';
import { useFeedback } from '@/context/feedbackContext';
import { Routes } from '@/types/routes';
import { getWarehouseInfo } from '@/services/profile';
import { WarehouseInfoType } from '@/types/profile';
import {
  ClientFeedbackResponses,
  SurveyRatingWithNA,
  checkHasUserSubmittedClientFeedback,
  submitClientFeedback,
} from '@/services/feedback';
import {
  EASE_5_OPTIONS,
  MATRIX_SCALE_COLUMNS,
  MatrixRowConfig,
  Q3_CUSTOMER_OPS_ROWS,
  Q4_CLARITY_OPTIONS,
  Q5_FREQUENCY_OPTIONS,
  Q6_FREQUENCY_OPTIONS,
  Q8_NO_PROBLEMS_LABEL,
  Q11_IT_SUPPORT_ROWS,
  Q14_CUSTOMER_SUCCESS_ROWS,
  Q15_CUSTOMER_SUCCESS_HELP_OPTIONS,
  Q15_NO_SUPPORT_NEEDED_OPTION,
  Q17_FREIGHT_LOGISTICS_ROWS,
  Q19_COURIER_SATISFACTION_OPTIONS,
  Q21_MAX_SELECTIONS,
  Q21_PRIORITY_AREAS_OPTIONS,
  SATISFACTION_5_OPTIONS,
} from './constants';
import styles from './styles.module.scss';

type MatrixState = Record<string, SurveyRatingWithNA | null>;

const HERO_SNOWFLAKES = [
  { left: '2%', size: 4, duration: 7.4, delay: -1.2, drift: 14, opacity: 0.72 },
  { left: '6%', size: 2.5, duration: 9.8, delay: -5.4, drift: -10, opacity: 0.48 },
  { left: '10%', size: 5, duration: 6.5, delay: -2.7, drift: 18, opacity: 0.8 },
  { left: '14%', size: 3, duration: 8.8, delay: -6.9, drift: -14, opacity: 0.56 },
  { left: '18%', size: 4.5, duration: 7.2, delay: -0.8, drift: 12, opacity: 0.74 },
  { left: '22%', size: 2.5, duration: 10.4, delay: -4.2, drift: -8, opacity: 0.45 },
  { left: '26%', size: 5.5, duration: 6.2, delay: -3.5, drift: 16, opacity: 0.84 },
  { left: '30%', size: 3, duration: 9.1, delay: -7.6, drift: -12, opacity: 0.54 },
  { left: '34%', size: 4, duration: 7.1, delay: -1.9, drift: 11, opacity: 0.7 },
  { left: '38%', size: 2.5, duration: 9.7, delay: -6.1, drift: -16, opacity: 0.48 },
  { left: '42%', size: 5, duration: 6.7, delay: -2.2, drift: 14, opacity: 0.78 },
  { left: '46%', size: 3.5, duration: 8.3, delay: -5.8, drift: -12, opacity: 0.62 },
  { left: '50%', size: 4.5, duration: 7.5, delay: -0.6, drift: 16, opacity: 0.75 },
  { left: '54%', size: 2.5, duration: 10.2, delay: -4.9, drift: -10, opacity: 0.46 },
  { left: '58%', size: 5.5, duration: 6.4, delay: -3.1, drift: 12, opacity: 0.82 },
  { left: '62%', size: 3, duration: 8.7, delay: -7.2, drift: -15, opacity: 0.56 },
  { left: '66%', size: 4, duration: 7.3, delay: -1.7, drift: 14, opacity: 0.72 },
  { left: '70%', size: 3, duration: 9.3, delay: -6.4, drift: -11, opacity: 0.52 },
  { left: '74%', size: 5, duration: 6.8, delay: -2.6, drift: 10, opacity: 0.78 },
  { left: '78%', size: 3, duration: 9.0, delay: -8.1, drift: 12, opacity: 0.5 },
  { left: '82%', size: 4.5, duration: 7.0, delay: -4.5, drift: -13, opacity: 0.74 },
  { left: '86%', size: 3.5, duration: 8.4, delay: -1.4, drift: 15, opacity: 0.6 },
  { left: '90%', size: 5, duration: 6.6, delay: -5.1, drift: -11, opacity: 0.8 },
  { left: '94%', size: 2.5, duration: 10.5, delay: -7.7, drift: -12, opacity: 0.46 },
  { left: '97%', size: 4, duration: 7.6, delay: -3.3, drift: 10, opacity: 0.68 },
  { left: '16%', size: 3, duration: 9.4, delay: -4.7, drift: 13, opacity: 0.52 },
  { left: '36%', size: 3.5, duration: 8.1, delay: -3.8, drift: -14, opacity: 0.6 },
  { left: '56%', size: 4, duration: 7.8, delay: -5.5, drift: 15, opacity: 0.68 },
  { left: '76%', size: 3, duration: 9.5, delay: -1.1, drift: -9, opacity: 0.5 },
  { left: '88%', size: 4, duration: 7.2, delay: -6.7, drift: 11, opacity: 0.7 },
];

const createEmptyMatrix = (rows: MatrixRowConfig[]): MatrixState =>
  rows.reduce<MatrixState>((acc, row) => {
    acc[row.key] = null;
    return acc;
  }, {});

const isMatrixComplete = (state: MatrixState, rows: MatrixRowConfig[]): boolean =>
  rows.every((row) => state[row.key] !== null && state[row.key] !== undefined);

const ClientFeedbackPage: React.FC = () => {
  const router = useRouter();
  const { token, superUser, ui, userName, userInfo, userEmail } = useAuth();
  const { tenantData } = useTenant();
  const { markClientFeedbackSubmitted } = useFeedback();
  const alias = tenantData?.alias || '';

  // Dynamic warehouse list from /GetWarehouseInfo
  const [warehouses, setWarehouses] = useState<string[]>([]);
  const [isLoadingWarehouses, setIsLoadingWarehouses] = useState<boolean>(false);
  const [alreadySubmittedBefore, setAlreadySubmittedBefore] = useState<boolean>(false);

  // Section 1: Overall Experience
  const [q1, setQ1] = useState<number | null>(null);
  const [q2, setQ2] = useState<number | null>(null);

  // Section 2: Customer Operations
  const [q3, setQ3] = useState<MatrixState>(() => createEmptyMatrix(Q3_CUSTOMER_OPS_ROWS));
  const [q4, setQ4] = useState<SurveyRatingWithNA | null>(null);
  const [q5, setQ5] = useState<string>('');
  const [q6, setQ6] = useState<string>('');
  const [q7, setQ7] = useState<string>('');

  // Section 3: Warehouse Operations
  const [q8Warehouses, setQ8Warehouses] = useState<string[]>([]);
  const [q8NoProblems, setQ8NoProblems] = useState<boolean>(false);
  const [q9, setQ9] = useState<string>('');

  // Section 4: IT Support
  const [q10, setQ10] = useState<'Yes' | 'No' | 'Not sure' | ''>('');
  const [q11, setQ11] = useState<MatrixState>(() => createEmptyMatrix(Q11_IT_SUPPORT_ROWS));
  const [q12, setQ12] = useState<string>('');

  // Section 5: Customer Success
  const [q13, setQ13] = useState<'Yes' | 'No' | 'Not sure' | ''>('');
  const [q14, setQ14] = useState<MatrixState>(() => createEmptyMatrix(Q14_CUSTOMER_SUCCESS_ROWS));
  const [q15Selected, setQ15Selected] = useState<string[]>([]);
  const [q15NoSupport, setQ15NoSupport] = useState<boolean>(false);
  const [q15HasOther, setQ15HasOther] = useState<boolean>(false);
  const [q15OtherText, setQ15OtherText] = useState<string>('');

  // Section 6: Freight Logistics
  const [q16, setQ16] = useState<'Yes' | 'No' | 'Not sure' | ''>('');
  const [q17, setQ17] = useState<MatrixState>(() => createEmptyMatrix(Q17_FREIGHT_LOGISTICS_ROWS));

  // Section 7: Courier Logistics
  const [q18, setQ18] = useState<'Yes' | 'No' | 'Not sure' | ''>('');
  const [q19, setQ19] = useState<SurveyRatingWithNA | null>(null);
  const [q20, setQ20] = useState<string>('');

  // Section 8: Your Priorities
  const [q21Selected, setQ21Selected] = useState<string[]>([]);
  const [q21HasOther, setQ21HasOther] = useState<boolean>(false);
  const [q21OtherText, setQ21OtherText] = useState<string>('');
  const [q22, setQ22] = useState<string>('');
  const [q23, setQ23] = useState<'Yes' | 'No' | ''>('');

  // Submission state
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Refs for scrolling to first invalid question
  const questionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const cleanValue = (val?: string | null) => (val ? val.replace(/"/g, '').trim() : '');
  const userLoginValue =
    cleanValue(userEmail) ||
    cleanValue(Cookie.get('userEmail')) ||
    cleanValue(typeof window !== 'undefined' ? localStorage.getItem('userEmail') : '') ||
    cleanValue(userInfo?.userLogin) ||
    cleanValue(userName) ||
    cleanValue(Cookie.get('userName')) ||
    '';

  // Fetch warehouses list from /GetWarehouseInfo
  useEffect(() => {
    if (!token) return;
    let isMounted = true;

    const loadWarehouses = async () => {
      setIsLoadingWarehouses(true);
      try {
        const requestData = { token, alias };
        const res = await getWarehouseInfo(superUser && ui ? { ...requestData, ui } : requestData);
        if (!isMounted) return;

        if (res && 'status' in res && res.status === 200 && Array.isArray(res.data)) {
          const labels = (res.data as WarehouseInfoType[])
            .map((item) => {
              const country = (item?.Country || '').trim();
              const code = (item?.Code || '').trim();
              if (country && code) return `${country} — ${code}`;
              return code || country;
            })
            .filter(Boolean);

          const uniqueSorted = Array.from(new Set(labels)).sort((a, b) => a.localeCompare(b));
          setWarehouses(uniqueSorted);
        }
      } catch (err) {
        console.error('Failed to load warehouses for feedback survey:', err);
      } finally {
        if (isMounted) setIsLoadingWarehouses(false);
      }
    };

    loadWarehouses();
    return () => {
      isMounted = false;
    };
  }, [token, alias, superUser, ui]);

  // Check if user already submitted this survey
  useEffect(() => {
    if (!userLoginValue) return;
    let isMounted = true;

    checkHasUserSubmittedClientFeedback(userLoginValue).then((submitted) => {
      if (isMounted && submitted) {
        setAlreadySubmittedBefore(true);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [userLoginValue]);

  // Conditional visibility flags
  const showQ9 = !q8NoProblems;
  const showItDetails = q10 === 'Yes';
  const showCsDetails = q13 === 'Yes';
  const showFreightDetails = q16 === 'Yes';
  const showCourierDetails = q18 === 'Yes';

  // Validation checks per required question
  const validationMap = useMemo(() => {
    const q15Valid =
      !showCsDetails ||
      q15NoSupport ||
      q15Selected.length > 0 ||
      (q15HasOther && q15OtherText.trim().length > 0);
    const q15OtherMissing = showCsDetails && q15HasOther && !q15OtherText.trim();

    const q21TotalCount = q21Selected.length + (q21HasOther ? 1 : 0);
    const q21OtherMissing = q21HasOther && !q21OtherText.trim();
    const q21Valid = q21TotalCount >= 1 && q21TotalCount <= Q21_MAX_SELECTIONS && !q21OtherMissing;

    return {
      q1: q1 !== null,
      q2: q2 !== null,
      q3: isMatrixComplete(q3, Q3_CUSTOMER_OPS_ROWS),
      q4: q4 !== null,
      q5: Boolean(q5),
      q6: Boolean(q6),
      q8: q8NoProblems || q8Warehouses.length > 0,
      q10: Boolean(q10),
      q11: !showItDetails || isMatrixComplete(q11, Q11_IT_SUPPORT_ROWS),
      q13: Boolean(q13),
      q14: !showCsDetails || isMatrixComplete(q14, Q14_CUSTOMER_SUCCESS_ROWS),
      q15: q15Valid && !q15OtherMissing,
      q15OtherMissing,
      q16: Boolean(q16),
      q17: !showFreightDetails || isMatrixComplete(q17, Q17_FREIGHT_LOGISTICS_ROWS),
      q18: Boolean(q18),
      q19: !showCourierDetails || q19 !== null,
      q21: q21Valid,
      q21OtherMissing,
      q23: Boolean(q23),
    };
  }, [
    q1,
    q2,
    q3,
    q4,
    q5,
    q6,
    q8NoProblems,
    q8Warehouses,
    q10,
    q11,
    showItDetails,
    q13,
    q14,
    q15NoSupport,
    q15Selected,
    q15HasOther,
    q15OtherText,
    showCsDetails,
    q16,
    q17,
    showFreightDetails,
    q18,
    q19,
    showCourierDetails,
    q21Selected,
    q21HasOther,
    q21OtherText,
    q23,
  ]);

  const orderedRequiredKeys = useMemo(() => {
    const keys: string[] = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q8', 'q10'];
    if (showItDetails) keys.push('q11');
    keys.push('q13');
    if (showCsDetails) keys.push('q14', 'q15');
    keys.push('q16');
    if (showFreightDetails) keys.push('q17');
    keys.push('q18');
    if (showCourierDetails) keys.push('q19');
    keys.push('q21', 'q23');
    return keys;
  }, [showItDetails, showCsDetails, showFreightDetails, showCourierDetails]);

  const answeredRequiredCount = useMemo(
    () => orderedRequiredKeys.filter((k) => (validationMap as Record<string, boolean>)[k]).length,
    [orderedRequiredKeys, validationMap]
  );

  const progressPercent = orderedRequiredKeys.length
    ? Math.round((answeredRequiredCount / orderedRequiredKeys.length) * 100)
    : 0;

  const isFormValid = answeredRequiredCount === orderedRequiredKeys.length;
  const q21Count = q21Selected.length + (q21HasOther ? 1 : 0);

  useEffect(() => {
    if (isFormValid && submitError) {
      setSubmitError(null);
    }
  }, [isFormValid, submitError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);

    if (!isFormValid) {
      const firstInvalidKey = orderedRequiredKeys.find(
        (k) => !(validationMap as Record<string, boolean>)[k]
      );
      if (firstInvalidKey && questionRefs.current[firstInvalidKey]) {
        questionRefs.current[firstInvalidKey]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
      setSubmitError('Please complete all highlighted required questions before submitting.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const q15Combined = q15NoSupport
      ? [Q15_NO_SUPPORT_NEEDED_OPTION]
      : [
          ...q15Selected,
          ...(q15HasOther && q15OtherText.trim() ? [`Other: ${q15OtherText.trim()}`] : []),
        ];

    const q21Combined = [
      ...q21Selected,
      ...(q21HasOther && q21OtherText.trim() ? [`Other: ${q21OtherText.trim()}`] : []),
    ];

    const responses: ClientFeedbackResponses = {
      q1_overall_satisfaction: q1!,
      q2_ease_of_working: q2!,
      q3_customer_ops_ratings: {
        initial_response_speed: q3.initial_response_speed!,
        resolution_time: q3.resolution_time!,
        answers_clarity: q3.answers_clarity!,
        request_understanding: q3.request_understanding!,
        resolution_effectiveness: q3.resolution_effectiveness!,
      },
      q4_unresolved_next_steps_clarity: q4!,
      q5_proactive_progress_updates: q5,
      q6_proactive_problem_alerts: q6,
      ...(q7.trim() ? { q7_customer_ops_improvements: q7.trim() } : {}),
      q8_problem_warehouses: q8NoProblems ? [] : q8Warehouses,
      q8_no_warehouse_problems: q8NoProblems,
      ...(!q8NoProblems && q9.trim() ? { q9_warehouse_problems_details: q9.trim() } : {}),
      q10_needed_it_support: q10 as 'Yes' | 'No' | 'Not sure',
      ...(showItDetails
        ? {
            q11_it_support_ratings: {
              acknowledgement_speed: q11.acknowledgement_speed!,
              resolution_time: q11.resolution_time!,
              explanations_clarity: q11.explanations_clarity!,
              investigation_updates: q11.investigation_updates!,
              solution_effectiveness: q11.solution_effectiveness!,
            },
            ...(q12.trim() ? { q12_technical_difficulties: q12.trim() } : {}),
          }
        : {}),
      q13_interacted_customer_success: q13 as 'Yes' | 'No' | 'Not sure',
      ...(showCsDetails
        ? {
            q14_customer_success_ratings: {
              response_speed: q14.response_speed!,
              business_goals_understanding: q14.business_goals_understanding!,
              recommendations_relevance: q14.recommendations_relevance!,
              proactive_initiative: q14.proactive_initiative!,
              agreed_actions_follow_through: q14.agreed_actions_follow_through!,
            },
            q15_customer_success_help_areas: q15Combined,
            ...(q15HasOther && q15OtherText.trim()
              ? { q15_customer_success_help_other: q15OtherText.trim() }
              : {}),
          }
        : {}),
      q16_uses_freight_logistics: q16 as 'Yes' | 'No' | 'Not sure',
      ...(showFreightDetails
        ? {
            q17_freight_logistics_ratings: {
              timeliness: q17.timeliness!,
              estimated_delivery_reliability: q17.estimated_delivery_reliability!,
              tracking_accuracy: q17.tracking_accuracy!,
              delay_communication: q17.delay_communication!,
              problem_handling: q17.problem_handling!,
              overall_reliability: q17.overall_reliability!,
            },
          }
        : {}),
      q18_uses_courier_logistics: q18 as 'Yes' | 'No' | 'Not sure',
      ...(showCourierDetails
        ? {
            q19_courier_satisfaction: q19!,
            ...(q20.trim() ? { q20_courier_providers_feedback: q20.trim() } : {}),
          }
        : {}),
      q21_priority_areas: q21Combined,
      ...(q21HasOther && q21OtherText.trim()
        ? { q21_priority_areas_other: q21OtherText.trim() }
        : {}),
      ...(q22.trim() ? { q22_working_well: q22.trim() } : {}),
      q23_contact_requested: q23 as 'Yes' | 'No',
    };

    const res = await submitClientFeedback(responses, {
      userLogin: userLoginValue || 'anonymous',
      userName: userName || undefined,
      client: userInfo?.client || alias || undefined,
      token: token || undefined,
      userUuid: superUser ? ui || null : null,
    });

    setIsSubmitting(false);

    if (res.success) {
      markClientFeedbackSubmitted();
      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setSubmitError(res.error || 'Failed to submit feedback. Please try again.');
    }
  };

  return (
    <Layout hasFooter>
      <SeoHead
        title="WAPI Client Feedback Survey"
        description="Share your feedback on WAPI services, operations, logistics, and support."
      />
      <div className={`page-component ${styles['survey-page']}`}>
        {isSubmitting && <Loader />}
        <Header pageTitle="Client Feedback Survey" toRight />

        <div className={styles['survey-container']}>
          {isSubmitted ? (
            <div className={`${styles['thank-you-card']} card`}>
              <div className={styles['thank-you-card__hero']}>
                <div className={styles['thank-you-card__pattern']} />
                <div className={styles['thank-you-card__glow-left']} />
                <div className={styles['thank-you-card__glow-right']} />
                <div className={styles['hero-card__snow']} aria-hidden="true">
                  {HERO_SNOWFLAKES.map((flake, idx) => (
                    <span
                      key={idx}
                      className={styles['snowflake']}
                      style={
                        {
                          left: flake.left,
                          width: `${flake.size}px`,
                          height: `${flake.size}px`,
                          animationDuration: `${flake.duration}s`,
                          animationDelay: `${flake.delay}s`,
                          '--snow-drift': `${flake.drift}px`,
                          '--snow-opacity': flake.opacity,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>

                <div className={styles['thank-you-card__hero-inner']}>
                  <div className={styles['hero-card__eyebrow']}>
                    <span className={styles['hero-card__dot']} />
                    RESPONSE RECORDED
                  </div>
                  <h2 className={styles['thank-you-card__title']}>Thank you for your feedback!</h2>
                </div>

                <svg
                  className={styles['thank-you-card__snowbank']}
                  viewBox="0 0 640 40"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    className={styles['thank-you-card__snowbank-back']}
                    d="M0,26 C70,12 145,16 220,24 C295,32 365,10 450,18 C525,25 580,10 640,19 L640,40 L0,40 Z"
                  />
                  <path
                    className={styles['thank-you-card__snowbank-mid']}
                    d="M0,31 C85,22 160,14 250,26 C330,36 415,18 505,24 C570,28 605,18 640,23 L640,40 L0,40 Z"
                  />
                  <path
                    className={styles['thank-you-card__snowbank-front']}
                    d="M0,33 C60,24 125,31 200,29 C280,27 340,19 425,27 C500,34 570,21 640,28 L640,40 L0,40 Z"
                  />
                </svg>
              </div>

              <div className={styles['thank-you-card__body']}>
                <div className={styles['thank-you-card__icon']}>
                  <Icon name="biggest-check" />
                </div>
                <p className={styles['thank-you-card__text']}>
                  Thank you for your feedback. It helps us understand your priorities and focus our
                  improvements where they matter most.
                </p>

                {q23 === 'Yes' && (
                  <div className={styles['thank-you-card__followup']}>
                    <div className={styles['thank-you-card__followup-icon']}>
                      <Icon name="support" />
                    </div>
                    <div>
                      <div className={styles['thank-you-card__followup-title']}>
                        Follow-up requested
                      </div>
                      <p className={styles['thank-you-card__followup-text']}>
                        Our team will reach out to discuss your feedback with you directly.
                      </p>
                    </div>
                  </div>
                )}

                {/*<div className={styles['thank-you-card__pills']}>*/}
                {/*  <span className={styles['thank-you-card__pill']}>*/}
                {/*    ✓ Reviewed by WAPI Operations &amp; Leadership*/}
                {/*  </span>*/}
                {/*  <span className={styles['thank-you-card__pill']}>*/}
                {/*    ★ Helps shape upcoming improvements*/}
                {/*  </span>*/}
                {/*</div>*/}

                <div className={styles['thank-you-card__actions']}>
                  <button
                    type="button"
                    className={styles['primary-btn']}
                    onClick={() => router.push(Routes.Dashboard)}
                  >
                    Back to Dashboard
                    <span className={styles['primary-btn__arrow']} aria-hidden="true">
                      →
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              {/* Hero Intro */}
              <div className={styles['hero-card']}>
                <div className={styles['hero-card__snow']} aria-hidden="true">
                  {HERO_SNOWFLAKES.map((flake, idx) => (
                    <span
                      key={idx}
                      className={styles['snowflake']}
                      style={
                        {
                          left: flake.left,
                          width: `${flake.size}px`,
                          height: `${flake.size}px`,
                          animationDuration: `${flake.duration}s`,
                          animationDelay: `${flake.delay}s`,
                          '--snow-drift': `${flake.drift}px`,
                          '--snow-opacity': flake.opacity,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>

                <div className={styles['hero-card__inner']}>
                  <div className={styles['hero-card__eyebrow']}>
                    <span className={styles['hero-card__dot']} />
                    WAPI CLIENT FEEDBACK SURVEY
                  </div>
                  <h1 className={styles['hero-card__title']}>WAPI Client Feedback Survey</h1>
                  <p className={styles['hero-card__subtitle']}>
                    We’d love to hear about your experience with WAPI over the past three months. Your
                    feedback will help us improve our operations, communication, and support.
                  </p>

                  {alreadySubmittedBefore && (
                    <div className={styles['info-banner']}>
                      You have already submitted a response to this survey. You can submit again below
                      if you’d like to share an update.
                    </div>
                  )}

                  <div className={styles['progress']}>
                    <div className={styles['progress__meta']}>
                      <span>
                        Progress: <strong>{answeredRequiredCount}</strong> of{' '}
                        <strong>{orderedRequiredKeys.length}</strong> required questions answered
                      </span>
                      <span className={styles['progress__pct']}>{progressPercent}%</span>
                    </div>
                    <div className={styles['progress__track']}>
                      <div
                        className={styles['progress__fill']}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <svg
                  className={styles['hero-card__snowbank']}
                  viewBox="0 0 920 36"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    className={styles['hero-card__snowbank-back']}
                    d="M0,24 C90,10 185,15 280,22 C375,30 475,8 590,17 C695,25 805,10 920,18 L920,36 L0,36 Z"
                  />
                  <path
                    className={styles['hero-card__snowbank-mid']}
                    d="M0,28 C110,19 215,13 335,24 C450,33 565,16 695,22 C790,26 860,17 920,21 L920,36 L0,36 Z"
                  />
                  <path
                    className={styles['hero-card__snowbank-front']}
                    d="M0,30 C80,22 175,28 285,26 C395,24 490,17 615,25 C725,32 825,19 920,26 L920,36 L0,36 Z"
                  />
                </svg>
              </div>

              {/* ── SECTION 1: Your Overall Experience ── */}
              <section className={`${styles['section-card']} card`}>
                <div className={styles['section-header']}>
                  <span className={styles['section-badge']}>Section 1</span>
                  <h2 className={styles['section-title']}>Your Overall Experience</h2>
                </div>

                <div className={styles['section-questions']}>
                  <SurveyQuestionCard
                    ref={(el) => {
                      questionRefs.current['q1'] = el;
                    }}
                    questionNumber={1}
                    label="Overall, how satisfied are you with WAPI?"
                    required
                    isAnswered={validationMap.q1}
                    error={hasAttemptedSubmit && !validationMap.q1 ? 'Please select an option.' : undefined}
                  >
                    <SurveyRatingScale
                      name="q1"
                      options={SATISFACTION_5_OPTIONS}
                      value={q1}
                      onChange={setQ1}
                    />
                  </SurveyQuestionCard>

                  <SurveyQuestionCard
                    ref={(el) => {
                      questionRefs.current['q2'] = el;
                    }}
                    questionNumber={2}
                    label="How easy is it to get things done when working with WAPI?"
                    required
                    isAnswered={validationMap.q2}
                    error={hasAttemptedSubmit && !validationMap.q2 ? 'Please select an option.' : undefined}
                  >
                    <SurveyRatingScale
                      name="q2"
                      options={EASE_5_OPTIONS}
                      value={q2}
                      onChange={setQ2}
                    />
                  </SurveyQuestionCard>
                </div>
              </section>

              {/* ── SECTION 2: Customer Operations ── */}
              <section className={`${styles['section-card']} card`}>
                <div className={styles['section-header']}>
                  <span className={styles['section-badge']}>Section 2</span>
                  <h2 className={styles['section-title']}>Customer Operations</h2>
                  <p className={styles['section-desc']}>
                    Please rate your experience with the Customer Operations team, which supports
                    your day-to-day operational requests.
                  </p>
                </div>

                <div className={styles['section-questions']}>
                  <SurveyQuestionCard
                    ref={(el) => {
                      questionRefs.current['q3'] = el;
                    }}
                    questionNumber={3}
                    label="How satisfied are you with the following aspects of Customer Operations?"
                    required
                    isAnswered={validationMap.q3}
                    error={
                      hasAttemptedSubmit && !validationMap.q3
                        ? 'Please rate each item below.'
                        : undefined
                    }
                  >
                    <SurveyMatrixRating
                      rows={Q3_CUSTOMER_OPS_ROWS}
                      columns={MATRIX_SCALE_COLUMNS}
                      values={q3}
                      showRowErrors={hasAttemptedSubmit && !validationMap.q3}
                      onChange={(key, val) => setQ3((prev) => ({ ...prev, [key]: val }))}
                    />
                  </SurveyQuestionCard>

                  <SurveyQuestionCard
                    ref={(el) => {
                      questionRefs.current['q4'] = el;
                    }}
                    questionNumber={4}
                    label="When an issue remains unresolved, how clear are the next steps?"
                    required
                    isAnswered={validationMap.q4}
                    error={hasAttemptedSubmit && !validationMap.q4 ? 'Please select an option.' : undefined}
                  >
                    <SurveyRatingScale
                      name="q4"
                      options={Q4_CLARITY_OPTIONS}
                      value={q4}
                      onChange={setQ4}
                    />
                  </SurveyQuestionCard>

                  <SurveyQuestionCard
                    ref={(el) => {
                      questionRefs.current['q5'] = el;
                    }}
                    questionNumber={5}
                    label="How often do you receive progress updates without having to ask?"
                    required
                    isAnswered={validationMap.q5}
                    error={hasAttemptedSubmit && !validationMap.q5 ? 'Please select an option.' : undefined}
                  >
                    <SurveyChoiceCards
                      name="q5"
                      options={Q5_FREQUENCY_OPTIONS.map((o) => ({
                        value: o.value,
                        label: o.value === 'N/A' ? `N/A — ${o.label}` : o.label,
                      }))}
                      value={q5}
                      onChange={setQ5}
                      columns={2}
                    />
                  </SurveyQuestionCard>

                  <SurveyQuestionCard
                    ref={(el) => {
                      questionRefs.current['q6'] = el;
                    }}
                    questionNumber={6}
                    label="How often does WAPI inform you about operational problems affecting your business before you contact us about them?"
                    required
                    isAnswered={validationMap.q6}
                    error={hasAttemptedSubmit && !validationMap.q6 ? 'Please select an option.' : undefined}
                  >
                    <SurveyChoiceCards
                      name="q6"
                      options={Q6_FREQUENCY_OPTIONS.map((o) => ({
                        value: o.value,
                        label: o.value === 'N/A' ? `N/A — ${o.label}` : o.label,
                      }))}
                      value={q6}
                      onChange={setQ6}
                      columns={2}
                    />
                  </SurveyQuestionCard>

                  <SurveyQuestionCard
                    questionNumber={7}
                    label="What could Customer Operations do better?"
                    optional
                    isAnswered={q7.trim().length > 0}
                  >
                    <TextArea
                      name="q7_customer_ops_improvements"
                      label=""
                      rows={4}
                      value={q7}
                      placeholder="Share your thoughts or suggestions..."
                      onChange={(val: string) => setQ7(val)}
                    />
                  </SurveyQuestionCard>
                </div>
              </section>

              {/* ── SECTION 3: Warehouse Operations ── */}
              <section className={`${styles['section-card']} card`}>
                <div className={styles['section-header']}>
                  <span className={styles['section-badge']}>Section 3</span>
                  <h2 className={styles['section-title']}>Warehouse Operations</h2>
                </div>

                <div className={styles['section-questions']}>
                  <SurveyQuestionCard
                    ref={(el) => {
                      questionRefs.current['q8'] = el;
                    }}
                    questionNumber={8}
                    label="Which warehouses do you experience problems with most often?"
                    hint="Select all that apply. If you select “I haven’t experienced any warehouse-related problems,” do not select any warehouses."
                    required
                    isAnswered={validationMap.q8}
                    error={
                      hasAttemptedSubmit && !validationMap.q8
                        ? `Please select at least one warehouse or choose “${Q8_NO_PROBLEMS_LABEL}”.`
                        : undefined
                    }
                  >
                    {isLoadingWarehouses ? (
                      <div className={styles['loading-inline']}>Loading warehouses...</div>
                    ) : (
                      <SurveyCheckboxGroup
                        namePrefix="q8_warehouse"
                        options={warehouses}
                        selectedValues={q8Warehouses}
                        onChangeSelected={setQ8Warehouses}
                        layout="grid"
                        exclusiveOption={{
                          label: Q8_NO_PROBLEMS_LABEL,
                          checked: q8NoProblems,
                          onChange: (checked) => {
                            setQ8NoProblems(checked);
                            if (checked) setQ9('');
                          },
                        }}
                      />
                    )}
                  </SurveyQuestionCard>

                  {showQ9 ? (
                    <SurveyQuestionCard
                      questionNumber={9}
                      label="What problems do you experience at these warehouses?"
                      hint="Please specify the warehouse and describe the issues for each one. If you haven’t experienced any problems, skip this question."
                      optional
                      isAnswered={q9.trim().length > 0}
                    >
                      <TextArea
                        name="q9_warehouse_problems_details"
                        label=""
                        rows={4}
                        value={q9}
                        placeholder="Specify the warehouse(s) and describe the issues experienced..."
                        onChange={(val: string) => setQ9(val)}
                      />
                    </SurveyQuestionCard>
                  ) : (
                    <div className={styles['skip-notice']}>
                      Question 9 skipped — no warehouse-related problems reported.
                    </div>
                  )}
                </div>
              </section>

              {/* ── SECTION 4: IT Support ── */}
              <section className={`${styles['section-card']} card`}>
                <div className={styles['section-header']}>
                  <span className={styles['section-badge']}>Section 4</span>
                  <h2 className={styles['section-title']}>IT Support</h2>
                  <p className={styles['section-desc']}>
                    IT Support covers technical issues involving the WAPI platform, integrations,
                    and system functionality. Please rate the support you received, even if your
                    request was submitted through your usual WAPI contact.
                  </p>
                </div>

                <div className={styles['section-questions']}>
                  <SurveyQuestionCard
                    ref={(el) => {
                      questionRefs.current['q10'] = el;
                    }}
                    questionNumber={10}
                    label="Have you needed IT Support in the past three months?"
                    required
                    isAnswered={validationMap.q10}
                    error={hasAttemptedSubmit && !validationMap.q10 ? 'Please select an option.' : undefined}
                  >
                    <SurveyChoiceCards<'Yes' | 'No' | 'Not sure'>
                      name="q10"
                      options={[
                        { value: 'Yes', label: 'Yes' },
                        { value: 'No', label: 'No', hint: 'Skip to Section 5: Customer Success' },
                        {
                          value: 'Not sure',
                          label: 'Not sure',
                          hint: 'Skip to Section 5: Customer Success',
                        },
                      ]}
                      value={q10}
                      onChange={setQ10}
                      columns={3}
                    />
                  </SurveyQuestionCard>

                  {showItDetails ? (
                    <>
                      <SurveyQuestionCard
                        ref={(el) => {
                          questionRefs.current['q11'] = el;
                        }}
                        questionNumber={11}
                        label="How satisfied are you with the following aspects of IT Support?"
                        required
                        isAnswered={validationMap.q11}
                        error={
                          hasAttemptedSubmit && !validationMap.q11
                            ? 'Please rate each item below.'
                            : undefined
                        }
                      >
                        <SurveyMatrixRating
                          rows={Q11_IT_SUPPORT_ROWS}
                          columns={MATRIX_SCALE_COLUMNS}
                          values={q11}
                          showRowErrors={hasAttemptedSubmit && !validationMap.q11}
                          onChange={(key, val) => setQ11((prev) => ({ ...prev, [key]: val }))}
                        />
                      </SurveyQuestionCard>

                      <SurveyQuestionCard
                        questionNumber={12}
                        label="What technical issue or platform limitation currently causes the most difficulty for your business?"
                        optional
                        isAnswered={q12.trim().length > 0}
                      >
                        <TextArea
                          name="q12_technical_difficulties"
                          label=""
                          rows={4}
                          value={q12}
                          placeholder="Describe any technical issue or platform limitation..."
                          onChange={(val: string) => setQ12(val)}
                        />
                      </SurveyQuestionCard>
                    </>
                  ) : q10 ? (
                    <div className={styles['skip-notice']}>
                      Questions 11–12 skipped — continue to Section 5: Customer Success.
                    </div>
                  ) : null}
                </div>
              </section>

              {/* ── SECTION 5: Customer Success ── */}
              <section className={`${styles['section-card']} card`}>
                <div className={styles['section-header']}>
                  <span className={styles['section-badge']}>Section 5</span>
                  <h2 className={styles['section-title']}>Customer Success</h2>
                  <p className={styles['section-desc']}>
                    Customer Success supports your longer-term business needs, helps identify
                    improvements, and explores opportunities to develop your partnership with WAPI.
                  </p>
                </div>

                <div className={styles['section-questions']}>
                  <SurveyQuestionCard
                    ref={(el) => {
                      questionRefs.current['q13'] = el;
                    }}
                    questionNumber={13}
                    label="Have you interacted with the Customer Success team in the past three months?"
                    required
                    isAnswered={validationMap.q13}
                    error={hasAttemptedSubmit && !validationMap.q13 ? 'Please select an option.' : undefined}
                  >
                    <SurveyChoiceCards<'Yes' | 'No' | 'Not sure'>
                      name="q13"
                      options={[
                        { value: 'Yes', label: 'Yes' },
                        { value: 'No', label: 'No', hint: 'Skip to Section 6: Freight Logistics' },
                        {
                          value: 'Not sure',
                          label: 'Not sure',
                          hint: 'Skip to Section 6: Freight Logistics',
                        },
                      ]}
                      value={q13}
                      onChange={setQ13}
                      columns={3}
                    />
                  </SurveyQuestionCard>

                  {showCsDetails ? (
                    <>
                      <SurveyQuestionCard
                        ref={(el) => {
                          questionRefs.current['q14'] = el;
                        }}
                        questionNumber={14}
                        label="How satisfied are you with the following aspects of Customer Success?"
                        required
                        isAnswered={validationMap.q14}
                        error={
                          hasAttemptedSubmit && !validationMap.q14
                            ? 'Please rate each item below.'
                            : undefined
                        }
                      >
                        <SurveyMatrixRating
                          rows={Q14_CUSTOMER_SUCCESS_ROWS}
                          columns={MATRIX_SCALE_COLUMNS}
                          values={q14}
                          showRowErrors={hasAttemptedSubmit && !validationMap.q14}
                          onChange={(key, val) => setQ14((prev) => ({ ...prev, [key]: val }))}
                        />
                      </SurveyQuestionCard>

                      <SurveyQuestionCard
                        ref={(el) => {
                          questionRefs.current['q15'] = el;
                        }}
                        questionNumber={15}
                        label="What would you like more help with from Customer Success?"
                        hint="Select all that apply. If you select “I do not need additional support at the moment,” do not select other options."
                        required
                        isAnswered={validationMap.q15}
                        error={
                          hasAttemptedSubmit && !validationMap.q15
                            ? validationMap.q15OtherMissing
                              ? 'Please specify your answer for "Other".'
                              : 'Please select at least one option.'
                            : undefined
                        }
                      >
                        <SurveyCheckboxGroup
                          namePrefix="q15_cs_help"
                          options={Q15_CUSTOMER_SUCCESS_HELP_OPTIONS}
                          selectedValues={q15Selected}
                          onChangeSelected={setQ15Selected}
                          exclusiveOption={{
                            label: Q15_NO_SUPPORT_NEEDED_OPTION,
                            checked: q15NoSupport,
                            onChange: setQ15NoSupport,
                          }}
                          otherOption={{
                            label: 'Other',
                            placeholder: 'Please specify...',
                            checked: q15HasOther,
                            textValue: q15OtherText,
                            errorMessage:
                              hasAttemptedSubmit && validationMap.q15OtherMissing
                                ? 'Please specify your answer for "Other".'
                                : undefined,
                            onToggle: (checked) => {
                              setQ15HasOther(checked);
                              if (!checked) setQ15OtherText('');
                            },
                            onChangeText: setQ15OtherText,
                          }}
                        />
                      </SurveyQuestionCard>
                    </>
                  ) : q13 ? (
                    <div className={styles['skip-notice']}>
                      Questions 14–15 skipped — continue to Section 6: Freight Logistics.
                    </div>
                  ) : null}
                </div>
              </section>

              {/* ── SECTION 6: Freight Logistics ── */}
              <section className={`${styles['section-card']} card`}>
                <div className={styles['section-header']}>
                  <span className={styles['section-badge']}>Section 6</span>
                  <h2 className={styles['section-title']}>Freight Logistics</h2>
                </div>

                <div className={styles['section-questions']}>
                  <SurveyQuestionCard
                    ref={(el) => {
                      questionRefs.current['q16'] = el;
                    }}
                    questionNumber={16}
                    label="Do you use WAPI’s freight logistics services?"
                    required
                    isAnswered={validationMap.q16}
                    error={hasAttemptedSubmit && !validationMap.q16 ? 'Please select an option.' : undefined}
                  >
                    <SurveyChoiceCards<'Yes' | 'No' | 'Not sure'>
                      name="q16"
                      options={[
                        { value: 'Yes', label: 'Yes', hint: 'Continue to Question 17' },
                        { value: 'No', label: 'No', hint: 'Skip to Section 7: Courier Logistics' },
                        {
                          value: 'Not sure',
                          label: 'Not sure',
                          hint: 'Skip to Section 7: Courier Logistics',
                        },
                      ]}
                      value={q16}
                      onChange={setQ16}
                      columns={3}
                    />
                  </SurveyQuestionCard>

                  {showFreightDetails ? (
                    <SurveyQuestionCard
                      ref={(el) => {
                        questionRefs.current['q17'] = el;
                      }}
                      questionNumber={17}
                      label="How satisfied are you with Freight Logistics?"
                      required
                      isAnswered={validationMap.q17}
                      error={
                        hasAttemptedSubmit && !validationMap.q17
                          ? 'Please rate each item below.'
                          : undefined
                      }
                    >
                      <SurveyMatrixRating
                        rows={Q17_FREIGHT_LOGISTICS_ROWS}
                        columns={MATRIX_SCALE_COLUMNS}
                        values={q17}
                        showRowErrors={hasAttemptedSubmit && !validationMap.q17}
                        onChange={(key, val) => setQ17((prev) => ({ ...prev, [key]: val }))}
                      />
                    </SurveyQuestionCard>
                  ) : q16 ? (
                    <div className={styles['skip-notice']}>
                      Question 17 skipped — continue to Section 7: Courier Logistics.
                    </div>
                  ) : null}
                </div>
              </section>

              {/* ── SECTION 7: Courier Logistics ── */}
              <section className={`${styles['section-card']} card`}>
                <div className={styles['section-header']}>
                  <span className={styles['section-badge']}>Section 7</span>
                  <h2 className={styles['section-title']}>Courier Logistics</h2>
                </div>

                <div className={styles['section-questions']}>
                  <SurveyQuestionCard
                    ref={(el) => {
                      questionRefs.current['q18'] = el;
                    }}
                    questionNumber={18}
                    label="Do you use WAPI’s courier delivery services?"
                    required
                    isAnswered={validationMap.q18}
                    error={hasAttemptedSubmit && !validationMap.q18 ? 'Please select an option.' : undefined}
                  >
                    <SurveyChoiceCards<'Yes' | 'No' | 'Not sure'>
                      name="q18"
                      options={[
                        { value: 'Yes', label: 'Yes', hint: 'Continue to Question 19' },
                        { value: 'No', label: 'No', hint: 'Skip to the next section' },
                        { value: 'Not sure', label: 'Not sure', hint: 'Skip to the next section' },
                      ]}
                      value={q18}
                      onChange={setQ18}
                      columns={3}
                    />
                  </SurveyQuestionCard>

                  {showCourierDetails ? (
                    <>
                      <SurveyQuestionCard
                        ref={(el) => {
                          questionRefs.current['q19'] = el;
                        }}
                        questionNumber={19}
                        label="How satisfied are you with WAPI’s courier delivery services?"
                        required
                        isAnswered={validationMap.q19}
                        error={
                          hasAttemptedSubmit && !validationMap.q19
                            ? 'Please select an option.'
                            : undefined
                        }
                      >
                        <SurveyRatingScale
                          name="q19"
                          options={Q19_COURIER_SATISFACTION_OPTIONS}
                          value={q19}
                          onChange={setQ19}
                        />
                      </SurveyQuestionCard>

                      <SurveyQuestionCard
                        questionNumber={20}
                        label="How satisfied are you with the courier delivery providers you use?"
                        hint="Please specify which courier delivery providers you use and explain the reasons for your satisfaction or dissatisfaction with each one."
                        optional
                        isAnswered={q20.trim().length > 0}
                      >
                        <TextArea
                          name="q20_courier_providers_feedback"
                          label=""
                          rows={4}
                          value={q20}
                          placeholder="List your courier delivery providers and share your experience with each..."
                          onChange={(val: string) => setQ20(val)}
                        />
                      </SurveyQuestionCard>
                    </>
                  ) : q18 ? (
                    <div className={styles['skip-notice']}>
                      Questions 19–20 skipped — continue to Section 8: Your Priorities.
                    </div>
                  ) : null}
                </div>
              </section>

              {/* ── SECTION 8: Your Priorities ── */}
              <section className={`${styles['section-card']} card`}>
                <div className={styles['section-header']}>
                  <span className={styles['section-badge']}>Section 8</span>
                  <h2 className={styles['section-title']}>Your Priorities</h2>
                </div>

                <div className={styles['section-questions']}>
                  <SurveyQuestionCard
                    ref={(el) => {
                      questionRefs.current['q21'] = el;
                    }}
                    questionNumber={21}
                    label="Which areas should WAPI prioritise improving?"
                    hint="Select up to three."
                    required
                    isAnswered={validationMap.q21}
                    error={
                      hasAttemptedSubmit && !validationMap.q21
                        ? validationMap.q21OtherMissing
                          ? 'Please specify your answer for "Other".'
                          : `Please select between 1 and ${Q21_MAX_SELECTIONS} areas.`
                        : undefined
                    }
                    headerRight={
                      <span
                        className={`${styles['selection-counter']} ${
                          q21Count >= Q21_MAX_SELECTIONS ? styles['selection-counter--full'] : ''
                        }`}
                      >
                        {q21Count} / {Q21_MAX_SELECTIONS} selected
                      </span>
                    }
                  >
                    <SurveyCheckboxGroup
                      namePrefix="q21_priority"
                      options={Q21_PRIORITY_AREAS_OPTIONS}
                      selectedValues={q21Selected}
                      onChangeSelected={setQ21Selected}
                      maxSelections={Q21_MAX_SELECTIONS}
                      otherOption={{
                        label: 'Other',
                        placeholder: 'Please specify...',
                        checked: q21HasOther,
                        textValue: q21OtherText,
                        errorMessage:
                          hasAttemptedSubmit && validationMap.q21OtherMissing
                            ? 'Please specify your answer for "Other".'
                            : undefined,
                        onToggle: (checked) => {
                          setQ21HasOther(checked);
                          if (!checked) setQ21OtherText('');
                        },
                        onChangeText: setQ21OtherText,
                      }}
                    />
                  </SurveyQuestionCard>

                  <SurveyQuestionCard
                    questionNumber={22}
                    label="What is working well that you would like us to keep doing?"
                    optional
                    isAnswered={q22.trim().length > 0}
                  >
                    <TextArea
                      name="q22_working_well"
                      label=""
                      rows={4}
                      value={q22}
                      placeholder="Tell us what you appreciate about working with WAPI..."
                      onChange={(val: string) => setQ22(val)}
                    />
                  </SurveyQuestionCard>

                  <SurveyQuestionCard
                    ref={(el) => {
                      questionRefs.current['q23'] = el;
                    }}
                    questionNumber={23}
                    label="Would you like us to contact you to discuss your feedback?"
                    required
                    isAnswered={validationMap.q23}
                    error={
                      hasAttemptedSubmit && !validationMap.q23
                        ? 'Please select Yes or No.'
                        : undefined
                    }
                  >
                    <SurveyChoiceCards<'Yes' | 'No'>
                      name="q23"
                      options={[
                        { value: 'Yes', label: 'Yes' },
                        { value: 'No', label: 'No' },
                      ]}
                      value={q23}
                      onChange={setQ23}
                      columns={2}
                    />
                  </SurveyQuestionCard>
                </div>
              </section>

              {/* Submit Footer */}
              <div className={`${styles['submit-bar']} card`}>
                <div className={styles['submit-bar__note']}>
                  {submitError ? (
                    <span className={styles['submit-bar__error']}>{submitError}</span>
                  ) : (
                    <span>
                      Thank you for taking the time to help us improve WAPI’s services and support.
                    </span>
                  )}
                </div>
                <button
                  type="submit"
                  className={styles['primary-btn']}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ClientFeedbackPage;
