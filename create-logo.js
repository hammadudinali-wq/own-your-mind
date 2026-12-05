const sharp = require("sharp");

async function main() {
  const input = "public/own-your-mind-original-logo.webp";
  const headerOutput = "public/own-your-mind-logo-transparent.png";
  const footerOutput = "public/own-your-mind-logo-footer.png";

  const { data, info } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const bg = [248, 243, 233];
  const total = width * height;
  const candidate = new Uint8Array(total);
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);

  function distance(i) {
    const p = i * channels;
    const dr = data[p] - bg[0];
    const dg = data[p + 1] - bg[1];
    const db = data[p + 2] - bg[2];
    return Math.sqrt(dr * dr + dg * dg + db * db);
  }

  for (let i = 0; i < total; i++) {
    if (distance(i) < 45) candidate[i] = 1;
  }

  let head = 0;
  let tail = 0;

  function add(i) {
    if (candidate[i] && !visited[i]) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }

  for (let x = 0; x < width; x++) {
    add(x);
    add((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    add(y * width);
    add(y * width + width - 1);
  }

  while (head < tail) {
    const i = queue[head++];
    const x = i % width;
    const y = Math.floor(i / width);
    if (x > 0) add(i - 1);
    if (x < width - 1) add(i + 1);
    if (y > 0) add(i - width);
    if (y < height - 1) add(i + width);
  }

  const header = Buffer.from(data);
  const footer = Buffer.from(data);

  for (let i = 0; i < total; i++) {
    const p = i * channels;

    if (visited[i]) {
      const d = distance(i);
      const a = Math.max(0, Math.min(1, (d - 2) / 30));

      for (let c = 0; c < 3; c++) {
        const value = a > 0.06
          ? (data[p + c] - bg[c] * (1 - a)) / a
          : 0;
        header[p + c] = Math.max(0, Math.min(255, Math.round(value)));
      }
      header[p + 3] = Math.round(a * 255);
      footer[p + 3] = Math.round(a * 255);
    }

    const x = i % width;
    const y = Math.floor(i / width);
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;

    // Recolour only the dark wordmark, leaving the icon unchanged.
    if (
      x > 120 && y > 35 &&
      !visited[i] &&
      luminance < 175 &&
      r < 190 && g < 200 && b < 185
    ) {
      footer[p] = 255;
      footer[p + 1] = 255;
      footer[p + 2] = 255;
    }
  }

  await sharp(header, {
    raw: { width, height, channels: 4 }
  }).png().toFile(headerOutput);

  await sharp(footer, {
    raw: { width, height, channels: 4 }
  }).png().toFile(footerOutput);

  console.log("Created both transparent logos.");
  console.log(`Original resolution preserved: ${width} x ${height}`);
  console.log(headerOutput);
  console.log(footerOutput);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});