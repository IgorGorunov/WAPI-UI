import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Cookie from 'js-cookie';
import styles from './styles.module.scss';
import { useFeedback } from '@/context/feedbackContext';
import useAuth from '@/context/authContext';
import { Routes } from '@/types/routes';
import Icon from '@/components/Icon';

/**
 * Set to `true` during testing to show the pop-up even if the user already submitted the survey.
 * Keep `false` in production so it permanently hides after submission.
 */
const SHOW_POPUP_EVEN_IF_SUBMITTED = false;

/**
 * Set to `true` to activate the WAPI Client Feedback Survey popup on the Dashboard.
 */
const IS_FEEDBACK_POPUP_ENABLED = true;

const SESSION_DISMISSED_KEY = 'wapi_client_feedback_popup_dismissed';

const SNOWFLAKES = [
  { left: '4%', size: 4, duration: 7.2, delay: -1.4, drift: 14, opacity: 0.72 },
  { left: '9%', size: 2.5, duration: 9.8, delay: -5.1, drift: -10, opacity: 0.48 },
  { left: '14%', size: 5, duration: 6.4, delay: -2.8, drift: 18, opacity: 0.82 },
  { left: '19%', size: 3, duration: 8.6, delay: -6.9, drift: -14, opacity: 0.58 },
  { left: '24%', size: 4.5, duration: 7.5, delay: -0.9, drift: 12, opacity: 0.75 },
  { left: '29%', size: 2.5, duration: 10.4, delay: -4.3, drift: -8, opacity: 0.45 },
  { left: '34%', size: 5.5, duration: 6.1, delay: -3.6, drift: 16, opacity: 0.85 },
  { left: '39%', size: 3, duration: 8.9, delay: -7.5, drift: -12, opacity: 0.55 },
  { left: '44%', size: 4, duration: 7.1, delay: -1.9, drift: 10, opacity: 0.7 },
  { left: '49%', size: 2.5, duration: 9.6, delay: -6.2, drift: -16, opacity: 0.48 },
  { left: '54%', size: 5, duration: 6.6, delay: -2.1, drift: 14, opacity: 0.8 },
  { left: '59%', size: 3.5, duration: 8.2, delay: -5.8, drift: -12, opacity: 0.62 },
  { left: '64%', size: 4.5, duration: 7.4, delay: -0.5, drift: 16, opacity: 0.76 },
  { left: '69%', size: 2.5, duration: 10.1, delay: -4.9, drift: -10, opacity: 0.45 },
  { left: '74%', size: 5.5, duration: 6.3, delay: -3.2, drift: 12, opacity: 0.84 },
  { left: '79%', size: 3, duration: 8.7, delay: -7.1, drift: -15, opacity: 0.56 },
  { left: '84%', size: 4, duration: 7.3, delay: -1.7, drift: 14, opacity: 0.72 },
  { left: '89%', size: 3, duration: 9.2, delay: -6.4, drift: -11, opacity: 0.52 },
  { left: '94%', size: 5, duration: 6.8, delay: -2.6, drift: 10, opacity: 0.78 },
  { left: '12%', size: 3, duration: 9.1, delay: -8.0, drift: 11, opacity: 0.5 },
  { left: '27%', size: 3.5, duration: 8.3, delay: -3.9, drift: -13, opacity: 0.6 },
  { left: '46%', size: 4, duration: 7.7, delay: -5.2, drift: 15, opacity: 0.68 },
  { left: '62%', size: 3, duration: 9.4, delay: -1.1, drift: -9, opacity: 0.52 },
  { left: '77%', size: 4.5, duration: 6.9, delay: -4.6, drift: 13, opacity: 0.74 },
  { left: '91%', size: 2.5, duration: 10.6, delay: -7.8, drift: -12, opacity: 0.44 },
];

