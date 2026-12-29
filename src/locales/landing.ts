// Landing page strings (app/page.tsx). Dynamic values are functions.
type VoyagePhase = {
  title: string;
  dates: string;
  /** Months since June 2026; `to` is exclusive. */
  from: number;
  to: number;
};

export const en = {
  landing: {
    controls: {
      nightMode: "Dark",
      dayMode: "Light",
      diveProgress: "Ocean dive progress",
      loadingOcean: "Loading the ocean scene…",
    },
    hero: {
      line1: "Every can",
      em: "remembers",
      line2: "the ocean.",
      body: (region: string) =>
        `This one was caught off ${region}. Every step from the boat to the shipment has a signed record on Solana.`,
      small: (code: string) => `Can ${code}, on Solana devnet`,
      scrollCue: "Follow the can",
    },
    catchChapter: {
      title: (species: string, method: string, region: string) => `${species}, caught by ${method} off ${region}.`,
      body: "The boat’s catch is the first record. Everything that happens to the can later links back to it.",
      spec: { weight: "Catch", date: "Caught on", area: "Fishing area" },
    },
    factoryChapter: {
      title: "One scan at every station.",
      body: "Workers scan the batch’s QR code and the app signs the record. A station can only sign for its own step.",
      input: "Fish in",
      output: "Cans out",
      wastage: "Lost",
      videoCaption: "Play the field app demo",
    },
    proofChapter: {
      title: "Five steps, five signatures.",
      body: "Open any line on Solscan. Once a record is written, nobody can edit it, and that includes us.",
      steps: { catch: "Catch", cold: "Cold storage", production: "Factory", warehouse: "Warehouse", shipment: "Shipment" },
    },
    yourTurn: {
      title: "Check this can yourself.",
      body: "Scan the code with your phone, or open the record here.",
      qrAlt: (code: string) => `QR code for the record of ${code}`,
      cta: (code: string) => `Open ${code}`,
      solscan: "See the program on Solscan",
    },
    process: {
      title: "Three people sign each record.",
      body: "The person who logs it, an inspector and a manager. Their signatures are checked together with SMPC before the record joins the chain of events.",
      note: "This is the workflow we propose, from seed stock to shop.",
      stages: {
        source: "Seed stock",
        production: "Production site",
        inbound: "Inbound transport",
        packaging: "Packaging",
        outbound: "Outbound transport",
      },
      roles: { entry: "Data entry", inspection: "Inspector", manager: "Manager" },
      demos: {
        app: "Watch the app",
        web: "Watch the dashboard",
        close: "Close video",
        youtube: "Open on YouTube",
      },
    },
    voyage: {
      title: "Our route to market.",
      youAreHere: "We are here",
      phases: [
        { title: "Research & foundation", dates: "Jun – Aug 2026", from: 0, to: 3 },
        { title: "MVP development", dates: "Jul – Oct 2026", from: 1, to: 5 },
        { title: "Validation & partnerships", dates: "Aug – Dec 2026", from: 2, to: 7 },
        { title: "Research & commercial prep", dates: "Oct 2026 – Mar 2027", from: 4, to: 10 },
        { title: "Market expansion", dates: "Q2 – Q4 2027", from: 10, to: 19 },
      ] satisfies VoyagePhase[] as VoyagePhase[],
    },
    expansion: {
      title: "Next: Busan, Tokyo, Rotterdam.",
      mapLabel: "Pilot shipping routes from Quy Nhơn to Busan, Tokyo, and Rotterdam",
      body: "We’re opening pilot lanes from Vietnam to Korea, Japan and the EU. If you process, export or import seafood, ship one with us.",
      cta: "Become a partner",
    },
    epilogue: {
      title: "Epilogue",
      partnersLabel: "Incubated & backed by",
      recognitionLabel: "Recognition",
      recognition: [
        {
          title: "Top 5 Startup, THE NEXGEN 2026",
          sub: "VNU-HCM Innovative Entrepreneurship Center / New Energy Nexus Vietnam",
        },
        {
          title: "Bronze Medal, Design & Fabrication 2026",
          sub: "Youth Science & Technology Development Center",
        },
        {
          title: "2nd Runner Up, “Bring Your Web2 Ideas Onchain” Bounty",
          sub: "Superteam Vietnam",
        },
      ],
      crewLabel: "Crew",
    },
  },
};

