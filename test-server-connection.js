
console.log('Testing connection to http://localhost:3000/analyze');

try {
    const response = await fetch('http://localhost:3000/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: 'https://example.com' })
    });

    console.log('Status:', response.status);
    const data = await response.json();
    console.log('Response:', JSON.stringify(data, null, 2));

} catch (e) {
    console.error('Connection failed:', e.message);
    if (e.cause) console.error('Cause:', e.cause);
}
