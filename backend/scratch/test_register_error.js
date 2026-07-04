const testRegister = async () => {
  try {
    const payload = {
      firebaseUid: 'test_uid_' + Date.now(),
      name: 'Test Official',
      email: 'official.' + Date.now() + '@email.com',
      role: 'official',
      department: 'Street Lighting Department'
    };

    console.log('Sending payload:', payload);
    const res = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    console.log('Error Status:', res.status);
    const text = await res.text();
    console.log('Error Data:', text);
  } catch (err) {
    console.error('Error Message:', err.message);
  }
};

testRegister();
