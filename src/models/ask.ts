import type { TefIPQuestionType } from './enums';

export interface AskParameters {
  buttonText?: string;
  showCancelButton?: boolean;
  buttonCancelText?: string;
  showSuccessMessage?: boolean;
  successMessage?: string;
  successMessageInterval?: number;
  confirmAnswer?: boolean;
}

export interface AskOption {
  id: number;
  name: string;
  value?: string;
}

export interface AskQuestion {
  id?: number;
  question?: string;
  type?: TefIPQuestionType;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  defaultValue?: string;
  mask?: string;
  regex?: string;
  errorMessage?: string;
  options?: AskOption[];
}

export interface AskRequest {
  parameters: AskParameters;
  question: AskQuestion;
}

export interface AskFormRequest {
  parameters: AskParameters;
  questions: AskQuestion[];
}

export interface Answer {
  id: number;
  value: string;
  displayValue: string;
}
