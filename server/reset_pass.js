const mongoose = require('mongoose');
const User = require('./src/models/User');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const resetPassword = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const hashedPassword = await bcrypt.hash('123456', 10);
    
    await User.updateOne(
      { email: 'admin@limath.vn' },
      { password: hashedPassword, isActive: true }
    );
    
    await User.updateOne(
      { email: 'teacher@limath.vn' },
      { password: hashedPassword, isActive: true }
    );
    
    console.log('Đã đặt lại mật khẩu cho admin@limath.vn và teacher@limath.vn thành: 123456');
    await mongoose.connection.close();
  } catch (err) {
    console.error('Lỗi:', err);
  }
};

resetPassword();
