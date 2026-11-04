# Spec Delta

## MODIFIED Requirements

### Requirement: Sửa Quiz/Assignment/Flashcard bằng tài nguyên nhân bản
Khi cần sửa Quiz/Assignment/Flashcard đang dùng, hệ thống MUST mở working copy tạm từ snapshot asset nguồn và chỉ tạo asset ID mới khi giáo viên xác nhận `Save copy`. Tài nguyên nguồn MUST giữ nguyên; bản copy đã lưu MUST không kéo theo attachments, lớp, quyền chia sẻ hoặc kết quả cũ. Luồng sửa mới MUST không tạo revision trên cùng asset.

#### Scenario: Sửa Quiz đang học
- **WHEN** giáo viên chọn Copy Quiz Q đang gắn trên Published, chỉnh working copy và xác nhận Save copy
- **THEN** hệ thống tạo Quiz Q2 có asset ID riêng; Q, nơi dùng Q và các bài đã làm trên Q không đổi

#### Scenario: Nhân bản Assignment
- **WHEN** giáo viên mở working copy của Assignment A, chỉnh nội dung rồi xác nhận Save copy
- **THEN** hệ thống tạo Assignment B có asset ID riêng, không có bài nộp hoặc nơi gắn của A

#### Scenario: Sửa Flashcard đang dùng
- **WHEN** giáo viên chỉnh working copy của Flashcard F rồi xác nhận Save copy
- **THEN** hệ thống tạo Flashcard F2 có asset ID riêng; F và những nơi đang gắn F giữ nguyên cho tới khi giáo viên chủ động xác nhận thay

#### Scenario: Hủy working copy
- **WHEN** giáo viên chọn Discard trước khi Save copy
- **THEN** hệ thống không tạo asset ID mới và asset nguồn không đổi

### Requirement: Chọn nơi thay tài nguyên bằng bản sao
Giao diện MUST chỉ cho chọn nơi thay sau khi bản copy đã được lưu thành asset có ID riêng. Giao diện MUST liệt kê Draft attachments, Published hiện hành và từng allocation đang dùng bài nguồn trong phạm vi quyền giáo viên; hệ thống chỉ thay ở nơi được chọn và xác nhận, và thay Draft không tự thay Published.

#### Scenario: Lưu copy chưa thay
- **WHEN** giáo viên Save copy và không chủ động mở thao tác Replace
- **THEN** bản copy được lưu trong thư viện, còn mọi nơi dùng asset nguồn giữ nguyên

#### Scenario: Chỉ thay trong Draft
- **WHEN** giáo viên mở Replace trên bản copy đã lưu, chọn attachment trong Draft và không chọn lớp nào
- **THEN** Draft dùng asset bản copy, học sinh vẫn dùng nội dung Published hiện hành cho tới Publish

#### Scenario: Chỉ thay cho một lớp
- **WHEN** hai lớp dùng cùng roadmap và giáo viên chỉ chọn allocation lớp 1 để dùng bản copy đã lưu
- **THEN** lượt học mới của lớp 1 dùng asset bản copy, lớp 2 giữ asset nguồn, Published chung không đổi

#### Scenario: Quyền hoặc target thay đổi
- **WHEN** allocation hoặc attachment không còn hợp lệ lúc xác nhận Replace
- **THEN** mục đó bị từ chối với kết quả riêng, không báo thành công chung sai

## ADDED Requirements

### Requirement: Open asset ở chế độ chỉ xem
Hành động Open từ Content Library MUST hiển thị đầy đủ nội dung asset mà giáo viên được phép xem và MUST không cung cấp hành động sửa payload asset nguồn. Mọi thao tác mở trái quyền MUST bị từ chối mà không tiết lộ nội dung.

#### Scenario: Mở asset hợp lệ
- **WHEN** giáo viên chọn Open trên Quiz, Assignment hoặc Flashcard thuộc phạm vi được xem
- **THEN** giao diện hiển thị nội dung ở chế độ read-only và không gửi request cập nhật asset

#### Scenario: Muốn chỉnh từ preview
- **WHEN** giáo viên muốn tạo nội dung chỉnh sửa từ màn hình read-only
- **THEN** giao diện cung cấp Copy như một hành động riêng và giữ asset nguồn nguyên vẹn

#### Scenario: Không còn quyền xem
- **WHEN** quyền xem asset bị thu hồi trước lúc Open hoàn tất
- **THEN** hệ thống từ chối và không hiển thị payload asset

### Requirement: Working copy chưa tạo asset mới
Hành động Copy MUST tạo một working copy tạm từ snapshot asset nguồn để chỉnh độc lập. Trước `Save copy`, working copy MUST không xuất hiện trong thư viện, không có attachment/placement và không làm thay đổi asset nguồn.

#### Scenario: Bắt đầu Copy
- **WHEN** giáo viên bấm Copy trên một asset
- **THEN** editor mở dữ liệu snapshot có thể chỉnh mà chưa tạo asset ID mới

#### Scenario: Lưu working copy
- **WHEN** giáo viên xác nhận Save copy với dữ liệu hợp lệ
- **THEN** hệ thống tạo đúng một asset ID mới, lưu asset vào thư viện và chỉ thông báo lưu thành công

#### Scenario: Lưu thất bại
- **WHEN** Save copy bị lỗi validation, quyền hoặc mạng
- **THEN** không có asset copy hoàn chỉnh được báo thành công và working copy còn nguyên để sửa hoặc thử lại

### Requirement: Bảo vệ thay đổi chưa lưu khi rời editor
Khi working copy có thay đổi chưa lưu, điều hướng bên trong ứng dụng MUST cho chọn `Save copy`, `Discard` hoặc `Continue editing`. Đóng tab, reload hoặc đóng trình duyệt MUST dùng cảnh báo native và lưu working copy cục bộ để có thể phục hồi; hệ thống không được tuyên bố đã lưu asset khi chưa Save copy thành công.

#### Scenario: Rời bằng điều hướng trong ứng dụng
- **WHEN** giáo viên Back, Close hoặc chuyển route khi working copy đang dirty
- **THEN** dialog tùy biến cho phép Save copy, Discard hoặc Continue editing

#### Scenario: Discard khi rời trang
- **WHEN** giáo viên chọn Discard trong dialog
- **THEN** working copy cục bộ bị xóa, không tạo asset mới và điều hướng tiếp tục

#### Scenario: Đóng tab hoặc trình duyệt
- **WHEN** giáo viên đóng tab, reload hoặc đóng trình duyệt khi working copy đang dirty
- **THEN** trình duyệt hiển thị cảnh báo native và ứng dụng giữ bản phục hồi cục bộ; không cố hiển thị dialog tùy biến hoặc báo asset đã được lưu

#### Scenario: Phục hồi phiên chỉnh sửa
- **WHEN** giáo viên quay lại và có working copy cục bộ chưa lưu của asset đó
- **THEN** giao diện cho chọn Resume hoặc Discard trước khi bắt đầu working copy khác
