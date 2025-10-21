// Простой тест API в консоли браузера
console.log('🧪 Тестируем Forum API...');

// Тест регистрации
fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  credentials: 'include',
  body: JSON.stringify({
    username: 'quicktest',
    password: 'password123',
    fullName: 'Quick Test User',
    email: 'quicktest@example.com'
  })
})
.then(response => {
  console.log('📊 Response status:', response.status);
  return response.json();
})
.then(data => {
  console.log('✅ Registration result:', data);
})
.catch(error => {
  console.error('❌ Registration error:', error);
});

// Тест API info
fetch('http://localhost:5000/api')
.then(response => response.json())
.then(data => console.log('🌐 API Info:', data))
.catch(error => console.error('❌ API Error:', error));
