import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import User from '../models/user.js';

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

export const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { email, password, name, role, grade } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = new User({
      email,
      password,
      name,
      role,
      grade: role === 'student' ? grade : undefined
    });

    await user.save();
    const token = generateToken(user._id);
    
    res.status(201).json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);
    
    res.json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate({
        path: 'children',
        select: 'name grade'
      });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addChild = async (req, res) => {
  try {
    const { email, password, name, grade } = req.body;
    
    const child = new User({
      email,
      password,
      name,
      role: 'student',
      grade,
      parent: req.user._id
    });

    await child.save();
    
    req.user.children.push(child._id);
    await req.user.save();

    res.status(201).json({
      message: 'Child added successfully',
      child: {
        id: child._id,
        name: child.name,
        grade: child.grade
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};