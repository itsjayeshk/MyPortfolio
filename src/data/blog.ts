
import type { BlogPost } from "@/types";

export const posts: BlogPost[] = [
  {
    slug: "building-contestx-contest-aggregation-platform",
    title: "Building ContestX: A Programming Contest Aggregation Platform",
    date: "2026-10-28",
    category: "Projects",
    tags: ["backend", "nextjs", "postgresql", "prisma", "system-design"],
    excerpt:
      "How I built a unified platform for tracking programming contests across LeetCode, Codeforces and CodeChef, with scheduled reminders and background synchronization.",
    placeholder: false,
    body: [
      "## The problem",
      "Programming contests are hosted across multiple platforms, including LeetCode, Codeforces and CodeChef. Keeping track of upcoming contests across different websites can become inconvenient.",
      "I built ContestX to bring these contests together into one unified calendar and make it easier to stay informed about upcoming competitions.",
      "## What I built",
      "ContestX aggregates contest information from multiple programming platforms and presents it through a unified interface. It also supports bookmarks, user preferences, calendar feeds and scheduled reminders.",
      "## Technology choices",
      "The application uses Next.js and TypeScript for the application layer, PostgreSQL for persistent storage, and Prisma for database operations. Tailwind CSS is used for styling.",
      "## Background synchronization",
      "Rather than relying on users to refresh contest information manually, ContestX uses background workers to synchronize data from its supported providers on a recurring schedule.",
      "This separates recurring synchronization work from the user-facing experience.",
      "## Reminder processing",
      "Users can configure reminders for contests. Scheduled reminders are processed with retry support and can be delivered through in-app or browser push notifications.",
      "## What I learned",
      "This project helped me explore background processing, database-backed user preferences, scheduled jobs, provider synchronization and the challenges of keeping information consistent across multiple sources.",
      "It also taught me to think beyond individual features and consider how the different parts of an application work together.",
      "## What's next",
      "I want to continue improving reliability, observability and the overall user experience as the platform evolves.",
    ],
  },
  {
    slug: "understanding-database-sharding-with-shardx",
    title: "Understanding Database Sharding by Building ShardX",
    date: "2026-11-21",
    category: "Database Systems",
    tags: ["databases", "mongodb", "backend", "distributed-systems"],
    excerpt:
      "Exploring shard keys, data distribution and routing strategies through a database sharding simulation.",
    placeholder: false,
    body: [
      "## Why database sharding?",
      "As applications grow, a single database can become a bottleneck for storage and query workloads. Sharding is one approach to distributing data across multiple partitions.",
      "Instead of storing every record in one place, records are assigned to different shards according to a chosen shard key and routing strategy.",
      "## Introducing ShardX",
      "I built ShardX as a project to understand the fundamentals of database sharding through implementation and experimentation.",
      "The project demonstrates how records can be routed between three logical nodes using a student ID-based shard key.",
      "## How routing works",
      "The current implementation uses a modulo-based routing strategy. The student ID determines which logical node receives a record.",
      "This provides a straightforward way to observe how a shard key influences data placement.",
      "## Implementation",
      "ShardX uses a React and Vite frontend, a Node.js and Express backend, and MongoDB through Mongoose.",
      "The three nodes are represented as logical collections within the same MongoDB database. This is a simulation of sharding concepts, not a production MongoDB sharded cluster or three independent database servers.",
      "## What I explored",
      "The project gave me an opportunity to explore shard-key selection, routing logic, data distribution, node availability concepts and database operations.",
      "It also made me think about what happens when a routing destination is unavailable and how a system might handle such situations.",
      "## What I learned",
      "Sharding is not simply dividing records into multiple collections. Routing, consistency, failure handling and the choice of shard key all influence the design.",
      "Building ShardX helped me understand these concepts by implementing a simplified version rather than only studying them theoretically.",
    ],
  },
  // {
  //   slug: "building-rag-applications-with-qdrant",
  //   title: "Exploring Retrieval-Augmented Generation with Qdrant",
  //   date: "2026-11-28",
  //   category: "AI Engineering",
  //   tags: ["genai", "rag", "qdrant", "embeddings", "llm"],
  //   excerpt:
  //     "A look at my experiments with document ingestion, embeddings, vector search and retrieval-augmented generation.",
  //   placeholder: false,
  //   body: [
  //     "## Why RAG?",
  //     "Large language models can generate useful responses, but answering questions about a specific collection of documents requires access to relevant external information.",
  //     "Retrieval-Augmented Generation, commonly called RAG, combines information retrieval with language generation.",
  //     "## My project",
  //     "As part of my exploration of Generative AI, I worked on a RAG application for retrieving information from ChaiCode learning material.",
  //     "The goal was to make it possible to ask questions about a collection of learning resources and use retrieved context to support the generated response.",
  //     "## The pipeline",
  //     "A typical RAG workflow involves loading documents, splitting them into smaller chunks, generating embeddings, storing those embeddings and retrieving relevant chunks when a question is asked.",
  //     "The retrieved context is then provided to a language model to help generate a response.",
  //     "## Tools and technologies",
  //     "My implementation explored document loading with WebBaseLoader, Gemini embeddings, Qdrant as the vector database and Groq-powered language model inference.",
  //     "Each component plays a different role in the retrieval and generation workflow.",
  //     "## What I learned",
  //     "Working on RAG helped me understand why document preparation, chunking, embedding quality and retrieval are important parts of an AI application.",
  //     "It also showed me that building a useful AI application involves much more than simply sending a prompt to a language model.",
  //     "## Further exploration",
  //     "I want to continue exploring retrieval quality, better chunking strategies, evaluation methods and more advanced AI application architectures.",
  //   ],
  // },
  {
    slug: "visualizing-graph-algorithms",
    title: "Making Graph Algorithms Easier to Understand Through Visualization",
    date: "2026-09-28",
    category: "Computer Science",
    tags: ["algorithms", "graphs", "python", "visualization", "dsa"],
    excerpt:
      "Building an interactive graph theory visualizer to explore traversal, connectivity and shortest-path algorithms.",
    placeholder: false,
    body: [
      "## Learning graph algorithms",
      "Graph algorithms are easier to understand when you can observe how nodes and edges are explored during execution.",
      "I built GraphTheoryVisualiser to make selected graph concepts easier to experiment with and understand.",
      "## What it covers",
      "The project explores graph traversal using Breadth-First Search and Depth-First Search, connectivity analysis and shortest-path computation using Dijkstra's algorithm.",
      "## Implementation",
      "The application is built with Python and Streamlit. It provides an interactive environment for experimenting with graph structures and observing algorithmic behaviour.",
      "## Why visualization matters",
      "When studying an algorithm, understanding the sequence of operations is just as important as knowing the final output.",
      "Visualization helps make traversal order, visited nodes and path exploration easier to reason about.",
      "## What I learned",
      "Building this project strengthened my understanding of graph representations, traversal strategies, connectivity and shortest-path algorithms.",
      "It also gave me experience turning theoretical computer science concepts into an interactive application.",
    ],
  },
  {
  slug: "beyond-code-my-journey-with-sig-reality-spectra",
  title: "Beyond Code: My Journey with SIG Reality Spectra",
  date: "2026-06-15",
  category: "Leadership",
  tags: ["leadership", "xr", "community", "teamwork"],
  excerpt:
    "My experience contributing to a technical community, exploring XR and taking on responsibilities as Secretary of the XR Domain at VIT Pune.",
  placeholder: false,
  body: [
    "## More than just writing code",
    "Technology is not only about building software individually. Some of the most valuable learning experiences come from working with people, sharing ideas and building things together.",
    "## Being part of SIG Reality Spectra",
    "At VIT Pune, I am involved with SIG Reality Spectra, where I serve as Secretary for the XR Domain.",
    "Being part of a technical community gives me an opportunity to engage with emerging technologies, collaborate with other students and contribute to activities around extended reality.",
    "## Leadership and responsibility",
    "Taking on a leadership responsibility has encouraged me to think beyond my individual technical work. Communication, coordination, teamwork and responsibility are important parts of contributing to a community.",
    "## What I want to explore",
    "I want to contribute to an environment where students can experiment with XR technologies, exchange ideas and learn by building projects together.",
    "## Looking ahead",
    "I see this experience as an opportunity to grow both technically and personally while contributing to the community around me."
  ],
},
];

export const getPost = (slug: string) =>
  posts.find((p) => p.slug === slug);

export const readingTime = (post: BlogPost) => {
  const words = post.body.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
};

export const relatedPosts = (post: BlogPost) =>
  posts
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({
      p,
      score: p.tags.filter((t) => post.tags.includes(t)).length,
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
