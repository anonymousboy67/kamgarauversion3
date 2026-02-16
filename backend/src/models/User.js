const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Auth Info
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't include password in queries by default
  },

  // User Type
  portal: {
    type: String,
    required: [true, 'Portal type is required'],
    enum: ['freelancer', 'client']
  },

  // Basic Profile
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  avatarUrl: {
    type: String,
    default: null
  },
  phone: {
    type: String,
    default: null
  },
  location: {
    type: String,
    default: null
  },

  // Freelancer Specific Fields
  freelancerProfile: {
    title: {
      en: String,
      np: String
    },
    hourlyRate: {
      type: Number,
      default: 0
    },
    skills: [String],
    bio: {
      en: String,
      np: String
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    completedJobsHistory: [{
      projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
      budget: Number,
      difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'] },
      isUrgent: Boolean,
      clientRating: { type: Number, min: 1, max: 5 },
      completedAt: Date
    }]
  },

  // Client Specific Fields
  clientProfile: {
    companyName: String,
    postedJobsHistory: [{
      projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
      budget: Number,
      freelancerRating: { type: Number, min: 1, max: 5 },
      postedAt: Date
    }]
  },

  // KYC Status
  kycStatus: {
    type: String,
    enum: ['Not Verified', 'Pending', 'Verified'],
    default: 'Not Verified'
  },
  kycData: {
    fullName: String,
    dateOfBirth: Date,
    address: String,
    documentType: {
      type: String,
      enum: ['Citizenship', 'Passport', 'National ID']
    },
    documentNumber: String,
    documentFrontUrl: String,
    selfieUrl: String,
    submittedAt: Date
  },

  // Account Status
  isActive: {
    type: Boolean,
    default: true
  },
  isOnline: {
    type: Boolean,
    default: false
  },
  lastLogin: {
    type: Date,
    default: null
  }
}, {
  timestamps: true // Adds createdAt and updatedAt
});

// Hash password before saving
userSchema.pre('save', async function() {
  // Only hash if password is modified
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw error;
  }
};

// Method to get public profile (exclude sensitive data)
userSchema.methods.toPublicJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.__v;

  // Only include relevant profile based on portal type
  if (user.portal === 'freelancer') {
    delete user.clientProfile;
  } else {
    delete user.freelancerProfile;
  }

  return user;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
