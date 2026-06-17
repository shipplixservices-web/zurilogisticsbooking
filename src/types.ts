export interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: string;
  isTypingIndicator?: boolean;
}

export interface BookingData {
  senderName: string;
  senderPhone: string;
  receiverName: string;
  receiverPhone: string;
  receiverEmail: string;
  receiverAddress: string;
  itemCategory: string;
  otherItemDescription?: string;
  termsAccepted: boolean;
  bookingReference: string;
  timestamp: number;
}

export type StepId =
  | "WELCOME"
  | "SENDER_NAME"
  | "SENDER_PHONE"
  | "RECEIVER_NAME"
  | "RECEIVER_PHONE"
  | "RECEIVER_EMAIL"
  | "RECEIVER_ADDRESS"
  | "ITEM_CATEGORY"
  | "ITEM_DESCRIPTION"
  | "TERMS_AND_CONDITIONS"
  | "COMPLETED";

export interface StepConfig {
  id: StepId;
  question: string;
  placeholder?: string;
  type?: "text" | "tel" | "email" | "textarea" | "select";
  validate?: (value: string) => string | null;
}
