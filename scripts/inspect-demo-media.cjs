const fs = require("fs");
const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const envText = fs.readFileSync(".env.local", "utf8");
for (const line of envText.split(/\r?\n/)) {
  const m = line.match(/^\s*(FIREBASE_PROJECT_ID|FIREBASE_CLIENT_EMAIL|FIREBASE_PRIVATE_KEY)\s*=\s*(.*)\s*$/);
  if (m) {
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    process.env[m[1]] = v;
  }
}

const app = getApps().length ? getApps()[0] : initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
  })
});
const db = getFirestore(app);

function findUrls(value, path = "", out = []) {
  if (typeof value === "string" && /^https:\/\//i.test(value)) {
    out.push({ field: path, url: value });
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      findUrls(child, path ? `${path}.${key}` : key, out);
    }
  }
  return out;
}

(async () => {
  const podcasts = await db.collection("podcasts").get();
  for (const doc of podcasts.docs) {
    const d = doc.data();
    console.log("\nEXISTING PODCAST:", doc.id);
    console.log(JSON.stringify({
      title: d.title,
      audioType: d.audioType,
      audioUrl: d.audioUrl,
      audioFileName: d.audioFileName,
      audioFileSize: d.audioFileSize,
      coverImageUrl: d.coverImageUrl
    }, null, 2));
  }

  const posts = await db.collection("posts").get();
  console.log(`\nPOSTS TOTAL: ${posts.size}`);
  let count = 0;
  for (const doc of posts.docs) {
    const d = doc.data();
    const urls = findUrls(d).filter(x =>
      /image|cover|thumbnail|featured|cloudinary/i.test(x.field) &&
      /res\.cloudinary\.com/i.test(x.url)
    );
    if (urls.length) {
      console.log(JSON.stringify({
        title: d.title || "",
        status: d.status || "",
        images: urls.slice(0, 3)
      }));
      if (++count >= 12) break;
    }
  }
  process.exit(0);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
