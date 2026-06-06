const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");

// 학 이미지: 뻥 폴더의 hak 또는 hak.png → public/hak.png(배포용), 루트 hak.png(로컬용)
const hakDestPng = path.join(publicDir, "hak.png");
const hakRootPng = path.join(root, "hak.png");
const hakSrc = fs.existsSync(path.join(root, "hak"))
  ? path.join(root, "hak")
  : fs.existsSync(path.join(root, "hak.png"))
  ? path.join(root, "hak.png")
  : null;
if (hakSrc) {
  fs.copyFileSync(hakSrc, hakDestPng);
  fs.copyFileSync(hakSrc, hakRootPng);
  console.log("학 이미지 복사: public/hak.png, 루트 hak.png");
} else {
  console.log("루트에 hak 또는 hak.png 없음. 뻥 폴더에 학 이미지 파일을 넣어두세요.");
}

// 링크 미리보기 이미지: 루트의 og-image(또는 og-image로 시작하는 파일) → public/og-image.png
const ogDest = path.join(publicDir, "og-image.png");
function findOgImage() {
  const names = ["og-image", "og-image.png"];
  for (const n of names) {
    const p = path.join(root, n);
    if (fs.existsSync(p)) return p;
  }
  try {
    const files = fs.readdirSync(root);
    const found = files.find((f) => f === "og-image" || f.startsWith("og-image.") || f.startsWith("og-image-"));
    if (found) return path.join(root, found);
  } catch (_) {}
  return null;
}
const ogSrc = findOgImage();
if (ogSrc) {
  fs.copyFileSync(ogSrc, ogDest);
  console.log("미리보기 이미지 복사: public/og-image.png (from " + path.basename(ogSrc) + ")");
  // 절대 URL로 넣어야 SNS/메신저가 og-image를 확실히 씀 (상대 경로만 있으면 첫 화면 캡처를 쓰는 경우 있음)
  const indexPath = path.join(publicDir, "index.html");
  if (fs.existsSync(indexPath)) {
    // Vercel 환경 변수에서 URL 가져오기 (프로덕션 우선)
    const baseUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
      : process.env.VERCEL_URL
      ? "https://" + process.env.VERCEL_URL
      : process.env.NEXT_PUBLIC_VERCEL_URL
      ? "https://" + process.env.NEXT_PUBLIC_VERCEL_URL
      : "";
    let html = fs.readFileSync(indexPath, "utf8");
    const ogAbsolute = baseUrl ? baseUrl + "/og-image.png" : "/og-image.png";
    // 모든 og:image와 twitter:image를 절대 URL로 치환 (이미 절대 URL이어도 다시 설정)
    html = html.replace(
      /(<meta\s+(?:property="og:image"|name="twitter:image")\s+content=")[^"]*(")/g,
      '$1' + ogAbsolute + '$2'
    );
    fs.writeFileSync(indexPath, html);
    if (baseUrl) {
      console.log("og:image를 절대 URL로 설정: " + ogAbsolute);
    } else {
      console.log("og:image를 상대 URL로 설정 (절대 URL을 찾지 못함): " + ogAbsolute);
    }
  }
} else {
  console.log("루트에 og-image( 또는 og-image.png, og-image-xxx.png ) 없음.");
}
