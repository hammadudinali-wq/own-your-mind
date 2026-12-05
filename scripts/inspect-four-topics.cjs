const fs = require("fs");
const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const env = fs.readFileSync(".env.local", "utf8");
for (const line of env.split(/\r?\n/)) {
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

async function main() {
  const [posts, categories] = await Promise.all([
    db.collection("posts").where("status", "==", "published").get(),
    db.collection("categories").get()
  ]);

  const terms = ["stress", "activities", "depression", "mood swings"];

  console.log("\n========== EXISTING CATEGORY COUNTS ==========");
  categories.forEach(doc => {
    const d = doc.data();
    const count = posts.docs.filter(p => p.data().categoryId === doc.id).length;
    console.log(`${d.name || d.title} | ${count} published posts | ${d.slug}`);
  });

  console.log("\n========== EXISTING SEARCH TOPIC COUNTS ==========");
  for (const term of terms) {
    const matches = posts.docs.filter(doc => {
      const d = doc.data();
      const text = [
        d.title, d.excerpt, d.category, d.categorySlug,
        ...(Array.isArray(d.tags) ? d.tags : [])
      ].join(" ").toLowerCase();
      return text.includes(term);
    });
    console.log(`\n${term.toUpperCase()}: ${matches.length} matching posts`);
    matches.slice(0, 15).forEach(doc => {
      const d = doc.data();
      console.log(`- ${d.title} | ${d.slug}`);
    });
  }

  console.log("\nTotal published posts:", posts.size);
  process.exit(0);
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
