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

// 링크 미리보기 이미지: 루트 og-image 또는 og-image.png → public/og-image.png
const ogDest = path.join(publicDir, "og-image.png");
const ogSrc = fs.existsSync(path.join(root, "og-image"))
  ? path.join(root, "og-image")
  : fs.existsSync(path.join(root, "og-image.png"))
  ? path.join(root, "og-image.png")
  : null;
if (ogSrc) {
  fs.copyFileSync(ogSrc, ogDest);
  console.log("미리보기 이미지 복사: public/og-image.png");
  // 링크 미리보기가 og-image를 쓰도록 HTML에 절대 URL 넣기 (상대 경로만 쓰면 일부 앱이 첫 화면 캡처를 쓸 수 있음)
  const indexPath = path.join(publicDir, "index.html");
  if (fs.existsSync(indexPath)) {
    const baseUrl = process.env.VERCEL_URL
      ? "https://" + process.env.VERCEL_URL
      : "";
    let html = fs.readFileSync(indexPath, "utf8");
    const ogAbsolute = baseUrl ? baseUrl + "/og-image.png" : "/og-image.png";
    html = html.replace(
      /content="\/og-image\.png"/g,
      'content="' + ogAbsolute + '"'
    );
    fs.writeFileSync(indexPath, html);
  }
}
