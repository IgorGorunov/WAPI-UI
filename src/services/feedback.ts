export interface FeedbackResponses {
  frequent_sections?: string[];
  frequent_sections_other?: string;
  workflow_slowdowns?: string[];
  missing_features_details?: string;
  workflow_slowdowns_other?: string;
  dashboard_info?: string[];
  dashboard_info_other?: string;
  priority_improvements?: string[];
  priority_improvements_other?: string;
  ui_satisfaction?: number;
  usage_frequency?: string;
  additional_comments?: string;
  [key: string]: any;
}

export interface FeedbackUserMetadata {
  userLogin?: string;
  userName?: string;
  client?: string;
  token?: string;
  userUuid?: string | null;
}

export interface SubmitFeedbackResult {
  success: boolean;
  error?: string;
}

const CURRENT_FEEDBACK_STORAGE_KEY = 'wapi_ui_feedback_v2';
const LEGACY_FEEDBACK_STORAGE_KEYS = [
  'wapi_ui_feedback_clients_v1',
  'wapi_ui_feedback_submitted_v1',
];

export const markFeedbackSubmittedLocally = (userLogin?: string) => {
  if (typeof window === 'undefined') return;
  try {
    if (userLogin && userLogin !== 'anonymous') {
      localStorage.setItem(`${CURRENT_FEEDBACK_STORAGE_KEY}_${userLogin}`, 'true');
    }
  } catch (e) {
    // Ignore storage errors
  }
};

export const checkHasUserSubmittedFeedback = async (userLogin?: string): Promise<boolean> => {
  if (typeof window === 'undefined') return false;

  if (!userLogin || userLogin === 'anonymous') {
    return false;
  }

  try {
    if (localStorage.getItem(`${CURRENT_FEEDBACK_STORAGE_KEY}_${userLogin}`) === 'true') {
      return true;
    }
    for (const legacyKey of LEGACY_FEEDBACK_STORAGE_KEYS) {
      if (localStorage.getItem(`${legacyKey}_${userLogin}`) === 'true') {
        return true;
      }
    }
  } catch (e) {
    // Ignore localStorage read errors
  }

  try {
    const res = await fetch(`/api/feedback?userLogin=${encodeURIComponent(userLogin)}`, {
      method: 'GET',
    });

    if (!res.ok) return false;

    const data = await res.json();
    if (data?.submitted) {
      markFeedbackSubmittedLocally(userLogin);
      return true;
    }
  } catch (e) {
    // Ignore query errors
  }

  return false;
};

export const submitFeedback = async (
  responses: FeedbackResponses,
  userMetadata?: FeedbackUserMetadata
): Promise<SubmitFeedbackResult> => {
  const userLogin = userMetadata?.userLogin || 'anonymous';

  try {
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        responses,
        userMetadata,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data?.success) {
      return {
        success: false,
        error: data?.error || 'Failed to submit feedback. Please try again.',
      };
    }

    markFeedbackSubmittedLocally(userLogin);
    return { success: true };
  } catch (err: any) {
    console.error('Unexpected error submitting feedback:', err);
    return {
      success: false,
      error: err?.message || 'Unexpected network error occurred',
    };
  }
};

// ── WAPI Client Feedback Survey (services & support) ────────────────────────

export const CLIENT_FEEDBACK_SURVEY_CODE = 'client_feedback_quarter_4_2026';
const CLIENT_FEEDBACK_STORAGE_KEY = 'wapi_client_feedback_quarter_4_2026';

export type SurveyRatingWithNA = 1 | 2 | 3 | 4 | 5 | 'N/A';

export interface ClientFeedbackResponses {
  // Section 1: Your Overall Experience
  q1_overall_satisfaction: number;
  q2_ease_of_working: number;

  // Section 2: Customer Operations
  q3_customer_ops_ratings: {
    initial_response_speed: SurveyRatingWithNA;
    resolution_time: SurveyRatingWithNA;
    answers_clarity: SurveyRatingWithNA;
    request_understanding: SurveyRatingWithNA;
    resolution_effectiveness: SurveyRatingWithNA;
  };
  q4_unresolved_next_steps_clarity: SurveyRatingWithNA;
  q5_proactive_progress_updates: string;
  q6_proactive_problem_alerts: string;
  q7_customer_ops_improvements?: string;

