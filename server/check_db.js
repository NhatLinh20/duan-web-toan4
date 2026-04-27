const mongoose = require('mongoose');
const User = require('./src/models/User');
const dotenv = require('dotenv');
const { MongoMemoryServer } = require('mongodb-memory-server');

dotenv.config();

const checkUsers = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
       console.log("No MONGO_URI, using memory server (users will be volatile)");
       return;
    }
    
    await mongoose.connect(mongoUri);
    const users = await User.find({}, 'email role isActive');
    console.log('--- DANH SÁCH NGƯỜI DÙNG HIỆN TẠI ---');
    if (users.length === 0) {
      console.log('Không có người dùng nào.');
    } else {
      users.forEach(u => {
        console.log(`- Email: ${u.email} | Role: ${u.role} | Active: ${u.isActive}`);
      });
    }
    await mongoose.connection.close();
  } catch (err) {
    console.error('Lỗi:', err);
  }
};

checkUsers();