const FeedbackPopup: React.FC = () => {
  const router = useRouter();
  const { isPopupDismissed, dismissPopup, hasSubmittedClientFeedback } = useFeedback();
  const { token, superUser, ui } = useAuth();

  const [shouldShow, setShouldShow] = useState(false);
  const [isAnimatedVisible, setIsAnimatedVisible] = useState(false);

  // Superusers should only see the popup if they switched to a client user.
  const isSwitchedSuperUser = Boolean(superUser && (ui || Cookie.get('ui')));
  const isEligibleUser = !superUser || isSwitchedSuperUser;

  useEffect(() => {
    let isMounted = true;
    let timer: NodeJS.Timeout;

    const isDismissedInSession =
      typeof window !== 'undefined' &&
      sessionStorage.getItem(SESSION_DISMISSED_KEY) === 'true';

    const blockedBySubmission =
      !SHOW_POPUP_EVEN_IF_SUBMITTED && hasSubmittedClientFeedback !== false;

    if (
      !IS_FEEDBACK_POPUP_ENABLED ||
      !isEligibleUser ||
      isPopupDismissed ||
      isDismissedInSession ||
      blockedBySubmission
    ) {
      setIsAnimatedVisible(false);
      setShouldShow(false);
      return;
    }

    setShouldShow(true);
    timer = setTimeout(() => {
      if (isMounted) {
        setIsAnimatedVisible(true);
      }
    }, 120);

    return () => {
      isMounted = false;
      if (timer) clearTimeout(timer);
    };
  }, [isEligibleUser, isPopupDismissed, hasSubmittedClientFeedback, token, ui]);

  const handleClose = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(SESSION_DISMISSED_KEY, 'true');
      sessionStorage.removeItem('wapi_show_feedback_popup_after_login');
    }
    setIsAnimatedVisible(false);
    setTimeout(() => {
      dismissPopup();
      setShouldShow(false);
    }, 300);
  };

  const handleOpenSurvey = async () => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(SESSION_DISMISSED_KEY, 'true');
      sessionStorage.removeItem('wapi_show_feedback_popup_after_login');
    }
    setIsAnimatedVisible(false);
    dismissPopup();
    setShouldShow(false);
    await router.push(Routes.Feedback);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && shouldShow && !isPopupDismissed) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shouldShow, isPopupDismissed]);

  if (!IS_FEEDBACK_POPUP_ENABLED || !isEligibleUser || !shouldShow || isPopupDismissed) {
    return null;
  }

  return (
    <div
      className={`${styles['popup-backdrop']} ${
        isAnimatedVisible ? styles['popup-backdrop--visible'] : ''
      }`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-feedback-popup-title"
    >
      <div
        className={`${styles['popup-card']} ${
          isAnimatedVisible ? styles['popup-card--visible'] : ''
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className={styles['close-btn']}
          onClick={handleClose}
          aria-label="Close pop-up"
          title="Close"
        >
          ✕
        </button>

        {/* Top Banner */}
        <div className={styles['hero']}>
          <div className={styles['hero__pattern']} />
          <div className={styles['hero__glow-left']} />
          <div className={styles['hero__glow-right']} />
          <div className={styles['hero__snow']} aria-hidden="true">
            {SNOWFLAKES.map((flake, idx) => (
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

          <div className={styles['hero__inner']}>
            {/*<div className={styles['hero__icon-badge']}>*/}
            {/*  <Icon name="questionnaire" />*/}
            {/*</div>*/}

            <span className={styles['eyebrow']}>
              <span className={styles['eyebrow__dot']} />
              WAPI CLIENT FEEDBACK SURVEY
            </span>

            <h2 id="client-feedback-popup-title" className={styles['hero__title']}>
              Tell Us How WAPI Can Serve Your Business Better
            </h2>

            <p className={styles['hero__subtitle']}>
              We’d love to hear about your experience with our operations, logistics, and support
              teams over the past three months.
            </p>
          </div>

          <svg
            className={styles['hero__snowbank']}
            viewBox="0 0 600 40"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              className={styles['hero__snowbank-back']}
              d="M0,26 C65,12 135,16 205,24 C275,32 340,10 420,18 C495,25 545,10 600,19 L600,40 L0,40 Z"
            />
            <path
              className={styles['hero__snowbank-mid']}
              d="M0,31 C80,22 150,14 235,26 C310,36 390,18 475,24 C535,28 570,18 600,23 L600,40 L0,40 Z"
            />
            <path
              className={styles['hero__snowbank-front']}
              d="M0,33 C55,24 115,31 185,29 C260,27 315,19 395,27 C465,34 535,21 600,28 L600,40 L0,40 Z"
            />
          </svg>
        </div>

        {/* Lower Content */}
        <div className={styles['body']}>
          <div className={styles['highlights']}>
            <div className={styles['highlight-card']}>
              <div className={styles['highlight-card__icon']}>
                <Icon name="support" />
              </div>
              <div>
                <h3 className={styles['highlight-card__title']}>Operations &amp; Support</h3>
                <p className={styles['highlight-card__text']}>
                  Rate Customer Operations, IT Support, and Customer Success communication.
                </p>
              </div>
            </div>

            <div className={styles['highlight-card']}>
              <div className={styles['highlight-card__icon']}>
                <Icon name="warehouse" />
              </div>
              <div>
                <h3 className={styles['highlight-card__title']}>Warehouses &amp; Logistics</h3>
                <p className={styles['highlight-card__text']}>
                  Share feedback on warehouses, freight forwarding, and courier delivery.
                </p>
              </div>
            </div>
          </div>

          <div className={styles['meta-strip']}>
            <span className={styles['meta-pill']}>Takes ~3–5 minutes</span>
            <span className={styles['meta-pill']}>Covers the past 3 months</span>
            <span className={styles['meta-pill']}>Shapes our next priorities</span>
          </div>

          <div className={styles['footer']}>
            <button type="button" className={styles['dismiss-btn']} onClick={handleClose}>
              Maybe later
            </button>

            <button type="button" className={styles['cta-btn']} onClick={handleOpenSurvey}>
              <span>Take the Survey</span>
              <span className={styles['cta-btn__arrow']}>→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedbackPopup;
