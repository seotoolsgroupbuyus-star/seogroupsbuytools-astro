import settings from '../../content/settings.json';

interface BusinessDetails {
  brandPossessive: string;
  paymentMethods: string[];
  supportChannel: string;
  supportHours: string | null;
  billing: string;
  cancellation: string;
  refundDays: number;
  refundProcessing: string;
  trial: string | null;
}

export const business: BusinessDetails = settings.business;
