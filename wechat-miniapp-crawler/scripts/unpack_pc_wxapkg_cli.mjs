import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const [appId, source, outDir] = process.argv.slice(2);
if (!appId || !source || !outDir) {
  console.error("Usage: node scripts/unpack_pc_wxapkg_cli.mjs <appid> <source.wxapkg> <out_dir>");
  process.exit(2);
}

function decryptPcWxapkg(filePath, appIdValue) {
  const buf = fs.readFileSync(filePath);
  if (buf.subarray(0, 6).toString() !== "V1MMWX") {
    throw new Error("not a PC WeChat encrypted wxapkg");
  }
  const key = crypto.pbkdf2Sync(Buffer.from(appIdValue), Buffer.from("saltiest"), 1000, 32, "sha1");
  const iv = Buffer.from("the iv: 16 bytes");
  const encHead = buf.subarray(6, Math.min(buf.length, 1030));
  const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
  decipher.setAutoPadding(true);
  const decHead = Buffer.concat([decipher.update(encHead), decipher.final()]);
  if (buf.length <= 1030) return decHead;
  const xorKey = Buffer.from(appIdValue).at(-2) ?? 0x66;
  const encBody = buf.subarray(1030);
  const decBody = Buffer.alloc(encBody.length);
  for (let i = 0; i < encBody.length; i += 1) decBody[i] = encBody[i] ^ xorKey;
  return Buffer.concat([decHead, decBody]);
}

function readU8(buf, off) {
  return [buf.readUInt8(off), off + 1];
}

function readU32(buf, off) {
  return [buf.readUInt32BE(off), off + 4];
}

function unpackWxapkg(buf, targetDir) {
  let off = 0;
  let first;
  [first, off] = readU8(buf, off);
  let infoTable;
  [infoTable, off] = readU32(buf, off);
  let indexLen;
  [indexLen, off] = readU32(buf, off);
  let bodyLen;
  [bodyLen, off] = readU32(buf, off);
  let last;
  [last, off] = readU8(buf, off);
  if (first !== 0xbe || last !== 0xed) {
    throw new Error(`bad decrypted header first=${first.toString(16)} last=${last.toString(16)} info=${infoTable} index=${indexLen} body=${bodyLen}`);
  }
  let count;
  [count, off] = readU32(buf, off);
  const entries = [];
  for (let i = 0; i < count; i += 1) {
    let nameLen;
    [nameLen, off] = readU32(buf, off);
    const name = buf.subarray(off, off + nameLen).toString("utf8");
    off += nameLen;
    let fileOffset;
    [fileOffset, off] = readU32(buf, off);
    let size;
    [size, off] = readU32(buf, off);
    entries.push({ name, fileOffset, size });
  }
  fs.rmSync(targetDir, { recursive: true, force: true });
  fs.mkdirSync(targetDir, { recursive: true });
  for (const entry of entries) {
    const rel = entry.name.replace(/^\/+/, "").split("/").join(path.sep);
    const outPath = path.join(targetDir, rel);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, buf.subarray(entry.fileOffset, entry.fileOffset + entry.size));
  }
  return entries;
}

const decrypted = decryptPcWxapkg(source, appId);
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "dec.__APP__.wxapkg"), decrypted);
const files = unpackWxapkg(decrypted, outDir);
console.log(JSON.stringify({ appId, source, outDir, decryptedBytes: decrypted.length, files: files.length, sample: files.slice(0, 40) }, null, 2));
