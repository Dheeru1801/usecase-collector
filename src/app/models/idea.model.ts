export type TribeOption = 'CAR' | 'MAR' | 'DPT' | 'CFM' | 'MFI' | 'UAM';
export type RoleOption = 'DEV' | 'APS' | 'Tester' | 'End User';
export type FrequencyOption = 'Daily' | 'Weekly' | 'Monthly' | 'Ad-hoc';
export type WorkaroundOption = 'Yes' | 'No';
export type IdeaStatus = 'Draft' | 'Under Review' | 'Approved' | 'Rejected';

export interface IdeaSubmissionPayload {
  uid: string;
  name: string;
  tribe: TribeOption;
  role: RoleOption;
  description: string;
  frequency: FrequencyOption;
  workaround: WorkaroundOption;
  timeSpent?: number | null;
  suggestion?: string;
}

export interface Idea extends IdeaSubmissionPayload {
  id: string;
  status: IdeaStatus;
  jiraId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IdeaSubmissionResponse {
  message: string;
  ideaId: string;
  status: IdeaStatus;
  createdAt: string;
}
