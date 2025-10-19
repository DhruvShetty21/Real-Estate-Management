// register, login, profile - placeholder implementations
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { default: user } = require('../models/User');

exports.register = async (req, res) => {
  try {
    const {name,email,password,role} = req.body;

    // checking if the user already exists
    const existingUser = await User.findOne({email});
    if(existingUser)
    {
      return res.status(400).json({message:'This user already exists'});
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password,salt);

    const user = new User({
      name,
      email,
      password:hashed, 
      role:role || 'buyer'
    })
    await user.save();

    const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {
      expiresIn:'1d'
    });

    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const {email, password} = req.body;

    const existing_user = await User.findOne(email);

    if(!existing_user)
    {
      return res.status(400).json({message:'The user dosent exist'});
    }

    const ismatch = await bcrypt.compare(password, existing_user.password);
    if (!ismatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({token, user: {id: user._id, name: user.name, email: user.email, role: user.role}});
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findOne(req.user._id).select('-password');
    if(!user)
    {
      return res.status(400).json({message: 'User not found'});
    }
    res.json()
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
