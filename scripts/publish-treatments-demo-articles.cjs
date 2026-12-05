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
const { getFirestore, Timestamp } = require("firebase-admin/firestore");

const BATCH_ID = "demo-treatments-20261202";

const articles = [
  {
    title: "Understanding Cognitive Behavioural Therapy (CBT)",
    excerpt: "An introduction to Cognitive Behavioural Therapy, its core ideas, and how qualified professionals may use it as part of mental health care.",
    sections: [
      ["What Is CBT?", "Cognitive Behavioural Therapy, often called CBT, is a structured form of talking therapy. It explores how thoughts, feelings, and behaviours can influence one another.", "A trained therapist works collaboratively with a person to understand patterns and identify realistic areas for change."],
      ["What Happens During CBT?", "Sessions may involve discussing current difficulties, setting goals, and exploring practical strategies. The approach is adapted to the person's needs and circumstances.", "The number and format of sessions can vary depending on the concern and the professional's assessment."],
      ["Who Can Provide CBT?", "CBT should be provided by a suitably trained and qualified mental health professional.", "A professional can explain whether CBT is appropriate or whether another form of support may be more suitable."]
    ]
  },
  {
    title: "Dialectical Behaviour Therapy (DBT): An Overview",
    excerpt: "Learn about Dialectical Behaviour Therapy, its emphasis on emotional skills, and the role of professional guidance.",
    sections: [
      ["What Is DBT?", "Dialectical Behaviour Therapy is a structured therapy approach that combines acceptance with learning skills for change.", "It may include work on emotional awareness, communication, relationships, and managing difficult situations."],
      ["Skills Often Explored", "DBT programmes may teach mindfulness, distress tolerance, emotion regulation, and interpersonal effectiveness.", "These skills are taught in a supportive therapeutic setting and are adapted to individual needs."],
      ["Getting Professional Support", "DBT is delivered by trained professionals, sometimes as part of a wider treatment programme.", "A qualified clinician can discuss whether this approach fits a person's circumstances and care needs."]
    ]
  },
  {
    title: "Exposure Therapy: Understanding the Approach",
    excerpt: "A general introduction to exposure therapy and how qualified clinicians may use carefully planned treatment for certain fears and anxiety-related concerns.",
    sections: [
      ["What Is Exposure Therapy?", "Exposure therapy is a psychological treatment used by trained professionals for certain anxiety-related difficulties.", "It involves a carefully planned therapeutic process that is based on an individual's assessment and treatment goals."],
      ["The Role of a Therapist", "A qualified therapist assesses a person's needs and develops an appropriate treatment plan.", "The process should be professionally guided, collaborative, and adjusted according to the person's wellbeing."],
      ["Is It Suitable for Everyone?", "No single therapy is suitable for every person or every concern.", "A mental health professional can explain possible approaches, benefits, limitations, and alternatives."]
    ]
  },
  {
    title: "Acceptance and Commitment Therapy (ACT)",
    excerpt: "Explore the principles of Acceptance and Commitment Therapy and its focus on psychological flexibility and personal values.",
    sections: [
      ["What Is ACT?", "Acceptance and Commitment Therapy, known as ACT, is a form of psychotherapy that focuses on psychological flexibility.", "It helps people explore how to respond to difficult thoughts and feelings while considering what matters to them."],
      ["Values and Meaningful Actions", "ACT may involve identifying personal values and considering how everyday choices relate to those values.", "The aim is not to promise that difficult feelings will disappear, but to support more flexible responses."],
      ["Working With a Professional", "ACT is offered by mental health professionals with appropriate training.", "A clinician can help determine whether ACT or another approach may be useful for an individual's needs."]
    ]
  },
  {
    title: "Mindfulness-Based Therapy: What to Know",
    excerpt: "An educational overview of mindfulness-based therapeutic approaches and their place within professional mental health care.",
    sections: [
      ["Understanding Mindfulness-Based Approaches", "Mindfulness-based therapies incorporate present-moment awareness into a structured therapeutic approach.", "Different programmes have different methods, goals, and levels of professional guidance."],
      ["Potential Areas of Focus", "A programme may explore awareness of thoughts, emotions, and everyday experiences.", "These approaches are not intended to replace medical assessment or other necessary treatment."],
      ["Choosing an Appropriate Programme", "People have different preferences and needs, so mindfulness-based care may not suit everyone.", "A qualified professional can explain available options and help someone make an informed decision."]
    ]
  },
  {
    title: "Family Therapy: Supporting Better Communication",
    excerpt: "Understand how family therapy can provide a structured setting for communication, relationships, and shared problem-solving.",
    sections: [
      ["What Is Family Therapy?", "Family therapy is a form of counselling that involves family members working with a trained therapist.", "It focuses on relationships, communication, and patterns that may affect family wellbeing."],
      ["What May Sessions Include?", "Sessions may provide space for family members to express concerns, listen to one another, and discuss possible changes.", "The therapist helps keep conversations respectful and focused on agreed goals."],
      ["Privacy and Professional Guidance", "A therapist should explain confidentiality, participation, and any relevant limits before therapy begins.", "Family therapy is not appropriate for every situation, and individual support may sometimes be more suitable."]
    ]
  },
  {
    title: "Group Therapy: Learning With Shared Support",
    excerpt: "An introduction to group therapy, its supportive structure, and the importance of confidentiality and professional facilitation.",
    sections: [
      ["What Is Group Therapy?", "Group therapy brings together people with shared or related concerns under the guidance of a trained professional.", "It provides a structured environment where participants can reflect, learn, and hear different perspectives."],
      ["How Groups Are Organised", "Groups may follow a particular therapeutic approach or focus on a specific area of wellbeing.", "The facilitator explains expectations, participation, and confidentiality before the group begins."],
      ["Deciding Whether It Fits", "Some people value the shared setting, while others prefer individual sessions.", "A qualified professional can help someone consider which format is appropriate."]
    ]
  },
  {
    title: "Interpersonal Therapy (IPT): Relationships and Wellbeing",
    excerpt: "Learn about Interpersonal Therapy and its focus on relationships, life changes, communication, and emotional wellbeing.",
    sections: [
      ["What Is IPT?", "Interpersonal Therapy, or IPT, is a structured form of psychotherapy that explores the connection between relationships and emotional wellbeing.", "It may focus on relationship difficulties, life transitions, grief, or communication concerns."],
      ["What Does IPT Explore?", "A therapist may help a person understand relationship patterns and identify areas where communication or support could improve.", "Sessions are guided by agreed goals and the person's individual circumstances."],
      ["Professional Assessment", "IPT is delivered by appropriately trained mental health professionals.", "A clinician can explain whether this approach is suitable and discuss other available forms of care."]
    ]
  },
  {
    title: "Psychodynamic Therapy: Exploring Emotional Patterns",
    excerpt: "An overview of psychodynamic therapy and how professional conversations may explore emotions, experiences, and recurring patterns.",
    sections: [
      ["What Is Psychodynamic Therapy?", "Psychodynamic therapy is a talking therapy that explores emotional experiences and patterns in relationships and behaviour.", "It may consider how earlier experiences relate to present-day feelings and responses."],
      ["The Therapeutic Relationship", "Sessions provide a confidential professional setting for reflection and discussion, subject to the therapist's explained confidentiality limits.", "The pace and focus of therapy are shaped by the person's needs and the treatment plan."],
      ["Finding the Right Support", "Different therapeutic approaches suit different people and concerns.", "A qualified therapist can explain the approach, expected commitment, and possible alternatives."]
    ]
  },
  {
    title: "Trauma-Informed Care: A Respectful Approach",
    excerpt: "Understand the principles of trauma-informed care, including safety, trust, choice, collaboration, and respect.",
    sections: [
      ["What Does Trauma-Informed Mean?", "Trauma-informed care recognises that difficult experiences can affect people in different ways.", "It aims to create services that prioritise emotional and physical safety, respect, and personal choice."],
      ["Core Principles", "Common principles include trust, transparency, collaboration, empowerment, and cultural sensitivity.", "Professionals should avoid assumptions and recognise that each person's experiences and preferences are different."],
      ["Finding Appropriate Care", "A trauma-informed approach can be used across different health and support settings.", "People can ask providers how they protect privacy, explain choices, and respond to individual needs."]
    ]
  },
  {
    title: "Art Therapy: Creative Expression and Wellbeing",
    excerpt: "An introduction to art therapy as a professionally guided approach that may use creative activities to support expression and reflection.",
    sections: [
      ["What Is Art Therapy?", "Art therapy is a form of therapy facilitated by a qualified art therapist.", "It may use creative activities as one way for people to explore experiences, feelings, and personal meaning."],
      ["It Is More Than Making Art", "Art therapy is not simply an art lesson or a requirement to produce a particular result.", "The therapeutic relationship, professional training, and person's own experience are important parts of the process."],
      ["Who Might Consider It?", "Art therapy may be offered in different settings and for different needs.", "A qualified provider can explain their training, approach, and whether the service is suitable."]
    ]
  },
  {
    title: "Stress Management Support: Therapy and Everyday Wellbeing",
    excerpt: "Explore how professional support can help people understand stress and consider balanced approaches to everyday wellbeing.",
    sections: [
      ["Understanding Stress Support", "Stress management support may involve learning about sources of pressure, emotional responses, and practical needs.", "The right approach depends on the person's circumstances and the impact stress has on daily life."],
      ["What Professional Support May Include", "A counsellor or other qualified professional may help someone review priorities, communication, boundaries, and available support.", "Any plan should be realistic and adapted to the individual's needs."],
      ["When to Seek Help", "If stress feels persistent, overwhelming, or interferes with everyday activities, professional guidance may be helpful.", "A healthcare professional can assess concerns and discuss suitable support options."]
    ]
  }
];

