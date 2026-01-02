
import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;

console.log('Testing Key:', DEEPSEEK_API_KEY ? 'Present' : 'Missing');

async function test() {
    try {
        const response = await axios.post(
            'https://api.deepseek.com/chat/completions',
            {
                model: "deepseek-chat",
                messages: [{ role: "user", content: "hi" }],
            },
            {
                headers: {
                    'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        console.log('✅ Success! Status:', response.status);
    } catch (e) {
        console.log('❌ Error Status:', e.response?.status);
        console.log('❌ Error Data:', JSON.stringify(e.response?.data, null, 2));
    }
}

test();
