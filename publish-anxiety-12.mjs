import { MongoClient } from "mongodb";
import { readFileSync } from "node:fs";

const env = readFileSync(".env.local", "utf8");
function envValue(name) {
  const line = env.split(/\r?\n/).find(x => x.trim().startsWith(name + "="));
  return line ? line.slice(name.length + 1).trim().replace(/^["']|["']$/g, "") : "";
}

const uri = envValue("MONGODB_URI");
const dbName = envValue("MONGODB_DB") || "own_your_mind";
if (!uri) throw new Error("MONGODB_URI .env.local mein nahi mila.");

const articles = [
{
title:"Understanding Anxiety: What It Is and How It Affects Daily Life",
slug:"understanding-anxiety-daily-life",
excerpt:"Learn what anxiety is, why it happens, and how it can affect thoughts, feelings, and everyday routines.",
tags:["Anxiety","Mental Health","Awareness"],
sections:[
["What Is Anxiety?","Anxiety is a natural human response to uncertainty, pressure, or situations that feel challenging. It can help people prepare for important events, but sometimes the feeling becomes frequent or overwhelming and begins to interfere with ordinary activities."],
["How Anxiety Can Feel","People experience anxiety in different ways. Some notice persistent worrying, difficulty concentrating, restlessness, or trouble sleeping. Others may feel tense or avoid situations that seem difficult. These experiences are real, and they do not mean someone is weak."],
["Understanding Your Experience","Noticing when anxious feelings appear can help you understand what is happening. Consider the situations, thoughts, and daily pressures around those moments. There is no need to judge yourself or expect every difficult feeling to disappear immediately."],
["When to Seek Support","If anxiety regularly affects school, work, relationships, sleep, or everyday life, speaking with a qualified mental health professional can help. A trusted person can also offer encouragement while you explore appropriate support."]
]},
{
title:"Why Overthinking Can Make Anxiety Feel Stronger",
slug:"why-overthinking-increases-anxiety",
excerpt:"Explore the connection between repetitive thoughts and anxiety, with practical ways to create more mental space.",
tags:["Anxiety","Overthinking","Mindfulness"],
sections:[
["The Overthinking Cycle","Overthinking often means repeatedly examining a situation, imagining possible outcomes, or trying to find certainty. When the mind keeps returning to the same concern, the problem can begin to feel larger and harder to manage."],
["Why the Mind Repeats Thoughts","The brain sometimes tries to protect us by preparing for every possibility. However, repeatedly reviewing situations does not always produce useful answers. It can make uncertainty feel uncomfortable and leave less attention for the present moment."],
["Create a Pause","Try writing down the concern and separating what you know from what you are predicting. Choose one small action that is within your control. Then gently return your attention to an activity in front of you."],
["Practice Self-Compassion","You do not have to solve every uncertainty today. If repetitive thoughts are affecting your routine or wellbeing, a mental health professional can help you develop strategies that suit your needs."]
]},
{
title:"Common Everyday Triggers of Anxiety",
slug:"common-everyday-anxiety-triggers",
excerpt:"Understand how daily pressures, uncertainty, change, and personal circumstances may contribute to anxious feelings.",
tags:["Anxiety","Stress","Self Awareness"],
sections:[
["What Can Trigger Anxiety?","Anxiety can arise in many situations, including busy schedules, unexpected changes, difficult conversations, academic pressure, or uncertainty about the future. A trigger for one person may not affect another person in the same way."],
["Notice Patterns Without Judging","Pay attention to when anxious feelings tend to appear. You might notice a connection with a particular responsibility, environment, lack of rest, or challenging interaction. Observing patterns is about understanding yourself, not blaming yourself."],
["Respond to What You Can Control","When possible, break a demanding task into smaller steps, make a realistic plan, and allow time for breaks. You may not be able to control every situation, but you can often choose one manageable next step."],
["Get Help When Needed","If triggers make everyday activities difficult or anxiety feels persistent, consider speaking with a qualified professional. Support can help you understand your experiences and build practical coping skills."]
]},
{
title:"Social Anxiety: Understanding Fear in Social Situations",
slug:"understanding-social-anxiety",
excerpt:"Learn about social anxiety, fear of judgment, and supportive ways to approach challenging social situations.",
tags:["Social Anxiety","Anxiety","Confidence"],
sections:[
["What Is Social Anxiety?","Social anxiety involves intense worry about being judged, embarrassed, or negatively evaluated in social situations. It can make conversations, group activities, presentations, or meeting new people feel especially challenging."],
["It Is More Than Being Quiet","Being quiet or preferring smaller groups does not automatically mean someone has social anxiety. The important difference is whether fear and worry cause significant distress or interfere with everyday activities."],
["Small, Supportive Steps","It may help to identify one manageable social goal, prepare a few conversation topics, or practise a situation with someone you trust. Progress can be gradual, and there is no need to compare your pace with anyone else's."],
["Finding Support","A mental health professional can help assess social anxiety and discuss evidence-based approaches. You deserve respectful support rather than pressure to become a different person."]
]},
{
title:"The Connection Between Anxiety and Sleep",
slug:"anxiety-and-sleep-connection",
excerpt:"Discover how worry and sleep can influence each other and learn about healthy habits that support rest.",
tags:["Anxiety","Sleep","Wellbeing"],
sections:[
["How Worry Can Affect Rest","When the day becomes quiet, unresolved concerns may feel more noticeable. Repetitive thoughts can make it harder to relax and settle into a comfortable bedtime routine."],
["A Two-Way Relationship","Poor sleep can make daily stress feel more difficult to manage, while ongoing worry can interfere with restful sleep. This relationship differs from person to person and is not a personal failure."],
["Build a Gentle Routine","A consistent bedtime, a calmer evening environment, and taking a break from stimulating activities before bed may support better rest. Writing tomorrow's tasks down can also help create a sense of organisation."],
["When Sleep Problems Continue","If sleep difficulties persist or affect your daily functioning, speak with a healthcare professional. They can help explore possible causes and suitable options for support."]
]},
{
title:"Practical Grounding Techniques for Anxious Moments",
slug:"grounding-techniques-anxiety",
excerpt:"Explore simple grounding practices that can help bring attention back to the present during stressful moments.",
tags:["Anxiety","Grounding","Coping Skills"],
sections:[
["What Is Grounding?","Grounding means gently directing attention toward the present moment rather than becoming completely absorbed in worries. It is a skill some people find useful during periods of stress or anxious feelings."],
["Notice Your Surroundings","Pause and observe details around you. Notice the surface supporting your feet, the sounds in the room, or the colours and shapes nearby. Take your time and choose details that feel comfortable to notice."],
["Use Your Breathing Comfortably","If it feels comfortable, allow your breathing to become steady and unforced. There is no need to take unusually deep breaths or follow a strict count. You can simply notice the natural rhythm of breathing."],
["Find What Works for You","Grounding is not a replacement for professional care, and it does not work the same way for everyone. Experiment gently and discuss ongoing anxiety with a qualified professional when it affects daily life."]
]},
{
title:"How to Support Someone Experiencing Anxiety",
slug:"how-to-support-someone-with-anxiety",
excerpt:"Learn how listening, patience, and respectful encouragement can make a meaningful difference to someone experiencing anxiety.",
tags:["Anxiety","Relationships","Support"],
sections:[
["Start by Listening","When someone shares that they feel anxious, give them time to explain their experience. Listen without interrupting, dismissing their concerns, or immediately trying to solve everything."],
["Avoid Judgement","Comments such as 'just stop worrying' can make someone feel misunderstood. Instead, acknowledge that the situation feels difficult for them and ask what kind of support would be helpful."],
["Offer Practical Encouragement","You might offer to help organise a task, accompany them to an appointment, or spend time together in a comfortable setting. Respect their choices and personal boundaries."],
["Encourage Professional Support","If anxiety is affecting their everyday life, gently encourage them to speak with a qualified mental health professional. You can be supportive, but you do not have to take responsibility for treating someone else's anxiety."]
]},
{
title:"Anxiety and Academic Pressure: Finding a Healthier Balance",
slug:"anxiety-and-academic-pressure",
excerpt:"Understand the emotional impact of academic pressure and explore realistic ways to approach study responsibilities.",
tags:["Anxiety","Student Wellbeing","Stress"],
sections:[
["When Expectations Feel Heavy","Exams, deadlines, grades, and expectations can create pressure. When several responsibilities arrive together, it may become difficult to focus or decide where to begin."],
["Replace Overwhelming Plans","Instead of viewing an entire workload as one enormous task, divide it into smaller activities. A realistic plan with breaks can make responsibilities feel more manageable."],
["Progress Is Not Perfection","One difficult result does not define your ability or future. Learning involves mistakes, adjustments, and asking questions. Try to measure progress through effort and understanding rather than perfection alone."],
["Ask for Support","Teachers, family members, school counsellors, and qualified mental health professionals may be able to help. If anxiety regularly interferes with studying or daily life, reaching out is a constructive step."]
]},
{
title:"The Role of Mindfulness in Managing Everyday Anxiety",
slug:"mindfulness-and-everyday-anxiety",
excerpt:"Explore mindfulness as a gentle way to notice thoughts and feelings without automatically reacting to them.",
tags:["Anxiety","Mindfulness","Mental Wellness"],
sections:[
["Understanding Mindfulness","Mindfulness involves paying attention to the present moment with curiosity and without harsh judgement. It does not require an empty mind or the complete absence of difficult thoughts."],
["Notice Thoughts as Thoughts","When a worry appears, you can acknowledge it without treating every prediction as a fact. Gently return attention to what you are doing, even if the thought comes back."],
["Bring Awareness Into Daily Activities","You can practise by paying attention while walking, eating, reading, or completing an ordinary task. Short, comfortable moments of attention may be easier to maintain than demanding routines."],
["Keep Expectations Realistic","Mindfulness is one possible wellbeing practice, not a cure for anxiety. If anxious feelings remain distressing or disruptive, professional guidance can help you consider additional approaches."]
]},
{
title:"Understanding Panic and When to Seek Help",
slug:"understanding-panic-and-seeking-help",
excerpt:"Learn what panic can feel like, why it may happen, and why recurring or concerning symptoms deserve professional attention.",
tags:["Anxiety","Panic","Mental Health"],
sections:[
["What Is a Panic Episode?","A panic episode can involve a sudden wave of intense fear or discomfort. People may experience a racing heartbeat, trembling, dizziness, or a feeling that something is seriously wrong. Experiences vary from person to person."],
["Understanding the Experience","Panic can feel frightening, especially when it happens unexpectedly. A single episode does not automatically mean someone has a particular mental health condition. A qualified professional can help assess recurring experiences."],
["Respond With Care","If you feel overwhelmed, move to a place where you feel safe if possible and seek support from someone you trust. Try to focus on one manageable thing in your surroundings rather than judging the experience."],
["When to Seek Medical Advice","New, severe, or concerning physical symptoms should not automatically be assumed to be anxiety. Seek appropriate medical assessment. Recurring panic or fear that affects daily activities also deserves professional support."]
]},
{
title:"Building Healthy Daily Habits While Living With Anxiety",
slug:"healthy-daily-habits-and-anxiety",
excerpt:"Explore realistic routines involving rest, movement, organisation, and connection that can support general wellbeing.",
tags:["Anxiety","Healthy Habits","Wellbeing"],
sections:[
["Start With Small Changes","When life feels stressful, complicated routines can become another source of pressure. Begin with one realistic habit that fits your circumstances and adjust it when necessary."],
["Make Room for Rest and Movement","Regular opportunities for rest and enjoyable movement can support general wellbeing. Choose activities that feel comfortable and accessible rather than treating them as strict rules or obligations."],
["Create Helpful Structure","A simple daily plan can reduce the effort of deciding what to do next. Include responsibilities, breaks, enjoyable activities, and time to connect with people who make you feel supported."],
["Be Flexible With Yourself","Healthy routines are not perfect routines. Some days will be different, and that is normal. If anxiety continues to affect your quality of life, consider speaking with a qualified professional."]
]},
{
title:"When Anxiety Affects Relationships and Communication",
slug:"anxiety-relationships-and-communication",
excerpt:"Understand how anxiety may influence communication and relationships, with ideas for honest and respectful conversations.",
tags:["Anxiety","Relationships","Communication"],
sections:[
["How Anxiety Can Influence Relationships","Anxiety may lead someone to worry about misunderstandings, rejection, conflict, or disappointing others. These concerns can sometimes make communication feel more difficult."],
["Talk About Your Needs","When you feel ready, explain what has been challenging and what kind of support would help. Clear and respectful communication can reduce guesswork and create opportunities for understanding."],
["Respect Boundaries on Both Sides","Supportive relationships allow people to express needs while respecting one another's boundaries. It is okay to ask for time, clarification, or a calmer moment for an important conversation."],
["Consider Additional Support","If anxiety repeatedly creates difficulties in relationships, a qualified mental health professional may help you explore communication patterns and coping strategies. Healthy support should include respect for everyone involved."]
]}
];

const client = new MongoClient(uri);
try {
  await client.connect();
  const db = client.db(dbName);
  const categories = db.collection("categories");
  const posts = db.collection("posts");

  const allCategories = await categories.find({}).toArray();
  const category = allCategories.find(c =>
    String(c.slug || "").toLowerCase() === "anxiety" ||
    String(c.name || c.title || "").trim().toLowerCase() === "anxiety"
  );

  if (!category) {
    console.log("Available categories:", allCategories.map(c => ({
      name: c.name || c.title, slug: c.slug
    })));
    throw new Error("Anxiety category nahi mili. Koi post create nahi hui.");
  }
  if (category.status === "hidden" || category.isActive === false) {
    throw new Error("Anxiety category inactive/hidden hai. Koi post create nahi hui.");
  }

  const categoryId = String(category._id);
  const sample = await posts.findOne({
    status: "published",
    $or: [{ categoryId }, { categorySlug: "anxiety" }]
  }) || await posts.findOne({ status: "published" });

  const author = sample?.author || {
    id: "", name: "OWN YOUR MIND Editorial Team",
    email: "", slug: "own-your-mind-editorial-team",
    bio: "The editorial team at OWN YOUR MIND.",
    image: ""
  };

  const now = new Date();
  const docs = [];
  const skipped = [];

  for (const article of articles) {
    const existing = await posts.findOne({ slug: article.slug }, { projection: { _id: 1 } });
    if (existing) {
      skipped.push(article.slug);
      continue;
    }

    const content = {
      type: "doc",
      content: article.sections.flatMap(([heading, paragraph]) => [
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: heading }] },
        { type: "paragraph", content: [{ type: "text", text: paragraph }] }
      ])
    };

    docs.push({
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content,
      categoryId,
      category: String(category.name || category.title || "Anxiety"),
      categorySlug: "anxiety",
      author,
      authorId: sample?.authorId || author.id || "",
      featuredImage: null,
      tags: article.tags,
      seoTitle: article.title,
      seoDescription: article.excerpt,
      status: "published",
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    });
  }

  if (docs.length) {
    const result = await posts.insertMany(docs, { ordered: true });
    console.log(`SUCCESS: ${result.insertedCount} Anxiety articles published.`);
  } else {
    console.log("No new articles needed; all 12 slugs already exist.");
  }

  if (skipped.length) console.log("Skipped existing:", skipped.join(", "));
  console.log("Category:", category.name || category.title, "| ID:", categoryId);
  console.log("New articles:", docs.map(d => d.title).join("\n- "));
} finally {
  await client.close();
}
