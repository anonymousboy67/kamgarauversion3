const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  // Project owner (the client who posted it)
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Client ID is required']
  },

  // Project details
  title: {
    en: {
      type: String,
      required: [true, 'English title is required'],
      trim: true
    },
    np: {
      type: String,
      trim: true
    }
  },

  description: {
    en: {
      type: String,
      required: [true, 'English description is required']
    },
    np: {
      type: String,
      default: ''
    }
  },

  budget: {
    type: Number,
    required: [true, 'Budget is required'],
    min: [0, 'Budget must be positive']
  },

  deadline: {
    type: String,
    required: [true, 'Deadline is required']
  },

  location: {
    type: String,
    required: [true, 'Location is required']
  },

  skills: {
    type: [String],
    required: [true, 'At least one skill is required'],
    validate: {
      validator: function(arr) {
        return arr.length > 0;
      },
      message: 'Project must have at least one skill'
    }
  },

  isUrgent: {
    type: Boolean,
    default: false
  },

  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Completed', 'Cancelled'],
    default: 'Open'
  },

  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    required: [true, 'Difficulty is required']
  },

  // Hired freelancer (if any)
  hiredFreelancerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  // Applications from freelancers
  applications: [{
    freelancerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    message: String,
    proposedBudget: Number,
    appliedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending'
    }
  }],

  // Project metadata
  views: {
    type: Number,
    default: 0
  },

  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for better query performance
projectSchema.index({ clientId: 1, status: 1 });
projectSchema.index({ skills: 1 });
projectSchema.index({ status: 1, isActive: 1 });

const Project = mongoose.model('Project', projectSchema);

module.exports = Project;
