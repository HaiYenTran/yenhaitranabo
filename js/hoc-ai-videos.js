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
    link: "https://www.youtube.com/watch?v=C3NMqCVbeVI",
    title: "5.6: Giữ nguồn gốc thông tin khi tổng hợp từ nhiều nguồn",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=tKCLfGYj_qQ",
    title: "5.5: Thiết kế quy trình người duyệt và hiệu chỉnh độ tin cậy",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=RC01MbhCu7g",
    title: "5.4: Quản lý context khi tìm hiểu codebase lớn",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=579yj82z8Wc",
    title: "5.3: Truyền lỗi giữa các agent trong hệ thống nhiều agent",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=wzUYkO_-pQw",
    title: "5.2: Khi nào chuyển cho người, và xử lý yêu cầu mơ hồ",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=8bOr0nu_j58",
    title: "5.1: Giữ thông tin quan trọng trong cuộc trò chuyện dài",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=yrWBAkEhHP4",
    title: "5: Context Management & Reliability",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=vb7jEuKfwu4",
    title: "4.5: Thiết kế xử lý theo lô & Review nhiều instance",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=yg3cTD2hny0",
    title: "4.4: Kiểm tra, retry và vòng phản hồi cho dữ liệu trích xuất",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=ILf6ljVWat8",
    title: "4.3: Ép đầu ra có cấu trúc bằng tool use và JSON schema",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=GWghn4xuX2w",
    title: "4.2: Dùng few-shot để kết quả nhất quán",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=kklUtISvBak",
    title: "4.1: Viết prompt có tiêu chí rõ ràng để bớt báo sai",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=I_I681D7MCg",
    title: "4: Prompt Engineering & Structured Output",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=HPzCp1i0Z7c",
    title: "3.6: Đưa Claude Code vào pipeline CI/CD",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=Ucibz1MvdSQ",
    title: "3.5: Tinh chỉnh lặp lại cho tới khi đúng",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=Fz5yEuJhxBM",
    title: "3.4: Khi nào dùng plan mode, khi nào làm ngay",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=b-SFpVEjKdc",
    title: "3.3: Rule theo đường dẫn trong .claude/rules",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=ngZaNckCn-k",
    title: "3.2: Tạo slash command và skill cho Claude Code",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=0q4sCp8T9BU",
    title: "3.1: Phân cấp CLAUDE.md, @import và .claude/rules",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=BMjBDpLTtmE",
    title: "3: Claude Code Configuration & Workflows",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=-aZiboGy4ro",
    title: "2.5: Dùng đúng tool có sẵn Read, Write, Edit, Bash, Grep, Glob",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=o4tYT-nNVJY",
    title: "2.4: Tích hợp MCP server vào Claude Code và agent",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=YukgivnqLAk",
    title: "2.3: Phân tool cho từng agent và cấu hình tool_choice",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=02Qzy87hEbQ",
    title: "2.2: Trả lỗi có cấu trúc từ tool MCP",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
  {
    link: "https://www.youtube.com/watch?v=kDEMBav40nM",
    title: "2.1: Thiết kế tool có mô tả rõ ràng và ranh giới tách bạch",
    channel: "MoMoShare Wellness",
    topic: "AI là gì",
    note: "",
    added: "2026-12-20",
    playlist: "PLLsJ8gvCz8e0"
  },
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
