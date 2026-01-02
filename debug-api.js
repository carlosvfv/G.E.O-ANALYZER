
import https from 'https';

const apiKey = 'AIzaSyCzjMBklx5PrAYm4RVEaXfQt5yERfQ0GmE';
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

console.log(`Checking API Key: ${apiKey.substring(0, 10)}...`);
console.log(`URL: ${url}`);

https.get(url, (res) => {
    let data = '';

    console.log(`Status Code: ${res.statusCode}`);

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        try {
            const json = JSON.parse(data);
            if (json.error) {
                console.error('API Error:', JSON.stringify(json.error, null, 2));
            } else {
                console.log('Success! Available Models:');
                if (json.models) {
                    json.models.forEach(m => console.log(`- ${m.name}`));
                } else {
                    console.log('No models returned (but no error). Data:', data);
                }
            }
        } catch (e) {
            console.error('Failed to parse response:', data);
        }
    });

}).on('error', (err) => {
    console.error('Network Error:', err.message);
});
