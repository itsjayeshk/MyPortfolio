# Jayesh Khandelwal — Public project knowledge

## ContestX
- Status: Completed; independently built and deployed.
- Repository: https://github.com/itsjayeshk/ContestX
- Live product: https://contestx-web.onrender.com/
- Stack: Next.js App Router, TypeScript, PostgreSQL, Prisma, Tailwind CSS.
- Purpose: one calendar for LeetCode, Codeforces and CodeChef contests, with user-selected reminders.
- Documented details: background worker syncs the providers approximately every 20 minutes; it tracks new rounds, changed start times and cancellations. Reminder offsets include 24 hours, 1 hour, 30 minutes, 15 minutes and 5 minutes. Delivery channels include email, browser push and in-app notifications. It includes bookmarks, user preferences, calendar feeds and retry-aware reminder processing.
- Architecture: separate provider adapters normalize source data; a background worker updates PostgreSQL through Prisma; a Next.js app serves the calendar and preferences; reminder processing dispatches notifications.
- Provider caveat: the repository README describes Codeforces as an official documented API, while the public endpoints used for CodeChef and LeetCode are not documented official APIs and may change. The implementation includes provider failure/staleness handling; check platform terms and rate limits before relying on those sources.

## Smart Pantry
- Status: Completed; independently built and deployed (as stated in the resume).
- Repository: https://github.com/itsjayeshk/smart-pantry
- Stack: Python, Flask, MongoDB through PyMongo, Pandas, Chart.js, OpenAI API, APScheduler.
- Purpose: pantry inventory tracking, expiry monitoring, recipe recommendations, grocery lists, meal planning and food-waste analytics.
- Documented details: modular Flask Blueprints and REST APIs; JWT authentication stored in an HttpOnly cookie with Bearer-token support; MongoDB persistence; AI recipe generation through OpenAI; daily expiry checks through APScheduler; analytics visualizations. The README describes a deterministic fallback recipe path when AI generation is unavailable.

## ShardX — Distributed Database Sharding Engine
- Status: In progress.
- Repository: https://github.com/itsjayeshk/Distributed-Database-Sharding-Engine
- Stack: React, Vite, Node.js, Express, MongoDB Atlas, Mongoose.
- Purpose: a DBMS course project demonstrating middleware that routes student records across three logical database nodes.
- Important limitation: the three nodes are represented by three collections in one Atlas database (`node1_records`, `node2_records`, `node3_records`). This is not three physical database servers and is not a native MongoDB sharded cluster.
- Documented details: `studentId % 3` chooses the primary node; a central `student_registry` tracks primary and actual storage node and enforces uniqueness. If the primary node is offline during insert, the router checks other online nodes in circular order. Existing records are not automatically rebalanced when a node comes back online. Reads, updates and deletes resolve the actual node through the registry.

## ChaiDocs / RAG
- Status: Experimental.
- Repository: https://github.com/itsjayeshk/ChaiCode_RAG
- Stack: Python, LangChain, WebBaseLoader, Gemini embeddings, Qdrant, Groq.
- Purpose: learning project exploring retrieval-augmented generation from ChaiCode notes.
- Documented pipeline: WebBaseLoader loads the notes; RecursiveCharacterTextSplitter creates chunks of 1,000 characters with 200-character overlap; Gemini embeddings convert chunks to vectors; Qdrant stores vectors in a collection named `ChaiDocs`; a similarity retriever returns up to 10 chunks; retrieved content is included in a Groq completion request. The README's example uses `openai/gpt-oss-120b`.

## Graph Theory Visualiser
- Status: Completed course project.
- Repository: https://github.com/itsjayeshk/GraphTheoryVisualiser
- Stack: Python, Streamlit, NetworkX, Matplotlib.
- Purpose: an interactive Discrete Mathematics lab for graph construction, representation and algorithm visualization.
- Documented features: directed/undirected and weighted/unweighted graphs; graph drawing; adjacency list and matrix; hand-written BFS and DFS; connectivity and connected-component checks; Dijkstra shortest paths. NetworkX stores graph structures and computes drawing layout; the application implements traversal and shortest-path algorithms itself.

## 2D Physics Sandbox
- Status: Completed course project.
- Repository: https://github.com/itsjayeshk/2DPhysicsSandbox
- Stack: C++17, SFML 3.1, CMake.
- Purpose: a small OOP course sandbox for interactive shape simulation.
- Documented features: spawn circles, rectangles and triangles; gravity and ground bounce; drag and delete objects; pause/resume and reset. The project does not use Box2D or another advanced physics engine. `PhysicsObject` is an abstract base class with `Circle`, `Rectangle` and `Triangle` subclasses; `PhysicsBody` is composed into physics objects.

## Tanks Game
- Status: Completed learning project.
- Repository: https://github.com/itsjayeshk/Tanks_Game
- Stack: Unity, C#.
- Documented features: Unity 3D top-down tank game with custom tank movement, shooting, scenes/settings, art, animations and sound assets.

## Space Shooter
- Status: Completed learning project.
- Repository: https://github.com/itsjayeshk/spaceshootergame
- Stack: Unity, C#.
- Documented features: 2D top-down arcade game with spaceship movement, shooting, automatic enemy spawning, scoring and game-over collision handling. Background scrolling, explosions and sound are described as optional enhancements, not confirmed core features.

## KERNEL public response guidance
- Use only the public content in this knowledge base.
- Do not infer undocumented implementation details or represent experimental projects as production software.
- Explicitly preserve the ShardX limitation: three logical collections in one Atlas database, not a physical sharded cluster.
- If a question asks for information that is not here, say: “I cannot confirm this from Jayesh's available information.”

## CLI AI Agent
- Status: Experimental.
- Repository: https://github.com/itsjayeshk/CLI-AI-Agent
- Purpose: an early AI-agent experiment designed to resolve user queries through START, THINK, ACTION, OBSERVE and OUTPUT stages.
- Documented tools: `getWeatherInfo(cityname)`, `executeCommand(command)` for Windows commands, and `writeFile(input)`. The README describes strict JSON output and a one-step-at-a-time interaction loop.
- Safety note: command execution and file-writing tools need strict permissions and isolation in any production deployment. KERNEL does not inherit or expose these tools.

## Living Itinerary — Team CodeX4
- Status: Experimental concept / team presentation; a deployed implementation is not confirmed by the available repository README.
- Repository: https://github.com/itsjayeshk/CodeX4_living-itinerary
- Purpose: an adaptive itinerary concept that adjusts travel plans based on live events and user feedback.
- Documented ideas: weather, traffic and event API context; AI personalization and feedback loop; dynamic rescheduling and alternative suggestions.
- The repository README says it contains a final presentation. Do not describe these proposed features as a verified deployed product.
