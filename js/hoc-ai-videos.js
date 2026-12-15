/*
 * DANH SÁCH VIDEO "HỌC AI CÙNG YẾN"
 * ---------------------------------------------------------------
 * Muốn thêm video mới: copy một khối { ... } bên dưới, dán lên ĐẦU danh sách
 * (video mới nhất nằm trên cùng), rồi sửa nội dung. Nhớ giữ dấu phẩy giữa các khối.
 *
 *   link     : dán nguyên link YouTube (youtube.com/watch?v=..., youtu.be/..., youtube.com/shorts/...)
 *   title    : tên video (ghi theo tên gốc hoặc tên Yến đặt cho dễ hiểu)
 *   channel  : tên kênh YouTube đăng video
 *   topic    : chủ đề để lọc. Nên dùng lại một trong các chủ đề sẵn có:
 *              "AI là gì", "Dùng AI hằng ngày", "Viết prompt", "Công cụ AI", "AI và công việc", "Góc nhìn"
 *              (gõ chủ đề mới cũng được, trang sẽ tự thêm nút lọc)
 *   note     : vài dòng ghi chú của Yến: video nói gì, vì sao đáng xem
 *   added    : ngày Yến lưu, dạng "YYYY-MM-DD"
 *
 * TỰ CẬP NHẬT TỪ PLAYLIST: mỗi sáng GitHub Action "Đồng bộ playlist Học AI" đọc các playlist
 * trong data/hoc-ai-playlists.json, video nào chưa có ở đây thì tự thêm lên đầu (note để trống,
 * có thêm dòng playlist: "..."). Yến cứ sửa title/note/topic của các video đó, lần sau không bị ghi đè.
 * Xóa một video khỏi đây thì lần chạy sau nó sẽ được thêm lại nếu vẫn còn trong playlist.
 *
 * Khối mẫu (copy phần trong ngoặc nhọn, bỏ dấu * đầu dòng, thay bằng thông tin thật):
 *
 * {
 *   link: "https://www.youtube.com/watch?v=XXXXXXXXXXX",
 *   title: "Tên video",
 *   channel: "Tên kênh",
 *   topic: "AI là gì",
 *   note: "Ghi chú ngắn của Yến.",
 *   added: "2026-12-11"
 * },
 */
window.YEN_AI_VIDEOS = [
  {
    link: "https://www.youtube.com/watch?v=GI8P8HjWHts",
    title: "2.0 - Thiết Kế Tool & Tích Hợp MCP Server Chuẩn Anthropic",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-15",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=toToxdnG0Ao",
    title: "1.7 - Đừng Nối Tiếp Session Agent Mù Quáng",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-15",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=gTADyhYh5d4",
    title: "1.6 - Khắc Phục Lỗi AI Quá Tải Nhờ Chiến Thuật Chia Việc",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-15",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=cCN5LBXLHi0",
    title: "1.5 - Cách Dùng Hook Khóa Chặt Quy Trình Của AI Agent",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-15",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=GyQC7gD7Jyk",
    title: "1.4 - Cách Kiểm Soát AI Agent Khi Xử Lý Tác Vụ Thực Tế",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-15",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=93A_1f37ges",
    title: "1.3 - Khắc Phục Lỗi AI Quá Tải Nhờ Chiến Thuật Chia Việc",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-15",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=21upkMKMzi4",
    title: "1.2 - Cách Hệ Thống Nhiều AI Agent Làm Việc Không Đụng Nhau",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-15",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=jJ4hlN8nKSg",
    title: "Kiến trúc Multi Agent",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-15",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=fgTrbjoXvN0",
    title: "Vòng lặp Agent & Stop Reason",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-14",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=dSgZYFWtUoA",
    title: "Cách Giao Thức tool result Giữ Nhịp Cho AI",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-14",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=FuitHZRKcp4",
    title: "Vòng lặp agent",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-14",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=Zgt68PbJ0mg",
    title: "Tại Sao Vòng Lặp Agent Gửi Tin Nhắn Lỗi",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-14",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=stAHRiy_uTU",
    title: "3 Lỗi Ngớ Ngẩn Khiến Bot AI Bỏ Cuộc Giữa Chừng",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-14",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=_lOrBWcXyQw",
    title: "Làm Sao Vòng Lặp Agent Biết Khi Nào Xong Việc",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-14",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=4txdveEZQc8",
    title: "3 Cái Bẫy Giết Chết Vòng Lặp AI Agent",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-14",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=NH0H6JQxquQ",
    title: "Cách AI Biết Khi Nào Đã Làm Xong Việc",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-14",
    playlist: "PLLsJ8gvCz8e0"
  }
];
