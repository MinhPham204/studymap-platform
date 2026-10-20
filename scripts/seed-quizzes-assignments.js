const database = db.getSiblingDB('roadmap_service');
const studentId = '7d27d301-b0d0-4285-96e1-08726d3d38f9';
const studentName = 'Vu Tran';
const teacherId = '15cb7d16-48d0-470c-9116-ffdc4fbd64fb'; // Admin teacher
const now = new Date();
const pastDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

// =========================================================================
// 1. QUIZZES & QUESTIONS
// =========================================================================

const quizzesData = [
  {
    id: 'quiz-html-semantic',
    roadmapId: '7d27d301b0d0428596e10200',
    nodeId: '7d27d301b0d0428596e10200-node-1',
    teacherId: teacherId,
    title: 'Trắc nghiệm: HTML Ngữ Nghĩa & Cấu Trúc Trang',
    description: 'Đánh giá kiến thức về các thẻ ngữ nghĩa HTML5, cấu trúc trang web chuẩn SEO và accessibility.',
    durationMinutes: 15,
    maxAttempts: 3,
    questions: [
      {
        id: 'q-html-01',
        text: 'Thẻ ngữ nghĩa nào phù hợp nhất để chứa nội dung chính, độc lập và có thể phân phối lại (như bài viết blog)?',
        explanation: 'Thẻ <article> dùng cho các phần nội dung độc lập, hoàn chỉnh như bài viết blog, bình luận, tin tức.',
        points: 2,
        options: [
          { text: '<section>', isCorrect: false },
          { text: '<article>', isCorrect: true },
          { text: '<div>', isCorrect: false },
          { text: '<aside>', isCorrect: false }
        ]
      },
      {
        id: 'q-html-02',
        text: 'Thẻ nào nên được sử dụng để cung cấp thanh điều hướng chứa các liên kết chính của trang web?',
        explanation: 'Thẻ <nav> đại diện cho một phần của trang liên kết đến các trang khác hoặc các phần trong trang hiện tại.',
        points: 2,
        options: [
          { text: '<nav>', isCorrect: true },
          { text: '<header>', isCorrect: false },
          { text: '<menu>', isCorrect: false },
          { text: '<links>', isCorrect: false }
        ]
      },
      {
        id: 'q-html-03',
        text: 'Thuộc tính "alt" trong thẻ <img> có vai trò gì quan trọng nhất?',
        explanation: 'alt cung cấp văn bản thay thế cho công cụ hỗ trợ người khiếm thị (screen reader) và khi ảnh không tải được.',
        points: 3,
        options: [
          { text: 'Đổi kích thước ảnh hiển thị', isCorrect: false },
          { text: 'Cung cấp văn bản mô tả thay thế hỗ trợ Accessibility và SEO', isCorrect: true },
          { text: 'Đặt tiêu đề tooltip khi di chuột vào ảnh', isCorrect: false },
          { text: 'Chỉ định định dạng ảnh nén', isCorrect: false }
        ]
      },
      {
        id: 'q-html-04',
        text: 'Trong một trang HTML chuẩn, có nên có nhiều thẻ <h1> không?',
        explanation: 'Chuẩn SEO và Accessibility khuyến nghị mỗi trang chỉ nên có duy nhất 1 thẻ <h1> đại diện cho tiêu đề chính.',
        points: 3,
        options: [
          { text: 'Có, bao nhiêu thẻ <h1> cũng được', isCorrect: false },
          { text: 'Không, chỉ nên có 1 thẻ <h1> duy nhất trên mỗi trang', isCorrect: true },
          { text: 'Tối đa 5 thẻ <h1>', isCorrect: false },
          { text: 'Chỉ dùng <h1> trong thẻ <footer>', isCorrect: false }
        ]
      }
    ]
  },
  {
    id: 'quiz-css-boxmodel',
    roadmapId: '7d27d301b0d0428596e10200',
    nodeId: '7d27d301b0d0428596e10200-node-2',
    teacherId: teacherId,
    title: 'Kiểm tra: CSS Box Model & Flexbox Bố Cục',
    description: 'Thử thách về cách tính kích thước phần tử trong Box Model và các thuộc tính căn chỉnh của Flexbox.',
    durationMinutes: 20,
    maxAttempts: 3,
    questions: [
      {
        id: 'q-css-01',
        text: 'Khi đặt box-sizing: border-box;, thuộc tính width của phần tử sẽ bao gồm những gì?',
        explanation: 'border-box tính width bao gồm Content, Padding và Border. Không bao gồm Margin.',
        points: 2,
        options: [
          { text: 'Chỉ content', isCorrect: false },
          { text: 'Content + Padding + Border', isCorrect: true },
          { text: 'Content + Padding + Border + Margin', isCorrect: false },
          { text: 'Content + Margin', isCorrect: false }
        ]
      },
      {
        id: 'q-css-02',
        text: 'Trong Flexbox, thuộc tính nào dùng để căn chỉnh các item theo trục chính (Main Axis)?',
        explanation: 'justify-content dùng để căn chỉnh các item theo trục chính (mặc định là trục ngang row).',
        points: 3,
        options: [
          { text: 'align-items', isCorrect: false },
          { text: 'justify-content', isCorrect: true },
          { text: 'align-content', isCorrect: false },
          { text: 'flex-direction', isCorrect: false }
        ]
      },
      {
        id: 'q-css-03',
        text: 'Thuộc tính nào giúp đưa phần tử con ra chính giữa cả chiều ngang và chiều dọc trong Flexbox container?',
        explanation: 'Kết hợp justify-content: center và align-items: center sẽ căn giữa hoàn hảo.',
        points: 3,
        options: [
          { text: 'justify-content: center; align-items: center;', isCorrect: true },
          { text: 'text-align: center; vertical-align: middle;', isCorrect: false },
          { text: 'align-self: center; margin: 0 auto;', isCorrect: false },
          { text: 'flex: 1;', isCorrect: false }
        ]
      }
    ]
  },
  {
    id: 'quiz-java-oop',
    roadmapId: '7d27d301b0d0428596e10201',
    nodeId: '7d27d301b0d0428596e10201-node-2',
    teacherId: teacherId,
    title: 'Trắc nghiệm: 4 Tính Chất OOP trong Java',
    description: 'Kiểm tra hiểu biết sâu sắc về Đóng gói, Kế thừa, Đa hình và Trừu tượng trong Java hiện đại.',
    durationMinutes: 15,
    maxAttempts: 5,
    questions: [
      {
        id: 'q-oop-01',
        text: 'Tính chất nào trong OOP giúp ẩn giấu dữ liệu nội bộ và chỉ cho phép truy cập qua các method công khai?',
        explanation: 'Đóng gói (Encapsulation) bảo vệ trạng thái của đối tượng bằng cách đặt các biến ở mức private.',
        points: 2,
        options: [
          { text: 'Kế thừa (Inheritance)', isCorrect: false },
          { text: 'Đóng gói (Encapsulation)', isCorrect: true },
          { text: 'Đa hình (Polymorphism)', isCorrect: false },
          { text: 'Trừu tượng (Abstraction)', isCorrect: false }
        ]
      },
      {
        id: 'q-oop-02',
        text: 'Trong Java, một class có thể kế thừa (extends) trực tiếp từ bao nhiêu class cha?',
        explanation: 'Java không hỗ trợ đa kế thừa class trực tiếp; một class chỉ có thể extends duy nhất 1 class cha.',
        points: 2,
        options: [
          { text: 'Duy nhất 1 class', isCorrect: true },
          { text: 'Không giới hạn', isCorrect: false },
          { text: 'Tối đa 2 class', isCorrect: false },
          { text: 'Tùy thuộc vào phiên bản Java', isCorrect: false }
        ]
      },
      {
        id: 'q-oop-03',
        text: 'Nạp chồng phương thức (Method Overloading) là biểu hiện của loại đa hình nào?',
        explanation: 'Method Overloading xảy ra lúc biên dịch (Compile-time polymorphism / Static polymorphism).',
        points: 3,
        options: [
          { text: 'Runtime Polymorphism', isCorrect: false },
          { text: 'Compile-time Polymorphism', isCorrect: true },
          { text: 'Dynamic Binding', isCorrect: false },
          { text: 'Interface Polymorphism', isCorrect: false }
        ]
      }
    ]
  },
  {
    id: 'quiz-spring-boot',
    roadmapId: '7d27d301b0d0428596e10201',
    nodeId: '7d27d301b0d0428596e10201-node-4',
    teacherId: teacherId,
    title: 'Kiến Trúc Spring Boot & Dependency Injection',
    description: 'Đánh giá kiến thức về IoC Container, Bean lifecycle và cơ chế Dependency Injection của Spring.',
    durationMinutes: 20,
    maxAttempts: 3,
    questions: [
      {
        id: 'q-spring-01',
        text: 'Cách thức Dependency Injection nào được đội ngũ Spring Framework khuyến nghị nhất hiện nay?',
        explanation: 'Constructor Injection được khuyến nghị vì đảm bảo tính bất biến (immutability), dễ viết unit test.',
        points: 3,
        options: [
          { text: 'Field Injection (@Autowired trên field)', isCorrect: false },
          { text: 'Constructor Injection (qua hàm khởi tạo)', isCorrect: true },
          { text: 'Setter Injection', isCorrect: false },
          { text: 'Interface Injection', isCorrect: false }
        ]
      },
      {
        id: 'q-spring-02',
        text: 'Scope mặc định của một Spring Bean là gì?',
        explanation: 'Mặc định Spring Bean là Singleton (chỉ có 1 instance duy nhất trong ApplicationContext).',
        points: 2,
        options: [
          { text: 'Prototype', isCorrect: false },
          { text: 'Singleton', isCorrect: true },
          { text: 'Request', isCorrect: false },
          { text: 'Session', isCorrect: false }
        ]
      }
    ]
  },
  {
    id: 'quiz-fullstack-react',
    roadmapId: 'rm-vutrang-fullstack-2026',
    nodeId: 'rm-vutrang-fullstack-2026-node-1',
    teacherId: studentId, // owned by vutrang
    title: 'Thử Thách: React 19 Hooks & TypeScript Căn Bản',
    description: 'Trắc nghiệm tự kiểm tra kiến thức về React 19, Server Actions và cách định kiểu với TypeScript.',
    durationMinutes: 15,
    maxAttempts: 5,
    questions: [
      {
        id: 'q-react-01',
        text: 'Trong React 19, hook nào thay thế cho useFormState để xử lý form action?',
        explanation: 'useActionState là hook chính thức trong React 19 để quản lý trạng thái form và pending status.',
        points: 3,
        options: [
          { text: 'useActionState', isCorrect: true },
          { text: 'useFormStatus', isCorrect: false },
          { text: 'useOptimistic', isCorrect: false },
          { text: 'useTransition', isCorrect: false }
        ]
      },
      {
        id: 'q-react-02',
        text: 'Trong TypeScript, từ khóa nào dùng để tạo ra một type mới bằng cách chọn ra một số thuộc tính từ interface có sẵn?',
        explanation: 'Pick<T, K> cho phép chọn tập con các thuộc tính từ type T.',
        points: 3,
        options: [
          { text: 'Omit', isCorrect: false },
          { text: 'Pick', isCorrect: true },
          { text: 'Partial', isCorrect: false },
          { text: 'Record', isCorrect: false }
        ]
      }
    ]
  }
];

