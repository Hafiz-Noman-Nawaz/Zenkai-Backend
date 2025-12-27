import Twocheckout from '2checkout-node';
import Order from '../models/Order.model.js';

// ⚠️ REPLACE WITH YOUR REAL KEYS
const tco = new Twocheckout({
  sellerId: "YOUR_MERCHANT_CODE",  // E.g., '123456789'
  privateKey: "YOUR_PRIVATE_KEY",  // E.g., 'DA543-....'
  sandbox: true // Set to false when you go live!
});

export const chargeWith2Checkout = async (req, res) => {
  const { token, amount, orderItems, shippingAddress } = req.body;

  try {
    // 1. Create the Charge
    const authorization = await new Promise((resolve, reject) => {
      tco.checkout.authorize({
        "merchantOrderId": `ORD-${Date.now()}`,
        "token": token,
        "currency": "USD",
        "total": amount.toString(),
        "billingAddr": {
          "name": "Customer Name", // Ideally get this from req.user.name
          "addrLine1": shippingAddress.address,
          "city": shippingAddress.city,
          "state": "NY", // Required field for US, logic needed for others
          "zipCode": shippingAddress.postalCode,
          "country": shippingAddress.country,
          "email": "customer@example.com", // Ideally get from req.user.email
          "phoneNumber": "555-555-5555"
        }
      }, (error, data) => {
        if (error) reject(error);
        else resolve(data);
      });
    });

    // 2. If Successful, Create Order in DB
    if (authorization.response && authorization.response.responseCode === 'APPROVED') {
      
      const order = new Order({
        orderItems,
        userId: req.user._id,
        shippingAddress,
        totalPrice: amount,
        paymentStatus: 'Paid',
        paymentInfo: {
          id: authorization.response.transactionId,
          status: 'Paid via 2Checkout'
        },
        status: 'Processing'
      });

      const savedOrder = await order.save();
      
      res.status(200).json({ 
        success: true, 
        orderId: savedOrder._id,
        transId: authorization.response.transactionId 
      });
    } else {
      res.status(400).json({ message: 'Payment Declined by Bank' });
    }

  } catch (error) {
    console.error("2Checkout Error:", error);
    res.status(500).json({ message: 'Payment processing failed', error: error.message });
  }
};