import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());
const redis = new Redis(process.env.REDIS_URL || `redis://localhost:6379`);

app.post(`/user/:id/json`, async (req, res) => {
    const { id } = req.params;
    const userData = req.body;

    await redis.set(`user:${id}:json`, JSON.stringify(userData));
    res.status(201).json({ message: "User data stored as JSON" });
});

app.post(`/user/:id/hash`, async (req, res) => {
    const { id } = req.params;
    const userData = req.body;

    await redis.hset(`user:${id}:hash`, userData);
    res.status(201).json({ message: "User data stored as Hash" });
});

app.get(`/user/:id/json`, async (req, res) => {
    const { id } = req.params;
    const userData = await redis.get(`user:${id}:json`);
    res.json(JSON.parse(userData));
});

app.get(`/user/:id/hash`, async (req, res) => {
    const { id } = req.params;
    const userData = await redis.hgetall(`user:${id}:hash`);
    res.json(userData);
});

app.listen(3000, () => {
    console.log(`Server is running on port http://localhost:3000`);
});