// Seed Quizzes and Questions
quizzesData.forEach((qData) => {
  const questionsList = [];

  qData.questions.forEach((question, qIdx) => {
    const optionsList = question.options.map((opt, optIdx) => ({
      id: `${question.id}-opt-${optIdx + 1}`,
      question_id: question.id,
      option_text: opt.text,
      is_correct: opt.isCorrect,
      order_index: optIdx + 1,
      deleted: false,
      _class: 'com.techmap.learning.entity.Option'
    }));

    const questionDoc = {
      _id: question.id,
      quiz_id: qData.id,
      question_text: question.text,
      question_type: 'MULTIPLE_CHOICE',
      points: question.points,
      order_index: qIdx + 1,
      explanation: question.explanation,
      correct_answer: optionsList.find(o => o.is_correct).id,
      options: optionsList,
      created_at: pastDate,
      updated_at: pastDate,
      deleted: false,
      _class: 'com.techmap.learning.entity.Question'
    };

    database.Question.updateOne(
      { _id: question.id },
      { $set: questionDoc },
      { upsert: true }
    );

    questionsList.push(questionDoc);
  });

  const quizDoc = {
    _id: qData.id,
    title: qData.title,
    description: qData.description,
    teacher_id: qData.teacherId,
    roadmap_id: qData.roadmapId,
    node_id: qData.nodeId,
    visible: true,
    start_date: pastDate,
    end_date: futureDate,
    duration_minutes: qData.durationMinutes,
    max_attempts: qData.maxAttempts,
    questions: questionsList,
    created_at: pastDate,
    updated_at: now,
    deleted: false,
    _class: 'com.techmap.learning.entity.Quiz'
  };

  database.Quiz.updateOne(
    { _id: qData.id },
    { $set: quizDoc },
    { upsert: true }
  );
});

