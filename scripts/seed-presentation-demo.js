// Run through scripts/seed-learning-demo.ps1 against the local MongoDB container.
// Stable IDs and $setOnInsert preserve existing content and learner progress.
const studentId = process.env.DEMO_STUDENT_ID;
const ownerId = process.env.DEMO_OWNER_ID;
if (!/^[0-9a-f-]{36}$/i.test(studentId || '') || !/^[0-9a-f-]{36}$/i.test(ownerId || '')) {
  throw new Error('Valid Keycloak student and owner UUIDs are required.');
}
const database = db.getSiblingDB('roadmap_service');
const tag = 'presentation-v1';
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


// Additional fixture only: never overwrite existing documents or learning history.
const apply = process.env.DEMO_WRITE === 'true';
const documents = [];
const cls = 'com.techmap.learning.entity.';
const base = id => ({_id:id, created_at:now, updated_at:now, deleted:false});
const start = new Date(now.getTime()-86400000);
const end = new Date(now.getTime()+90*86400000);
const add = (collection, doc) => documents.push({collection, doc});
courses.forEach((course, i) => {
  const category = database.RoadMapCategory.findOne({name:course.category,is_deleted:false});
  if (!category) throw new Error('Missing existing category: '+course.category);
  const rid = `${tag}-roadmap-${i+1}`;
  const nodes = course.topics.map(([label,text], j) => ({
    nodeId:`${rid}-node-${j+1}`,label,nodeType:'TOPIC_NODE',resources:[],
    content:`<h2>${label}</h2><p>${text}</p><h3>Câu hỏi ôn tập</h3><p>${course.cards[j][0]}</p><p>${course.cards[j][1]}</p><h3>Thực hành</h3><p>Viết ví dụ minh họa, giải thích kết quả và ghi lại một lỗi thường gặp liên quan đến ${label}.</p>`,
    style:{position:{x:j%2?430:80,y:Math.floor(j/2)*200},width:280,height:90,backgroundColor:'#eff6ff',borderColor:'#2563eb',borderRadius:12}
  }));
  add('RoadMap',{_id:rid,ownerId,name:course.name,description:course.description,
    nodes,edges:nodes.slice(1).map((n,j)=>({edgeId:`${rid}-edge-${j+1}`,source:nodes[j].nodeId,target:n.nodeId,style:{stroke:'#64748b'}})),
    category:new DBRef('RoadMapCategory',category._id),scope:'GROUP',
    permissions:[{userId:studentId,permission:'VIEW',role:'STUDENT'},{userId:ownerId,permission:'OWNER',role:'TEACHER'}],
    sourceRevision:0,resources:[],imageUrl:'',creationSource:'MANUAL',created_date:now,updated_date:now,is_deleted:false,_class:'com.techmap.roadmap.entity.RoadMap'});
  for(let k=0;k<2;k++) {
    const qid=`${rid}-quiz-${k+1}`;
    const questions=course.cards.slice(k*4,k*4+4).map(([prompt,answer,hint],j)=>{
      const id=`${qid}-question-${j+1}`;
      const tf=j===3;
      const choices=tf?['Đúng','Sai']:[answer,...course.cards.filter(c=>c[1]!==answer).slice(0,3).map(c=>c[1])];
      const correctIndex=tf?0:j%4;
      if(!tf) [choices[0],choices[correctIndex]]=[choices[correctIndex],choices[0]];
      return {...base(id),quiz_id:qid,question_text:tf?`Nhận định: ${answer}`:prompt,
        question_type:tf?'TRUE_FALSE':'MULTIPLE_CHOICE',points:1,order_index:j,
        explanation:answer,correct_answer:`${id}-option-${correctIndex+1}`,code_snippet:null,image_url:null,
        options:choices.map((text,o)=>({...base(`${id}-option-${o+1}`),question_id:id,option_text:text,is_correct:o===correctIndex,order_index:o})),_class:cls+'Question'};
    });
    add('Quiz',{...base(qid),title:`${course.category} — kiểm tra ${k+1}`,description:'Quiz mẫu biên soạn sẵn để demo làm bài, không phải kết quả AI vừa sinh.',teacher_id:ownerId,roadmap_id:rid,node_id:nodes[k*3].nodeId,visible:true,start_date:start,end_date:end,duration_minutes:15,max_attempts:20,questions,_class:cls+'Quiz'});
    questions.forEach(q=>add('Question',q));
  }
  add('FlashcardSet',{...base(`${rid}-flashcards`),title:`${course.category} — 8 thẻ ôn tập`,description:course.description,
    teacher_id:ownerId,roadmap_id:rid,node_id:nodes[0].nodeId,visible:true,start_date:start,end_date:end,
    cards:course.cards.map(([frontContent,backContent,hint],j)=>({id:`${rid}-card-${j+1}`,frontContent,backContent,hint,orderIndex:j})),_class:cls+'FlashcardSet'});
  ['TEXT_SUBMISSION','FILE_UPLOAD'].forEach((type,k)=>add('Assignment',{
    _id:`${rid}-assignment-${k+1}`,roadmap_id:rid,teacher_id:ownerId,title:`${course.category} — ${k?'nộp báo cáo thực hành':'giải thích và vận dụng'}`,
    description:k?'Nộp một file báo cáo thực hành gồm: mục tiêu, mã nguồn hoặc truy vấn, kết quả và giải thích. Dùng file thử, không chứa thông tin cá nhân.':`Trình bày ${course.topics[0][0]} bằng lời của bạn. Đưa một ví dụ đúng, một ví dụ sai và giải thích cách sửa. Tiêu chí: đúng kiến thức 5 điểm, ví dụ 3 điểm, diễn đạt 2 điểm.`,
    type,visible:true,start_date:start,end_date:end,file_url:null,created_date:now,updated_date:now,is_deleted:false,_class:cls+'Assignment'
  }));
});
// Preflight every ID before any writes, refusing conflicting ownership or mixed datasets.
let existing=0;
for(const {collection,doc} of documents) {
  const old=database.getCollection(collection).findOne({_id:doc._id});
  if(old) {
    if((doc.ownerId && old.ownerId!==ownerId)||(doc.teacher_id && old.teacher_id!==ownerId)||
       (doc.quiz_id && old.quiz_id!==doc.quiz_id)) throw new Error('Conflicting fixture ID: '+doc._id);
    existing++;
  }
}
let inserted=0;
if(apply) for(const {collection,doc} of documents) {
  const result=database.getCollection(collection).updateOne({_id:doc._id},{$setOnInsert:doc},{upsert:true});
  inserted+=result.upsertedCount;
}
const counts={};
for(const {collection} of documents) counts[collection]=(counts[collection]||0)+1;
if(apply) for(const {collection,doc} of documents) {
  if(!database.getCollection(collection).findOne({_id:doc._id})) throw new Error('Missing inserted fixture '+doc._id);
}
print(JSON.stringify({mode:apply?'apply':'dry-run',database:database.getName(),planned:counts,nodes:18,edges:15,cards:24,existing,inserted,preserved:existing,roadmaps:documents.filter(x=>x.collection==='RoadMap').map(x=>({id:x.doc._id,name:x.doc.name}))}));
