import { Document, Types } from 'mongoose';

export interface IOrderItem {
  menuItem: Types.ObjectId; // Changed from product to menuItem
  quantity: number;
  price: number;
  name: string;
  specialInstructions?: string;
}

export interface IOrder extends Document {
  _id: Types.ObjectId;
  user?: Types.ObjectId; // Made optional for unauthenticated users
  items: IOrderItem[];
  totalAmount: number;
  // Customer information (for unauthenticated users or override)
  customerInfo?: {
    fullName: string;
    email: string;
    phoneNumber: string;
  };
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