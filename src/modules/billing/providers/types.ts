import type { PlanTier } from "@prisma/client";

export interface CheckoutArgs {
  invoiceId: string;
  companyId: string;
  companyName: string;
  plan: PlanTier;
  amountKurus: number;
  buyer: {
    id: string;
    name: string;
    email: string;
    ip: string;
  };
  callbackUrl: string;
}

export interface CheckoutResult {
  token: string;
  checkoutFormContent?: string;
  paymentPageUrl?: string;
}

export interface PaymentRetrieveResult {
  status: "SUCCESS" | "FAILURE";
  providerPaymentId?: string;
  errorMessage?: string;
}

export interface PaymentProvider {
  readonly id: string;
  isConfigured(): boolean;
  createCheckout(args: CheckoutArgs): Promise<CheckoutResult>;
  retrieveResult(token: string): Promise<PaymentRetrieveResult>;
}
