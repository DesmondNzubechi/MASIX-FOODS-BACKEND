import { Document, Types } from 'mongoose';

export interface IOrderItem {
  product: Types.ObjectId;
  quantity: number;
  price: number;
  name: string;
  specialInstructions?: string;
}

export interface IOrder extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  items: IOrderItem[];
  totalAmount: number;
  deliveryAddress: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
    phoneNumber: string;
    deliveryInstructions?: string;
  };
  orderType: 'delivery' | 'pickup';
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'picked_up' | 'cancelled';
  paymentStatus: 'pending' | 'completed' | 'failed';
  paymentMethod: 'paystack' | 'cash_on_delivery';
  deliveryFee: number;
  estimatedDelivery?: Date;
  estimatedPickup?: Date;
  createdAt: Date;
  updatedAt: Date;
  paymentReference?: string;
} 