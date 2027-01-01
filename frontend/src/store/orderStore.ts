import { create } from "zustand";
import Table from "../entities/Table";

export interface OrderQuery {
  orderType: string;
  table?: Table;
  addressId?: number;
  phone?: string;
  note?: string;
}

interface OrderQueryStore {
  orderQuery: OrderQuery;
  setOrderQuery: (orderQuery: OrderQuery) => void;
  setOrderType: (orderType: string) => void;
  setTable: (table?: Table) => void;
  setAddressId: (addressId?: number) => void;
  setPhone: (phone: string) => void;
  setNote: (note: string) => void;
  resetOrderQuery: () => void;
}

const initialOrderQuery: OrderQuery = { orderType: "" };

const useOrderQueryStore = create<OrderQueryStore>((set) => ({
  orderQuery: initialOrderQuery,
  setOrderQuery: (orderQuery: OrderQuery) => set(() => ({ orderQuery })),
  setOrderType: (orderType: string) =>
    set((state) => ({
      orderQuery: {
        ...state.orderQuery,
        orderType,
        table: orderType === "dinein" ? state.orderQuery.table : undefined,
        addressId:
          orderType === "delivery" ? state.orderQuery.addressId : undefined,
      },
    })),
  setTable: (table?: Table) =>
    set((state) => ({
      orderQuery: { ...state.orderQuery, table },
    })),
  setAddressId: (addressId?: number) =>
    set((state) => ({
      orderQuery: { ...state.orderQuery, addressId },
    })),
  setPhone: (phone: string) =>
    set((state) => ({
      orderQuery: { ...state.orderQuery, phone },
    })),
  setNote: (note: string) =>
    set((state) => ({
      orderQuery: { ...state.orderQuery, note },
    })),
  resetOrderQuery: () => set(() => ({ orderQuery: initialOrderQuery })),
}));

export default useOrderQueryStore;
