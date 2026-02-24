const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const src = path.join(root, "hak.png");
const dest = path.join(root, "public", "hak.png");

if (fs.existsSync(src)) {
  fs.copyFileSync(src, dest);
  console.log("학 이미지 복사: public/hak.png");
} else {
  console.log("루트에 hak.png 없음. 있으면 public/ 에 넣어두세요.");
}
