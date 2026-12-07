import crypto from "node:crypto";
import type {
  CheckoutArgs,
  CheckoutResult,
  PaymentProvider,
  PaymentRetrieveResult,
} from "./types";

const DEFAULT_SANDBOX_URL = "https://sandbox-api.iyzipay.com";

function getConfig() {
  const apiKey = process.env.IYZICO_API_KEY?.trim() || "";
  const secretKey = process.env.IYZICO_SECRET_KEY?.trim() || "";
  const baseUrl = (process.env.IYZICO_BASE_URL?.trim() || DEFAULT_SANDBOX_URL).replace(/\/+$/, "");
  return { apiKey, secretKey, baseUrl };
}

/**
 * Computes the IYZWSv2 Authorization header using HMAC-SHA256 per iyzico API docs:
 * signature = HMAC_SHA256(randomKey + uriPath + requestBody, secretKey)
 * auth = "IYZWSv2 " + base64("apiKey:" + apiKey + "&randomKey:" + randomKey + "&signature:" + signature)
 */
function buildIyzwsV2Headers(uriPath: string, bodyStr: string) {
  const { apiKey, secretKey } = getConfig();
  const randomKey = `${Date.now()}${crypto.randomBytes(6).toString("hex")}`;
  const signature = crypto
    .createHmac("sha256", secretKey)
    .update(randomKey + uriPath + bodyStr)
    .digest("hex");

  const authString = `apiKey:${apiKey}&randomKey:${randomKey}&signature:${signature}`;
  const encoded = Buffer.from(authString, "utf8").toString("base64");

  return {
    Authorization: `IYZWSv2 ${encoded}`,
    "Content-Type": "application/json",
    "x-iyzi-rnd": randomKey,
  };
}

export const iyzicoProvider: PaymentProvider = {
  id: "iyzico",

  isConfigured(): boolean {
    const { apiKey, secretKey } = getConfig();
    return Boolean(apiKey && secretKey);
  },

  async createCheckout(args: CheckoutArgs): Promise<CheckoutResult> {
    const { baseUrl } = getConfig();
    const uriPath = "/payment/iyzipos/checkoutform/initialize/auth/ecom";
    const priceStr = (args.amountKurus / 100).toFixed(2);
    const parts = args.buyer.name.trim().split(/\s+/);
    const firstName = parts[0] || "Müşteri";
    const lastName = parts.slice(1).join(" ") || "Yöneticisi";

    const payload = {
      locale: "tr",
      conversationId: args.invoiceId,
      price: priceStr,
      paidPrice: priceStr,
      currency: "TRY",
      basketId: args.invoiceId,
      paymentGroup: "SUBSCRIPTION",
      callbackUrl: args.callbackUrl,
      buyer: {
        id: args.buyer.id,
        name: firstName,
        surname: lastName,
        email: args.buyer.email,
        identityNumber: "11111111111",
        registrationAddress: args.companyName,
        ip: args.buyer.ip || "127.0.0.1",
        city: "Istanbul",
        country: "Turkey",
      },
      billingAddress: {
        contactName: args.buyer.name,
        city: "Istanbul",
        country: "Turkey",
        address: args.companyName,
      },
      basketItems: [
        {
          id: `PLAN_${args.plan}`,
          name: `Hediye Ofis ${args.plan} Aylık Paket`,
          category1: "SaaS",
          itemType: "VIRTUAL",
          price: priceStr,
        },
      ],
    };

    const bodyStr = JSON.stringify(payload);
    const res = await fetch(`${baseUrl}${uriPath}`, {
      method: "POST",
      headers: buildIyzwsV2Headers(uriPath, bodyStr),
      body: bodyStr,
    });

    const data = (await res.json()) as {
      status?: string;
      token?: string;
      checkoutFormContent?: string;
      paymentPageUrl?: string;
      errorMessage?: string;
    };

    if (!res.ok || data.status !== "success" || !data.token) {
      throw new Error(data.errorMessage || "iyzico ödeme formu başlatılamadı.");
    }

    return {
      token: data.token,
      checkoutFormContent: data.checkoutFormContent,
      paymentPageUrl: data.paymentPageUrl,
    };
  },

  async retrieveResult(token: string): Promise<PaymentRetrieveResult> {
    const { baseUrl } = getConfig();
    const uriPath = "/payment/iyzipos/checkoutform/auth/ecom/detail";
    const bodyStr = JSON.stringify({
      locale: "tr",
      token,
    });

    const res = await fetch(`${baseUrl}${uriPath}`, {
      method: "POST",
      headers: buildIyzwsV2Headers(uriPath, bodyStr),
      body: bodyStr,
    });

    const data = (await res.json()) as {
      status?: string;
      paymentStatus?: string;
      paymentId?: string;
      errorMessage?: string;
    };

    if (res.ok && data.status === "success" && data.paymentStatus === "SUCCESS") {
      return {
        status: "SUCCESS",
        providerPaymentId: data.paymentId,
      };
    }

    return {
      status: "FAILURE",
      errorMessage: data.errorMessage || "Ödeme doğrulanamadı.",
    };
  },
};

export function getActivePaymentProvider(): PaymentProvider {
  return iyzicoProvider;
}
