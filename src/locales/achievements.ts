// Achievements page. Item names come from the original file names.
const images = [
  "thai-research-institute",
  "startup-agri-hightech-third",
  "green-startup-third",
  "invention-bronze",
  "data-for-life-top30",
  "digital-business-consolation",
];

export const en = {
  achievements: {
    kicker: "Achievements",
    titleA: "Recognised",
    titleEm: "along the way",
    body: "Awards and activities the TORO team has achieved.",
    close: "Close",
    open: "View larger",
    video: { label: "VTV2", title: "TORO on VTV2", link: "Watch on Facebook" },
    items: [
      { image: images[0], name: "Presenting the solution to the National Research Institute of Thailand" },
      { image: images[1], name: "Third prize, 2026 innovative startup contest in high-tech agriculture" },
      { image: images[2], name: "Third prize, green startup contest" },
      { image: images[3], name: "Bronze medal – 17th Ho Chi Minh City Youth Creativity Festival 2026" },
      { image: images[4], name: "Top 30, the Government's Data For Life contest" },
      { image: images[5], name: "Consolation prize, content 3 (Digital Business Idea), Digital Business Student Contest 2026" },
    ],
  },
};

export const vi: typeof en = {
  achievements: {
    kicker: "Thành tích",
    titleA: "Dấu ấn",
    titleEm: "trên hành trình",
    body: "Các giải thưởng và hoạt động mà đội ngũ TORO đã đạt được.",
    close: "Đóng",
    open: "Xem ảnh lớn",
    video: { label: "VTV2", title: "TORO trên VTV2", link: "Xem trên Facebook" },
    items: [
      { image: images[0], name: "Trình bày giải pháp tới Viện nghiên cứu Quốc gia Thái Lan" },
      { image: images[1], name: "Giải ba cuộc thi khởi nghiệp đổi mới sáng tạo trong lĩnh vực nông nghiệp ứng dụng cao 2026" },
      { image: images[2], name: "Giải ba cuộc thi khởi nghiệp xanh" },
      { image: images[3], name: "Huy chương Đồng – Liên hoan Tuổi trẻ Sáng tạo TP. Hồ Chí Minh lần thứ 17 năm 2026" },
      { image: images[4], name: "Top 30 cuộc thi Data For Life của Chính phủ" },
      { image: images[5], name: "Giải khuyến khích, Nội dung 3 – Ý tưởng kinh doanh số, Cuộc thi Sinh viên Kinh doanh số 2026" },
    ],
  },
};
