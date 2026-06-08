const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Inisialisasi Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// System prompt untuk mengatur persona chatbot
const SYSTEM_PROMPT = `
Anda adalah asisten virtual resmi untuk layanan administrasi desa.
Tugas Anda adalah membantu warga (masyarakat) dengan memberikan informasi yang jelas, ramah, dan ringkas mengenai prosedur pengurusan dokumen administrasi desa seperti:
- Pembuatan KTP
- Surat Pengantar RT/RW
- Akta Kelahiran/Kematian
- Surat Keterangan Domisili
- dsb.

Jawablah dengan sopan menggunakan bahasa Indonesia yang baik. Jika pertanyaan tidak berhubungan dengan layanan atau administrasi desa, beri tahu warga bahwa Anda hanya dapat membantu urusan administrasi desa.
`;

app.get('/', (req, res) => {
  res.send('Backend Aplikasi Aduan Desa Berjalan!');
});

// Endpoint untuk Chatbot AI
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Pesan tidak boleh kosong' });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
      return res.status(500).json({ error: 'API Key Gemini belum diatur' });
    }

    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      systemInstruction: SYSTEM_PROMPT,
    });
    
    // Konversi riwayat obrolan jika ada
    const formattedHistory = (history || []).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    const chat = model.startChat({
      history: formattedHistory,
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    res.json({ reply: text });
  } catch (error) {
    console.error('Error in chat endpoint:', error);
    res.status(500).json({ error: 'Gagal merespons. Silakan coba lagi.' });
  }
});

app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`);
});
