// Story (ocean-to-shelf trace tree animation) strings.
export const en = {
  story: {
    caption: "Every hop from ocean to shelf, recorded on-chain",
    stages: {
      source: "SOURCE",
      inventory: "INVENTORY",
      manufacturing: "MANUFACTURING",
      warehouse: "WAREHOUSE",
      distribution: "DISTRIBUTION",
    },
    nodes: {
      catchYellowfin: "Catch Yellowfin",
      portReceipt: "Port Receipt",
      processing: "Processing",
      storage: "Storage",
      logistics: "Logistics",
      weightGpsTime: "Khối lượng · GPS · Thời gian",
      canningLabeling: "Canning · Labeling",
      batchOnchain: "800kg on-chain",
      mergeToLot: "merge batches → lot",
      tempMonitor: "Temp Monitor",
      deliveryTracking: "Delivery Tracking",
    },
    origin: "ORIGIN",
    consumers: "CONSUMERS",
    legend: {
      onchainToday: "On-chain today",
      roadmap: "Roadmap: off-chain verification",
    },
  },
};

export const vi: typeof en = {
  story: {
    caption: "Từ biển đến kệ hàng, mỗi công đoạn đều được ghi lại trên blockchain",
    stages: {
      source: "ĐÁNH BẮT",
      inventory: "TIẾP NHẬN",
      manufacturing: "CHẾ BIẾN",
      warehouse: "KHO HÀNG",
      distribution: "PHÂN PHỐI",
    },
    nodes: {
      catchYellowfin: "Đánh bắt cá ngừ vây vàng",
      portReceipt: "Tiếp nhận tại cảng",
      processing: "Chế biến",
      storage: "Lưu kho",
      logistics: "Vận chuyển",
      weightGpsTime: "Khối lượng · GPS · Thời gian",
      canningLabeling: "Đóng hộp · Dán nhãn",
      batchOnchain: "Đã ghi 800 kg lên blockchain",
      mergeToLot: "Gộp nguyên liệu thành lô thành phẩm",
      tempMonitor: "Giám sát nhiệt độ",
      deliveryTracking: "Theo dõi giao hàng",
    },
    origin: "NGUỒN GỐC",
    consumers: "NGƯỜI TIÊU DÙNG",
    legend: {
      onchainToday: "Đã ghi nhận trên blockchain",
      roadmap: "Dự kiến kiểm chứng ngoài blockchain",
    },
  },
};
