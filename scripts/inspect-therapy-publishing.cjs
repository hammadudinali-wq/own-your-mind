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

async function main() {
  const [categories, authors, posts, resources] = await Promise.all([
    db.collection("categories").get(),
    db.collection("authors").get(),
    db.collection("posts").where("status", "==", "published").limit(2).get(),
    db.collection("therapyResources").get()
  ]);

  console.log("\n========== CATEGORIES ==========");
  categories.forEach(doc => {
    const d = doc.data();
    console.log(JSON.stringify({
      id: doc.id,
      name: d.name || d.title,
      slug: d.slug,
      status: d.status,
      isActive: d.isActive
    }));
  });

  console.log("\n========== AUTHORS ==========");
  console.log("Author collection documents:", authors.size);
  authors.forEach(doc => {
    const d = doc.data();
    console.log(JSON.stringify({
      id: doc.id,
      name: d.name,
      email: d.email,
      slug: d.slug,
      bio: d.bio,
      image: d.image,
      status: d.status
    }));
  });

  console.log("\n========== EXISTING PUBLISHED POST STRUCTURE ==========");
  posts.forEach(doc => {
    const d = doc.data();
    console.log(JSON.stringify({
      id: doc.id,
      title: d.title,
      slug: d.slug,
      categoryId: d.categoryId,
      category: d.category,
      categorySlug: d.categorySlug,
      author: d.author,
      authorId: d.authorId,
      featuredImage: d.featuredImage,
      content: d.content
    }, null, 2));
  });

  console.log("\n========== CURRENT THERAPY RESOURCES ==========");
  console.log("Total:", resources.size);
  resources.forEach(doc => console.log(JSON.stringify({
    id: doc.id,
    ...doc.data()
  })));

  process.exit(0);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