// =========================================================================
// 2. QUIZ ATTEMPT (Kết quả làm bài mẫu của học viên vutrang)
// =========================================================================

const attemptId = 'attempt-vutrang-html-01';
database.QuizAttempt.updateOne(
  { _id: attemptId },
  {
    $set: {
      quiz_id: 'quiz-html-semantic',
      student_id: studentId,
      student_name: studentName,
      score: 10,
      completion_time_seconds: 345,
      attempt_number: 1,
      is_passed: true,
      started_at: new Date(Date.now() - 3600 * 1000),
      submitted_at: new Date(Date.now() - 3255 * 1000),
      created_at: new Date(Date.now() - 3600 * 1000),
      updated_at: new Date(Date.now() - 3255 * 1000),
      deleted: false,
      _class: 'com.techmap.learning.entity.QuizAttempt'
    }
  },
  { upsert: true }
);

// =========================================================================
// 3. ASSIGNMENTS (Bài tập thực hành)
// =========================================================================

const assignmentsData = [
  {
    id: 'asg-web-todolist',
    roadmapId: '7d27d301b0d0428596e10200',
    teacherId: teacherId,
    title: 'Thực hành: Xây dựng ứng dụng TodoList với JavaScript DOM',
    description: 'Yêu cầu: Viết ứng dụng quản lý công việc TodoList thuần HTML/CSS/JS. Chức năng gồm: thêm việc mới, tích chọn hoàn thành, xóa công việc và lưu trạng thái vào LocalStorage.',
    type: 'TEXT_SUBMISSION',
    visible: true,
    fileUrl: '',
    startDate: pastDate,
    endDate: futureDate
  },
  {
    id: 'asg-web-landing-page',
    roadmapId: '7d27d301b0d0428596e10200',
    teacherId: teacherId,
    title: 'Bài tập lớn: Thiết kế Portfolio Cá Nhân Chuẩn Responsive',
    description: 'Yêu cầu: Thiết kế và lập trình website Portfolio cá nhân gồm 4 phần: Hero banner, Kỹ năng (Skills), Dự án nổi bật (Projects) và Liên hệ (Contact). Yêu cầu nộp file ZIP mã nguồn đầy đủ.',
    type: 'FILE_UPLOAD',
    visible: true,
    fileUrl: 'https://example.com/assets/portfolio-spec.pdf',
    startDate: pastDate,
    endDate: futureDate
  },
  {
    id: 'asg-java-rest-api',
    roadmapId: '7d27d301b0d0428596e10201',
    teacherId: teacherId,
    title: 'Thiết kế RESTful API Quản lý Thư viện (Book Management)',
    description: 'Yêu cầu: Định nghĩa và mô tả kiến trúc các endpoint: GET /api/v1/books, POST /api/v1/books, PUT /api/v1/books/{id}, DELETE /api/v1/books/{id}. Kèm mã trạng thái HTTP (200, 201, 400, 404).',
    type: 'TEXT_SUBMISSION',
    visible: true,
    fileUrl: '',
    startDate: pastDate,
    endDate: futureDate
  },
  {
    id: 'asg-fullstack-dashboard',
    roadmapId: 'rm-vutrang-fullstack-2026',
    teacherId: studentId,
    title: 'Dự án thực tế: Xây dựng Dashboard Quản trị với React & Tailwind',
    description: 'Triển khai giao diện bảng điều khiển thống kê (Stats card, Line chart, Data table) tích hợp xác thực Keycloak.',
    type: 'FILE_UPLOAD',
    visible: true,
    fileUrl: '',
    startDate: pastDate,
    endDate: futureDate
  }
];

