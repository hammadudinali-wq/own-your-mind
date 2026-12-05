import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "own_your_mind";

if (!uri) throw new Error("MONGODB_URI missing. Check .env.local.");

const articles = [
  {
    title: "Understanding Common Anxiety Symptoms",
    slug: "understanding-common-anxiety-symptoms",
    excerpt: "Learn about common emotional, physical, and behavioural signs of anxiety and when extra support may help.",
    tags: ["Anxiety", "Mental Health", "Emotional Wellbeing"],
    sections: [
      ["What anxiety can feel like", "Anxiety is a natural response to uncertainty or pressure. It can sometimes appear as persistent worry, feeling tense, restlessness, or difficulty switching off anxious thoughts."],
      ["Emotional and physical signs", "Some people notice a racing heartbeat, tense muscles, stomach discomfort, sweating, or trouble sleeping. Others mainly experience worry, irritability, or difficulty concentrating. Experiences differ from person to person."],
      ["How it can affect daily life", "When anxiety becomes frequent, it may make school, work, relationships, or ordinary decisions feel harder. Avoiding situations because of worry can also affect everyday routines."],
      ["When to seek support", "If anxiety is persistent, upsetting, or interfering with daily activities, consider speaking with a qualified mental health professional or a trusted healthcare provider. You do not need to wait until things feel overwhelming."]
    ]
  },
  {
    title: "Recognizing the Signs of Everyday Stress",
    slug: "recognizing-signs-of-everyday-stress",
    excerpt: "Explore how stress may affect thoughts, emotions, sleep, and everyday routines.",
    tags: ["Stress", "Self Awareness", "Wellbeing"],
    sections: [
      ["What stress is", "Stress is the mind and body's response to demands or challenges. Short periods of stress can happen to anyone, especially during busy or uncertain times."],
      ["Common signs", "Stress may show up as irritability, headaches, muscle tension, tiredness, changes in sleep, or difficulty focusing. Some people also feel unusually overwhelmed by small tasks."],
      ["Notice patterns", "Pay attention to when these feelings appear and whether they are connected to particular responsibilities, changes, or situations. Noticing patterns can help you understand what support might be useful."],
      ["Getting help", "If stress continues for a long time or affects your wellbeing, talk with someone you trust or a qualified professional. Support can help you identify manageable next steps."]
    ]
  },
  {
    title: "How Low Mood Can Affect Daily Life",
    slug: "how-low-mood-can-affect-daily-life",
    excerpt: "Understand some ways persistent low mood may affect energy, motivation, concentration, and connection.",
    tags: ["Low Mood", "Emotional Health", "Mental Health"],
    sections: [
      ["More than having a difficult day", "Everyone has days when they feel sad or discouraged. A low mood that continues or begins affecting everyday life deserves attention and care."],
      ["Changes you might notice", "Some people notice less interest in activities, low energy, difficulty concentrating, changes in sleep, or feeling disconnected from others. These experiences can have many possible causes."],
      ["Impact on routines", "Everyday tasks may feel more demanding when mood and energy are low. Schoolwork, hobbies, friendships, and regular routines can all be affected."],
      ["Finding appropriate support", "If low mood persists or makes daily life difficult, consider speaking with a healthcare professional or trusted adult. Only a qualified professional can assess what may be happening."]
    ]
  },
  {
    title: "Physical Signs That Can Accompany Anxiety",
    slug: "physical-signs-that-can-accompany-anxiety",
    excerpt: "Learn why anxiety can sometimes be accompanied by physical sensations and why symptoms deserve careful attention.",
    tags: ["Anxiety", "Physical Symptoms", "Wellbeing"],
    sections: [
      ["The mind and body are connected", "Emotional stress can activate the body's natural alert system. This may create physical sensations even when there is no immediate physical danger."],
      ["Possible physical sensations", "People sometimes report a faster heartbeat, shallow breathing, sweating, trembling, muscle tension, or stomach discomfort during anxious moments. Not everyone experiences the same sensations."],
      ["Avoid assuming the cause", "Physical symptoms can have many explanations. It is important not to automatically label a new, severe, or worrying symptom as anxiety."],
      ["When to get medical advice", "Speak with a healthcare professional about physical symptoms that are new, persistent, or concerning. They can help assess possible causes and discuss suitable care."]
    ]
  },
  {
    title: "Understanding Panic Symptoms",
    slug: "understanding-panic-symptoms",
    excerpt: "A calm guide to common panic-related sensations, what they can mean, and how to seek support.",
    tags: ["Panic", "Anxiety", "Mental Health"],
    sections: [
      ["What a panic response means", "A panic response is a sudden surge of intense fear or alarm. It can feel unexpected and may be confusing, particularly when someone has not experienced it before."],
      ["Common experiences", "Some people report a pounding heartbeat, dizziness, trembling, breathlessness, or a strong feeling of fear. These sensations vary and can overlap with other health conditions."],
      ["Understanding the pattern", "A healthcare professional can help explore when these experiences happen, how often they occur, and whether there may be other contributing factors."],
      ["Support is available", "If these episodes recur or affect daily activities, consider seeking professional guidance. New or severe physical symptoms should be medically assessed rather than assumed to be panic."]
    ]
  },
  {
    title: "Recognizing Emotional Burnout",
    slug: "recognizing-emotional-burnout",
    excerpt: "Explore common signs of emotional exhaustion and why rest, boundaries, and support matter.",
    tags: ["Burnout", "Emotional Health", "Stress"],
    sections: [
      ["What emotional burnout can mean", "Emotional burnout describes a state of feeling drained after prolonged pressure or demands. It may develop gradually rather than appearing all at once."],
      ["Signs to notice", "Possible signs include feeling exhausted, becoming more irritable, struggling to concentrate, losing motivation, or feeling less connected to activities that once mattered."],
      ["How routines may change", "When someone feels emotionally depleted, ordinary responsibilities can seem harder to manage. They may also find it difficult to make time for rest or supportive relationships."],
      ["Taking the next step", "Consider discussing ongoing exhaustion with a trusted person or qualified professional. Reviewing responsibilities and making room for recovery can be useful parts of a broader support plan."]
    ]
  },
  {
    title: "Sleep Changes and Mental Wellbeing",
    slug: "sleep-changes-and-mental-wellbeing",
    excerpt: "Understand how sleep difficulties and emotional wellbeing can influence one another.",
    tags: ["Sleep", "Mental Health", "Wellbeing"],
    sections: [
      ["Why sleep matters", "Sleep supports attention, learning, mood, and general health. When sleep becomes disrupted, everyday tasks may feel more challenging."],
      ["Changes worth noticing", "Sleep difficulties can include trouble falling asleep, waking frequently, waking earlier than intended, or feeling tired despite spending time in bed."],
      ["The two-way connection", "Stress and emotional difficulties can affect sleep, while ongoing poor sleep can make it harder to manage emotions and concentrate. Several physical and environmental factors can also play a role."],
      ["When to ask for help", "If sleep problems continue or affect daytime functioning, speak with a healthcare professional. They can help explore possible causes and appropriate options."]
    ]
  },
  {
    title: "How Stress Can Affect Concentration",
    slug: "how-stress-can-affect-concentration",
    excerpt: "Discover why stress may make focusing, remembering information, and completing tasks more difficult.",
    tags: ["Stress", "Concentration", "Mental Wellbeing"],
    sections: [
      ["Stress and attention", "When the mind is occupied with worries or demands, it can become harder to give full attention to one task. This is a common experience during demanding periods."],
      ["Signs of reduced focus", "You may find yourself rereading information, forgetting small details, switching between tasks, or taking longer than usual to make decisions."],
      ["Look at the wider picture", "Concentration can also be influenced by sleep, health, workload, environment, and emotional wellbeing. One difficult day does not automatically indicate a mental health condition."],
      ["Getting useful support", "If concentration difficulties continue or interfere with learning and daily life, discuss them with a trusted adult, educator, or healthcare professional."]
    ]
  },
  {
    title: "Common Signs of Social Anxiety",
    slug: "common-signs-of-social-anxiety",
    excerpt: "Learn about common social anxiety experiences and how they may affect conversations, relationships, and participation.",
    tags: ["Social Anxiety", "Anxiety", "Relationships"],
    sections: [
      ["Understanding social anxiety", "Social anxiety involves strong worry about being judged, embarrassed, or negatively evaluated in social situations. It is more than simply preferring quiet environments."],
      ["Experiences people may notice", "Someone may worry before conversations, feel very self-conscious, avoid certain social situations, or spend a long time thinking about how an interaction went."],
      ["Effects on everyday activities", "These worries may make classroom participation, meeting new people, group activities, or speaking up feel difficult. Experiences and levels of difficulty vary."],
      ["Finding support", "If social fears are limiting everyday activities, a qualified mental health professional can help assess the situation and discuss supportive approaches."]
    ]
  },
  {
    title: "Understanding Overthinking Patterns",
    slug: "understanding-overthinking-patterns",
    excerpt: "Explore repetitive worry, second-guessing, and thought patterns that can make decisions feel difficult.",
    tags: ["Overthinking", "Stress", "Emotional Wellbeing"],
    sections: [
      ["What overthinking can look like", "Overthinking often involves repeatedly reviewing situations, imagining many possible outcomes, or finding it difficult to reach a decision."],
      ["Common signs", "You might replay conversations, second-guess choices, seek certainty about things you cannot control, or struggle to move from thinking to action."],
      ["Why it can feel tiring", "Repeated thinking can take attention away from the present moment and make ordinary decisions feel more complicated. Stress and uncertainty may contribute."],
      ["When it becomes a concern", "If repetitive worries interfere with sleep, relationships, or daily responsibilities, consider discussing them with a trusted person or mental health professional."]
    ]
  },
  {
    title: "When Mood Changes Deserve Attention",
    slug: "when-mood-changes-deserve-attention",
    excerpt: "Learn how to notice changes in mood, energy, and behaviour without rushing to self-diagnose.",
    tags: ["Mood", "Emotional Health", "Self Awareness"],
    sections: [
      ["Everyone experiences mood changes", "Feelings naturally shift in response to events, relationships, sleep, and everyday experiences. A change in mood by itself does not establish a diagnosis."],
      ["Patterns worth observing", "It may help to notice whether changes are frequent, unusually intense, last longer than expected, or affect energy, sleep, concentration, and relationships."],
      ["Consider possible influences", "Life changes, physical health, stress, medication, and other factors can influence mood. A professional can help explore these possibilities."],
      ["Talking about what is happening", "If mood changes are persistent or disruptive, consider speaking with a healthcare professional or trusted adult. Clear, honest conversations can help you find appropriate support."]
    ]
  },
  {
    title: "When to Seek Support for Emotional Symptoms",
    slug: "when-to-seek-support-for-emotional-symptoms",
    excerpt: "A practical guide to recognizing when emotional difficulties may benefit from professional support.",
    tags: ["Professional Support", "Mental Health", "Wellbeing"],
    sections: [
      ["You do not have to wait", "Support is not only for emergencies or severe difficulties. It can be helpful to talk with someone when emotional symptoms are confusing, persistent, or affecting everyday life."],
      ["Signs that support may help", "Consider reaching out if changes in mood, worry, sleep, energy, concentration, or relationships continue or make usual responsibilities difficult."],
      ["Who you can speak with", "Depending on your situation, a trusted adult, family doctor, school counsellor, or qualified mental health professional may be a helpful starting point."],
      ["A professional assessment matters", "Online articles can provide general information, but they cannot diagnose a condition. A qualified professional can listen to your concerns, consider possible causes, and discuss suitable support."]
    ]
  }
];

