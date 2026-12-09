export interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  category: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface BuyerDetails {
  name: string;
  email: string;
  address?: string;
}

export interface OrderItem {
  productId: string;
  productSnapshot: {
    title: string;
    price: number;
    imageUrl: string;
  };
  quantity: number;
}

export interface Order {
  _id: string;
  userId?: string;
  customer?: BuyerDetails;
  items: OrderItem[];
  totalAmount: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
}
