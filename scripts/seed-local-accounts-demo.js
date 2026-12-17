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


// Chỉ chạy qua seed-local-accounts-demo.ps1 trên Docker local đã xác minh.
// Bộ courses được nhúng phía trên; mọi ghi dữ liệu là insert-only, có transaction.
const teacher = process.env.DEMO_TEACHER_ID;
const student = process.env.DEMO_STUDENT_ID;
const apply = process.env.DEMO_WRITE === 'true';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
if (!uuid.test(teacher || '') || !uuid.test(student || '') || teacher === student) throw Error('Invalid account IDs');
const prefix = `local-accounts-v1-${teacher.slice(0, 8)}`;
const now = new Date();
const start = new Date(now.getTime() - 86400000);
const end = new Date(now.getTime() + 180 * 86400000);
const docs = [];
const add = (collection, doc) => docs.push({collection, doc});
const base = id => ({_id: id, created_date: now, updated_date: now, is_deleted: false});
const learning = id => ({_id: id, created_at: now, updated_at: now, deleted: false});
const cls = 'com.techmap.learning.entity.';
const refs = [
  {title: 'MDN — học phát triển Web', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development'},
  {title: 'Java — Learn Java', url: 'https://dev.java/learn/'},
  {title: 'PostgreSQL — SQL Tutorial', url: 'https://www.postgresql.org/docs/current/tutorial.html'}
];
const glossaryTerms = [
  ['HTML','Box model','Flexbox và Grid','Media query','querySelector','addEventListener','let và const','Thuộc tính alt'],
  ['Đóng gói','List và Set','Map','Dependency injection','Controller','HTTP 201','HTTP 400 và 401','DTO'],
  ['PRIMARY KEY','FOREIGN KEY','WHERE và HAVING','INNER JOIN','LEFT JOIN','COMMIT','ROLLBACK','Index']
];
const definitions = courses.map((c, i) => ({...c, sourceIndex: i, scope: 'GROUP', suffix: `course-${i+1}`}));
definitions.push({...courses[0], sourceIndex: 0, scope: 'PUBLIC', suffix: 'community-web',
  name: 'Cộng đồng — thử thách xây dựng Portfolio Web',
  description: 'Roadmap công khai để khám phá ở Community, học theo từng bước và thực hành portfolio. Nội dung demo do teacher-test biên soạn.'});
definitions.push({...courses[1], sourceIndex: 1, scope: 'GROUP', suffix: 'teacher-draft', private: true,
  name: 'Bản soạn riêng của giáo viên — Java Backend',
  description: 'Roadmap demo riêng cho teacher-test, chưa chia sẻ. Dùng để thử editor, nội dung node và quản lý tài liệu.'});
const database = db.getSiblingDB('roadmap_service');
definitions.forEach((course, i) => {
  // Ưu tiên danh mục seed đã tạo; nếu chưa có thì dùng lại danh mục cùng tên để không tạo trùng.
  const ownCategoryId = `${prefix}-category-${course.sourceIndex+1}`;
  const sameName = database.RoadMapCategory.findOne({_id: ownCategoryId}) ? null
    : database.RoadMapCategory.findOne({name: course.category, is_deleted: false});
  const categoryId = sameName ? sameName._id : ownCategoryId;
  if (!sameName && !docs.some(x => x.doc._id === categoryId)) add('RoadMapCategory', {...base(categoryId), name: course.category,
    description: 'Danh mục dữ liệu mẫu local, không thay đổi danh mục có sẵn.', _class: 'com.techmap.roadmap.entity.RoadmapCategory'});
  const rid = `${prefix}-${course.suffix}`;
  const ref = refs[course.sourceIndex];
  const nodes = course.topics.map(([label, text], j) => ({
    nodeId: `${rid}-node-${j+1}`, label: `${String(j+1).padStart(2,'0')}. ${label}`,
    nodeType: 'TOPIC_NODE', resources: [ref],
    content: `<h2>${label}</h2><p>${text}</p><h3>Mục tiêu</h3><ul><li>Giải thích khái niệm bằng lời của mình.</li><li>Áp dụng vào ví dụ nhỏ và kiểm tra kết quả.</li></ul><h3>Kiến thức cốt lõi</h3><p>${course.cards[j][0]} ${course.cards[j][1]}</p><h3>Ví dụ và thực hành</h3><p>${text}</p><ol><li>Ghi đầu vào và kết quả mong đợi.</li><li>Thực hiện ví dụ, lưu lại kết quả.</li><li>Thử một trường hợp sai và giải thích cách sửa.</li></ol><h3>Tự kiểm tra</h3><p>${course.cards[j][0]}</p><details><summary>Gợi ý đáp án</summary><p>${course.cards[j][1]}</p></details><h3>Tài liệu tham khảo</h3><p><a href="${ref.url}" target="_blank" rel="noopener noreferrer">${ref.title}</a></p><p><em>Nội dung mẫu biên soạn sẵn, không phải nội dung vừa sinh bởi AI.</em></p>`,
    style: {position: {x: j%2 ? 480 : 80, y: 220 + Math.floor(j/2)*230}, width: 300, height: 100,
      backgroundColor: ['#eff6ff','#f0fdf4','#fff7ed'][course.sourceIndex], borderColor: ['#2563eb','#16a34a','#ea580c'][course.sourceIndex], borderRadius: 12}
  }));
  nodes.unshift({nodeId: `${rid}-intro`, label: course.name, nodeType: 'NO_TOPIC_NODE', resources: [],
    content: `<h2>${course.name}</h2><p>${course.description}</p><p>Học 6 chủ đề theo sơ đồ. Mở từng node để đọc bài và tài liệu; dùng tab Quiz, Flashcard, Assignment và Glossary để luyện tập.</p>`,
    style: {position: {x: 220,y: 30},width: 400,height: 110,backgroundColor:'#172554',color:'#ffffff',borderRadius:16}});
  nodes.push({nodeId: `${rid}-finish`, label: 'Tổng kết & dự án thực hành', nodeType: 'NO_TOPIC_NODE', resources: [],
    content: '<h2>Tổng kết</h2><p>Ôn tập flashcard, làm quiz và nộp bài tập của roadmap. Kết quả sẽ được tạo khi bạn thực sự thao tác; bộ demo không giả lập điểm hoặc lịch sử học tập.</p>',
    style: {position: {x: 220,y: 950},width: 400,height: 100,backgroundColor:'#fef3c7',borderColor:'#d97706',borderRadius:12}});
  add('RoadMap', {...base(rid),ownerId:teacher,name:course.name,description:course.description,
    nodes,edges:nodes.slice(1).map((n,j)=>({edgeId:`${rid}-edge-${j+1}`,source:nodes[j].nodeId,target:n.nodeId,style:{stroke:'#64748b',strokeWidth:2}})),
    scope:course.scope, permissions:course.private?[]:[{userId:student,permission:'VIEW',role:'STUDENT'}],
    resources:[{id:`${rid}-reference`,fileId:null,url:ref.url,title:ref.title,type:'link',addedAt:now,addedBy:teacher}],
    category:new DBRef('RoadMapCategory',categoryId),imageUrl:'',creationSource:'MANUAL',sourceRevision:NumberLong('0'),knowledgeCheckFence:NumberLong('0'),
    _class:'com.techmap.roadmap.entity.RoadMap'});
  if (course.private) return;
  for (let k=0;k<2;k++) {
    const qid=`${rid}-quiz-${k+1}`;
    const questions=course.cards.slice(k*4,k*4+4).map(([prompt,answer],j)=>{
      const id=`${qid}-q-${j+1}`;
      const tf=j===3;
      const correctIndex=tf?0:(j+k)%4;
      const choices=tf?['Đúng','Sai']:[answer,...course.cards.filter(c=>c[1]!==answer).slice(0,3).map(c=>c[1])];
      if(!tf) [choices[0],choices[correctIndex]]=[choices[correctIndex],choices[0]];
      return {...learning(id),quiz_id:qid,question_text:tf?`Nhận định: ${answer}`:prompt,
        question_type:tf?'TRUE_FALSE':'MULTIPLE_CHOICE',points:1,order_index:j,explanation:answer,
        correct_answer:tf?'true':`${id}-o-${correctIndex+1}`,options:choices.map((text,o)=>({
          ...learning(`${id}-o-${o+1}`),question_id:id,option_text:text,is_correct:o===correctIndex,order_index:o,_class:cls+'Option'})),_class:cls+'Question'};
    });
    add('Quiz',{...learning(qid),title:`${course.name} — Quiz ${k+1}`,description:'4 câu hỏi mẫu có đáp án và giải thích. Chưa có lịch sử làm bài.',
      teacher_id:teacher,roadmap_id:rid,node_id:`${rid}-node-${k*3+1}`,visible:true,start_date:start,end_date:end,duration_minutes:15,max_attempts:20,questions,_class:cls+'Quiz'});
    questions.forEach(q=>add('Question',q));
  }
  add('FlashcardSet',{...learning(`${rid}-flashcards`),title:`${course.name} — 8 thẻ ôn tập`,description:course.description,
    teacher_id:teacher,roadmap_id:rid,node_id:`${rid}-node-1`,visible:true,start_date:start,end_date:end,
    cards:course.cards.map(([frontContent,backContent,hint],j)=>({id:`${rid}-card-${j+1}`,frontContent,backContent,hint,orderIndex:j})),_class:cls+'FlashcardSet'});
  ['TEXT_SUBMISSION','FILE_UPLOAD'].forEach((type,k)=>add('Assignment',{
    ...base(`${rid}-assignment-${k+1}`),roadmap_id:rid,teacher_id:teacher,title:`${course.category} — ${k?'báo cáo dự án':'giải thích và vận dụng'}`,
    description:k?`Tạo một báo cáo cho chủ đề ${course.topics[5][0]}. Nộp file gồm mục tiêu, các bước thực hiện, kết quả, một lỗi đã sửa và nguồn tham khảo. Tiêu chí gợi ý: tính đúng đắn, khả năng giải thích, tính rõ ràng. Dùng file thử không chứa dữ liệu cá nhân.`:
      `Giải thích ${course.topics[0][0]} và ${course.topics[1][0]} bằng lời của bạn. Đưa một ví dụ đúng, một ví dụ sai và cách sửa. Kết thúc bằng ba điều bạn còn muốn tìm hiểu. Đây là bài tập demo; không có bài nộp hoặc điểm giả lập.`,
    type,visible:true,start_date:start,end_date:end,file_url:null,_class:cls+'Assignment'}));
  course.cards.forEach(([,definition],j)=>add('GlossaryEntry',{
    ...base(`${rid}-glossary-${j+1}`),roadmap_id:rid,term:glossaryTerms[course.sourceIndex][j],normalized_term:glossaryTerms[course.sourceIndex][j].toLocaleLowerCase('vi').trim(),definition,
    created_by:teacher,_class:'com.techmap.roadmap.entity.GlossaryEntry'}));
});

// Kiểm tra toàn bộ ID/quyền trước khi ghi, không cập nhật document đã tồn tại.
for(const {collection,doc} of docs){
  const old=database.getCollection(collection).findOne({_id:doc._id});
  if(old && ((doc.ownerId && old.ownerId!==teacher)||(doc.teacher_id && old.teacher_id!==teacher)||
    (doc.roadmap_id && old.roadmap_id!==doc.roadmap_id)||(doc.quiz_id && old.quiz_id!==doc.quiz_id))) throw Error(`Conflicting demo ID ${doc._id}`);
}
const counts={}; for(const {collection} of docs) counts[collection]=(counts[collection]||0)+1;
let inserted=0;
if(apply){
  const session=db.getMongo().startSession();
  try {
    session.withTransaction(()=>{inserted=0; const target=session.getDatabase('roadmap_service');
      for(const {collection,doc} of docs) inserted+=target.getCollection(collection).updateOne({_id:doc._id},{$setOnInsert:doc},{upsert:true}).upsertedCount;
    });
  }finally{session.endSession();}
}
// Kiểm chứng các liên kết bằng ID và không ghi lịch sử học giả.
if(apply) for(const {collection,doc} of docs){
  const saved=database.getCollection(collection).findOne({_id:doc._id});
  if(!saved) throw Error(`Missing ${collection}/${doc._id}`);
  if(doc.roadmap_id && !database.RoadMap.findOne({_id:doc.roadmap_id})) throw Error('Missing roadmap reference');
  if(doc.node_id && !database.RoadMap.findOne({_id:doc.roadmap_id,'nodes.nodeId':doc.node_id})) throw Error('Missing node reference');
}
print(JSON.stringify({mode:apply?'apply':'dry-run',database:'roadmap_service',prefix,planned:counts,inserted,
  preserved:apply?docs.length-inserted:null,nodes:40,edges:35,cards:32,roadmaps:docs.filter(x=>x.collection==='RoadMap').map(x=>({id:x.doc._id,name:x.doc.name,scope:x.doc.scope,sharedWithStudent:x.doc.permissions.length>0}))}));

