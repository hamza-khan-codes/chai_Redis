import express from "express"
import Redis from "ioredis"

const app = express()
app.use(express.json())
const redis = new Redis(process.env.REDIS_URL || `redis://localhost:6379`)

const otpKey = (number) => {
    return`otp:${number}`
}

app.post(`/otp`,async (req,res) => {
    const { phone } = req.body
    const otp = Math.floor(1000 + Math.random() * 9000).toString()

    await redis.set(otpKey(phone), otp, `EX`, 30) // OTP expires in 30 seconds
    res.json({success:true, otp})
})

app.post(`/otp/verify`, async (req,res) => {
    const { phone, otp } = req.body
    const savedOtp = await redis.get(otpKey(phone))

    console.log("REQ : ", req.body)
    console.log("SAVED OTP : ", savedOtp)
    console.log("OTP : ", otp)

    if (savedOtp !== null && savedOtp === String(otp)) {
        await redis.del(otpKey(phone))

        return res.json({
            success: true,
            message: "OTP verified successfully."
        })
    }

    return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP."
    })

})

app.get(`/otp/:phone/ttl`, async (req,res) => {
    const { phone } = req.params
    const ttl = await redis.ttl(otpKey(phone))
    res.json({ ttl })
})

app.listen(3000, () => {
    console.log(`Server is running on port http://localhost:3000`)
})