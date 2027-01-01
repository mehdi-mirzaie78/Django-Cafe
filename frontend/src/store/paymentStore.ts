import { create } from "zustand";

export interface PaymentQuery {
  orderId: number;
}

interface PaymentQueryStore {
  paymentQuery: PaymentQuery;
  setPaymentQuery: (paymentQuery: PaymentQuery) => void;
  resetPaymentQuery: () => void;
}

const loadPaymentQuery = (): PaymentQuery => {
  try {
    const parsed = JSON.parse(localStorage.getItem("payment") || "{}");
    return typeof parsed === "object" && parsed !== null
      ? { orderId: Number(parsed.orderId) || 0 }
      : { orderId: 0 };
  } catch {
    return { orderId: 0 };
  }
};

const usePaymentQueryStore = create<PaymentQueryStore>((set) => ({
  paymentQuery: loadPaymentQuery(),
  setPaymentQuery: (paymentQuery: PaymentQuery) =>
    set(() => {
      localStorage.setItem("payment", JSON.stringify(paymentQuery));
      return { paymentQuery };
    }),
  resetPaymentQuery: () =>
    set(() => {
      localStorage.removeItem("payment");
      return { paymentQuery: { orderId: 0 } };
    }),
}));

export default usePaymentQueryStore;
