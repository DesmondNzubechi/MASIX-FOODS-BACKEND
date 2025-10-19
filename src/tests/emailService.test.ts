import { 
  sendOrderConfirmation, 
  sendOrderProcessing, 
  sendOrderShipped, 
  sendOrderDelivered, 
  sendOrderCancelled 
} from '../services/emailService';

// Mock order data for testing
const mockOrder = {
  _id: '507f1f77bcf86cd799439011',
  items: [
    {
      name: 'Test Product 1',
      quantity: 2,
      price: 1500,
    },
    {
      name: 'Test Product 2',
      quantity: 1,
      price: 2500,
    }
  ],
  totalAmount: 5500,
  status: 'pending',
  deliveryAddress: {
    street: '123 Test Street',
    city: 'Test City',
    state: 'Test State',
    country: 'Nigeria',
    zipCode: '12345',
    phoneNumber: '1234567890'
  },
  orderType: 'delivery',
  trackingNumber: 'TRK123456789',
  estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
  createdAt: new Date(),
  paymentMethod: 'paystack'
};

const mockUser = {
  _id: '507f1f77bcf86cd799439012',
  fullName: 'John Doe',
  email: 'test@example.com'
};

describe('Email Service Tests', () => {
  describe('sendOrderConfirmation', () => {
    it('should send order confirmation email', async () => {
      try {
        await sendOrderConfirmation(mockOrder, mockUser);
        console.log('✅ Order confirmation email sent successfully');
      } catch (error) {
        console.error('❌ Failed to send order confirmation email:', error);
        throw error;
      }
    });
  });

  describe('sendOrderProcessing', () => {
    it('should send order processing email', async () => {
      try {
        await sendOrderProcessing(mockOrder, mockUser);
        console.log('✅ Order processing email sent successfully');
      } catch (error) {
        console.error('❌ Failed to send order processing email:', error);
        throw error;
      }
    });
  });

  describe('sendOrderShipped', () => {
    it('should send order shipped email', async () => {
      try {
        await sendOrderShipped(mockOrder, mockUser);
        console.log('✅ Order shipped email sent successfully');
      } catch (error) {
        console.error('❌ Failed to send order shipped email:', error);
        throw error;
      }
    });
  });

  describe('sendOrderDelivered', () => {
    it('should send order delivered email', async () => {
      try {
        await sendOrderDelivered(mockOrder, mockUser);
        console.log('✅ Order delivered email sent successfully');
      } catch (error) {
        console.error('❌ Failed to send order delivered email:', error);
        throw error;
      }
    });
  });

  describe('sendOrderCancelled', () => {
    it('should send order cancelled email', async () => {
      try {
        await sendOrderCancelled(mockOrder, mockUser);
        console.log('✅ Order cancelled email sent successfully');
      } catch (error) {
        console.error('❌ Failed to send order cancelled email:', error);
        throw error;
      }
    });
  });
});

// Export for manual testing
export const testEmailService = async () => {
  console.log('🧪 Testing Email Service...\n');
  
  try {
    console.log('📧 Testing Order Confirmation Email...');
    await sendOrderConfirmation(mockOrder, mockUser);
    console.log('✅ Order confirmation email sent successfully\n');
    
    console.log('📧 Testing Order Processing Email...');
    await sendOrderProcessing(mockOrder, mockUser);
    console.log('✅ Order processing email sent successfully\n');
    
    console.log('📧 Testing Order Shipped Email...');
    await sendOrderShipped(mockOrder, mockUser);
    console.log('✅ Order shipped email sent successfully\n');
    
    console.log('📧 Testing Order Delivered Email...');
    await sendOrderDelivered(mockOrder, mockUser);
    console.log('✅ Order delivered email sent successfully\n');
    
    console.log('📧 Testing Order Cancelled Email...');
    await sendOrderCancelled(mockOrder, mockUser);
    console.log('✅ Order cancelled email sent successfully\n');
    
    console.log('🎉 All email tests completed successfully!');
  } catch (error) {
    console.error('❌ Email test failed:', error);
    throw error;
  }
}; 