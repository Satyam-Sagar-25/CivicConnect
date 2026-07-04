const runTests = async () => {
  const cases = [
    {
      name: '1. Completely new user registration',
      payload: {
        firebaseUid: 'mock_uid_' + Math.random(),
        name: 'New User',
        email: `new.user.${Date.now()}@email.com`,
        role: 'citizen'
      }
    },
    {
      name: '2. Registering existing email that has NO firebaseUid in DB (e.g., anjali@email.com)',
      payload: {
        firebaseUid: 'mock_uid_anjali_' + Math.random(),
        name: 'Anjali Verma',
        email: 'anjali@email.com',
        role: 'citizen'
      }
    },
    {
      name: '3. Registering existing email that ALREADY has a firebaseUid in DB (e.g., satyamsagar54321@gmail.com)',
      payload: {
        firebaseUid: 'mock_uid_satyam_' + Math.random(),
        name: 'Satyam Sagar',
        email: 'satyamsagar54321@gmail.com',
        role: 'citizen'
      }
    },
    {
      name: '4. Registering with a missing required field (e.g., no name)',
      payload: {
        firebaseUid: 'mock_uid_noname_' + Math.random(),
        email: `no.name.${Date.now()}@email.com`,
        role: 'citizen'
      }
    }
  ];

  for (const tc of cases) {
    console.log(`\nRunning Case: ${tc.name}`);
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tc.payload)
      });
      console.log('Response Status:', res.status);
      const text = await res.text();
      console.log('Response Body:', text);
    } catch (err) {
      console.error('Error:', err.message);
    }
  }
};

runTests();
