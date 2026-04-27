const mongoose = require('mongoose');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const bcrypt = require('bcryptjs');

const seedData = async () => {
  try {
    // === Tạo tài khoản người dùng mẫu ===
    const User = require('../models/User');
    const hashedPassword = await bcrypt.hash('123456', 10);

    // Check & Create Admin
    const adminExists = await User.findOne({ email: 'admin@limath.vn' });
    if (!adminExists) {
      await User.create({
        name: 'Quản trị viên Li-Math',
        email: 'admin@limath.vn',
        password: hashedPassword,
        role: 'admin'
      });
      console.log('Đã tạo tài khoản admin: admin@limath.vn / 123456');
    }

    // Check & Create Teacher
    const teacherExists = await User.findOne({ email: 'teacher@limath.vn' });
    if (!teacherExists) {
      await User.create({
        name: 'Giáo viên Li-Math',
        email: 'teacher@limath.vn',
        password: hashedPassword,
        role: 'teacher'
      });
      console.log('Đã tạo tài khoản giáo viên: teacher@limath.vn / 123456');
    }

    const courseCount = await Course.countDocuments();
    if (courseCount > 0) {
      console.log('Dữ liệu khóa học đã tồn tại, bỏ qua bước seeder khóa học.');
      return;
    }

    console.log('Đang tạo dữ liệu mẫu (Seeding)...');

    const teacherUser = await User.findOne({ email: 'teacher@limath.vn' });

    // Tạo các Khóa học
    const course1 = await Course.create({
      title: 'Đại số Lớp 9: Phương trình bậc hai',
      description: 'Nắm vững cách giải phương trình bậc hai một ẩn và định lý Vi-ét. Phù hợp cho ôn thi tuyển sinh lớp 10.',
    });

    const course2 = await Course.create({
      title: 'Giải tích Lớp 12: Đạo hàm và Ứng dụng',
      description: 'Chuyên đề đạo hàm, khảo sát hàm số, cực trị và tiệm cận. Giúp đạt điểm tối đa môn Toán THPT Quốc gia.',
    });

    // Tạo các Bài giảng cho Khóa 1
    const lesson1 = await Lesson.create({
      title: 'Bài 1: Công thức nghiệm của phương trình bậc hai',
      course: course1._id,
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      content: `Trong toán học, phương trình bậc hai một ẩn là phương trình có dạng:

$$ ax^2 + bx + c = 0 \\quad (a \\neq 0) $$

**Công thức nghiệm:**
Biệt thức (Delta) được tính bằng công thức:
$$ \\Delta = b^2 - 4ac $$

* Nếu $\\Delta > 0$: Phương trình có 2 nghiệm phân biệt:
  $$ x_{1,2} = \\frac{-b \\pm \\sqrt{\\Delta}}{2a} $$
* Nếu $\\Delta = 0$: Phương trình có nghiệm kép:
  $$ x_1 = x_2 = \\frac{-b}{2a} $$
* Nếu $\\Delta < 0$: Phương trình vô nghiệm.`,
    });

    const lesson2 = await Lesson.create({
      title: 'Bài 2: Hệ thức Vi-ét và Ứng dụng',
      course: course1._id,
      videoUrl: 'https://drive.google.com/file/d/1FD84JIt3zJr2mzWIhUQpGWQSzQkmwC-s/preview',
      content: `**Hệ thức Vi-ét:**
Nếu phương trình $ax^2 + bx + c = 0$ có 2 nghiệm $x_1, x_2$ thì:

* Tổng 2 nghiệm: $S = x_1 + x_2 = -\\frac{b}{a}$
* Tích 2 nghiệm: $P = x_1 \\cdot x_2 = \\frac{c}{a}$

Ứng dụng để tìm hai số khi biết tổng và tích của chúng.`,
    });

    course1.chapters = [{
      title: 'Chương 1: Kiến thức nền tảng',
      lessons: [lesson1._id, lesson2._id]
    }];
    await course1.save();

    const lesson3 = await Lesson.create({
      title: 'Bài 1: Tính đơn điệu của hàm số',
      course: course2._id,
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      content: `Xét dấu của đạo hàm $y'$ để tìm khoảng đồng biến, nghịch biến của hàm số.

**Định lý:**
Cho hàm số $y = f(x)$ có đạo hàm trên $K$.
* Nếu $f'(x) > 0 \\, \\forall x \\in K$ thì hàm số đồng biến trên $K$.
* Nếu $f'(x) < 0 \\, \\forall x \\in K$ thì hàm số nghịch biến trên $K$.`,
    });

    course2.chapters = [{
      title: 'Chương 1: Khảo sát hàm số',
      lessons: [lesson3._id]
    }];
    await course2.save();

    // Exercises
    const Exercise = require('../models/Exercise');

    await Exercise.create([
      {
        lesson: lesson1._id,
        question: 'Biệt thức Delta của phương trình ax^2 + bx + c = 0 được tính bằng công thức nào?',
        options: ['Delta = b^2 - 4ac', 'Delta = b^2 + 4ac', 'Delta = a^2 - 4bc', 'Delta = -b +- sqrt(Delta)'],
        correctAnswer: 'Delta = b^2 - 4ac',
        type: 'multiple_choice'
      },
      {
        lesson: lesson1._id,
        question: 'Phương trình x^2 - 4x + 4 = 0 có bao nhiêu nghiệm?',
        options: ['Vô nghiệm', 'Nghiệm kép x = 2', 'Nghiệm kép x = -2', 'Hai nghiệm phân biệt'],
        correctAnswer: 'Nghiệm kép x = 2',
        type: 'multiple_choice'
      }
    ]);

    await Exercise.create([
      {
        lesson: lesson2._id,
        question: 'Theo hệ thức Vi-ét, tổng hai nghiệm của phương trình là:',
        options: ['S = c/a', 'S = -b/a', 'S = b/a', 'S = -c/a'],
        correctAnswer: 'S = -b/a',
        type: 'multiple_choice'
      }
    ]);

    // === Tạo đề thi mẫu ===
    const Exam = require('../models/Exam');
    await Exam.create({
      title: 'Đề kiểm tra 15 phút - Phương trình bậc hai',
      description: 'Kiểm tra nhanh kiến thức về phương trình bậc hai lớp 9. Gồm trắc nghiệm, đúng/sai và trả lời ngắn.',
      grade: 9,
      duration: 15,
      createdBy: teacherUser._id,
      questions: [
        {
          type: 'multiple_choice',
          content: 'Phương trình 2x² - 5x + 3 = 0 có biệt thức Δ bằng bao nhiêu?',
          options: ['Δ = 1', 'Δ = -1', 'Δ = 49', 'Δ = 25'],
          correctAnswer: 'A'
        },
        {
          type: 'multiple_choice',
          content: 'Nghiệm của phương trình x² - 9 = 0 là:',
          options: ['x = 3', 'x = -3', 'x = 3 hoặc x = -3', 'x = 9'],
          correctAnswer: 'C'
        },
        {
          type: 'multiple_choice',
          content: 'Phương trình x² + 2x + 5 = 0 thuộc loại nào?',
          options: ['Có 2 nghiệm phân biệt', 'Có nghiệm kép', 'Vô nghiệm', 'Có vô số nghiệm'],
          correctAnswer: 'C'
        },
        {
          type: 'true_false',
          content: 'Xét các mệnh đề sau về phương trình bậc hai ax² + bx + c = 0:',
          options: [
            'Phương trình bậc hai luôn có ít nhất một nghiệm thực',
            'Nếu Δ = 0 thì phương trình có nghiệm kép',
            'Nếu Δ < 0 thì phương trình vô nghiệm trong tập số thực',
            'Tích hai nghiệm luôn bằng c/a khi phương trình có nghiệm'
          ],
          correctAnswer: '{"0":"Sai","1":"Đúng","2":"Đúng","3":"Đúng"}'
        },
        {
          type: 'true_false',
          content: 'Cho phương trình x² - 5x + 6 = 0. Xét các mệnh đề:',
          options: [
            'Phương trình có 2 nghiệm phân biệt',
            'Tổng hai nghiệm bằng 5',
            'Tích hai nghiệm bằng -6',
            'Hai nghiệm là x = 2 và x = 3'
          ],
          correctAnswer: '{"0":"Đúng","1":"Đúng","2":"Sai","3":"Đúng"}'
        },
        {
          type: 'short_answer',
          content: 'Tính tổng hai nghiệm của phương trình x² - 7x + 12 = 0 (nhập số).',
          options: [],
          correctAnswer: '7'
        }
      ]
    });

    console.log('Seeding dữ liệu thành công!');
  } catch (error) {
    console.error('Lỗi khi seeding dữ liệu:', error);
  }
};

module.exports = seedData;
