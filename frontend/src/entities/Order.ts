interface Product {
  id: number;
  slug: string;
  name: string;
  price: string;
  medias: string[];
}

interface OrderItem {
  id: number;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  product: Product;
}

interface Order {
  id: number;
  user: string;
  createdAt: string;
  status: string | null;
  orderItems: OrderItem[];
  discount: number;
  totalPrice: number;
  isPaid: boolean;
  orderType: string;
  table: string | null;
  phone: string | null;
  address: string | null;
  note: string | null;
  transactionCode: string;
}

export default Order;
