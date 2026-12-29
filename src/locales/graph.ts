// Trust graph page strings (app/trustgraph/page.tsx + components/TrustGraphSimulator.tsx).
export const en = {
  graph: {
    hero: {
      motion: { play: "Play underwater animation", pause: "Pause underwater animation" },
      notice: "Whitepaper is under construction and will be updated soon.",
    },
    s1: {
      title: "I. Vision & Technological Philosophy",
      p1a: "The system completely resolves the ",
      gigo: "\"Garbage In - Garbage Out\" (GIGO)",
      p1b: " dilemma on Blockchain using a ",
      zeroTrust: "Zero-Trust philosophy",
      p1c: ".",
      q1: "Instead of considering Blockchain as the core, the project positions it merely as an ",
      evidenceLayer: "\"Evidence Storage Layer\"",
      q2: ". The heart and brain of the system lie in two core technologies: the ",
      graphEngine: "Graph Analytics Engine",
      q3: " and the ",
      riskEngine: "Dynamic AI Risk Engine",
      q4: ", combined with a human network (Human Protocol) to verify physical truths before recording them on-chain.",
    },
    s2: {
      title: "II. System Architecture (5 Core Layers Model)",
      intro:
        "The new architecture is built around two AI cores, processing data across 5 distinct layers:",
      l1: {
        heading: "Layer 1: Human Oracle Input Layer",
        intro:
          "The entry point for real-world data, including physical and logical checkpoints:",
        poaLabel: "Proof of Action:",
        poa: " Users must upload media (photos/videos of feed packaging, water test results) with embedded metadata (GPS, Timestamp) instead of just entering text.",
        ruleLabel: "Rule-based Validation:",
        rule: " Automatically scans for basic logical errors (incorrect yield inputs, manipulation speed violations, duplicate IDs).",
        dagLabel: "DAG Topological Check:",
        dag: " Ensures batches strictly follow the Directed Acyclic Graph (DAG) sequence, prohibiting any illegal bypasses.",
      },
      l2: {
        heading: "[CORE 1] Network Graph Analytics Engine",
        intro:
          "Data is pushed into a Graph Database (e.g., Neo4j). This acts as the \"Eye\" of the system, utilizing Graph Neural Networks (GNN) to scan for micro and macro fraud behaviors:",
        collusionLabel: "Collusion Clique Detection:",
        collusion:
          " Utilizes Louvain / Watts-Strogatz algorithms to identify closed node clusters (farmers/officials) continuously cross-verifying each other to form isolated factions.",
        pairLabel: "Pair-Risk Evaluation:",
        pair: " Uses the Adamic-Adar index to monitor \"Submitter/Approver\" pairs. An overly high ratio of internal transactions triggers a red flag.",
        linkLabel: "Link Prediction:",
        link: " The GNN model proactively predicts an account's fraud risk based on its positional shift within the network, even before a violation occurs.",
      },
      l3: {
        heading: "[CORE 2] Dynamic AI Risk Engine",
        intro:
          "This is the \"Brain\" delivering the final verdict. Replacing simple linear formulas, the system deploys Non-linear Machine Learning algorithms (such as XGBoost or Random Forest) to calculate:",
        weightsLabel: "Contextual Adaptive Weights:",
        weights:
          " The ML model self-adjusts risk levels based on time (disease seasons), geographical location, and batch nature.",
        riskLabel: "Risk Score (",
        riskSuffix: "):",
        riskDesc:
          " The metric evaluating the toxicity/fraud probability of a batch.",
        trustLabel: "Trust Score (",
        trustSuffix: "):",
        trustDesc:
          " A Beta Reputation System evaluating accumulated individual trustworthiness.",
        killLabel: "Kill-switch Mechanism:",
        killDesc1:
          " Bypasses all past reputation, instigating an immediate rejection (",
        killDesc2:
          ") if critical errors (e.g., banned antibiotic residue) are detected.",
      },
      l4: {
        heading: "Layer 4: Execution & Consensus Layer",
        intro:
          "Based on Graph and Risk AI outputs, Smart Contracts automatically route the workflow:",
        greenTitle: "Green Zone (Auto-Approve)",
        greenD1: "Low ",
        greenD2: ", valid DAG \u2192 Approved, ",
        greenD3: " added to Validator, recorded on Blockchain.",
        yellowTitle: "Yellow Zone (Pending)",
        yellowD1: "Suspicious ",
        yellowD2:
          " \u2192 Held. Dispatches 1-2 random, graph-distant Validators for a Cross-check / Random Audit.",
        redTitle: "Red Zone (Reject/Slashing)",
        redD1: "Critical error / Collusion \u2192 Transaction cancelled, severe ",
        redD2: " deduction, and stake slashed.",
      },
      l5: {
        heading: "Layer 5: Decentralized Storage & Oracle Ecosystem",
        li1: "Only clean data that passes Layer 4 (along with Evidence Hash, Risk Score, and Trust Score) is permanently immutably written to the Blockchain.",
        oracleLabel: "Oracle API Provision:",
        li2: " Opens APIs allowing external systems to query verified trust data.",
      },
    },
    s3: {
      title: "III. Incentive Mechanism & Game Theory",
      intro:
        "The system implements Game Theory to naturally steer user behavior toward honesty:",
      rewardsLabel: "Reputation Rewards:",
      rewards1: " Farmers/Validators maintaining a high Trust Score (",
      rewards2:
        ") receive priority approval processing or earn token rewards during surprise cross-checks.",
      slashLabel: "Slashing Penalties:",
      slash:
        " Attempting to \"bribe\" verifiers becomes futile because the Graph Engine (Core 1) detects anomalous links, prompting the Risk Engine (Core 2) to impose heavy reputation penalties, eventually disabling the compromised account from platform operations.",
    },
    s4: {
      title: "IV. Commercial Value Unlocking (New Business Models)",
      intro:
        "With this architecture, the project transcends traditional SaaS for a single seafood company, unlocking revenue from 2 core models:",
      b2b: {
        title: "1. \"Trust Oracle API\" Model (B2B)",
        li1: "Packaging the system as a specialized Supply Chain Risk Oracle.",
        li2a:
          "E-commerce platforms, supermarket chains, or international certifiers (e.g., ASC, GlobalGAP) can call your API to ask: ",
        quote:
          "\"What is the probability of documentation collusion risk for this shrimp batch?\"",
      },
      defi: {
        title: "2. DeFi Agricultural Lending Model",
        li1: "Integrating with Banks or Decentralized Finance (DeFi) protocols.",
        li2a: "Utilizing the Trust Score (",
        li2b: ") and Farmer behavior graphs as a Decentralized Credit Score.",
        li3: "Banks can automatically approve uncollateralized loans for farmers showcasing transparent networks and maintaining Risk Scores strictly within the Green Zone for 10 consecutive harvests.",
      },
    },
    sim: {
      subtitle: "Supply chain simulation",
      legendTitle: "Link types",
      recordedLink: "Message direction",
      receivesFrom: "Receives from",
      sendsTo: "Sends to",
      flaggedLink: "Flagged link",
      sources: "Fishing vessels",
      stations: "Receiving stations",
      sourceNode: "Vessel",
      stationNode: "Station",
      inspectHint: "Select a vessel or station to see its connections.",
      connections: "Connected nodes",
      controlsSubtitle: "Network scenario",
      btnNormal: "Normal flow",
      btnCollusion: "Collusion",
      btnAnomaly: "Anomaly",
      riskLabel: "Risk score",
      run: "Run analysis",
      running: "Reviewing handoffs…",
      noteInit: "Reading the vessel and station records.",
      note1: "Checking the recorded handoffs.",
      note2: "Flagging repeated cross-checks and the out-of-group handoff.",
      status: {
        normal: {
          title: "Secure network",
          description: "Each vessel’s handoff goes through a landing station.",
        },
        collusion: {
          title: "Collusion detected",
          description:
            "Pairs of vessels are cross-checking with stations outside their usual groups.",
        },
        anomaly: {
          title: "Logic anomaly",
          description: "Vessel 02 links to Station 40, outside its usual group.",
        },
      },
      criticalTitle: "Critical risk detected",
      criticalDesc: "Review the repeated cross-checks and the handoff from Vessel 02 to Station 40.",
      back: "Back",
    },
  },
};

