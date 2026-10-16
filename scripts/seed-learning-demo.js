// Run through scripts/seed-learning-demo.ps1 against the local MongoDB container.
// Stable IDs and $setOnInsert preserve existing content and learner progress.
const studentId = process.env.DEMO_STUDENT_ID;
const ownerId = process.env.DEMO_OWNER_ID;
if (!/^[0-9a-f-]{36}$/i.test(studentId || '') || !/^[0-9a-f-]{36}$/i.test(ownerId || '')) {
  throw new Error('Valid Keycloak student and owner UUIDs are required.');
}
const database = db.getSiblingDB('roadmap_service');
const tag = studentId.replaceAll('-', '').slice(0, 20);
const now = new Date();
const courses = [
  {
    name: 'Web căn bản: HTML, CSS và JavaScript',
    category: 'Lập trình Web',
    description: 'Đi từ cấu trúc trang web đến giao diện responsive và tương tác bằng JavaScript. Mỗi bước có nội dung và bài tập nhỏ.',
    topics: [
      ['HTML ngữ nghĩa', 'Dùng header, main, section và footer để mô tả cấu trúc trang. Bài tập: tạo trang giới thiệu bản thân có tiêu đề, ảnh và liên kết.'],
      ['CSS và box model', 'Phân biệt content, padding, border và margin. Bài tập: thiết kế một thẻ thông tin với khoảng cách và màu sắc rõ ràng.'],
      ['Flexbox và Grid', 'Flexbox phù hợp bố cục một chiều; Grid phù hợp bố cục hai chiều. Bài tập: tạo danh sách thẻ có ba cột.'],
      ['Responsive design', 'Dùng media query và kích thước linh hoạt để hỗ trợ điện thoại. Bài tập: chuyển danh sách thẻ thành một cột trên màn hình nhỏ.'],
      ['JavaScript và DOM', 'Dùng querySelector và addEventListener để xử lý tương tác. Bài tập: thêm nút đổi chế độ sáng/tối.'],
      ['Dự án thực hành', 'Kết hợp HTML, CSS và JavaScript thành trang quản lý việc cần làm. Kiểm tra bàn phím, trạng thái rỗng và khả năng đọc trên điện thoại.'],
    ],
    cards: [
      ['HTML dùng để làm gì?', 'Mô tả cấu trúc và ý nghĩa của nội dung trang web.', 'Nghĩ về tiêu đề, đoạn văn và liên kết.'],
      ['CSS box model gồm những phần nào?', 'Content, padding, border và margin.', 'Có bốn lớp.'],
      ['Flexbox khác Grid như thế nào?', 'Flexbox tổ chức một chiều; Grid tổ chức hàng và cột.', 'Một chiều và hai chiều.'],
      ['Media query có tác dụng gì?', 'Áp dụng CSS theo điều kiện như chiều rộng màn hình.', 'Thiết kế responsive.'],
      ['querySelector trả về gì?', 'Phần tử đầu tiên khớp CSS selector, hoặc null nếu không tìm thấy.', 'Khác với querySelectorAll.'],
      ['addEventListener dùng để làm gì?', 'Đăng ký hàm xử lý một sự kiện trên phần tử.', 'Ví dụ sự kiện click.'],
      ['let khác const như thế nào?', 'let cho phép gán lại biến; const không cho phép gán lại tham chiếu của biến.', 'const không làm object bất biến.'],
      ['Vì sao cần dùng alt cho ảnh?', 'Mô tả nội dung ảnh cho công cụ hỗ trợ và khi ảnh không tải được.', 'Khả năng tiếp cận.'],
    ],
  },
  {
    name: 'Java Backend: từ OOP đến REST API',
    category: 'Backend',
    description: 'Ôn Java, thiết kế hướng đối tượng và xây dựng REST API bằng Spring Boot, có validation và xử lý lỗi.',
    topics: [
      ['Java nền tảng', 'Ôn biến, kiểu dữ liệu, điều kiện và vòng lặp. Bài tập: viết chương trình thống kê điểm học tập.'],
      ['Lập trình hướng đối tượng', 'Thực hành đóng gói, kế thừa, đa hình và abstraction. Bài tập: mô hình hóa lớp học và học viên.'],
      ['Collections và Stream', 'So sánh List, Set, Map. Dùng Stream để lọc và chuyển đổi danh sách mà không thay đổi dữ liệu gốc.'],
      ['Spring Boot', 'Tìm hiểu dependency injection và phân chia controller, service, repository. Tạo ứng dụng khởi động được với cấu hình riêng.'],
      ['REST API', 'Thiết kế endpoint và mã HTTP phù hợp. Bài tập: triển khai GET, POST và PUT cho danh sách khóa học.'],
      ['Validation và xử lý lỗi', 'Kiểm tra input tại biên API, trả lỗi thống nhất và viết kiểm thử cho dữ liệu không hợp lệ.'],
    ],
    cards: [
      ['Đóng gói trong OOP là gì?', 'Ẩn trạng thái nội bộ và cung cấp phương thức truy cập có kiểm soát.', 'Tránh truy cập trực tiếp mọi field.'],
      ['List khác Set như thế nào?', 'List giữ thứ tự và có thể chứa phần tử trùng; Set không chứa phần tử trùng theo quy tắc equality.', 'Tính duy nhất.'],
      ['Map lưu dữ liệu như thế nào?', 'Theo cặp key và value, mỗi key là duy nhất.', 'Tra cứu bằng key.'],
      ['Dependency injection là gì?', 'Đối tượng nhận các dependency từ bên ngoài thay vì tự khởi tạo chúng.', 'Constructor injection.'],
      ['Controller có vai trò gì?', 'Nhận HTTP request, gọi nghiệp vụ và trả HTTP response.', 'Biên giao tiếp của API.'],
      ['HTTP 201 có ý nghĩa gì?', 'Request đã tạo thành công một tài nguyên mới.', 'Thường dùng khi POST tạo dữ liệu.'],
      ['HTTP 400 khác HTTP 401 như thế nào?', '400 là request không hợp lệ; 401 là thiếu hoặc không có thông tin xác thực hợp lệ.', 'Input và authentication.'],
      ['Vì sao dùng DTO?', 'Định nghĩa dữ liệu trao đổi của API và tách nó khỏi mô hình lưu trữ.', 'Không trả toàn bộ entity.'],
    ],
  },
  {
    name: 'SQL và PostgreSQL cho người mới',
    category: 'Cơ sở dữ liệu',
    description: 'Thực hành truy vấn, quan hệ giữa bảng, transaction và index với PostgreSQL.',
    topics: [
      ['Bảng và kiểu dữ liệu', 'Tạo bảng với kiểu dữ liệu phù hợp. Bài tập: tạo bảng students và courses.'],
      ['SELECT và WHERE', 'Lọc, sắp xếp và giới hạn kết quả bằng WHERE, ORDER BY và LIMIT.'],
      ['JOIN', 'Kết hợp dữ liệu từ nhiều bảng. Bài tập: tìm khóa học mà mỗi học viên đã đăng ký.'],
      ['GROUP BY', 'Thống kê bằng COUNT, SUM, AVG và lọc nhóm với HAVING.'],
      ['Khóa và ràng buộc', 'Dùng PRIMARY KEY, FOREIGN KEY, UNIQUE và NOT NULL để đảm bảo tính hợp lệ của dữ liệu.'],
      ['Transaction và index', 'Thực hành BEGIN, COMMIT, ROLLBACK; dùng EXPLAIN để xem kế hoạch truy vấn trước khi thêm index.'],
    ],
    cards: [
      ['PRIMARY KEY có vai trò gì?', 'Định danh duy nhất một hàng và không cho phép giá trị NULL.', 'Định danh hàng.'],
      ['FOREIGN KEY dùng để làm gì?', 'Đảm bảo quan hệ tham chiếu tới một khóa hợp lệ ở bảng khác.', 'Toàn vẹn tham chiếu.'],
      ['WHERE khác HAVING như thế nào?', 'WHERE lọc hàng trước khi nhóm; HAVING lọc kết quả sau GROUP BY.', 'Trước và sau khi nhóm.'],
      ['INNER JOIN trả về gì?', 'Các hàng có giá trị khớp theo điều kiện join ở cả hai phía.', 'Phần giao.'],
      ['LEFT JOIN giữ lại những hàng nào?', 'Tất cả hàng bên trái, kể cả khi không có hàng khớp bên phải.', 'Bên phải có thể NULL.'],
      ['COMMIT dùng để làm gì?', 'Xác nhận các thay đổi của transaction.', 'Kết thúc thành công.'],
      ['ROLLBACK dùng để làm gì?', 'Hủy các thay đổi chưa commit trong transaction.', 'Quay lại trạng thái trước transaction.'],
      ['Index có đánh đổi gì?', 'Có thể tăng tốc truy vấn nhưng tốn dung lượng và chi phí cập nhật khi ghi dữ liệu.', 'Đọc nhanh hơn không miễn phí.'],
    ],
  },
];

