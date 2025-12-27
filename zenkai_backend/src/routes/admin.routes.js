import express from 'express';
import { protect } from '../middleware/auth.middleware.js'; // Import protect from auth
import { admin } from '../middleware/role.middleware.js';   // Import admin from role
import { requestAdminAccess, handleAdminRequest } from '../controllers/admin.controller.js';

const router = express.Router();

// User requests admin access
router.post('/request', protect, requestAdminAccess);

// Admin approves/rejects (Protected + Admin Only)
router.put('/request/:id', protect, admin, handleAdminRequest);

export default router;