export const vi: typeof en = {
  graph: {
    hero: {
      motion: { play: "Phát hiệu ứng dưới biển", pause: "Tạm dừng hiệu ứng dưới biển" },
      notice: "Tài liệu kỹ thuật đang được hoàn thiện và sẽ sớm được cập nhật.",
    },
    s1: {
      title: "I. Tầm nhìn và nguyên tắc thiết kế",
      p1a: "Để xử lý tình trạng dữ liệu sai từ đầu vào, hay ",
      gigo: "“Garbage In, Garbage Out” (GIGO)",
      p1b: "trên blockchain, TORO áp dụng nguyên tắc ",
      zeroTrust: "Zero Trust (kiểm chứng trước khi tin cậy)",
      p1c: ".",
      q1: "TORO dùng blockchain làm ",
      evidenceLayer: "lớp lưu bằng chứng",
      q2: ". Hệ thống có hai thành phần chính: ",
      graphEngine: "bộ phân tích đồ thị",
      q3: " và ",
      riskEngine: "bộ đánh giá rủi ro bằng AI",
      q4: ". Hai bộ này kết hợp với quy trình kiểm chứng có con người tham gia (Human Protocol) để đối chiếu thông tin với thực tế trước khi ghi lên blockchain.",
    },
    s2: {
      title: "II. Kiến trúc hệ thống gồm năm lớp",
      intro:
        "Hai thành phần AI là trọng tâm của kiến trúc. Dữ liệu được xử lý qua năm lớp.",
      l1: {
        heading: "Lớp 1: Tiếp nhận dữ liệu qua Human Oracle",
        intro:
          "Dữ liệu thực tế đi vào hệ thống qua các bước kiểm tra tại hiện trường và kiểm tra tính hợp lệ.",
        poaLabel: "Bằng chứng thực hiện:",
        poa: " Người dùng phải tải ảnh hoặc video, chẳng hạn ảnh bao bì thức ăn hay kết quả kiểm tra nước, kèm tọa độ GPS và thời điểm ghi nhận.",
        ruleLabel: "Kiểm tra theo quy tắc:",
        rule: " Hệ thống tự phát hiện lỗi như nhập sai sản lượng, xử lý nhanh bất thường hoặc trùng mã định danh.",
        dagLabel: "Kiểm tra thứ tự công đoạn:",
        dag: " Đồ thị có hướng không chu trình (DAG) xác định thứ tự các công đoạn và giúp ngăn việc bỏ qua bước bắt buộc.",
      },
      l2: {
        heading: "[CỐT LÕI 1] Phân tích mạng lưới bằng đồ thị",
        intro:
          "Dữ liệu được đưa vào cơ sở dữ liệu đồ thị như Neo4j. Mạng nơ-ron đồ thị (GNN) phân tích quan hệ giữa các bên để phát hiện dấu hiệu gian lận ở cấp tài khoản và trên toàn mạng lưới.",
        collusionLabel: "Phát hiện nhóm thông đồng:",
        collusion:
          " Các thuật toán Louvain và Watts–Strogatz giúp nhận diện những nhóm khép kín mà người nuôi và cán bộ xác minh thường xuyên xác nhận chéo cho nhau.",
        pairLabel: "Đánh giá rủi ro theo cặp:",
        pair: " Chỉ số Adamic–Adar giúp theo dõi quan hệ giữa người gửi hồ sơ và người phê duyệt. Hệ thống cảnh báo khi tỷ lệ giao dịch nội bộ quá cao.",
        linkLabel: "Dự đoán liên kết:",
        link: " GNN dự báo nguy cơ gian lận của một tài khoản dựa trên sự thay đổi vị trí của tài khoản đó trong mạng lưới, trước khi vi phạm xảy ra.",
      },
      l3: {
        heading: "[CỐT LÕI 2] Đánh giá rủi ro thích ứng bằng AI",
        intro:
          "Hệ thống dùng các mô hình học máy phi tuyến như XGBoost hoặc Random Forest để đánh giá rủi ro và quyết định cách xử lý hồ sơ.",
        weightsLabel: "Trọng số theo bối cảnh:",
        weights:
          " Mô hình điều chỉnh mức rủi ro theo thời điểm (chẳng hạn mùa dịch bệnh), địa điểm và đặc điểm của lô hàng.",
        riskLabel: "Điểm rủi ro (",
        riskSuffix: "):",
        riskDesc:
          " Ước tính khả năng lô hàng có vấn đề về an toàn hoặc có dấu hiệu gian lận.",
        trustLabel: "Điểm tin cậy (",
        trustSuffix: "):",
        trustDesc:
          " Mô hình uy tín Beta ước tính mức độ đáng tin của từng người dựa trên lịch sử hoạt động.",
        killLabel: "Từ chối tự động:",
        killDesc1:
          " Hệ thống đặt điểm rủi ro ở mức tối đa (",
        killDesc2:
          ") và từ chối ngay nếu phát hiện vi phạm nghiêm trọng, chẳng hạn dư lượng kháng sinh bị cấm, bất kể điểm tin cậy trước đó.",
      },
      l4: {
        heading: "Lớp 4: Thực thi và đồng thuận",
        intro:
          "Hợp đồng thông minh tự động xử lý hồ sơ dựa trên kết quả phân tích đồ thị và đánh giá rủi ro.",
        greenTitle: "Vùng xanh (Tự động phê duyệt)",
        greenD1: "Điểm ",
        greenD2: " thấp và trình tự DAG hợp lệ. Hồ sơ được duyệt và ghi lên blockchain, người xác minh được cộng điểm ",
        greenD3: ".",
        yellowTitle: "Vùng vàng (Chờ kiểm tra)",
        yellowD1: "Điểm ",
        yellowD2:
          " có dấu hiệu bất thường. Hệ thống tạm giữ hồ sơ và chọn ngẫu nhiên 1–2 người xác minh ở xa trên đồ thị để kiểm tra chéo hoặc kiểm tra đột xuất.",
        redTitle: "Vùng đỏ (Từ chối và xử phạt)",
        redD1: "Nếu có vi phạm nghiêm trọng hoặc thông đồng, giao dịch bị hủy, điểm ",
        redD2: " bị trừ mạnh và khoản ký quỹ bị cắt giảm.",
      },
      l5: {
        heading: "Lớp 5: Lưu trữ phi tập trung và Oracle",
        li1: "Hệ thống chỉ ghi dữ liệu đã qua lớp 4 lên blockchain, kèm mã băm bằng chứng, điểm rủi ro và điểm tin cậy. Dữ liệu đã ghi được lưu lâu dài và không thể sửa đổi.",
        oracleLabel: "API Oracle:",
        li2: " Hệ thống bên ngoài có thể tra cứu dữ liệu đã xác minh qua API.",
      },
    },
    s3: {
      title: "III. Cơ chế khuyến khích và lý thuyết trò chơi",
      intro:
        "TORO áp dụng lý thuyết trò chơi để khuyến khích người tham gia cung cấp và xác minh thông tin trung thực.",
      rewardsLabel: "Thưởng theo uy tín:",
      rewards1: " Người nuôi và người xác minh có điểm tin cậy cao (",
      rewards2:
        ") được ưu tiên xét duyệt hoặc có thể nhận token thưởng trong các đợt kiểm tra chéo đột xuất.",
      slashLabel: "Phạt khi thông đồng:",
      slash:
        " Bộ phân tích đồ thị (cốt lõi 1) phát hiện các liên kết bất thường có thể liên quan đến hành vi mua chuộc người xác minh. Bộ đánh giá rủi ro (cốt lõi 2) trừ điểm tin cậy và có thể dẫn đến việc khóa tài khoản vi phạm.",
    },
    s4: {
      title: "IV. Ứng dụng thương mại",
      intro:
        "Ngoài việc cung cấp phần mềm cho từng doanh nghiệp thủy sản, TORO có thể phát triển hai mô hình kinh doanh.",
      b2b: {
        title: "1. Trust Oracle API cho doanh nghiệp (B2B)",
        li1: "Cung cấp dịch vụ đánh giá rủi ro chuỗi cung ứng qua API.",
        li2a:
          "Sàn thương mại điện tử, chuỗi siêu thị và các tổ chức chứng nhận như ASC hoặc GlobalGAP có thể dùng API để truy vấn, chẳng hạn: ",
        quote:
          "“Nguy cơ các bên thông đồng khi lập hồ sơ cho lô tôm này là bao nhiêu?”",
      },
      defi: {
        title: "2. Cho vay nông nghiệp qua DeFi",
        li1: "Tích hợp với ngân hàng hoặc các giao thức tài chính phi tập trung (DeFi).",
        li2a: "Kết hợp điểm tin cậy (",
        li2b: ") với đồ thị hành vi của người nuôi để tính điểm tín dụng phi tập trung.",
        li3: "Ngân hàng có thể tự động duyệt khoản vay không cần tài sản bảo đảm cho người nuôi có mạng lưới giao dịch minh bạch và giữ điểm rủi ro trong vùng xanh suốt 10 vụ thu hoạch liên tiếp.",
      },
    },
    sim: {
      subtitle: "Mô phỏng chuỗi cung ứng",
      legendTitle: "Loại liên kết",
      recordedLink: "Hướng gửi thông tin",
      receivesFrom: "Nhận từ",
      sendsTo: "Gửi đến",
      flaggedLink: "Liên kết cần kiểm tra",
      sources: "Tàu cá",
      stations: "Trạm tiếp nhận",
      sourceNode: "Tàu",
      stationNode: "Trạm",
      inspectHint: "Chọn một tàu hoặc trạm để xem các liên kết.",
      connections: "Số kết nối",
      controlsSubtitle: "Kịch bản mô phỏng",
      btnNormal: "Bàn giao bình thường",
      btnCollusion: "Thông đồng",
      btnAnomaly: "Bất thường",
      riskLabel: "Điểm rủi ro",
      run: "Phân tích",
      running: "Đang phân tích hồ sơ bàn giao…",
      noteInit: "Đang đọc hồ sơ của tàu và trạm tiếp nhận.",
      note1: "Đang đối chiếu các lượt bàn giao đã ghi nhận.",
      note2: "Đang đánh dấu các lượt xác minh chéo lặp lại và lượt bàn giao ngoài nhóm.",
      status: {
        normal: {
          title: "Mạng lưới an toàn",
          description: "Mỗi tàu bàn giao mẻ cá qua một trạm tiếp nhận.",
        },
        collusion: {
          title: "Phát hiện thông đồng",
          description:
            "Một số cặp tàu xác minh chéo với các trạm ngoài nhóm tiếp nhận thường lệ.",
        },
        anomaly: {
          title: "Bàn giao bất thường",
          description: "Tàu 02 liên kết với Trạm 40, ngoài nhóm tiếp nhận thường lệ.",
        },
      },
      criticalTitle: "Phát hiện rủi ro nghiêm trọng",
      criticalDesc: "Kiểm tra các lượt xác minh chéo lặp lại và lượt bàn giao từ Tàu 02 sang Trạm 40.",
      back: "Quay lại",
    },
  },
};