export const vi: typeof en = {
  landing: {
    controls: {
      nightMode: "Chế độ tối",
      dayMode: "Chế độ sáng",
      diveProgress: "Tiến độ xem hành trình",
      loadingOcean: "Đang tải cảnh biển…",
    },
    hero: {
      line1: "Mỗi lon cá",
      em: "mang theo",
      line2: "câu chuyện từ biển.",
      body: (region: string) =>
        `Cá trong lon này được đánh bắt ngoài khơi ${region}. Từ tàu cá đến chuyến hàng, mỗi công đoạn đều có hồ sơ đã ký trên Solana.`,
      small: (code: string) => `Lon ${code}, trên Solana devnet`,
      scrollCue: "Theo dấu lon cá",
    },
    catchChapter: {
      title: (species: string, method: string, region: string) => `${species}, ${method} ngoài khơi ${region}.`,
      body: "Mẻ cá của tàu là hồ sơ đầu tiên. Mọi công đoạn sau đó của lon cá đều dẫn về hồ sơ này.",
      spec: { weight: "Khối lượng", date: "Ngày đánh bắt", area: "Ngư trường" },
    },
    factoryChapter: {
      title: "Mỗi trạm chỉ cần quét một lần.",
      body: "Nhân viên quét mã QR của lô, ứng dụng ký hồ sơ. Mỗi trạm chỉ ký được cho công đoạn của mình.",
      input: "Cá đầu vào",
      output: "Lon thành phẩm",
      wastage: "Hao hụt",
      videoCaption: "Phát video ứng dụng tại nhà máy",
    },
    proofChapter: {
      title: "Năm công đoạn, năm chữ ký.",
      body: "Mở bất kỳ dòng nào trên Solscan. Hồ sơ đã ghi thì không ai sửa được, kể cả chúng tôi.",
      steps: { catch: "Đánh bắt", cold: "Kho lạnh", production: "Nhà máy", warehouse: "Lưu kho", shipment: "Vận chuyển" },
    },
    yourTurn: {
      title: "Tự kiểm tra lon cá này.",
      body: "Quét mã bằng điện thoại, hoặc mở hồ sơ ngay tại đây.",
      qrAlt: (code: string) => `Mã QR mở hồ sơ ${code}`,
      cta: (code: string) => `Mở hồ sơ ${code}`,
      solscan: "Xem chương trình trên Solscan",
    },
    process: {
      title: "Ba người ký mỗi hồ sơ.",
      body: "Người nhập liệu, nhân viên kiểm định và quản lý. Ba chữ ký được xác minh cùng lúc bằng SMPC trước khi hồ sơ được nối vào chuỗi sự kiện.",
      note: "Đây là quy trình chúng tôi đề xuất, từ nguồn giống đến cửa hàng.",
      stages: {
        source: "Nguồn giống",
        production: "Cơ sở sản xuất",
        inbound: "Vận chuyển nguyên liệu",
        packaging: "Đóng gói",
        outbound: "Vận chuyển thành phẩm",
      },
      roles: { entry: "Nhập liệu", inspection: "Kiểm định", manager: "Quản lý" },
      demos: {
        app: "Xem ứng dụng",
        web: "Xem trang quản trị",
        close: "Đóng video",
        youtube: "Mở trên YouTube",
      },
    },
    voyage: {
      title: "Lộ trình ra thị trường.",
      youAreHere: "Chúng tôi đang ở đây",
      phases: [
        { title: "Nghiên cứu, xây nền tảng", dates: "Tháng 6 – 8/2026", from: 0, to: 3 },
        { title: "Phát triển MVP", dates: "Tháng 7 – 10/2026", from: 1, to: 5 },
        { title: "Kiểm chứng và hợp tác", dates: "Tháng 8 – 12/2026", from: 2, to: 7 },
        { title: "Nghiên cứu, chuẩn bị thương mại hóa", dates: "10/2026 – 3/2027", from: 4, to: 10 },
        { title: "Mở rộng thị trường", dates: "Quý 2 – 4/2027", from: 10, to: 19 },
      ],
    },
    expansion: {
      title: "Tiếp theo: Busan, Tokyo, Rotterdam.",
      mapLabel: "Các tuyến vận chuyển thí điểm từ Quy Nhơn đến Busan, Tokyo và Rotterdam",
      body: "Chúng tôi đang mở các tuyến thí điểm từ Việt Nam đến Hàn Quốc, Nhật Bản và EU. Nếu bạn chế biến, xuất khẩu hoặc nhập khẩu thủy sản, hãy cùng chúng tôi thử một chuyến.",
      cta: "Trở thành đối tác",
    },
    epilogue: {
      title: "Lời kết",
      partnersLabel: "Đơn vị ươm tạo và đồng hành",
      recognitionLabel: "Giải thưởng",
      recognition: [
        {
          title: "Top 5 Startup, THE NEXGEN 2026",
          sub: "Trung tâm Khởi nghiệp Đổi mới sáng tạo VNU-HCM / New Energy Nexus Vietnam",
        },
        {
          title: "Huy chương Đồng, Design & Fabrication 2026",
          sub: "Trung tâm Phát triển Khoa học & Công nghệ Trẻ",
        },
        {
          title: "Á quân 2, bounty “Bring Your Web2 Ideas Onchain”",
          sub: "Superteam Vietnam",
        },
      ],
      crewLabel: "Đội ngũ TORO",
    },
  },
};
