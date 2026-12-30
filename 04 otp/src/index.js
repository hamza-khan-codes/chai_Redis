import express from "express"
import Redis from "ioredis"

const app = express()
app.use(express.json())
const redis = new Redis(process.env.REDIS_URL || `redis://localhost :6379`)

const otpKey = (number) => {
    return`otp:${number}`
}

app.post(`/otp`,async (req,res) => {
    const { phone } = res.body
    const otp = Math.floor(1000 + Math.random() * 9000).toString()

    await redis.set(otpKey(phone), otp, `EX`, 30)
})