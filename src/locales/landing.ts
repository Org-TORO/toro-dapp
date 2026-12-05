// Landing page strings (app/page.tsx). Dynamic values are functions.
type VoyagePhase = {
  n: string;
  title: string;
  dates: string;
  status: "done" | "active" | "next" | "upcoming";
};

export const en = {
  landing: {
    controls: {
      nightMode: "Night mode",
      dayMode: "Day mode",
      diveProgress: "Ocean dive progress",
      loadingOcean: "Loading the ocean scene…",
    },
    hero: {
      lotLabel: "Lot",
      line1: "Every can",
      em: "remembers",
      line2: "the ocean.",
      body: (region: string) =>
        `This one was caught off ${region}, and every step since the catch has been signed into the Solana blockchain. Nothing was typed in afterwards. Nothing can be.`,
      scrollCue: "Scroll to trace it",
    },
    catchChapter: {
      kicker: "The Catch",
      titleA: "Caught the old way.",
      titleB: "Recorded the new way.",
      body: "As the tuna left the water, a fisher signed the catch on the blockchain, before the fish went on ice or reached the dock.",
      sigLabel: "Catch record on Solana",
      manifest: "Catch manifest",
      spec: {
        species: "Species",
        method: "Fishing method",
        region: "Region",
        area: "Catch area",
        date: "Catch date",
        weight: "Catch weight",
        sourceType: "Source type",
        foodSafety: "Food safety",
      },
    },
    factoryChapter: {
      title: "The Factory",
      location: "Quy Nhơn",
      input: "Fish received",
      output: "Cans produced",
      record: "Production record",
      spec: {
        factory: "Factory",
        received: "Cold storage received",
        storedAt: "Stored at",
        productionDate: "Production date",
        packagingDate: "Packaging date",
        wastage: "Wastage",
      },
      body: "Workers scan the batch QR at each station and the app signs on Solana. The packing station lacks permission to sign for receiving.",
      sigLabel: "Production record on Solana",
      videoCaption: "Field app demo",
    },
    proofChapter: {
      kicker: "The Proof",
      titleA: "Every step is a",
      titleB: "signature.",
      body: (warehouse: string, temp: string, shipment: string) =>
        `The cans spent eight days at ${warehouse} at ${temp}°C before leaving on shipment ${shipment}. Both steps can be verified independently on Solana.`,
      spec: {
        warehouse: "Warehouse",
        temp: "Storage temp",
        stored: "Stored",
        shipment: "Shipment",
        sailed: "Sailed",
      },
      receiptTitle: "Chain of custody",
      sigLabels: {
        catch: "Catch signed",
        cold: "Cold storage signed",
        production: "Production signed",
        warehouse: "Warehouse signed",
        shipment: "Shipment signed",
      },
      meta: {
        recorder: "recorder",
        program: "program",
        cluster: "cluster",
      },
    },
    yourTurn: {
      kicker: "Your Turn",
      titleA: "This can is",
      titleEm: "real.",
      titleB: "Check it.",
      body: "Scan the code on any TORO can, even this one, and you'll land on the full trace: every signature, every temperature, every date, straight from the chain.",
      cta: (code: string) => `Trace ${code} →`,
      solscan: "or inspect the program on Solscan",
    },
    voyage: {
      kicker: "Charted course",
      titleA: "The voyage",
      titleEm: "so far.",
      youAreHere: "We are here",
      statusLabels: {
        done: "Made port",
        active: "Underway",
        next: "Next port",
        upcoming: "Charted",
      },
      phases: [
        { n: "01", title: "Research & Foundation", dates: "Jun – Aug 2026", status: "done" },
        { n: "02", title: "MVP Development", dates: "Jul – Oct 2026", status: "active" },
        { n: "03", title: "Validation & Partnerships", dates: "Aug – Dec 2026", status: "next" },
        { n: "04", title: "Research & Commercial Prep", dates: "Oct 2026 – Mar 2027", status: "upcoming" },
        { n: "05", title: "Market Expansion", dates: "Q2 – Q4 2027", status: "upcoming" },
      ] satisfies VoyagePhase[],
    },
    expansion: {
      kicker: "Expansion",
      titleA: "The next",
      titleEm: "ports of call.",
      mapLabel: "Pilot shipping routes from Quy Nhơn to Busan, Tokyo, and Rotterdam",
      body: "TORO is built for real supply chains, not demos. We are opening pilot lanes from Vietnam to Korea, Japan and the EU, and we are looking for seafood processors, exporters and importers to put their shipments on chain with us.",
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
      nightMode: "Chế độ ban đêm",
      dayMode: "Chế độ ban ngày",
      diveProgress: "Tiến độ lặn xuống biển",
      loadingOcean: "Đang tải cảnh đại dương…",
    },
    hero: {
      lotLabel: "Lô",
      line1: "Mỗi lon cá",
      em: "vẫn nhớ",
      line2: "biển cả.",
      body: (region: string) =>
        `Lon cá này được đánh bắt ngoài khơi ${region}, và từng bước sau đó đều được ghi vào blockchain Solana ngay khi diễn ra. Không dữ liệu nào được nhập lại sau này. Và không ai có thể làm điều đó.`,
      scrollCue: "Cuộn để truy xuất",
    },
    catchChapter: {
      kicker: "Đánh bắt",
      titleA: "Đánh bắt theo lối cũ.",
      titleB: "Ghi lại theo cách mới.",
      body: "Ngư dân ký bản ghi trên blockchain ngay khi vớt cá ngừ lên, trước khi ướp đá hay đưa cá vào bờ.",
      sigLabel: "Bản ghi đánh bắt trên Solana",
      manifest: "Biên bản đánh bắt",
      spec: {
        species: "Loài cá",
        method: "Phương pháp đánh bắt",
        region: "Vùng biển",
        area: "Khu vực đánh bắt",
        date: "Ngày đánh bắt",
        weight: "Khối lượng",
        sourceType: "Nguồn gốc",
        foodSafety: "An toàn thực phẩm",
      },
    },
    factoryChapter: {
      title: "Nhà máy",
      location: "Quy Nhơn",
      input: "Khối lượng cá đầu vào",
      output: "Số lon thành phẩm",
      record: "Bản ghi sản xuất",
      spec: {
        factory: "Nhà máy",
        received: "Ngày nhập kho lạnh",
        storedAt: "Nơi lưu trữ",
        productionDate: "Ngày sản xuất",
        packagingDate: "Ngày đóng gói",
        wastage: "Hao hụt",
      },
      body: "Công nhân quét mã QR của lô tại từng trạm và ứng dụng ký trên Solana. Trạm đóng gói không có quyền ký xác nhận bước kiểm nhận.",
      sigLabel: "Bản ghi sản xuất trên Solana",
      videoCaption: "Demo ứng dụng tại nhà máy",
    },
    proofChapter: {
      kicker: "Bằng chứng",
      titleA: "Mỗi bước đi là một",
      titleB: "chữ ký.",
      body: (warehouse: string, temp: string, shipment: string) =>
        `Lon cá được lưu tám ngày tại ${warehouse} ở ${temp}°C trước khi rời kho trên chuyến hàng ${shipment}. Cả hai bước đều có thể được kiểm chứng độc lập trên Solana.`,
      spec: {
        warehouse: "Kho lạnh",
        temp: "Nhiệt độ bảo quản",
        stored: "Thời gian lưu kho",
        shipment: "Chuyến hàng",
        sailed: "Hành trình",
      },
      receiptTitle: "Chuỗi bàn giao",
      sigLabels: {
        catch: "Đã ký đánh bắt",
        cold: "Đã ký nhập kho lạnh",
        production: "Đã ký sản xuất",
        warehouse: "Đã ký lưu kho",
        shipment: "Đã ký vận chuyển",
      },
      meta: {
        recorder: "người ghi",
        program: "chương trình",
        cluster: "mạng lưới",
      },
    },
    yourTurn: {
      kicker: "Đến lượt bạn",
      titleA: "Lon cá này là",
      titleEm: "thật.",
      titleB: "Hãy kiểm chứng.",
      body: "Quét mã trên bất kỳ lon TORO nào, kể cả lon này, và bạn sẽ đến được trang truy xuất đầy đủ: từng chữ ký, từng nhiệt độ, từng ngày tháng, trực tiếp từ chuỗi khối.",
      cta: (code: string) => `Truy xuất ${code} →`,
      solscan: "hoặc kiểm tra chương trình trên Solscan",
    },
    voyage: {
      kicker: "Hải trình đã vạch",
      titleA: "Chặng đường",
      titleEm: "đến hôm nay.",
      youAreHere: "Chúng tôi đang ở đây",
      statusLabels: {
        done: "Đã cập bến",
        active: "Đang đi",
        next: "Cảng tiếp theo",
        upcoming: "Đã vạch sẵn",
      },
      phases: [
        { n: "01", title: "Nghiên cứu & Nền tảng", dates: "Tháng 6 – 8/2026", status: "done" },
        { n: "02", title: "Phát triển MVP", dates: "Tháng 7 – 10/2026", status: "active" },
        { n: "03", title: "Thử nghiệm & Đối tác", dates: "Tháng 8 – 12/2026", status: "next" },
        { n: "04", title: "Nghiên cứu & Chuẩn bị thương mại", dates: "10/2026 – 3/2027", status: "upcoming" },
        { n: "05", title: "Mở rộng thị trường", dates: "Quý 2 – 4/2027", status: "upcoming" },
      ],
    },
    expansion: {
      kicker: "Mở rộng",
      titleA: "Những cảng",
      titleEm: "tiếp theo.",
      mapLabel: "Các tuyến vận chuyển thí điểm từ Quy Nhơn đến Busan, Tokyo và Rotterdam",
      body: "TORO được xây dựng cho chuỗi cung ứng thật, chứ không phải bản demo. Chúng tôi đang mở các tuyến thử nghiệm từ Việt Nam đến Hàn Quốc, Nhật Bản và EU, và tìm kiếm các nhà chế biến, xuất khẩu, nhập khẩu thủy hải sản để cùng đưa lô hàng lên chuỗi khối.",
      cta: "Trở thành đối tác",
    },
    epilogue: {
      title: "Lời kết",
      partnersLabel: "Được ươm tạo & đồng hành bởi",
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
      crewLabel: "Thủy thủ đoàn",
    },
  },
};
