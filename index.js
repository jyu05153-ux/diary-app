require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Diary = require('./models/Diary');

const app = express();
app.use(express.json());

// 서버리스 환경을 위해 요청마다 연결 여부 확인
app.use('/api', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI);
    }
    next();
  } catch (e) {
    res.status(500).json({ error: 'DB 연결 실패' });
  }
});

// Read (목록)
app.get('/api/diaries', async (req, res) => {
  res.json(await Diary.find().sort({ createdAt: -1 }));
});
// Create (쓰기)
app.post('/api/diaries', async (req, res) => {
  res.status(201).json(await Diary.create(req.body));
});
// Update (수정)
app.put('/api/diaries/:id', async (req, res) => {
  res.json(await Diary.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});
// Delete (삭제)
app.delete('/api/diaries/:id', async (req, res) => {
  await Diary.findByIdAndDelete(req.params.id);
  res.json({ message: '삭제됨' });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

if (require.main === module) {
  app.listen(3000, () => console.log('http://localhost:3000'));
}
module.exports = app; // Vercel이 사용