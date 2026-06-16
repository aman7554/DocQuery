import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs"; // <-- Added to handle system files
import { Queue } from "bullmq";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai"
import { QdrantVectorStore } from "@langchain/qdrant";
import { GoogleGenAI } from "@google/genai"

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const queue = new Queue('file-upload-queue', {
  connection: {
    host: 'localhost',
    port: '6379',
  },
});

// 🛠️ FIX: Automatically create the 'uploads' folder if it doesn't exist
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir); // <-- Now guaranteed to exist!
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

const upload = multer({ storage: storage });

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  return res.json({ status: 'All Good!' });
});

app.post('/upload/pdf', upload.single('pdf'), async (req, res) => {
  await queue.add(
    'file-ready',
    JSON.stringify({
      filename: req.file.originalname,
      destination: req.file.destination,
      path: req.file.path,
    })
  );
  return res.json({ message: 'uploaded' });
});

app.get('/chat', async (req, res) => {
  try {
    const userQuery = req.query.query;

    if (!userQuery) {
      return res.status(400).json({ error: "Query parameter is required" });
    }

    console.log(`Processing RAG search for query: "${userQuery}"`);

    const embeddings = new GoogleGenerativeAIEmbeddings({
      model: "gemini-embedding-001",
      apiKey: process.env.GEMINI_API_KEY,
    });

    const vectorStore = await QdrantVectorStore.fromExistingCollection(
      embeddings,
      {
        url: process.env.QDRANT_URL,
        collectionName: "pdf-collection",
      }
    );

    const retriever = vectorStore.asRetriever({
      k: 2,
    });

    const result = await retriever.invoke(userQuery);

    const SYSTEM_PROMPT = `
    You are helpful AI assistant who answers the user query based on the available context form PDF file.
    Context:
    ${JSON.stringify(result)}
    `;

    const chatResult = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: [
        {
          role: 'user',
          parts: [
            { text: SYSTEM_PROMPT + "\n\nUser Query: " + userQuery },
          ],
        },
      ],
    });

    return res.json({
      reply: chatResult.text || "I couldn't process an answer."
    });

  } catch (error) {
    console.error("Chat error:", error);
    return res.status(500).json({ error: "Internal server processing failure" });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});