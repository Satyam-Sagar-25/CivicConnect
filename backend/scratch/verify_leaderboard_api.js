const testLeaderboardAPI = async () => {
  const testCases = [
    {
      name: '1. Basic query with default parameters (limit 5)',
      params: { limit: 5 }
    },
    {
      name: '2. Search users named "Official"',
      params: { search: 'official', limit: 5 }
    },
    {
      name: '3. Filter by role "official" sorted by communityScore',
      params: { role: 'official', sortBy: 'communityScore', limit: 5 }
    },
    {
      name: '4. Filter by role "citizen" sorted by issuesReported',
      params: { role: 'citizen', sortBy: 'issuesReported', limit: 5 }
    },
    {
      name: '5. Paginated query - page 2, limit 3',
      params: { page: 2, limit: 3 }
    }
  ];

  for (const tc of testCases) {
    console.log(`\nTesting: ${tc.name}`);
    const searchParams = new URLSearchParams();
    Object.keys(tc.params).forEach(key => {
      searchParams.append(key, tc.params[key]);
    });

    try {
      const url = `http://localhost:5000/api/users/leaderboard?${searchParams.toString()}`;
      const res = await fetch(url);
      console.log('Status:', res.status);
      const body = await res.json();
      console.log('Success:', body.success);
      if (body.success) {
        console.log(`Pagination: Total=${body.pagination.total}, Page=${body.pagination.page}, Pages=${body.pagination.pages}`);
        console.log(`Items count: ${body.data.length}`);
        body.data.forEach(item => {
          console.log(`  - Rank ${item.rank}: Name="${item.user.name}", Role="${item.user.role}", Score=${item.points}, Reported=${item.user.issuesReported || 0}, Resolved=${item.user.issuesResolved || 0}`);
        });
      }
    } catch (err) {
      console.error('Error:', err.message);
    }
  }
};

testLeaderboardAPI();
