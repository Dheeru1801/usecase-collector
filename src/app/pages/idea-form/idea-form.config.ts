import {
  FrequencyOption,
  RoleOption,
  TribeOption,
  WorkaroundOption,
} from '../../models/idea.model';

export interface FormOption<T extends string> {
  label: string;
  value: T;
}

export const TRIBE_OPTIONS: FormOption<TribeOption>[] = [
  { label: 'CAR', value: 'CAR' },
  { label: 'MAR', value: 'MAR' },
  { label: 'DPT', value: 'DPT' },
  { label: 'CFM', value: 'CFM' },
  { label: 'MFI', value: 'MFI' },
  { label: 'UAM', value: 'UAM' },
];

export const ROLE_OPTIONS: FormOption<RoleOption>[] = [
  { label: 'DEV', value: 'DEV' },
  { label: 'APS', value: 'APS' },
  { label: 'Tester', value: 'Tester' },
  { label: 'End User', value: 'End User' },
];

export const FREQUENCY_OPTIONS: FormOption<FrequencyOption>[] = [
  { label: 'Daily', value: 'Daily' },
  { label: 'Weekly', value: 'Weekly' },
  { label: 'Monthly', value: 'Monthly' },
  { label: 'Ad-hoc', value: 'Ad-hoc' },
];

export const WORKAROUND_OPTIONS: FormOption<WorkaroundOption>[] = [
  { label: 'Yes', value: 'Yes' },
  { label: 'No', value: 'No' },
];
