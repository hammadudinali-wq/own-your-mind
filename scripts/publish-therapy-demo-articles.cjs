const fs = require("fs");
const envText = fs.readFileSync(".env.local", "utf8");

for (const line of envText.split(/\r?\n/)) {
  const match = line.match(/^\s*(FIREBASE_PROJECT_ID|FIREBASE_CLIENT_EMAIL|FIREBASE_PRIVATE_KEY)\s*=\s*(.*)\s*$/);
  if (match) {
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    process.env[match[1]] = value;
  }
}

const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");

const BATCH_ID = "demo-therapy-20261202";

const articles = [
  {
    title: "What Is Therapy? A Beginner's Guide",
    excerpt: "An accessible introduction to therapy, what sessions may involve, and how professional support can help people explore emotional wellbeing.",
    sections: [
      ["Understanding Therapy", "Therapy is a professional form of support that gives people a structured space to discuss thoughts, feelings, relationships, and life challenges.", "Different approaches have different methods and goals. There is no single type of therapy that suits everyone."],
      ["What Happens in a Session?", "A session may involve conversation, reflection, identifying goals, and exploring possible ways to address a concern.", "A therapist should explain their approach, confidentiality, and any limits to privacy."],
      ["Finding the Right Support", "It is reasonable to ask about a therapist's qualifications, experience, fees, and approach before beginning.", "A qualified professional can help someone decide what kind of support may be appropriate."]
    ]
  },
  {
    title: "Individual Therapy: One-to-One Professional Support",
    excerpt: "Learn how individual therapy provides a private, structured setting for discussing personal concerns with a qualified professional.",
    sections: [
      ["What Is Individual Therapy?", "Individual therapy involves one person meeting with a therapist for planned sessions.", "The work is shaped around the person's concerns, preferences, and agreed goals."],
      ["Topics People May Explore", "People may discuss stress, relationships, life changes, emotional challenges, or personal development.", "A therapist helps create a respectful space without making assumptions about someone's experiences."],
      ["Choosing a Therapist", "Professional qualifications, communication style, availability, and therapeutic approach are useful factors to discuss.", "It can take time to decide whether a particular professional is a good fit."]
    ]
  },
  {
    title: "Online Therapy: Benefits and Important Considerations",
    excerpt: "An overview of online therapy, including accessibility, privacy, technology, and choosing a qualified provider.",
    sections: [
      ["What Is Online Therapy?", "Online therapy is professional support delivered through an approved digital platform, such as video or other secure communication methods.", "The format and services available depend on the provider and the person's location."],
      ["Practical Considerations", "People may want to consider internet access, privacy, session arrangements, and what happens if technology fails.", "A provider should explain how personal information is handled and how urgent concerns are managed."],
      ["Checking Provider Credentials", "Online services should still be delivered by appropriately qualified professionals.", "Check professional registration where applicable and ask about confidentiality and emergency arrangements."]
    ]
  },
  {
    title: "Child and Adolescent Therapy: Understanding Support",
    excerpt: "A guide to professional emotional wellbeing support for children and teenagers, including family involvement and age-appropriate care.",
    sections: [
      ["Age-Appropriate Support", "Therapy for younger people should be adapted to their developmental stage, communication needs, and individual circumstances.", "A qualified child or adolescent mental health professional can explain suitable options."],
      ["The Role of Parents and Caregivers", "Parents or caregivers may be involved in parts of the support process, depending on the young person's needs and applicable confidentiality rules.", "Professionals should explain privacy, consent, safeguarding, and family involvement clearly."],
      ["Finding Qualified Help", "Look for a professional with relevant training and experience working with children or teenagers.", "If a young person has ongoing concerns affecting everyday life, a trusted adult can help them access appropriate support."]
    ]
  },
  {
    title: "Counselling and Therapy: Understanding the Difference",
    excerpt: "Explore how the terms counselling and therapy are used, why services can overlap, and why provider qualifications matter.",
    sections: [
      ["What Is Counselling?", "Counselling commonly refers to a professional helping relationship focused on discussing concerns, experiences, and possible ways forward.", "The exact meaning and professional requirements can differ between countries and providers."],
      ["What Is Psychotherapy?", "Psychotherapy is a broad term for structured psychological treatments delivered by appropriately trained professionals.", "Some services use the terms counselling and therapy interchangeably, while others distinguish between them."],
      ["Questions to Ask a Provider", "Ask about qualifications, professional registration, experience, methods, and the expected structure of sessions.", "Understanding the service helps people make informed decisions about their care."]
    ]
  },
  {
    title: "How to Prepare for Your First Therapy Session",
    excerpt: "Practical, reassuring guidance on what to expect and what someone may wish to discuss before an initial therapy appointment.",
    sections: [
      ["Before the Appointment", "You may wish to think about what led you to seek support and what you hope to understand or work on.", "There is no need to prepare a perfect explanation or share everything at once."],
      ["During the First Session", "The therapist may ask about your concerns, background, preferences, and goals.", "You can ask questions about the process, confidentiality, fees, and the professional's approach."],
      ["After the Session", "It is okay to take time to reflect on whether the service feels appropriate.", "If something is unclear, you can ask the provider to explain it before deciding on further sessions."]
    ]
  },
  {
    title: "Confidentiality in Therapy: What You Should Know",
    excerpt: "Understand why confidentiality matters in therapy and why professionals must explain its limits and safeguarding responsibilities.",
    sections: [
      ["Why Confidentiality Matters", "Confidentiality helps create a respectful setting where people can discuss personal concerns.", "Professionals should handle personal information according to applicable laws, ethical standards, and service policies."],
      ["Are There Limits?", "Confidentiality is not absolute. Exceptions may apply where there are serious safety concerns or legal obligations.", "The exact rules depend on the person's age, location, provider, and circumstances."],
      ["Questions Worth Asking", "Before beginning, ask how records are stored, who can access information, and when information may need to be shared.", "A responsible provider should explain these matters in clear language."]
    ]
  },
  {
    title: "How Long Does Therapy Take?",
    excerpt: "A balanced explanation of therapy duration, session frequency, personal goals, and why progress differs between individuals.",
    sections: [
      ["There Is No Universal Timeline", "The length of therapy depends on the person's concerns, goals, therapeutic approach, and circumstances.", "Some services are structured around a shorter programme, while others may involve longer-term work."],
      ["Reviewing Progress", "A therapist and client may review goals and discuss what is helpful at agreed intervals.", "Progress can be gradual and does not always follow a straight line."],
      ["Discussing Expectations", "Ask the provider about the likely structure, review points, costs, and options if needs change.", "A professional should avoid promising a guaranteed result or fixed recovery timeline."]
    ]
  },
  {
    title: "Finding a Qualified Therapist: A Practical Guide",
    excerpt: "Learn what to consider when checking a therapist's qualifications, professional experience, ethics, and suitability.",
    sections: [
      ["Check Training and Credentials", "Look for relevant education, professional training, and registration with an appropriate professional body where applicable.", "Requirements differ by location and by the type of service being offered."],
      ["Understand Their Approach", "Ask what therapeutic methods they use and whether they have experience with the concerns you want to discuss.", "A provider should be able to explain their approach in a way that is understandable."],
      ["Consider Comfort and Safety", "Respect, clear communication, professional boundaries, and transparent policies are important.", "You can seek another opinion if a service does not feel appropriate or your questions are not answered."]
    ]
  },
  {
    title: "Family Counselling: Working Through Challenges Together",
    excerpt: "An introduction to family counselling and how a qualified professional may support communication and shared understanding.",
    sections: [
      ["Understanding Family Counselling", "Family counselling provides a structured setting for family members to discuss concerns with a trained professional.", "The focus may include communication, relationships, changing family circumstances, or shared responsibilities."],
      ["Creating a Respectful Conversation", "A counsellor may help participants listen to different perspectives and identify areas of agreement.", "The professional should set clear expectations for respectful participation and privacy."],
      ["Choosing the Right Service", "Not every family concern is best addressed in a group setting.", "A professional can discuss whether family sessions, individual support, or another service is more appropriate."]
    ]
  },
  {
    title: "Couples Therapy: Communication and Relationship Support",
    excerpt: "Understand the purpose of couples therapy and how trained professionals may help partners discuss relationship concerns.",
    sections: [
      ["What Is Couples Therapy?", "Couples therapy involves partners meeting with a trained professional to discuss relationship concerns and shared goals.", "The therapist provides structure and helps conversations remain respectful and constructive."],
      ["Common Areas of Discussion", "Partners may explore communication, trust, changing responsibilities, conflict, or major life transitions.", "Each person's perspective should be heard without assumptions or pressure."],
      ["Choosing Professional Support", "Ask about the therapist's qualifications, approach, confidentiality policies, and experience with relationship counselling.", "Where there are safety concerns or coercion, individual specialist support may be more appropriate than joint sessions."]
    ]
  },
  {
    title: "When Therapy Is Not the Right Fit: Exploring Your Options",
    excerpt: "A supportive guide to reviewing a therapy experience, discussing concerns, and considering alternative professional support.",
    sections: [
      ["Recognising a Poor Fit", "People may find that a therapist's communication style, approach, availability, or service structure does not meet their needs.", "This does not mean that professional support as a whole cannot be helpful."],
      ["Raise Your Concerns", "If it feels appropriate, discuss what is not working and ask whether the approach can be adjusted.", "You are allowed to ask questions and understand the options available to you."],
      ["Considering Alternatives", "Another qualified provider, a different therapeutic approach, or a healthcare assessment may be worth discussing.", "For medication questions or significant changes in wellbeing, speak with an appropriate healthcare professional."]
    ]
  }
];

