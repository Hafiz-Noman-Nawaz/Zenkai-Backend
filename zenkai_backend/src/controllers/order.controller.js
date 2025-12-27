import Order from '../models/Order.model.js';
import { sendEmail } from '../config/mail.js'; // Optional: If you want to enable email later

// @desc    Create new order
// @route   POST /api/orders
export const addOrderItems = async (req, res) => {
  try {
    const { orderItems, shippingAddress, totalPrice, paymentInfo } = req.body;

    if (orderItems && orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    const order = new Order({
      orderItems: orderItems.map((x) => ({
        ...x,
        product: x.product || x._id, // Ensure product ID is correctly mapped
      })),
      userId: req.user._id,
      shippingAddress,
      totalPrice,
      // If paymentInfo exists, mark as Paid, otherwise Pending
      paymentStatus: paymentInfo ? 'Paid' : 'Pending',
      paymentInfo: paymentInfo, 
      status: 'Processing' 
    });

    const createdOrder = await order.save();
    
    // Optional: Log success
    // console.log(`Order ${createdOrder._id} created successfully.`);

    res.status(201).json(createdOrder);
  } catch (error) {
    console.error("Order Create Error:", error);
    res.status(500).json({ message: 'Order creation failed', error: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
export const getMyOrders = async (req, res) => {
  try {
    // Find orders where userId matches the logged-in user
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch orders', error: error.message });
  }
};