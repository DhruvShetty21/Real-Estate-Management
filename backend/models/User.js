import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['agent','buyer'], default: 'buyer' },
  createdAt: { type: Date, default: Date.now }
});
// the enum is used to ensure that the role is selected only out of the 2 options 
// anything else will be an error 
const user = mongoose.model('User', UserSchema);
export default user;