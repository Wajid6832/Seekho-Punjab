import mongoose from 'mongoose';

const lectureSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  videoUrl: { type: String, required: true },
  duration: { type: Number, default: 0 },
  isPreview: { type: Boolean, default: false },
  order: { type: Number, required: true }
});

const sectionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  lectures: [lectureSchema],
  order: { type: Number, required: true }
});

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subtitle: { type: String, required: true },
  description: { type: String, required: true },
  thumbnail: { type: String, required: true },
  trailer: { type: String },
  category: { type: String, required: true },
  subcategory: { type: String },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  language: { type: String, default: 'Urdu' },
  price: { type: Number, required: true },
  discountPrice: { type: Number },
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  instructorName: { type: String, default: '' },
  instructorAvatar: { type: String, default: '' },
  sections: [sectionSchema],
  totalDuration: { type: Number, default: 0 },
  totalLectures: { type: Number, default: 0 },
  ratings: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number, min: 1, max: 5 },
    review: String,
    createdAt: { type: Date, default: Date.now }
  }],
  averageRating: { type: Number, default: 0 },
  totalStudents: { type: Number, default: 0 },
  requirements: [String],
  whatYouWillLearn: [String],
  tags: [String],
  isPublished: { type: Boolean, default: false },
  isApproved: { type: Boolean, default: false },
  hasSeededReviews: { type: Boolean, default: false },
  sortOrder: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Course', courseSchema);
