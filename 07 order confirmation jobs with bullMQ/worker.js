import { Worker } from "bullmq"
import { connection } from "./queue.js"

const worker = new Worker('emails', async job => {
    console.log(`Processing job ${job.id} with data:`, job.data);
    // Simulate email sending logic here
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate delay
    console.log(`Job ${job.id} completed.`);
}, { connection }); 

worker.on('completed', (job) => {
    console.log(`Job ${job.id} has been completed successfully.`);
});

worker.on('failed', (job, err) => {
    console.error(`Job ${job.id} has failed with error:`, err);
});
