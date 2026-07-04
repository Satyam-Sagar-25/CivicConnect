const runCollisionTest = async () => {
  try {
    const payload = {
      firebaseUid: 'mock_firebase_uid_' + Math.random(),
      name: 'Official Roads',
      email: 'roads.dept@email.com',
      role: 'official',
      department: 'Road & Pothole Department'
    };

    console.log('Sending payload:', payload);
    const res = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    console.log('Response Status:', res.status);
    const text = await res.text();
    console.log('Response Body:', text);
  } catch (err) {
    console.error('Error:', err.message);
  }
};

runCollisionTest();
