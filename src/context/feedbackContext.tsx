import React, { createContext, useContext, useState, useCallback, useEffect, PropsWithChildren } from 'react';
import Cookie from 'js-cookie';
import useAuth from '@/context/authContext';
import { UserStatusType } from '@/types/leads';
import { checkHasUserSubmittedClientFeedback } from '@/services/feedback';

const SESSION_DISMISSED_KEY = 'wapi_client_feedback_popup_dismissed';

interface FeedbackContextType {
  isOpen: boolean;
  openFeedback: () => void;
  closeFeedback: () => void;
  isPopupDismissed: boolean;
  dismissPopup: () => void;
  isWidgetDismissed: boolean;
  dismissWidget: () => void;
  /** `null` while status is still being checked or user is not eligible; `true` once submitted; `false` if not yet submitted */
  hasSubmittedClientFeedback: boolean | null;
  markClientFeedbackSubmitted: () => void;
}

const FeedbackContext = createContext<FeedbackContextType>({
  isOpen: false,
  openFeedback: () => {},
  closeFeedback: () => {},
  isPopupDismissed: false,
  dismissPopup: () => {},
  isWidgetDismissed: false,
  dismissWidget: () => {},
  hasSubmittedClientFeedback: null,
  markClientFeedbackSubmitted: () => {},
});

const cleanValue = (val?: string | null) => (val ? val.replace(/"/g, '').trim() : '');

export const FeedbackProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPopupDismissed, setIsPopupDismissed] = useState(false);
  const [isWidgetDismissed, setIsWidgetDismissed] = useState(false);
  const [hasSubmittedClientFeedback, setHasSubmittedClientFeedback] = useState<boolean | null>(null);

  const { token, ui, superUser, userStatus, userEmail, userInfo, userName } = useAuth();

  const userLoginValue =
    cleanValue(userEmail) ||
    cleanValue(Cookie.get('userEmail')) ||
    cleanValue(typeof window !== 'undefined' ? localStorage.getItem('userEmail') : '') ||
    cleanValue(userInfo?.userLogin) ||
    cleanValue(userName) ||
    cleanValue(Cookie.get('userName')) ||
    '';

  const isSwitchedSuperUser = Boolean(superUser && (ui || Cookie.get('ui')));
  const isEligibleUser =
    userStatus === UserStatusType.user && (!superUser || isSwitchedSuperUser);

  // Reset session dismissal states whenever the user logs in, switches session token, or switches user
  useEffect(() => {
    setIsPopupDismissed(false);
    setIsWidgetDismissed(false);
  }, [token, ui]);

  // Check once per user/session whether the client feedback survey was already submitted
  useEffect(() => {
    let isMounted = true;

    if (!isEligibleUser || !userLoginValue) {
      setHasSubmittedClientFeedback(null);
      return;
    }

    setHasSubmittedClientFeedback(null);

    const checkSubmission = async () => {
      const submitted = await checkHasUserSubmittedClientFeedback(userLoginValue);
      if (!isMounted) return;
      setHasSubmittedClientFeedback(submitted);
      if (submitted && typeof window !== 'undefined') {
        sessionStorage.setItem(SESSION_DISMISSED_KEY, 'true');
      }
    };

    checkSubmission();

    return () => {
      isMounted = false;
    };
  }, [isEligibleUser, userLoginValue, token, ui]);

  const openFeedback = useCallback(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('wapi_show_feedback_popup_after_login');
    }
    setIsPopupDismissed(true);
    setIsOpen(true);
  }, []);

  const closeFeedback = useCallback(() => {
    setIsOpen(false);
  }, []);

  const dismissPopup = useCallback(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('wapi_show_feedback_popup_after_login');
    }
    setIsPopupDismissed(true);
  }, []);

  const dismissWidget = useCallback(() => {
    setIsWidgetDismissed(true);
  }, []);

  const markClientFeedbackSubmitted = useCallback(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(SESSION_DISMISSED_KEY, 'true');
      sessionStorage.removeItem('wapi_show_feedback_popup_after_login');
    }
    setHasSubmittedClientFeedback(true);
    setIsPopupDismissed(true);
    setIsWidgetDismissed(true);
  }, []);

  return (
    <FeedbackContext.Provider
      value={{
        isOpen,
        openFeedback,
        closeFeedback,
        isPopupDismissed,
        dismissPopup,
        isWidgetDismissed,
        dismissWidget,
        hasSubmittedClientFeedback,
        markClientFeedbackSubmitted,
      }}
    >
      {children}
    </FeedbackContext.Provider>
  );
};

export const useFeedback = () => useContext(FeedbackContext);
export default FeedbackContext;
