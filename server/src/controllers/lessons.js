import { validationResult } from 'express-validator';
import Lesson from '../models/lesson.js';

export const getLessons = async (req, res) => {
  try {
    const query = {};
    if (req.user.role === 'student') {
      query.student = req.user._id;
    } else if (req.user.role === 'parent') {
      query.student = { $in: req.user.children };
    }

    const lessons = await Lesson.find(query)
      .populate('student', 'name grade')
      .sort({ date: -1 });
    res.json(lessons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id)
      .populate('student', 'name grade');
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Verify access rights
    if (req.user.role === 'student' && lesson.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (req.user.role === 'parent' && !req.user.children.includes(lesson.student)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(lesson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createLesson = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const lesson = new Lesson({
      ...req.body,
      createdBy: req.user._id
    });

    // Verify if the parent has access to the student
    if (req.user.role === 'parent' && !req.user.children.includes(lesson.student)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const newLesson = await lesson.save();
    const populatedLesson = await Lesson.findById(newLesson._id)
      .populate('student', 'name grade');
    
    res.status(201).json(populatedLesson);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateLesson = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Verify access rights
    if (req.user.role === 'student' && lesson.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (req.user.role === 'parent' && !req.user.children.includes(lesson.student)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // If marking as completed, add completion date
    if (req.body.status === 'completed' && lesson.status !== 'completed') {
      req.body.completedAt = new Date();
    }

    Object.assign(lesson, req.body);
    const updatedLesson = await lesson.save();
    const populatedLesson = await Lesson.findById(updatedLesson._id)
      .populate('student', 'name grade');
    
    res.json(populatedLesson);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Only parents can delete lessons
    if (req.user.role !== 'parent') {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (!req.user.children.includes(lesson.student)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Lesson.deleteOne({ _id: req.params.id });
    res.json({ message: 'Lesson deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};