const roadmapIds = [];
const setIds = [];
courses.forEach((course, index) => {
  const categoryId = tag + (0x100 + index).toString(16).padStart(4, '0');
  const category = database.RoadMapCategory.findOne({name: course.category, is_deleted: false});
  const selectedCategoryId = category ? category._id : categoryId;
  database.RoadMapCategory.updateOne({_id: selectedCategoryId}, {$setOnInsert: {
    name: course.category, description: 'Chủ đề học tập mẫu cho môi trường local.',
    created_date: now, updated_date: now, is_deleted: false,
    _class: 'com.techmap.roadmap.entity.RoadmapCategory',
  }}, {upsert: true});
  const roadmapId = tag + (0x200 + index).toString(16).padStart(4, '0');
  const nodes = course.topics.map(([label, content], nodeIndex) => ({
    nodeId: `${roadmapId}-node-${nodeIndex + 1}`, label,
    content: `<h2>${label}</h2><p>${content}</p>`, nodeType: 'TOPIC_NODE', resources: [],
    style: {position: {x: nodeIndex % 2 === 0 ? 60 : 380, y: Math.floor(nodeIndex / 2) * 180},
      width: 240, height: 80, backgroundColor: '#eff6ff', borderColor: '#2563eb', borderRadius: 12},
  }));
  const edges = nodes.slice(1).map((node, edgeIndex) => ({
    edgeId: `${roadmapId}-edge-${edgeIndex + 1}`, source: nodes[edgeIndex].nodeId,
    target: node.nodeId, style: {stroke: '#64748b'},
  }));
  database.RoadMap.updateOne({_id: roadmapId}, {$setOnInsert: {
    ownerId, name: course.name, description: course.description,
    nodes, edges, scope: 'PUBLIC', permissions: [], imageUrl: '', creationSource: 'MANUAL',
    category: new DBRef('RoadMapCategory', selectedCategoryId), resources: [],
    created_date: now, updated_date: now, is_deleted: false,
    _class: 'com.techmap.roadmap.entity.RoadMap',
  }}, {upsert: true});
  database.RoadMap.updateOne({_id: roadmapId}, {$addToSet: {
    permissions: {userId: studentId, permission: 'VIEW', role: 'STUDENT'},
  }});
  const setId = `memap-demo-${tag}-flashcards-${index + 1}`;
  database.FlashcardSet.updateOne({_id: setId}, {$setOnInsert: {
    title: `${course.category}: ôn tập nhanh`, description: `8 thẻ ôn tập cho ${course.name}.`,
    teacher_id: ownerId, roadmap_id: roadmapId, node_id: null,
    visible: true, start_date: null, end_date: null, deleted: false,
    created_at: now, updated_at: now,
    cards: course.cards.map(([frontContent, backContent, hint], cardIndex) => ({
      id: `${setId}-card-${cardIndex + 1}`, frontContent, backContent, hint, orderIndex: cardIndex,
    })), _class: 'com.techmap.learning.entity.FlashcardSet',
  }}, {upsert: true});
  roadmapIds.push(roadmapId);
  setIds.push(setId);
});

