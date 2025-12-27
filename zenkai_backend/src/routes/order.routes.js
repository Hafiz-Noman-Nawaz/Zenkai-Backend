import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { addOrderItems, getMyOrders } from '../controllers/order.controller.js';

const router = express.Router();

router.post('/', protect, addOrderItems);
router.get('/myorders', protect, getMyOrders);

export default router;