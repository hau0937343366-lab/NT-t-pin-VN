# Nghiệm thu tủ đổi pin – bản Netlify

Mọi thay đổi (Note, Ngày NT, Phương án điện, nhập Excel, Ghi chú chung) tự lưu online sau ~1 giây.
Thanh trạng thái trên cùng hiển thị "✓ Đã lưu online lúc hh:mm". Nếu mất mạng sẽ hiện "⚠ CHƯA LƯU…" và tự thử lại mỗi 6 giây;
đóng trang khi chưa lưu xong sẽ có cảnh báo. Người khác mở cùng link thấy dữ liệu mới sau tối đa ~15 giây.

## Cập nhật lên site đang có (giữ nguyên link, giữ nguyên dữ liệu đã lưu)
Dữ liệu lưu trong Netlify Blobs của site nên deploy lại KHÔNG làm mất dữ liệu.

### Cách 1 – CLI (khuyên dùng)
1. Cài Node.js (nodejs.org), giải nén thư mục này, mở terminal trong thư mục.
2. `npm install -g netlify-cli` rồi `netlify login`
3. `npm install`
4. `netlify link --name visionary-licorice-b1cc4e`  (chọn đúng site đang dùng)
5. `netlify deploy --prod`

### Cách 2 – GitHub (tự deploy mỗi lần cập nhật)
1. Tạo repo GitHub, tải toàn bộ file trong thư mục này lên.
2. Netlify > Add new site > Import an existing project > chọn repo (Build command để trống, Publish directory: `.`).
3. Lần sau chỉ cần thay `index.html` trong repo (Add file > Upload files > Commit) là Netlify tự deploy.

Kéo-thả thư mục trên web Netlify không cài thư viện cho hàm lưu dữ liệu nên có thể không lưu được online.

## Kiểm tra sau khi deploy
- Mở `https://<tên-site>.netlify.app/api/store?prefix=nt%2F` → phải ra dạng `{"docs":[...]}` (nếu 404 hoặc ra trang web: hàm chưa được deploy).
- Mở trang, đổi Note một trạm, chờ thấy "✓ Đã lưu online", bấm F5 → Note vẫn còn.

## Mật khẩu (nên làm)
Netlify > Site configuration > Environment variables > thêm `ACCESS_KEY` = mật khẩu > deploy lại.
Lần đầu mở web sẽ hỏi mật khẩu (nhớ trên trình duyệt đó). Không đặt thì ai có link đều sửa được.

## Lưu ý
- Bấm "Sao lưu dữ liệu" định kỳ để có file .json dự phòng; "Khôi phục" nạp lại từ file đó.
- Danh sách trạm gốc nằm trong `index.html`; các thay đổi của bạn lưu riêng trên Netlify.
