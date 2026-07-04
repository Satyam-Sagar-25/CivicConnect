import dotenv from 'dotenv';

dotenv.config();

const runTest = async () => {
  const email = 'official.1783184530283@test.com';
  const password = 'Password123!';
  const apiKey = process.env.VITE_FIREBASE_API_KEY;

  if (!apiKey) {
    console.error('❌ VITE_FIREBASE_API_KEY not found in .env!');
    return;
  }

  console.log(`Step 1: Logging in to Firebase Auth for ${email}...`);
  try {
    const loginRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        password,
        returnSecureToken: true
      })
    });

    const loginData = await loginRes.json();
    if (!loginRes.ok) {
      console.error('❌ Login failed:', loginData);
      return;
    }

    const idToken = loginData.idToken;
    console.log('✅ Firebase Login Success! ID Token length:', idToken.length);

    console.log('\nStep 2: Fetching assigned issues from /api/official/assigned...');
    const issuesRes = await fetch('http://localhost:5000/api/official/assigned', {
      headers: {
        'Authorization': `Bearer ${idToken}`
      }
    });
    console.log('Issues status:', issuesRes.status);
    const issuesData = await issuesRes.json();
    console.log('Issues returned:', issuesData.success ? issuesData.data.length : 'failed', issuesData.message || '');

    console.log('\nStep 3: Fetching stats from /api/official/stats...');
    const statsRes = await fetch('http://localhost:5000/api/official/stats', {
      headers: {
        'Authorization': `Bearer ${idToken}`
      }
    });
    console.log('Stats status:', statsRes.status);
    const statsData = await statsRes.json();
    console.log('Stats success:', statsData.success);
    if (statsData.success) {
      console.log('Stats detail:', JSON.stringify(statsData.data, null, 2));
    } else {
      console.log('Stats failed:', statsData.message);
    }

  } catch (err) {
    console.error('❌ HTTP requests failed:', err.message);
  }
};

runTest();
