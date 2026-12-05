export type QuestionAnswer = {
  id: string;
  label: string;
};

export type InvitationPayload = {
  connectionPreferences: string[];
  connectionOther?: string;
  distancePreferences: string[];
  distanceOther?: string;
  selectedAnswer: string;
  personalMessage: string;
};

export type RevealResponse = Omit<InvitationPayload, "connectionOther" | "distanceOther"> & {
  connectionPreferences: string[];
  distancePreferences: string[];
  submittedAt: string;
};
