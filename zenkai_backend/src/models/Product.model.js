import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true }, // Jewelry, Apparel, etc.
  stock: { type: Number, required: true, default: 0 },
  images: [{ type: String }], // Array of image URLs
  isFeatured: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Product', productSchema);