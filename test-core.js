const { optimizePrompt, scanForSensitiveData, maskSensitiveData, StorageManager } = require('./packages/core/dist');

console.log('Testing Prompt Optimizer...');
const prompt = `Okay, so like, I was wondering if you could help me with this really complicated problem. You see, I'm trying to build a website that basically does a lot of stuff, and I really need to figure out how to make it work properly. The problem is that I'm not exactly sure what I'm doing, so maybe you could give me some advice?`;
const result = optimizePrompt(prompt, 'balanced');
console.log('Original:', result.originalTokens, 'tokens');
console.log('Optimized:', result.optimizedTokens, 'tokens');
console.log('Savings:', result.savingsPercent + '%');
console.log('Optimized Text:', result.optimized);
console.log('\n---\n');

console.log('Testing Sensitive Data Scanner...');
const textWithData = `My email is test@example.com and my API key is sk_test_abc123def456ghi789jkl. The password is "secret123"! Also, here's another key: sk-proj-thisisalongkey1234567890abcdef123456`;
const scanResult = scanForSensitiveData(textWithData);
console.log('Has sensitive data:', scanResult.hasSensitiveData);
console.log('Found items:', scanResult.items);
const masked = maskSensitiveData(textWithData, scanResult);
console.log('Masked Text:', masked);
console.log('\n---\n');

console.log('Testing Storage Manager...');
const storage = new StorageManager();
console.log('Storage root:', storage.root);