  // Section 3: Warehouse Operations
  q8_problem_warehouses: string[];
  q8_no_warehouse_problems: boolean;
  q9_warehouse_problems_details?: string;

  // Section 4: IT Support
  q10_needed_it_support: 'Yes' | 'No' | 'Not sure';
  q11_it_support_ratings?: {
    acknowledgement_speed: SurveyRatingWithNA;
    resolution_time: SurveyRatingWithNA;
    explanations_clarity: SurveyRatingWithNA;
    investigation_updates: SurveyRatingWithNA;
    solution_effectiveness: SurveyRatingWithNA;
  };
  q12_technical_difficulties?: string;

  // Section 5: Customer Success
  q13_interacted_customer_success: 'Yes' | 'No' | 'Not sure';
  q14_customer_success_ratings?: {
    response_speed: SurveyRatingWithNA;
    business_goals_understanding: SurveyRatingWithNA;
    recommendations_relevance: SurveyRatingWithNA;
    proactive_initiative: SurveyRatingWithNA;
    agreed_actions_follow_through: SurveyRatingWithNA;
  };
  q15_customer_success_help_areas?: string[];
  q15_customer_success_help_other?: string;

  // Section 6: Freight Logistics
  q16_uses_freight_logistics: 'Yes' | 'No' | 'Not sure';
  q17_freight_logistics_ratings?: {
    timeliness: SurveyRatingWithNA;
    estimated_delivery_reliability: SurveyRatingWithNA;
    tracking_accuracy: SurveyRatingWithNA;
    delay_communication: SurveyRatingWithNA;
    problem_handling: SurveyRatingWithNA;
    overall_reliability: SurveyRatingWithNA;
  };

  // Section 7: Courier Logistics
  q18_uses_courier_logistics: 'Yes' | 'No' | 'Not sure';
  q19_courier_satisfaction?: SurveyRatingWithNA;
  q20_courier_providers_feedback?: string;

  // Section 8: Your Priorities
  q21_priority_areas: string[];
  q21_priority_areas_other?: string;
  q22_working_well?: string;
  q23_contact_requested: 'Yes' | 'No';
}

export const markClientFeedbackSubmittedLocally = (userLogin?: string) => {
  if (typeof window === 'undefined') return;
  try {
    if (userLogin && userLogin !== 'anonymous') {
      localStorage.setItem(`${CLIENT_FEEDBACK_STORAGE_KEY}_${userLogin}`, 'true');
    }
  } catch {
    // Ignore storage errors
  }
};

export const checkHasUserSubmittedClientFeedback = async (userLogin?: string): Promise<boolean> => {
  if (typeof window === 'undefined') return false;

  if (!userLogin || userLogin === 'anonymous') {
    return false;
  }

  try {
    if (localStorage.getItem(`${CLIENT_FEEDBACK_STORAGE_KEY}_${userLogin}`) === 'true') {
      return true;
    }
  } catch {
    // Ignore localStorage read errors
  }

  try {
    const res = await fetch(
      `/api/feedback?userLogin=${encodeURIComponent(userLogin)}&surveyCode=${encodeURIComponent(CLIENT_FEEDBACK_SURVEY_CODE)}`,
      { method: 'GET' }
    );

    if (!res.ok) return false;

    const data = await res.json();
    if (data?.submitted) {
      markClientFeedbackSubmittedLocally(userLogin);
      return true;
    }
  } catch {
    // Ignore query errors
  }

  return false;
};

export const submitClientFeedback = async (
  responses: ClientFeedbackResponses,
  userMetadata?: FeedbackUserMetadata
): Promise<SubmitFeedbackResult> => {
  const userLogin = userMetadata?.userLogin || 'anonymous';

  try {
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        surveyCode: CLIENT_FEEDBACK_SURVEY_CODE,
        responses,
        userMetadata,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data?.success) {
      return {
        success: false,
        error: data?.error || 'Failed to submit feedback. Please try again.',
      };
    }

    markClientFeedbackSubmittedLocally(userLogin);
    return { success: true };
  } catch (err: any) {
    console.error('Unexpected error submitting client feedback:', err);
    return {
      success: false,
      error: err?.message || 'Unexpected network error occurred',
    };
  }
};
