import QRCode from "qrcode";

export function passportQr(code: string) {
  return QRCode.toDataURL(
    `https://toro-dapp.vercel.app/explorer/${encodeURIComponent(code)}`,
    { width: 164, margin: 4, color: { dark: "#0f2a5f", light: "#ffffff" } },
  );
}
