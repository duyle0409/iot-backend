require('dotenv').config();
const mqtt = require('mqtt');
const mongoose = require('mongoose');

// 1. Kết nối MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Đã kết nối MongoDB"))
    .catch(err => console.error(err));

// Định nghĩa Schema lưu dữ liệu
const DataSchema = new mongoose.Schema({
    color: String, // Xanh, Do, Vang
    timestamp: { type: Date, default: Date.now }
});
const DataModel = mongoose.model('ColorData', DataSchema);

// 2. Kết nối MQTT
const client = mqtt.connect("wss://82b1428ab4f14e2696c34d319308e157.s1.eu.hivemq.cloud:8884/mqtt", {
    username: process.env.MQTT_USER, // "admin"
    password: process.env.MQTT_PASSWORD // "Admin@123"
});

const topicListen = "esp/arduino/data"; // Topic ESP gửi dữ liệu phân loại màu 

client.on('connect', () => {
    console.log("Backend đã kết nối MQTT");
    client.subscribe(topicListen);
});

client.on('message', async (topic, message) => {
    if (topic === topicListen) {
        try {
            const data = JSON.parse(message.toString());

            if (data.col) {
                // Lưu vào MongoDB
                const newData = new DataModel({ color: data.col });
                await newData.save();
                console.log(`Đã lưu màu: ${data.col}`);
            }
        } catch (e) {
            console.log("Lỗi parse JSON hoặc lưu DB:", e);
        }
    }
});