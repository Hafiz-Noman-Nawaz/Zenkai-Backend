import AdminRequest from '../models/AdminRequest.model.js';
import User from '../models/User.model.js';
import { sendEmail } from '../config/mail.js';
import { config } from '../config/env.js';

// @desc    Request Admin Access
// @route   POST /api/admin/request
export const requestAdminAccess = async (req, res) => {
  try {
    const userId = req.user._id;

    // Check if pending request exists
    const existing = await AdminRequest.findOne({ userId, status: 'pending' });
    if (existing) {
      return res.status(400).json({ message: 'Request already pending' });
    }

    await AdminRequest.create({ userId });

    // Notify Super Admin
    const emailBody = `
      <h1>Admin Access Request</h1>
      <p>User <b>${req.user.name}</b> (${req.user.email}) has requested admin access.</p>
      <p>Login to the admin dashboard to approve or reject.</p>
    `;
    await sendEmail(config.superAdmin.email, 'New Admin Access Request', emailBody);

    res.status(200).json({ message: 'Request sent successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve/Reject Admin Request
// @route   PUT /api/admin/request/:id
export const handleAdminRequest = async (req, res) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    const request = await AdminRequest.findById(req.params.id).populate('userId');

    if (!request) return res.status(404).json({ message: 'Request not found' });
    
    // Only Super Admin should technically do this, but for now any admin can
    // You can add logic to check if req.user.email === config.superAdmin.email

    request.status = status;
    await request.save();

    if (status === 'approved') {
      const user = await User.findById(request.userId._id);
      user.role = 'admin';
      await user.save();
      
      await sendEmail(user.email, 'Admin Access Approved', '<h1>Welcome to the Zenkai Team.</h1><p>Your admin access has been approved.</p>');
    }

    res.status(200).json({ message: `Request ${status}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};