assignmentsData.forEach((asg) => {
  database.Assignment.updateOne(
    { _id: asg.id },
    {
      $set: {
        roadmap_id: asg.roadmapId,
        teacher_id: asg.teacherId,
        title: asg.title,
        description: asg.description,
        type: asg.type,
        visible: asg.visible,
        start_date: asg.startDate,
        end_date: asg.endDate,
        file_url: asg.fileUrl,
        created_date: pastDate,
        updated_date: now,
        is_deleted: false,
        _class: 'com.techmap.learning.entity.Assignment'
      }
    },
    { upsert: true }
  );
});

// =========================================================================
// 4. ASSIGNMENT SUBMISSION (Bài nộp mẫu đã được chấm điểm)
// =========================================================================

const submissionId = 'sub-vutrang-todolist-01';
database.AssignmentSubmission.updateOne(
  { _id: submissionId },
  {
    $set: {
      assignment_id: 'asg-web-todolist',
      roadmap_id: '7d27d301b0d0428596e10200',
      student_id: studentId,
      student_name: studentName,
      text_content: 'Dạ em chào Thầy/Cô, em xin nộp bài làm TodoList ạ!\n\nMã nguồn em đã hoàn thiện đầy đủ:\n1. Tương tác DOM qua querySelector và addEventListener.\n2. Lưu trữ danh sách vào LocalStorage qua JSON.stringify.\n3. Đã bổ sung hiệu ứng gạch ngang khi công việc hoàn thành và animation xóa mượt mà.',
      file_ids: [],
      file_urls: [],
      status: 'GRADED',
      grade: 95,
      feedback: 'Bài làm rất tốt và chỉn chu! Giao diện sáng sủa, xử lý LocalStorage chuẩn xác. Tiếp tục phát huy nhé em!',
      submitted_at: new Date(Date.now() - 24 * 60 * 60 * 1000),
      created_date: new Date(Date.now() - 24 * 60 * 60 * 1000),
      updated_date: now,
      is_deleted: false,
      _class: 'com.techmap.learning.entity.AssignmentSubmission'
    }
  },
  { upsert: true }
);

print('Seeding completed successfully!');
print('Total Quizzes in DB: ' + database.Quiz.countDocuments({ deleted: false }));
print('Total Questions in DB: ' + database.Question.countDocuments({ deleted: false }));
print('Total Quiz Attempts in DB: ' + database.QuizAttempt.countDocuments({ deleted: false }));
print('Total Assignments in DB: ' + database.Assignment.countDocuments({ is_deleted: false }));
print('Total Submissions in DB: ' + database.AssignmentSubmission.countDocuments({ is_deleted: false }));