const client = new MongoClient(uri);

try {
  await client.connect();
  const db = client.db(dbName);
  const categories = db.collection("categories");
  const posts = db.collection("posts");

  const category = await categories.findOne({
    $or: [
      { slug: "symptoms" },
      { name: { $regex: /^symptoms$/i } }
    ]
  });

  if (!category) {
    throw new Error('Symptoms category was not found. No posts were created.');
  }
  if (category.status === "hidden" || category.isActive === false) {
    throw new Error("Symptoms category is hidden or inactive. No posts were created.");
  }

  const sample = await posts.findOne({
    author: { $exists: true },
    "author.name": { $exists: true }
  });

  if (!sample?.author) {
    throw new Error("Could not find an existing post author to reuse. No posts were created.");
  }

  const sourceAuthor = sample.author;
  const author = {
    id: String(sourceAuthor.id ?? sample.authorId ?? ""),
    name: String(sourceAuthor.name ?? "OWN YOUR MIND"),
    email: String(sourceAuthor.email ?? ""),
    slug: String(sourceAuthor.slug ?? "own-your-mind"),
    bio: String(sourceAuthor.bio ?? ""),
    image: String(sourceAuthor.image ?? "")
  };

  const now = new Date();
  const inserted = [];
  const skipped = [];

  function makeContent(sections) {
    const content = [];
    for (const [heading, paragraph] of sections) {
      content.push({
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: heading }]
      });
      content.push({
        type: "paragraph",
        content: [{ type: "text", text: paragraph }]
      });
    }
    return { type: "doc", content };
  }

  for (const article of articles) {
    const existing = await posts.findOne({ slug: article.slug }, { projection: { _id: 1 } });
    if (existing) {
      skipped.push(article.slug);
      continue;
    }

    const post = {
      author,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: makeContent(article.sections),
      categoryId: String(category._id),
      category: String(category.name ?? "Symptoms"),
      categorySlug: String(category.slug ?? "symptoms"),
      featuredImage: null,
      tags: article.tags,
      seoTitle: article.title.slice(0, 70),
      seoDescription: article.excerpt.slice(0, 160),
      status: "published",
      authorId: author.id,
      createdAt: now,
      updatedAt: now,
      publishedAt: now,
      submittedAt: null
    };

    const result = await posts.insertOne(post);
    inserted.push({ title: article.title, id: String(result.insertedId) });
  }

  console.log("\nCATEGORY:", category.name, "|", category.slug);
  console.log("NEW POSTS:", inserted.length);
  console.log("SKIPPED DUPLICATES:", skipped.length);
  for (const item of inserted) console.log("ADDED:", item.title);
  for (const slug of skipped) console.log("SKIPPED:", slug);
} finally {
  await client.close();
}