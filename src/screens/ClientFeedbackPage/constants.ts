import { SurveyRatingWithNA } from '@/services/feedback';

export interface RatingOption<T = number | string> {
  value: T;
  shortLabel: string;
  label: string;
}

export interface MatrixRowConfig {
  key: string;
  label: string;
}

export const SATISFACTION_5_OPTIONS: RatingOption<number>[] = [
  { value: 1, shortLabel: '1', label: 'Very dissatisfied' },
  { value: 2, shortLabel: '2', label: 'Dissatisfied' },
  { value: 3, shortLabel: '3', label: 'Neither satisfied nor dissatisfied' },
  { value: 4, shortLabel: '4', label: 'Satisfied' },
  { value: 5, shortLabel: '5', label: 'Very satisfied' },
];

export const EASE_5_OPTIONS: RatingOption<number>[] = [
  { value: 1, shortLabel: '1', label: 'Very difficult' },
  { value: 2, shortLabel: '2', label: 'Difficult' },
  { value: 3, shortLabel: '3', label: 'Neither easy nor difficult' },
  { value: 4, shortLabel: '4', label: 'Easy' },
  { value: 5, shortLabel: '5', label: 'Very easy' },
];

export const MATRIX_SCALE_COLUMNS: { value: SurveyRatingWithNA; label: string; description: string }[] = [
  { value: 1, label: '1', description: 'Very dissatisfied' },
  { value: 2, label: '2', description: 'Dissatisfied' },
  { value: 3, label: '3', description: 'Neither satisfied nor dissatisfied' },
  { value: 4, label: '4', description: 'Satisfied' },
  { value: 5, label: '5', description: 'Very satisfied' },
  { value: 'N/A', label: 'N/A', description: 'Not enough experience to rate' },
];

export const Q3_CUSTOMER_OPS_ROWS: MatrixRowConfig[] = [
  { key: 'initial_response_speed', label: 'How quickly you receive an initial response.' },
  { key: 'resolution_time', label: 'How long it takes to resolve your requests.' },
  { key: 'answers_clarity', label: 'The clarity of the answers and instructions you receive.' },
  { key: 'request_understanding', label: 'How well the team understands your requests.' },
  { key: 'resolution_effectiveness', label: 'How effectively the team resolves your issues.' },
];

export const Q4_CLARITY_OPTIONS: RatingOption<SurveyRatingWithNA>[] = [
  { value: 1, shortLabel: '1', label: 'Not clear at all' },
  { value: 2, shortLabel: '2', label: 'Slightly clear' },
  { value: 3, shortLabel: '3', label: 'Moderately clear' },
  { value: 4, shortLabel: '4', label: 'Very clear' },
  { value: 5, shortLabel: '5', label: 'Completely clear' },
  { value: 'N/A', shortLabel: 'N/A', label: 'I have not experienced unresolved issues' },
];

export const Q5_FREQUENCY_OPTIONS: RatingOption<string>[] = [
  { value: 'Never', shortLabel: 'Never', label: 'Never' },
  { value: 'Rarely', shortLabel: 'Rarely', label: 'Rarely' },
  { value: 'Sometimes', shortLabel: 'Sometimes', label: 'Sometimes' },
  { value: 'Often', shortLabel: 'Often', label: 'Often' },
  { value: 'Always', shortLabel: 'Always', label: 'Always' },
  { value: 'N/A', shortLabel: 'N/A', label: 'I have not needed progress updates' },
];

export const Q6_FREQUENCY_OPTIONS: RatingOption<string>[] = [
  { value: 'Never', shortLabel: 'Never', label: 'Never' },
  { value: 'Rarely', shortLabel: 'Rarely', label: 'Rarely' },
  { value: 'Sometimes', shortLabel: 'Sometimes', label: 'Sometimes' },
  { value: 'Often', shortLabel: 'Often', label: 'Often' },
  { value: 'Always', shortLabel: 'Always', label: 'Always' },
  { value: 'N/A', shortLabel: 'N/A', label: 'I have not experienced such problems' },
];

export const Q8_NO_PROBLEMS_LABEL = 'I haven’t experienced any warehouse-related problems.';

export const YES_NO_NOT_SURE_OPTIONS: ('Yes' | 'No' | 'Not sure')[] = ['Yes', 'No', 'Not sure'];

export const Q11_IT_SUPPORT_ROWS: MatrixRowConfig[] = [
  { key: 'acknowledgement_speed', label: 'How quickly your technical issue is acknowledged.' },
  { key: 'resolution_time', label: 'How long it takes to resolve technical issues.' },
  { key: 'explanations_clarity', label: 'The clarity of technical explanations.' },
  { key: 'investigation_updates', label: 'Progress updates while your issue is being investigated.' },
  { key: 'solution_effectiveness', label: 'The effectiveness of the solution provided.' },
];

export const Q14_CUSTOMER_SUCCESS_ROWS: MatrixRowConfig[] = [
  { key: 'response_speed', label: 'How quickly the team responds to your questions.' },
  { key: 'business_goals_understanding', label: 'The team’s understanding of your business goals.' },
  { key: 'recommendations_relevance', label: 'The relevance of the recommendations provided.' },
  { key: 'proactive_initiative', label: 'The team’s initiative in suggesting improvements.' },
  { key: 'agreed_actions_follow_through', label: 'Follow-through on agreed actions.' },
];

export const Q15_NO_SUPPORT_NEEDED_OPTION = 'I do not need additional support at the moment.';

export const Q15_CUSTOMER_SUCCESS_HELP_OPTIONS: string[] = [
  'Improving operational performance.',
  'Expanding into new markets.',
  'Understanding and using WAPI services.',
  'Planning for growth or seasonal peaks.',
  'Reviewing performance and identifying improvements.',
];

export const Q17_FREIGHT_LOGISTICS_ROWS: MatrixRowConfig[] = [
  { key: 'timeliness', label: 'Timeliness of shipments and deliveries.' },
  { key: 'estimated_delivery_reliability', label: 'Reliability of estimated delivery times.' },
  { key: 'tracking_accuracy', label: 'Accuracy and availability of shipment tracking information.' },
  { key: 'delay_communication', label: 'Communication about delays or delivery issues.' },
  { key: 'problem_handling', label: 'Handling and resolution of transportation or delivery problems.' },
  { key: 'overall_reliability', label: 'Overall reliability of freight forwarding and courier services.' },
];

export const Q19_COURIER_SATISFACTION_OPTIONS: RatingOption<SurveyRatingWithNA>[] = [
  { value: 1, shortLabel: '1', label: 'Very dissatisfied' },
  { value: 2, shortLabel: '2', label: 'Dissatisfied' },
  { value: 3, shortLabel: '3', label: 'Neither satisfied nor dissatisfied' },
  { value: 4, shortLabel: '4', label: 'Satisfied' },
  { value: 5, shortLabel: '5', label: 'Very satisfied' },
  { value: 'N/A', shortLabel: 'N/A', label: 'Haven’t used this service' },
];

export const Q21_PRIORITY_AREAS_OPTIONS: string[] = [
  'Speed of responses.',
  'Time to resolve issues.',
  'Proactive communication and progress updates.',
  'Warehouse operations.',
  'Delivery services.',
  'IT Support.',
  'WAPI platform usability and functionality.',
  'Customer Success and business development support.',
  'Pricing and billing clarity.',
  'Documentation and compliance processes.',
];

export const Q21_MAX_SELECTIONS = 3;
