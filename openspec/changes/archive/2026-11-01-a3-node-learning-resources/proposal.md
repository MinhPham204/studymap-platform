# Proposal

## Why

A3/F01 cần tài liệu theo từng bài học, trong khi code hiện có tách `Node.resources` chỉ gồm `title/url` khỏi `RoadMap.resources` cấp roadmap. Đường `/file/{fileId}/access` hiện public theo file ID, còn xóa resource có thể xóa file vật lý đang được Published hoặc bằng chứng học cũ sử dụng.

## What Changes

- Giáo viên thêm/sửa/gỡ và sắp thứ tự PDF, DOCX, ảnh, video, link, tài liệu tham khảo tại node trong Draft; ghi loại, mục đích và bắt buộc/tham khảo. Dữ liệu `title/url` cũ vẫn đọc được.
- Publish mang tài nguyên node của checkpoint vào Published hiện hành; màn học hiển thị đúng tài nguyên Published của allocation, preview định dạng hỗ trợ hoặc giải thích và cho tải khi được phép.
- API access/download/info kiểm tra quyền theo file và tham chiếu thực tế: Draft chỉ cho người có quyền sửa; Published riêng cho người có quyền đọc, bao gồm learner thuộc allocation; file thuộc Published của roadmap public cho mọi người xem roadmap public mở/tải. Không công khai Draft hay dữ liệu lớp/bài làm.
- Gỡ tham chiếu không xóa file còn được Published hoặc bằng chứng học cũ dùng; xác định quy trình dọn file an toàn và xử lý lỗi storage/metadata.
- Tạo kịch bản kiểm tra UI thủ công để chủ dự án tự chạy; trạng thái kết quả là NOT RUN cho tới khi thực sự chạy. Sau apply tạo báo cáo A3 trong `docs/implementation-plan/` ghi bằng chứng và giới hạn.
- Giao diện editor và màn học A3 tuân thủ quy tắc Memap về màu, typography, trạng thái tương tác, responsive và accessibility trong `memap-frontend/.github/instructions/` và quy ước component hiện hành.

## Capabilities

### New Capabilities

- `node-learning-resources`: Quản lý, xuất bản và đọc tài nguyên học tập theo node với metadata và thứ tự.
- `learning-file-access`: Quyền xem/tải/thông tin file theo tham chiếu Draft, Published, public roadmap và bằng chứng cũ; vòng đời file an toàn.

### Modified Capabilities

- `roadmap-versioned-publishing`: Chốt rằng tài nguyên node của checkpoint đi cùng Published hiện hành và thay đổi Draft không đổi tài nguyên Published.

## Impact

- **Task/owner:** A3/F01, owner A. Theo chỉ đạo chủ dự án, change này không yêu cầu B hoặc C review; A thực hiện và tự kiểm tra toàn luồng liên quan. Chỉ dùng hợp đồng allocation hiện hữu của C2, không giao task cho B/C.
- **Repo:** `roadmap-service`, `storage-service`, `api-gateway`, `memap-frontend`, `docs` và OpenSpec root. Dùng service hiện hữu.
- **Phụ thuộc:** A1/A2 và current Published; quyền allocation/class của C2. D04/D05 còn OPEN: không xác định nguồn video được đo, thời lượng xem, hoặc công nhận hoàn thành ở A3; phần đó thuộc A5. D15/migration production thuộc A7.
- **Ngoài phạm vi:** trực tiếp sửa Published, version picker/history, đo opened/completed, video 2/3, completion và chuyển dữ liệu tài nguyên hiện có sang model node mới. Chủ dự án xác nhận database hiện rất ít và không yêu cầu bảo toàn dữ liệu tài nguyên hiện tại để nghiệm thu A3. Phần Phase 2 nói compare/restore version cũ không còn phù hợp D08/D09 và không thuộc change này.
