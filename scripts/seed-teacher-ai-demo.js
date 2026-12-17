// Local teacher-test fixture only. Default is dry-run; writes require DEMO_WRITE=true.
// Insert-only: reruns never overwrite an existing roadmap or regenerate questions.
const ownerId = process.env.DEMO_TEACHER_ID;
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ownerId || '')) {
  throw new Error('A verified teacher UUID is required.');
}
const database = db.getSiblingDB('roadmap_service');
const roadmapId = 'b1-ai-teacher-' + ownerId.toLowerCase();
const name = '[B1 AI Test] Java nền tảng — teacher-test';
const existing = database.RoadMap.findOne({_id: roadmapId});
if (existing) {
  if (existing.ownerId !== ownerId || existing.is_deleted !== false) {
    throw new Error('Existing fixture is owned by someone else or deleted; no data changed.');
  }
  print(JSON.stringify({inserted: false, preservedExisting: true, roadmapId, nodeCount: (existing.nodes || []).length}));
} else {
  const category = database.RoadMapCategory.findOne({name: 'Backend', is_deleted: false});
  if (!category) throw new Error('Active shared Backend category missing; no category is created automatically.');
  const lessons = [
    {
      label: '01. Biến và kiểu dữ liệu Java',
      content: `<h2>Biến và kiểu dữ liệu Java</h2>
<p>Biến lưu một giá trị có kiểu xác định. Java có tám kiểu nguyên thủy: byte, short, int, long, float, double, char và boolean. int là số nguyên có dấu 32 bit; long là số nguyên có dấu 64 bit. boolean chỉ nhận true hoặc false. String là kiểu tham chiếu, không phải kiểu nguyên thủy.</p>
<p>Khai báo int age = 20 tạo biến age có giá trị 20. Biểu thức 7 / 2 với hai toán hạng int cho kết quả 3; muốn kết quả 3.5 có thể dùng 7.0 / 2. Ép từ long sang int có thể mất dữ liệu nếu giá trị vượt miền int.</p>
<p>final ngăn gán lại biến sau khi khởi tạo. Với biến tham chiếu final trỏ tới một ArrayList, vẫn có thể thêm phần tử vào danh sách; final không tự làm đối tượng bất biến. String là bất biến: thao tác nối tạo giá trị String mới thay vì sửa chuỗi cũ.</p>
<pre><code>int count = 7; double half = count / 2.0; boolean ready = count &gt; 0;</code></pre>
<p>Cần phân biệt kiểu biến, giá trị biến và đối tượng được tham chiếu. Ví dụ half có giá trị 3.5, ready là true.</p>`
    },
    {
      label: '02. Điều kiện và vòng lặp',
      content: `<h2>Điều kiện và vòng lặp</h2>
<p>if thực thi một nhánh khi điều kiện boolean là true. Chuỗi if, else if, else chọn nhánh đầu tiên có điều kiện đúng; else dùng khi các điều kiện trước đều sai. Dùng == để so sánh giá trị nguyên thủy; với nội dung String thường dùng equals thay vì so sánh tham chiếu bằng ==.</p>
<p>for thích hợp khi biết cấu trúc lặp; while kiểm tra điều kiện trước mỗi lượt, nên có thể không chạy lượt nào. do-while kiểm tra sau thân vòng lặp, nên chạy ít nhất một lượt. break thoát vòng lặp gần nhất, continue bỏ phần còn lại của lượt hiện tại rồi sang bước tiếp theo.</p>
<pre><code>int total = 0;
for (int i = 1; i &lt;= 4; i++) { total += i; }</code></pre>
<p>Sau đoạn trên total bằng 10. Nếu dùng i &lt; 4 thì chỉ cộng 1, 2, 3 và total bằng 6. Điều kiện dừng và bước tăng cần phù hợp để tránh vòng lặp vô hạn. Với mảng {2, 4, 6}, enhanced for có thể đọc từng giá trị để tính tổng 12.</p>`
    },
    {
      label: '03. Phương thức và truyền tham số',
      content: `<h2>Phương thức và truyền tham số</h2>
<p>Phương thức gom một nhiệm vụ có tên, danh sách tham số và kiểu trả về. return kết thúc phương thức và trả giá trị nếu kiểu trả về khác void. Phương thức static thuộc lớp và có thể gọi qua tên lớp; phương thức instance được gọi trên một đối tượng.</p>
<pre><code>static int add(int a, int b) { return a + b; }</code></pre>
<p>add(3, 5) trả về 8. Java luôn truyền tham số theo giá trị. Với int, tham số nhận bản sao số nguyên; thay đổi tham số không thay đổi biến int của bên gọi. Với đối tượng, giá trị được sao chép là tham chiếu: có thể sửa trạng thái đối tượng qua tham chiếu đó, nhưng gán tham số sang đối tượng khác không thay tham chiếu ở bên gọi.</p>
<p>Overload là nhiều phương thức cùng tên nhưng khác danh sách kiểu hoặc số lượng tham số. Chỉ khác kiểu trả về không đủ để overload. Phương thức nên có trách nhiệm rõ và tên biểu đạt hành vi; tách việc tính kết quả khỏi việc in kết quả giúp kiểm thử dễ hơn.</p>`
    },
    {
      label: '04. Lớp, đối tượng và đóng gói',
      content: `<h2>Lớp và đóng gói</h2>
<p>Lớp mô tả thuộc tính và hành vi; đối tượng là một instance cụ thể. Constructor khởi tạo đối tượng, có cùng tên lớp và không khai báo kiểu trả về. Từ khóa this tham chiếu đối tượng hiện tại và giúp phân biệt field với tham số trùng tên.</p>
<p>Đóng gói che giấu trạng thái nội bộ bằng private và cung cấp phương thức có kiểm soát. Ví dụ BankAccount có private balance; deposit chỉ chấp nhận số tiền dương. Không nên cung cấp setter tùy ý cho balance nếu setter phá vỡ quy tắc nghiệp vụ.</p>
<p>Kế thừa dùng extends để mô tả quan hệ lớp con và lớp cha. Override cho phép lớp con cung cấp cách thực hiện khác cho phương thức instance phù hợp của lớp cha. Overload khác override: overload khác danh sách tham số, còn override thay hành vi được kế thừa. Interface mô tả hợp đồng mà lớp có thể implements. Một lớp Java có thể implements nhiều interface nhưng chỉ extends một lớp trực tiếp.</p>
<p>Đa hình cho phép biến có kiểu interface tham chiếu các đối tượng triển khai khác nhau; lời gọi phương thức instance chọn cách thực hiện theo đối tượng thực tế.</p>`
    },
    {
      label: '05. Collections: List, Set và Map',
      content: `<h2>List, Set và Map</h2>
<p>List giữ thứ tự phần tử và cho phép trùng lặp. ArrayList là một triển khai List thường dùng; lấy phần tử theo chỉ số bằng get(index), chỉ số đầu tiên là 0. Set không cho phần tử trùng theo quy tắc bằng nhau của nó. HashSet không bảo đảm thứ tự duyệt cố định. Map lưu cặp khóa-giá trị và mỗi khóa chỉ ánh xạ tới một giá trị hiện tại; Map không phải subtype của Collection.</p>
<p>Với List chứa [Java, SQL, Java], kích thước là 3. Đưa các chuỗi đó vào HashSet cho kích thước 2. Với Map, put("java", 1) rồi put("java", 2) giữ một khóa java có giá trị 2, không tạo hai entry cho cùng khóa.</p>
<p>HashMap và HashSet dùng hashCode kết hợp equals để xác định khóa hoặc phần tử tương ứng. Hai đối tượng equals nhau phải có hashCode bằng nhau; hashCode bằng nhau không bảo đảm equals. Không dựa vào thứ tự HashMap để trình bày dữ liệu theo thứ tự chèn; có thể dùng LinkedHashMap khi cần giữ thứ tự chèn.</p>`
    },
    {
      label: '06. Exception và xử lý lỗi',
      content: `<h2>Exception và xử lý lỗi</h2>
<p>Exception biểu diễn một tình huống bất thường trong luồng thực thi. try chứa đoạn có thể phát sinh lỗi, catch xử lý loại exception phù hợp. finally thường dùng để dọn dẹp và vẫn chạy sau try/catch khi luồng rời khối theo cách thông thường, kể cả khi có return. Không nên khẳng định finally luôn chạy khi JVM bị dừng đột ngột.</p>
<p>Checked exception phải được xử lý hoặc khai báo throws nếu có thể phát sinh theo quy tắc kiểm tra của Java, ví dụ IOException. RuntimeException và các lớp con là unchecked; ví dụ NullPointerException và IllegalArgumentException. throw thực sự ném một exception, còn throws trong khai báo phương thức mô tả exception có thể truyền ra ngoài.</p>
<p>Try-with-resources tự đóng tài nguyên AutoCloseable sau khi rời khối. Nên bắt loại lỗi cụ thể và giữ thông tin hữu ích, không dùng catch rỗng để che thất bại thành thành công. Ví dụ parse số từ chuỗi không hợp lệ có thể ném NumberFormatException; ứng dụng nên thông báo nhập số hợp lệ thay vì lưu một kết quả giả.</p>`
    },
    {label: '07. Kiểm thử nguồn rỗng', content: ''},
    {label: '08. Kiểm thử HTML không có văn bản', content: '<p><br></p>'}
  ];
  const nodes = lessons.map((lesson, i) => ({
    nodeId: `${roadmapId}-node-${i + 1}`, label: lesson.label, content: lesson.content,
    nodeType: 'TOPIC_NODE', resources: [],
    style: {position: {x: i % 2 === 0 ? 80 : 430, y: Math.floor(i / 2) * 180}, width: 290, height: 90,
      backgroundColor: '#eff6ff', borderColor: '#2563eb', borderRadius: 12}
  }));
  const now = new Date();
  const document = {_id: roadmapId, ownerId, name,
    description: 'Dữ liệu kiểm thử B1 riêng cho teacher-test: 6 bài Java có văn bản và 2 nguồn rỗng. Dùng để thử MCQ, True/False, Short Answer và flashcard; chưa có câu hỏi sinh sẵn.',
    nodes, edges: nodes.slice(1).map((node, i) => ({edgeId: `${roadmapId}-edge-${i + 1}`,
      source: nodes[i].nodeId, target: node.nodeId, style: {}})),
    category: new DBRef('RoadMapCategory', category._id),
    scope: 'GROUP', permissions: [], resources: [], imageUrl: '', creationSource: 'MANUAL',
    sourceRevision: NumberLong('0'), knowledgeCheckFence: NumberLong('0'),
    created_date: now, updated_date: now, is_deleted: false, _class: 'com.techmap.roadmap.entity.RoadMap'};
  if (process.env.DEMO_WRITE !== 'true') {
    print(JSON.stringify({dryRun: true, roadmapId, ownerId, name, nodes: nodes.length, contentNodes: 6, emptyNodes: 2,
      category: category.name, scope: document.scope}));
  } else {
    database.RoadMap.insertOne(document);
    const saved = database.RoadMap.findOne({_id: roadmapId, ownerId, is_deleted: false});
    if (!saved || saved.nodes.length !== 8 || saved.edges.length !== 7 || saved.permissions.length !== 0 || saved.scope !== 'GROUP')
      throw new Error('Fixture inserted but verification failed; inspect the named roadmap, do not overwrite.');
    print(JSON.stringify({inserted: true, roadmapId, name: saved.name, ownerId: saved.ownerId,
      nodeCount: saved.nodes.length, edgeCount: saved.edges.length, scope: saved.scope}));
  }
}
