import { sendEmail } from '../config/mail.js';
import { config } from '../config/env.js';

export const sendContactEmail = async (req, res) => {
  const { name, email, message } = req.body;
  
  try {
    const subject = `ZENKAI Contact: ${name}`;
    const html = `
      <h3>New Message from ${name}</h3>
      <p><b>Email:</b> ${email}</p>
      <p><b>Message:</b><br/>${message}</p>
    `;
    
    // Send to Super Admin
    await sendEmail(config.superAdmin.email, subject, html);
    
    res.status(200).json({ success: true, message: 'Email sent' });
  } catch (error) {
    res.status(500).json({ message: 'Email failed' });
  }
};