function slugify(value) {
  return value.toLowerCase().replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function makeContent(article) {
  const content = [{
    type: "paragraph",
    content: [{
      type: "text",
      text: "This OWN YOUR MIND article provides general educational information about therapy. It is not a diagnosis, personal treatment plan, or substitute for advice from a qualified healthcare professional."
    }]
  }];

  for (const [heading, first, second] of article.sections) {
    content.push({
      type: "heading",
      attrs: { level: 2 },
      content: [{ type: "text", text: heading }]
    });
    content.push({
      type: "paragraph",
      content: [{ type: "text", text: first }]
    });
    content.push({
      type: "paragraph",
      content: [{ type: "text", text: second }]
    });
  }

  content.push({
    type: "heading",
    attrs: { level: 2 },
    content: [{ type: "text", text: "A helpful reminder" }]
  });
  content.push({
    type: "paragraph",
    content: [{
      type: "text",
      text: "Therapy and mental health services should be provided by appropriately qualified professionals. The right support depends on individual needs and a professional assessment."
    }]
  });

  return { type: "doc", content };
}

async function main() {
  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;

  if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
    throw new Error("Firebase Admin credentials missing in .env.local.");
  }

  const app = getApps().length ? getApps()[0] : initializeApp({
    credential: cert({
      projectId: FIREBASE_PROJECT_ID,
      clientEmail: FIREBASE_CLIENT_EMAIL,
      privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
    })
  });

  const db = getFirestore(app);
  const now = Timestamp.now();

  let categorySnap = await db.collection("categories")
    .where("slug", "==", "therapy").limit(1).get();

  let categoryId;
  let categoryName = "Therapy";
  let categorySlug = "therapy";

  if (categorySnap.empty) {
    const categoryRef = db.collection("categories").doc();
    await categoryRef.set({
      name: "Therapy",
      slug: "therapy",
      description: "Educational articles about therapy, counselling, professional support, and mental wellbeing.",
      status: "active",
      createdAt: now,
      updatedAt: now
    });
    categoryId = categoryRef.id;
    console.log("CREATED CATEGORY: Therapy | ID:", categoryId);
  } else {
    const categoryDoc = categorySnap.docs[0];
    const data = categoryDoc.data();

    if (data.status === "hidden" || data.isActive === false) {
      throw new Error("Therapy category exists but is inactive. No posts published.");
    }

    categoryId = categoryDoc.id;
    categoryName = data.name || data.title || "Therapy";
    categorySlug = data.slug || "therapy";
    console.log("USING CATEGORY:", categoryName, "| ID:", categoryId);
  }

  console.log("\n========== PUBLISHING THERAPY ARTICLES ==========");

  let published = 0;
  let skipped = 0;
  let failed = 0;

  for (const article of articles) {
    const slug = slugify(article.title);

    try {
      const existing = await db.collection("posts")
        .where("slug", "==", slug).limit(1).get();

      if (!existing.empty) {
        skipped++;
        console.log("SKIPPED (already exists):", article.title);
        continue;
      }

      const ref = db.collection("posts").doc();

      await ref.set({
        title: article.title,
        slug,
        excerpt: article.excerpt,
        content: makeContent(article),
        categoryId,
        category: categoryName,
        categoryName,
        categorySlug,
        author: {
          id: "own-your-mind-editorial-team",
          name: "OWN YOUR MIND Editorial Team",
          email: "",
          slug: "own-your-mind-editorial-team",
          bio: "OWN YOUR MIND Editorial Team",
          image: ""
        },
        authorId: "own-your-mind-editorial-team",
        featuredImage: null,
        tags: ["Therapy", "Mental Wellbeing", "Counselling", "DEMO", BATCH_ID],
        seoTitle: `${article.title} | OWN YOUR MIND`.slice(0, 70),
        seoDescription: article.excerpt.slice(0, 160),
        status: "published",
        isDemoArticle: true,
        demoBatchId: BATCH_ID,
        createdAt: now,
        updatedAt: now,
        publishedAt: now
      });

      published++;
      console.log("PUBLISHED:", article.title, "| ID:", ref.id);
    } catch (error) {
      failed++;
      console.log("FAILED:", article.title, "|", error.message);
    }
  }

  console.log("\n========== VERIFYING THERAPY POSTS ==========");

  const verifySnap = await db.collection("posts")
    .where("demoBatchId", "==", BATCH_ID).get();

  let verified = 0;

  verifySnap.forEach(doc => {
    const post = doc.data();
    const valid = post.status === "published" &&
      post.categorySlug === "therapy" &&
      post.categoryId === categoryId;

    if (valid) verified++;

    console.log(
      `${valid ? "VERIFIED" : "CHECK FAILED"} | ${post.status} | ${post.title} | ${post.slug}`
    );
  });

  const categoryPosts = await db.collection("posts")
    .where("categorySlug", "==", "therapy").get();

  console.log("\n========== FINAL RESULT ==========");
  console.log("Category:", categoryName);
  console.log("Category ID:", categoryId);
  console.log("Newly published:", published);
  console.log("Skipped existing:", skipped);
  console.log("Failed:", failed);
  console.log("Batch posts verified:", verified, "/", published);
  console.log("Total Therapy category posts:", categoryPosts.size);

  if (verified !== published || failed > 0) {
    throw new Error("Some Therapy posts could not be verified.");
  }

  console.log("\nSUCCESS: Therapy publishing and Firestore verification completed.");
}

main().catch(error => {
  console.error("\nTHERAPY PUBLISH FAILED:", error);
  process.exitCode = 1;
});