const revisionId = tag + '0203';
database.RoadMap.updateOne({_id: revisionId}, {$setOnInsert: {
  ownerId, name: 'Kế hoạch ôn tập: 4 tuần xây nền tảng',
  description: 'Roadmap chia sẻ riêng cho học viên: ôn Web, Java, SQL và tổng kết bằng một dự án nhỏ.',
  nodes: ['Tuần 1: Web căn bản', 'Tuần 2: Java và REST', 'Tuần 3: SQL và PostgreSQL', 'Tuần 4: Dự án tổng kết'].map((label, index) => ({
    nodeId: `${revisionId}-node-${index + 1}`, label, nodeType: 'TOPIC_NODE',
    content: `<h2>${label}</h2><p>Học roadmap tương ứng, ôn flashcard và ghi lại những câu hỏi cần trao đổi.</p>`,
    resources: [], style: {position: {x: 150, y: index * 150}, width: 260, height: 80},
  })),
  edges: [0, 1, 2].map(index => ({edgeId: `${revisionId}-edge-${index + 1}`,
    source: `${revisionId}-node-${index + 1}`, target: `${revisionId}-node-${index + 2}`, style: {}})),
  scope: 'GROUP', permissions: [], imageUrl: '', creationSource: 'MANUAL', resources: [],
  created_date: now, updated_date: now, is_deleted: false, _class: 'com.techmap.roadmap.entity.RoadMap',
}}, {upsert: true});
database.RoadMap.updateOne({_id: revisionId}, {$addToSet: {
  permissions: {userId: studentId, permission: 'VIEW', role: 'STUDENT'},
}});
roadmapIds.push(revisionId);

const summary = {
  roadmaps: database.RoadMap.countDocuments({_id: {$in: roadmapIds}, is_deleted: false}),
  community: database.RoadMap.countDocuments({_id: {$in: roadmapIds}, scope: 'PUBLIC', is_deleted: false}),
  flashcardSets: database.FlashcardSet.countDocuments({_id: {$in: setIds}, visible: true, deleted: false}),
  cards: database.FlashcardSet.find({_id: {$in: setIds}}).toArray().reduce((count, set) => count + set.cards.length, 0),
};
if (summary.roadmaps !== 4 || summary.community !== 3 || summary.flashcardSets !== 3 || summary.cards !== 24) {
  throw new Error('Unexpected demo data counts: ' + JSON.stringify(summary));
}
print(JSON.stringify(summary));
