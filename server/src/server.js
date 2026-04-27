const app = require('./app');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { MongoMemoryServer } = require('mongodb-memory-server');

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;
    
    if (mongoUri) {
      console.log('Đang kết nối tới MongoDB thật...');
      await mongoose.connect(mongoUri);
      console.log('Kết nối thành công tới MongoDB!');
    } else {
      // Tự động dùng MongoDB in-memory nếu không có MONGO_URI trong .env
      console.log('Không tìm thấy MONGO_URI trong .env.');
      console.log('Đang khởi tạo MongoDB In-Memory...');
      const mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log(`Kết nối thành công tới Database ảo: ${mongoUri}`);
    }

    // Seed dummy data
    const seedData = require('./utils/seeder');
    await seedData();

    app.listen(PORT, () => {
      console.log(`Backend Server đang chạy tại cổng ${PORT}`);
    });
  } catch (err) {
    console.error('CRITICAL ERROR: Không thể khởi động server!');
    console.error('Chi tiết lỗi:', err.message);
    if (err.name === 'MongooseServerSelectionError') {
      console.error('GỢI Ý: Hãy kiểm tra IP Whitelist trên MongoDB Atlas (thêm 0.0.0.0/0).');
    }
    process.exit(1);
  }
};

startServer();
