# Design

Áp dụng bố cục Stitch cho modal quiz: header và chọn chế độ, nguồn bài học, các thẻ loại/số lượng, độ khó, bước review và publish. Thành phần hiện hữu tiếp tục làm chủ dữ liệu, kiểm tra, lưu, xác nhận và publish; không sao chép HTML demo hoặc nội dung giả. Dùng theme variables, modal focus trap, hiển thị lỗi và trạng thái thật. Flashcard giữ luồng hiện hữu. Review từng câu, cho phép lưu và chuyển đến publish; publish yêu cầu approve hiện có. Tạo lại vẫn bảo vệ thay đổi chưa lưu và giới hạn 10. Dùng stub trong kiểm thử, không gọi provider hoặc DB thật.

Modal có hai chế độ dùng cùng chiều cao, giới hạn theo viewport và cho phép cuộn khi cần. Mỗi lần mở modal bắt đầu ở Manual, kể cả khi lần trước đóng từ bên ngoài component.
