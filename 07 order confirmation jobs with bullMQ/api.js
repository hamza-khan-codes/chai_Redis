import express from 'express';
import {emailQueue} from './queue.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.json({ message: 'API is running' });
});

app.post(`/welcome-email`, async (req, res) => {
    const job = await emailQueue
        .add(
            'send-welcome-email',
            {
                to: req.body.to,
                name: req.body.name
            },
            {
                attempts: 3,
                backoff: {
                    type: 'exponential',
                    delay: 5000
                }
            }
        );
    res.json({ message: 'Welcome email job added to the queue', jobId: job.id });
});



app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:PORT`);
});