import { create } from "zustand";
import Table from "../entities/Table";

export interface OrderQuery {
  orderType: string;
  table?: Table;
  address?: string;
  phone?: string;
}

interface OrderQueryStore {
  orderQuery: OrderQuery;
  setOrderQuery: (orderQuery: OrderQuery) => void;
  setOrderType: (orderType: string) => void;
  setTable: (table?: Table) => void;
  setAddress: (address: string) => void;
  setPhone: (phone: string) => void;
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
      },
    })),
  setTable: (table?: Table) =>
    set((state) => ({
      orderQuery: { ...state.orderQuery, table },
    })),
  setAddress: (address: string) =>
    set((state) => ({
      orderQuery: { ...state.orderQuery, address },
    })),
  setPhone: (phone: string) =>
    set((state) => ({
      orderQuery: { ...state.orderQuery, phone },
    })),
  resetOrderQuery: () => set(() => ({ orderQuery: initialOrderQuery })),
}));

export default useOrderQueryStore;
