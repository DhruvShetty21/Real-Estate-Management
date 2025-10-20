// Simple JWT middleware placeholder
const jwt = require('jsonwebtoken');
import User from "../models/User.js";

exports.protect = async (req, res, next) => {
  // Implement token verification
  const token = req.header('Authorization')?.replace('Bearer','');
  if(!token) return res.status(401).json({message: 'Not authorized'});

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token invalid' });
  }
};
