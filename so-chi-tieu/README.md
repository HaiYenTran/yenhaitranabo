# Sổ chi tiêu

App ghi thu nhập, chi tiêu, nợ thẻ. Chạy độc lập tại https://yenhaitran.com/so-chi-tieu/, thêm ra màn hình chính iPhone được. Sổ nằm trong máy người dùng (IndexedDB), không có máy chủ.

- `index.html`: giao diện. `luu-tru.js`: lưu sổ, lưu file, sao lưu. `bao-cao.js`: báo cáo PDF (jsPDF 3.0.1). `sw.js`: chạy khi mất mạng.
- Khi sửa: giữ nguyên tên kho `so-chi-tieu`, đường dẫn `data/users/toi/...`, mã nhóm chi và nguồn thu, nếu không sổ cũ sẽ không mở được.
- Sửa `luu-tru.js` hoặc `bao-cao.js` thì tăng `?v=` ở cả `index.html` và `sw.js`, rồi tăng số trong tên bộ nhớ `so-chi-tieu-N` ở `sw.js`.
- Trang để `noindex`, không đưa vào sitemap.
- Chi của tháng = khoản trả tiền mặt, chuyển khoản + tiền trả thẻ (Yến chốt 2/1/2027). Khoản quẹt thẻ chỉ cộng vào nợ, không tính vào chi lúc quẹt.

## Khoản cố định và nhắc sao lưu

- `lists/dinh`: {amt, cat, note, day, pay, last, at, inc}. `last` là tháng gần nhất đã ghi hoặc bỏ qua; app chờ tháng kế tiếp, ngày dài hơn tháng thì lấy ngày cuối tháng.
- App không tự ghi: người dùng bấm Ghi mới tạo dòng, mã dòng là `<id>_<tháng>` nên không ghi trùng.
- Nhắc sao lưu hiện khi chưa sao lưu lần nào sau 7 ngày hoặc 15 dòng, hoặc lần cuối đã quá 30 ngày. `bkz` trong `caidat` là lúc bấm nhắc lại (hoãn 7 ngày).
- Sau khi push, đừng tải thử file có `?v=` mới trước khi deploy xong: Cloudflare sẽ giữ bản cũ dưới số mới tới 4 tiếng. Lỡ rồi thì tăng số lần nữa.
