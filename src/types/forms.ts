// import type React from 'react';
import type { ChangeEvent, ClipboardEvent, DragEvent, ReactNode, Ref } from 'react';
import type { E164Number } from "libphonenumber-js";
import type {FieldErrors, FieldValues, Path, RegisterOptions, UseFormRegisterReturn} from 'react-hook-form';

type RefType = React.RefObject<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> | ((instance: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null) => void) | null;

export const enum FormFieldTypes {
  NUMBER = 'number',
  SELECT = 'select',
  TEXT = 'text',
  DATE = 'date',
  DATE_TIME = 'date-time',
  CHECKBOX = 'checkbox',
  RADIO = 'radio-switch',
  OTHER = 'other',
  TOGGLE = 'toggle-switch',
  GRID = 'grid',
  TEXT_AREA = 'text-area',
  RADIO_BUTTON = 'radio-button',
  PHONE_NUMBER = 'phone-number',
}

export type TextFieldType = string

export type OptionType = {
  value: string
  label: string
  extraInfo?: string;
  amount?: number;
  color?: string;
  isDisabled?: boolean;
  inactive?: boolean;
  extraSearch?: string;
  country?: string;
}

export const enum WidthType {
  w100 = "100",
  w75 = '75',
  w50 = "50",
  w33 = '33',
  w67 = '67',
  w25 = '25',
  w17 = '17',
  autoGrow = 'auto-grow',
  autoNoGrow = 'auto-no-grow',
}

export enum ALIGN_FLEX {
  CENTER = 'center',
  START = 'start',
  END = 'end',
}

export type ChangeEventType = ChangeEvent | ChangeEvent<HTMLInputElement> | ChangeEvent<HTMLTextAreaElement> | string | OptionType | E164Number;

export type SubInputConfig = {
  name?: string;
  placeholder?: string;
  value?: string | number;
  type?: string;
  step?: string | number;
  min?: string | number;
  max?: string | number;
  disabled?: boolean;
  onChange?: (value: any) => void;
  title?: string;
  className?: string;
  ariaLabel?: string;
};

export type FieldPropsType<T extends FieldValues = FieldValues> = {
  classNames?: string
  key?: string
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
  label?: string | ReactNode
  type?: string
  placeholder?: string
  errorMessage?: string | undefined
  isWarning?: boolean
  isSearchable?: boolean
  isFullWidth?: boolean
  width?: WidthType
  isRequired?: boolean
  inputs?: SubInputConfig[];
  separator?: string;
  isCompact?: boolean;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  rows?: number | undefined
  count?: number | undefined
  maxLength?: number | undefined
  disabled?: boolean
  isLoading?: boolean
  // size?: SizeTypes.large | SizeTypes.medium | SizeTypes.small;
  innerRef?: RefType
  value?: E164Number | string | number | boolean | Date;
  valPhone?: E164Number;
  onPhoneChange?: (value: E164Number) => void;
  checked?: boolean;
  onChange?: (event: ChangeEventType) => void;
  onPaste?: (event: ClipboardEvent<HTMLTextAreaElement> | ClipboardEvent<HTMLInputElement> | ChangeEvent | ChangeEvent<HTMLInputElement> | ChangeEvent<HTMLTextAreaElement> | string | OptionType) => void
  onDrop?: (event: DragEvent<HTMLDivElement> | DragEvent<HTMLTextAreaElement>) => void;
  onDragOver?: (event: DragEvent<HTMLDivElement> | DragEvent<HTMLTextAreaElement>) => void;
  onKeyDownFn?: () => void;

  inputValue?: string
  registerInput?: UseFormRegisterReturn
  // rules?: RegisterOptions
  // onInputChange?: (inputValue: string, meta: InputActionMeta) => void;
  options?: OptionType[]
  errors?: FieldErrors;
  isClearable?: boolean;
  needToasts?: boolean;
  otherComponent?: ReactNode;
  isDisplayed?: boolean;
  autoComplete?: string;
  ref?: Ref<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
  hideTextOnMobile?: boolean;
  extraLabel?: string;
  isCheckboxHidden?: boolean;
  hasHover?: boolean;
  circleColor?: string;
  textColor?: string;
  underlineColor?: string;
  isCountry?: boolean;
  flagBefore?: boolean;
  noCounters?: boolean;
  alignFlexH?: ALIGN_FLEX;
  //rows?: number;
  hint?: string;
  notDisable?: boolean;
  disableWeekends?: boolean;
  disablePreviousDays?: boolean; //today is considered as a previous day (as per delivery assumption)
  disableDaysAfterToday?: number;
  disableDaysTime?: string; //if current time (in Italy) if before this time, disableDaysAfterToday=disableDaysAfterToday-1
  onlyAllowedSymbols?: boolean;
  countryName?: string;
  onlyWholeNumbers?: boolean;
  fieldType?: FormFieldTypes;
  btnName?: string;
  onBtnClick?: () => void;
  fieldDescription?: string[];
  allowManualInput?: boolean;
  isManualInput?: boolean;
  manualInput?: boolean;
  placeholderColor?: string;
  hasLink?: boolean;
}

export type FormBuilderType = FieldPropsType & {
  fieldType: FormFieldTypes;
  fields?: FormBuilderType[];
}
