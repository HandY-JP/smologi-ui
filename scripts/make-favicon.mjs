#!/usr/bin/env node
// ファビコン（タブ・ブックマークの小さいアイコン）を、どのアプリも同じ大きさで作る共通スクリプト。
// ロゴの周りの余白を切り落とし、背景なし（透過）で枠いっぱいに置く（工場アプリと同じ見え方）。
// ホーム画面用（apple-icon）は iOS が透過を黒で塗るので、このスクリプトでは作らない（白地・余白ありのまま）。
//
// 使い方:
//   smologi-favicon <ロゴ.png> <出力.png|出力.ico> [--size 64] [--white-bg]
//   --white-bg : 白地のロゴ画像から白を抜いて使う（透過のロゴ画像がないとき）
//   .ico に出すと 16・32・48 の3つを入れる
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const [src, out] = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--size');
if (!src || !out) {
  console.error('使い方: smologi-favicon <ロゴ.png> <出力.png|出力.ico> [--size 64] [--white-bg]');
  process.exit(1);
}

/** 白地を透過にする（白とのまぜ具合から元の色と透明度を戻す） */
function removeWhite(data) {
  for (let i = 0; i < data.length; i += 4) {
    const d = [255 - data[i], 255 - data[i + 1], 255 - data[i + 2]];
    const alpha = Math.min(1, (Math.max(...d) / 255) * 1.15);
    for (let c = 0; c < 3; c += 1) {
      data[i + c] = alpha > 0 ? Math.max(0, Math.min(255, Math.round(255 - d[c] / alpha))) : 255;
    }
    data[i + 3] = Math.round(alpha * (data[i + 3] ?? 255));
  }
  return data;
}

/** ロゴを読み、余白を切り落とした透過画像（RGBA）にする */
async function trimmedLogo() {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = flag('--white-bg') ? removeWhite(data) : data;
  let [x0, y0, x1, y1] = [info.width, info.height, -1, -1];
  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      if (px[(y * info.width + x) * 4 + 3] > 20) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
    }
  }
  return sharp(px, { raw: info }).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).png().toBuffer();
}

/** 枠いっぱい（長い辺を枠に合わせ、まん中に置く）・背景なし */
async function iconPng(logo, size) {
  return sharp(logo)
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 }, kernel: 'lanczos3' })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** PNG を入れた .ico を組み立てる */
function toIco(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, buf }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(buf.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += buf.length;
  });
  return Buffer.concat([header, ...pngs.map((p) => p.buf)]);
}

const logo = await trimmedLogo();
if (out.endsWith('.ico')) {
  const pngs = await Promise.all([16, 32, 48].map(async (size) => ({ size, buf: await iconPng(logo, size) })));
  writeFileSync(out, toIco(pngs));
} else {
  writeFileSync(out, await iconPng(logo, Number(opt('--size', '64'))));
}
console.log(`書き出しました: ${out}`);
