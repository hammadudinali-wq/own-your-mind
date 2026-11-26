
export type Blog = {
  id: number;
  title: string;
  category: string;
  date: string;
  author: string;
  image: string;
  description: string;
  readTime: string;
};

export const blogs: Blog[] = [
  {
    id: 1,
    title: "10 Proven Strategies to Grow Your Business",
    category: "Business",
    date: "November 12, 2026",
    author: "Admin",
    image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1000",
    description: "Discover practical strategies to scale your business, improve productivity and build a successful brand.",
    readTime: "5 min read",
  },
  {
    id: 2,
    title: "The Future of Digital Marketing in 2026",
    category: "Marketing",
    date: "November 10, 2026",
    author: "Admin",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1000",
    description: "Explore the latest digital marketing trends and learn how modern brands connect with customers.",
    readTime: "6 min read",
  },
  {
    id: 3,
    title: "How Technology Is Transforming Modern Work",
    category: "Technology",
    date: "November 08, 2026",
    author: "Admin",
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1000",
    description: "Learn how emerging technologies are changing the way businesses operate and innovate.",
    readTime: "4 min read",
  },
  {
    id: 4,
    title: "Smart Financial Planning for a Better Future",
    category: "Finance",
    date: "November 06, 2026",
    author: "Admin",
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1000",
    description: "Understand financial planning and learn to make smarter financial decisions.",
    readTime: "7 min read",
  },
  {
    id: 5,
    title: "Building a Healthy and Productive Lifestyle",
    category: "Lifestyle",
    date: "November 04, 2026",
    author: "Admin",
    image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1000",
    description: "Simple ideas to improve your daily routine, productivity and personal development.",
    readTime: "5 min read",
  },
  {
    id: 6,
    title: "Innovation and Ideas That Shape Tomorrow",
    category: "Technology",
    date: "November 02, 2026",
    author: "Admin",
    image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1000",
    description: "Explore innovation, creative thinking and technologies shaping our future.",
    readTime: "5 min read",
  },
];

export const categories = [
  {
    name: "Business",
    description: "Business growth and strategies",
    icon: "▦",
  },
  {
    name: "Marketing",
    description: "Marketing tips and insights",
    icon: "◈",
  },
  {
    name: "Technology",
    description: "Technology and innovation",
    icon: "⌘",
  },
  {
    name: "Finance",
    description: "Finance and investments",
    icon: "$",
  },
  {
    name: "Lifestyle",
    description: "Lifestyle and productivity",
    icon: "✳",
  },
  {
    name: "Health",
    description: "Health and wellness",
    icon: "♡",
  },
];
