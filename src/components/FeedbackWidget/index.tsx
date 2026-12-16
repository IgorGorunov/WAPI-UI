import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Cookie from 'js-cookie';
import styles from './styles.module.scss';
import { useFeedback } from '@/context/feedbackContext';
import useAuth from '@/context/authContext';
import { UserStatusType } from '@/types/leads';
import { Routes } from '@/types/routes';

/**
 * Set to `true` to display the floating client feedback survey button.
 */
const IS_FEEDBACK_WIDGET_ENABLED = true;

const FeedbackWidget: React.FC = () => {
  const router = useRouter();
  const {
    dismissPopup,
    isWidgetDismissed,
    dismissWidget,
    hasSubmittedClientFeedback,
  } = useFeedback();
  const { userStatus, superUser, ui } = useAuth();
  const [hasBackToTop, setHasBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setHasBackToTop(window.scrollY > 300);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isSwitchedSuperUser = Boolean(superUser && (ui || Cookie.get('ui')));
  const isEligibleUser =
    userStatus === UserStatusType.user && (!superUser || isSwitchedSuperUser);
  const isOnFeedbackPage = router.pathname === Routes.Feedback;

  // Hide until submission status resolves as `false`, and permanently hide once submitted
  if (
    !IS_FEEDBACK_WIDGET_ENABLED ||
    !isEligibleUser ||
    isOnFeedbackPage ||
    isWidgetDismissed ||
    hasSubmittedClientFeedback !== false
  ) {
    return null;
  }

  const handleOpenSurvey = async () => {
    dismissPopup();
    await router.push(Routes.Feedback);
  };

  return (
    <div
      className={`${styles['floating-widget']} ${
        hasBackToTop ? styles['floating-widget--shifted'] : ''
      }`}
    >
      <button
        type="button"
        className={styles['pill-button']}
        onClick={handleOpenSurvey}
        title="Take the WAPI Client Feedback Survey"
      >
        <span className={styles['pill-button__dot']} aria-hidden="true" />
        {/*<span className={styles['pill-button__icon']}>*/}
        {/*  <Icon name="questionnaire" />*/}
        {/*</span>*/}
        <span className={styles['pill-button__text']}>Share Your Feedback</span>
        <span className={styles['pill-button__arrow']} aria-hidden="true">
          →
        </span>
      </button>

      <button
        type="button"
        className={styles['minimize-button']}
        onClick={dismissWidget}
        title="Hide feedback button for this session"
        aria-label="Hide feedback button"
      >
        ✕
      </button>
    </div>
  );
};

export default FeedbackWidget;
