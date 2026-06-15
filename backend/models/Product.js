const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String },
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyName: { type: String, required: true },
  reviews: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      userName: { type: String, required: true },
      rating: { type: Number, required: true, min: 1, max: 5 },
      comment: { type: String, required: true },
      createdAt: { type: Date, default: Date.now },
    }
  ],
  documents: [
    {
      filename: { type: String },
      originalName: { type: String },
      fileType: { type: String }, // 'pdf', 'image', 'video', 'link'
      url: { type: String },
      mossIndexed: { type: Boolean, default: false },
    }
  ],
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);