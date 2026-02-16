const Project = require('../models/Project');
const User = require('../models/User');

// @desc    Create new project
// @route   POST /api/projects
// @access  Private (Client only)
const createProject = async (req, res) => {
  try {
    const { title, description, budget, deadline, location, skills, isUrgent, difficulty } = req.body;

    // Verify user is a client
    if (req.user.portal !== 'client') {
      return res.status(403).json({
        success: false,
        message: 'Only clients can post projects'
      });
    }

    // Create project
    const project = await Project.create({
      clientId: req.user._id,
      title,
      description,
      budget,
      deadline,
      location,
      skills,
      isUrgent: isUrgent || false,
      difficulty
    });

    // Populate client details
    await project.populate('clientId', 'name email avatarUrl');

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: { project }
    });
  } catch (error) {
    console.error('Create project error:', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages[0] || 'Validation error',
        errors: messages
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error creating project'
    });
  }
};

// @desc    Get all projects (with filters)
// @route   GET /api/projects
// @access  Public
const getAllProjects = async (req, res) => {
  try {
    const { status, skills, difficulty, location, isUrgent, search } = req.query;

    // Build filter object
    const filter = { isActive: true };

    if (status) filter.status = status;
    if (difficulty) filter.difficulty = difficulty;
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (isUrgent === 'true') filter.isUrgent = true;
    if (skills) filter.skills = { $in: skills.split(',') };

    // Search in title and description
    if (search) {
      filter.$or = [
        { 'title.en': { $regex: search, $options: 'i' } },
        { 'title.np': { $regex: search, $options: 'i' } },
        { 'description.en': { $regex: search, $options: 'i' } }
      ];
    }

    const projects = await Project.find(filter)
      .populate('clientId', 'name email avatarUrl')
      .populate('hiredFreelancerId', 'name email avatarUrl')
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      count: projects.length,
      data: { projects }
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching projects'
    });
  }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Public
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('clientId', 'name email avatarUrl phone location')
      .populate('hiredFreelancerId', 'name email avatarUrl')
      .populate('applications.freelancerId', 'name email avatarUrl freelancerProfile');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Increment view count
    project.views += 1;
    await project.save();

    res.status(200).json({
      success: true,
      data: { project }
    });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching project'
    });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Project owner only)
const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user is the project owner
    if (project.clientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this project'
      });
    }

    // Update allowed fields
    const allowedUpdates = ['title', 'description', 'budget', 'deadline', 'location', 'skills', 'isUrgent', 'difficulty', 'status'];
    const updates = {};

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('clientId', 'name email avatarUrl');

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: { project: updatedProject }
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating project'
    });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private (Project owner only)
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user is the project owner
    if (project.clientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this project'
      });
    }

    // Soft delete (set isActive to false)
    project.isActive = false;
    await project.save();

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting project'
    });
  }
};

// @desc    Get projects posted by logged-in client
// @route   GET /api/projects/my-projects
// @access  Private (Client only)
const getMyProjects = async (req, res) => {
  try {
    if (req.user.portal !== 'client') {
      return res.status(403).json({
        success: false,
        message: 'Only clients can access their projects'
      });
    }

    const projects = await Project.find({ clientId: req.user._id })
      .populate('hiredFreelancerId', 'name email avatarUrl')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: { projects }
    });
  } catch (error) {
    console.error('Get my projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching projects'
    });
  }
};

// @desc    Apply to a project (for freelancers)
// @route   POST /api/projects/:id/apply
// @access  Private (Freelancer only)
const applyToProject = async (req, res) => {
  try {
    if (req.user.portal !== 'freelancer') {
      return res.status(403).json({
        success: false,
        message: 'Only freelancers can apply to projects'
      });
    }

    const { message, proposedBudget } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    if (project.status !== 'Open') {
      return res.status(400).json({
        success: false,
        message: 'This project is not accepting applications'
      });
    }

    // Check if already applied
    const alreadyApplied = project.applications.some(
      app => app.freelancerId.toString() === req.user._id.toString()
    );

    if (alreadyApplied) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied to this project'
      });
    }

    // Add application
    project.applications.push({
      freelancerId: req.user._id,
      message,
      proposedBudget
    });

    await project.save();

    res.status(200).json({
      success: true,
      message: 'Application submitted successfully'
    });
  } catch (error) {
    console.error('Apply to project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error submitting application'
    });
  }
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getMyProjects,
  applyToProject
};
