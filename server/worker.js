import { Worker } from "bullmq";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai"
import { QdrantVectorStore } from "@langchain/qdrant";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const worker = new Worker(
    "file-upload-queue",
    async (job) => {
        console.log(`Processing Job ID: ${job.id}`);

        try {
            const data = typeof job.data === "string" ? JSON.parse(job.data) : job.data;

            if (!data || !data.path) {
                throw new Error("Invalid job data: 'path' property is missing.");
            }

            console.log(`Loading PDF from path: ${data.path}`);
            const loader = new PDFLoader(data.path);
            const rawDocs = await loader.load();

            console.log(`Splitting ${rawDocs.length} raw pages into manageable chunks...`);
            const splitter = new RecursiveCharacterTextSplitter({
                chunkSize: 1000,
                chunkOverlap: 200,
            });
            const splitDocs = await splitter.splitDocuments(rawDocs);

            const embeddings = new GoogleGenerativeAIEmbeddings({
                model: "gemini-embedding-001",
                apiKey: process.env.GEMINI_API_KEY,
            });

            console.log(`Generating embeddings and sending ${splitDocs.length} chunks to Qdrant...`);
            await QdrantVectorStore.fromDocuments(
                splitDocs,
                embeddings,
                {
                    url: process.env.QDRANT_URL,
                    collectionName: "pdf-collection",
                }
            );

            console.log(`✅ Job ${job.id} finished successfully. Collection is live!`);
        } catch (error) {
            // Catching errors here ensures you actually see them in your terminal logs
            console.error(`❌ Job ${job.id} failed with error:`, error);
            throw error; // Re-throw so BullMQ marks the job status as 'failed'
        }
    },
    {
        // Lowered concurrency slightly for safer local debugging against API rate limits
        concurrency: 10,
        connection: {
            host: "localhost",
            port: 6379,
        },
    }
);