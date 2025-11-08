import { validationResult } from 'express-validator';
import User from '../models/user.js';

export const addChild = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    // Verify the requestor is a parent
    if (req.user.role !== 'parent') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { name, email, password, grade } = req.body;

    // Check if email is already registered
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Create child account
    const child = new User({
      name,
      email,
      password,
      role: 'student',
      grade
    });

    await child.save();

    // Add child to parent's children array
    req.user.children.push(child._id);
    await req.user.save();

    // Get updated parent user with populated children
    const updatedUser = await User.findById(req.user._id)
      .populate('children', 'name email grade');

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateChild = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    // Verify the requestor is a parent
    if (req.user.role !== 'parent') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { name, email, grade, password } = req.body;
    const childId = req.params.id;

    // Verify this child belongs to the parent
    if (!req.user.children.includes(childId)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Find child and update
    const child = await User.findById(childId);
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }

    // Check if new email is already used by another account
    if (email !== child.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already registered' });
      }
    }

    // Update child information
    child.name = name;
    child.email = email;
    child.grade = grade;
    if (password) {
      child.password = password;
    }

    await child.save();

    // Get updated parent user with populated children
    const updatedUser = await User.findById(req.user._id)
      .populate('children', 'name email grade');

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteChild = async (req, res) => {
  try {
    // Verify the requestor is a parent
    if (req.user.role !== 'parent') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const childId = req.params.id;

    // Verify this child belongs to the parent
    if (!req.user.children.includes(childId)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Delete child account
    await User.findByIdAndDelete(childId);

    // Remove child from parent's children array
    req.user.children = req.user.children.filter(id => id.toString() !== childId);
    await req.user.save();

    // Get updated parent user with populated children
    const updatedUser = await User.findById(req.user._id)
      .populate('children', 'name email grade');

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};