function slugify(value) {
  return value.toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function makeContent(article) {
  const content = [
    {
      type: "paragraph",
      content: [{
        type: "text",
        text: "This educational article is part of the OWN YOUR MIND Treatments collection. It provides general information and is not a diagnosis or a substitute for individual medical or mental health advice."
      }]
    }
  ];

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
      text: "Treatment choices should be discussed with a suitably qualified healthcare or mental health professional. The most appropriate support depends on individual needs, circumstances, and professional assessment."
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
    .where("slug", "==", "treatments")
    .limit(1)
    .get();

  let categoryId;
  let categoryName = "Treatments";
  let categorySlug = "treatments";

  if (categorySnap.empty) {
    const categoryRef = db.collection("categories").doc();
    await categoryRef.set({
      name: "Treatments",
      slug: "treatments",
      description: "Educational articles about therapy approaches, professional support, and treatment options.",
      status: "active",
      createdAt: now,
      updatedAt: now
    });
    categoryId = categoryRef.id;
    console.log("CREATED CATEGORY: Treatments | ID:", categoryId);
  } else {
    const categoryDoc = categorySnap.docs[0];
    const categoryData = categoryDoc.data();

    if (categoryData.status === "hidden" || categoryData.isActive === false) {
      throw new Error("Treatments category exists but is inactive. No posts were published.");
    }

    categoryId = categoryDoc.id;
    categoryName = categoryData.name || categoryData.title || "Treatments";
    categorySlug = categoryData.slug || "treatments";
    console.log("USING CATEGORY:", categoryName, "| ID:", categoryId);
  }

  console.log("\n========== PUBLISHING TREATMENTS ARTICLES ==========");

  let published = 0;
  let skipped = 0;
  let failed = 0;

  for (const article of articles) {
    const slug = slugify(article.title);

    try {
      const existing = await db.collection("posts")
        .where("slug", "==", slug)
        .limit(1)
        .get();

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
        tags: ["Treatments", "Mental Wellbeing", "Therapy", "DEMO", BATCH_ID],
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

  console.log("\n========== VERIFYING FIRESTORE POSTS ==========");

  const verifySnap = await db.collection("posts")
    .where("demoBatchId", "==", BATCH_ID)
    .get();

  let verifiedPublished = 0;
  verifySnap.forEach(doc => {
    const post = doc.data();
    const isValid =
      post.status === "published" &&
      post.categorySlug === "treatments" &&
      post.categoryId === categoryId;

    if (isValid) verifiedPublished++;

    console.log(
      `${isValid ? "VERIFIED" : "CHECK FAILED"} | ${post.status} | ${post.title} | ${post.slug}`
    );
  });

  const allCategoryPosts = await db.collection("posts")
    .where("categorySlug", "==", "treatments")
    .get();

  console.log("\n========== FINAL RESULT ==========");
  console.log("Category:", categoryName);
  console.log("Category ID:", categoryId);
  console.log("Newly published:", published);
  console.log("Skipped existing:", skipped);
  console.log("Failed:", failed);
  console.log("Batch posts verified published:", verifiedPublished, "/", articles.length);
  console.log("Total Treatments category posts:", allCategoryPosts.size);

  if (verifiedPublished !== published || failed > 0) {
    throw new Error("Some posts could not be verified. Review the results above.");
  }

  console.log("\nSUCCESS: Firestore publishing and verification completed.");
}

main().catch(error => {
  console.error("\nTREATMENTS PUBLISH FAILED:", error);
  process.exitCode = 1;
});
