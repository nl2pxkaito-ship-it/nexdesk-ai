export interface ProjectFile {
  path: string;
  content: string;
}

const utf8 = new TextEncoder();
const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  let crc = value;
  for (let bit = 0; bit < 8; bit += 1) {
    crc = (crc & 1) === 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  }
  return crc >>> 0;
});

function isFileHeading(line: string): boolean {
  return /^###\s+File:\s*/i.test(line);
}

export function extractProjectFiles(markdown: string): ProjectFile[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const files: ProjectFile[] = [];

  for (let index = 0; index < lines.length; index += 1) {
    const heading = /^###\s+File:\s*(.+?)\s*$/i.exec(lines[index]);
    if (!heading) continue;

    let fenceStart = index + 1;
    while (
      fenceStart < lines.length &&
      !/^ {0,3}`{3,}/.test(lines[fenceStart]) &&
      !isFileHeading(lines[fenceStart])
    ) {
      fenceStart += 1;
    }
    if (fenceStart >= lines.length || isFileHeading(lines[fenceStart])) continue;

    const openingFence = /^ {0,3}(`{3,})/.exec(lines[fenceStart])?.[1];
    if (!openingFence) continue;
    let fenceEnd = fenceStart + 1;
    while (fenceEnd < lines.length) {
      const closingFence = /^`+$/.exec(lines[fenceEnd].trim())?.[0];
      if (closingFence && closingFence.length >= openingFence.length) break;
      fenceEnd += 1;
    }
    if (fenceEnd >= lines.length) continue;

    files.push({
      path: heading[1].trim().replace(/^`(.+)`$/, "$1"),
      content: lines.slice(fenceStart + 1, fenceEnd).join("\n"),
    });
    index = fenceEnd;
  }

  return files;
}

function validateArchivePath(value: string): string {
  const path = value.replace(/\\/g, "/").replace(/^(?:\.\/)+/, "");
  const segments = path.split("/");
  const reservedName = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i;

  if (
    !path ||
    path.length > 512 ||
    path.startsWith("/") ||
    /^[a-z]:/i.test(path) ||
    segments.some(
      (segment) =>
        !segment ||
        segment === "." ||
        segment === ".." ||
        /[\u0000-\u001f<>:"|?*]/.test(segment) ||
        /[. ]$/.test(segment) ||
        reservedName.test(segment)
    )
  ) {
    throw new Error("Invalid project file path.");
  }

  return path;
}

function calculateCrc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createDosTimestamp(date: Date): { time: number; day: number } {
  return {
    time:
      (date.getHours() << 11) |
      (date.getMinutes() << 5) |
      Math.floor(date.getSeconds() / 2),
    day:
      ((Math.max(1980, date.getFullYear()) - 1980) << 9) |
      ((date.getMonth() + 1) << 5) |
      date.getDate(),
  };
}

export function createProjectZip(files: ProjectFile[]): Blob {
  if (files.length === 0 || files.length > 0xffff) {
    throw new Error("The project must contain at least one file.");
  }

  const localRecords: Uint8Array[] = [];
  const directoryRecords: Uint8Array[] = [];
  const seenPaths = new Set<string>();
  const timestamp = createDosTimestamp(new Date());
  let localOffset = 0;
  let directorySize = 0;

  for (const file of files) {
    const path = validateArchivePath(file.path);
    const pathKey = path.toLowerCase();
    if (seenPaths.has(pathKey)) throw new Error("Duplicate project file path.");
    seenPaths.add(pathKey);

    const nameBytes = utf8.encode(path);
    const contentBytes = utf8.encode(file.content);
    if (nameBytes.length > 0xffff || contentBytes.length > 0xffffffff) {
      throw new Error("A project file is too large to archive.");
    }
    if (
      localOffset + 30 + nameBytes.length + contentBytes.length > 0xffffffff ||
      directorySize + 46 + nameBytes.length > 0xffffffff
    ) {
      throw new Error("The project archive is too large.");
    }
    const crc = calculateCrc32(contentBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(localHeader.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0x0800, true);
    localView.setUint16(8, 0, true);
    localView.setUint16(10, timestamp.time, true);
    localView.setUint16(12, timestamp.day, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, contentBytes.length, true);
    localView.setUint32(22, contentBytes.length, true);
    localView.setUint16(26, nameBytes.length, true);
    localView.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);
    localRecords.push(localHeader, contentBytes);

    const directoryHeader = new Uint8Array(46 + nameBytes.length);
    const directoryView = new DataView(directoryHeader.buffer);
    directoryView.setUint32(0, 0x02014b50, true);
    directoryView.setUint16(4, 20, true);
    directoryView.setUint16(6, 20, true);
    directoryView.setUint16(8, 0x0800, true);
    directoryView.setUint16(10, 0, true);
    directoryView.setUint16(12, timestamp.time, true);
    directoryView.setUint16(14, timestamp.day, true);
    directoryView.setUint32(16, crc, true);
    directoryView.setUint32(20, contentBytes.length, true);
    directoryView.setUint32(24, contentBytes.length, true);
    directoryView.setUint16(28, nameBytes.length, true);
    directoryView.setUint16(30, 0, true);
    directoryView.setUint16(32, 0, true);
    directoryView.setUint16(34, 0, true);
    directoryView.setUint16(36, 0, true);
    directoryView.setUint32(38, 0, true);
    directoryView.setUint32(42, localOffset, true);
    directoryHeader.set(nameBytes, 46);
    directoryRecords.push(directoryHeader);

    localOffset += localHeader.length + contentBytes.length;
    directorySize += directoryHeader.length;
  }

  const endRecord = new Uint8Array(22);
  const endView = new DataView(endRecord.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(4, 0, true);
  endView.setUint16(6, 0, true);
  endView.setUint16(8, files.length, true);
  endView.setUint16(10, files.length, true);
  endView.setUint32(12, directorySize, true);
  endView.setUint32(16, localOffset, true);
  endView.setUint16(20, 0, true);

  const totalSize = localOffset + directorySize + endRecord.length;
  if (totalSize > 0xffffffff) throw new Error("The project archive is too large.");

  const archive = new Uint8Array(totalSize);
  let offset = 0;
  for (const record of [...localRecords, ...directoryRecords, endRecord]) {
    archive.set(record, offset);
    offset += record.length;
  }
  return new Blob([archive], { type: "application/zip" });
}
