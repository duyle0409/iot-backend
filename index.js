require('dotenv').config();
const mqtt = require('mqtt');
const mongoose = require('mongoose');
const express = require('express'); // Thêm thư viện web

// --- PHẦN 1: TẠO WEB SERVER GIẢ ĐỂ RENDER KHÔNG TẮT APP ---
const app = express();
const port = process.env.PORT || 3000; // Render sẽ tự điền cổng vào biến này

app.get('/', (req, res) => {
    res.send('Backend IoT đang chạy ổn định!');
});

app.listen(port, () => {
    console.log(`Web Server đang lắng nghe tại cổng ${port}`);
});
// -----------------------------------------------------------

// --- PHẦN 2: KẾT NỐI MONGODB ---
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Đã kết nối MongoDB"))
    .catch(err => console.error("Lỗi kết nối MongoDB:", err));

const DataSchema = new mongoose.Schema({
    color: String,
    timestamp: { type: Date, default: Date.now }
});
const DataModel = mongoose.model('ColorData', DataSchema);

// --- PHẦN 3: KẾT NỐI MQTT ---
const client = mqtt.connect("wss://82b1428ab4f14e2696c34d319308e157.s1.eu.hivemq.cloud", {
    username: process.env.MQTT_USER,
    password: process.env.MQTT_PASSWORD
});

const topicListen = "esp/arduino/data";

client.on('connect', () => {
    console.log("Backend đã kết nối MQTT");
    client.subscribe(topicListen);
});

client.on('message', async (topic, message) => {
    if (topic === topicListen) {
        try {
            const data = JSON.parse(message.toString());
            if (data.col) {
                const newData = new DataModel({ color: data.col });
                await newData.save();
                console.log(`Đã lưu màu: ${data.col}`);
            }
        } catch (e) {
            console.log("Lỗi xử lý tin nhắn:", e);
        }
    }
});