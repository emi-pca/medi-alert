/** Proof of an acceptance. It identifies the text and the moment, never the person's data. */
export type ConsentRecord = {
  id: string;
  /** Version of the notice the person accepted. */
  version: string;
  /** ISO 8601 date and time set by the server, never by the device. */
  acceptedAt: string;
};
