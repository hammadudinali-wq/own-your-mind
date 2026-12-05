const fs = require("fs");
const envText = fs.readFileSync(".env.local", "utf8");

for (const line of envText.split(/\r?\n/)) {
  const match = line.match(/^\s*(FIREBASE_PROJECT_ID|FIREBASE_CLIENT_EMAIL|FIREBASE_PRIVATE_KEY)\s*=\s*(.*)\s*$/);
  if (match) {
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value;
  }
}

const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const app = getApps().length ? getApps()[0] : initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
  })
});

async function main() {
  const db = getFirestore(app);
  const snapshot = await db.collection("personalStories").get();

  const counts = { approved: 0, pending: 0, rejected: 0, other: 0 };
  const demo = [];

  console.log("\n========== FIRESTORE PERSONAL STORIES ==========");
  console.log("Total documents:", snapshot.size);

  for (const doc of snapshot.docs) {
    const data = doc.data();
    const status = data.status || "other";

    if (Object.prototype.hasOwnProperty.call(counts, status)) {
      counts[status]++;
    } else {
      counts.other++;
    }

    if (data.demoBatch === "fictional-personal-stories-20261202") {
      demo.push({
        title: data.title || "(no title)",
        status,
        slug: data.slug || "(no slug)"
      });
    }

    console.log(
      `[${status}] ${data.title || "(no title)"} | slug: ${data.slug || "(no slug)"} | demo: ${data.isFictionalDemo === true ? "yes" : "no"}`
    );
  }

  console.log("\n========== STATUS COUNTS ==========");
  console.log(counts);

  console.log("\n========== THIS DEMO BATCH ==========");
  console.log("Demo batch documents:", demo.length);
  console.table(demo);
}

main()
  .catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
