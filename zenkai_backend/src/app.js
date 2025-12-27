import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config/env.js';

// Import Routes
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin.routes.js';
import productRoutes from './routes/product.routes.js';
import orderRoutes from './routes/order.routes.js';

// Import Payment Controller directly
import { chargeWith2Checkout } from './controllers/payment.2co.controller.js';
import { protect } from './middleware/auth.middleware.js';
// Import Contact Controller
import { sendContactEmail } from './controllers/other.controller.js';

const app = express();

// Middleware
app.use(express.json());
app.use(cors({ origin: config.clientUrl }));
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" } 
}));
app.use(morgan('dev'));

// Static Folder for Uploads
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..'); 
app.use('/uploads', express.static(path.join(rootDir, 'uploads')));

// --- REGISTER ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Contact Route
app.post('/api/contact', sendContactEmail);

// 2Checkout Payment Route (PROTECTED)
app.post('/api/payment/charge-2checkout', protect, chargeWith2Checkout);

// Base Route
app.get('/', (req, res) => {
  res.send('ZENKAI API is running...');
});

export default app;