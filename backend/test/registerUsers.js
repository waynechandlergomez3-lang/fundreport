const axios = require('axios');

const baseURL = 'http://localhost:5000/api/auth/register';

const users = [
  { username: 'branch1', password: 'pass123', role: 'Branch', department: 'Branch-1' },
  { username: 'branch2', password: 'pass123', role: 'Branch', department: 'Branch-2' },
  { username: 'branch3', password: 'pass123', role: 'Branch', department: 'Branch-3' },
  { username: 'branch4', password: 'pass123', role: 'Branch', department: 'Branch-4' },
  { username: 'branch5', password: 'pass123', role: 'Branch', department: 'Branch-5' },
  { username: 'branch6', password: 'pass123', role: 'Branch', department: 'Branch-6' },
  { username: 'branch7', password: 'pass123', role: 'Branch', department: 'Branch-7' },
  { username: 'branch8', password: 'pass123', role: 'Branch', department: 'Branch-8' },
  { username: 'branch9', password: 'pass123', role: 'Branch', department: 'Branch-9' },
  { username: 'branch10', password: 'pass123', role: 'Branch', department: 'Branch-10' },
  { username: 'marketing', password: 'pass123', role: 'Marketing', department: 'Marketing' },
  { username: 'sales', password: 'pass123', role: 'Sales', department: 'Sales' },
  { username: 'hr', password: 'pass123', role: 'HR', department: 'HR' },
  { username: 'accounting', password: 'pass123', role: 'Accounting', department: 'Accounting' },
  { username: 'finance', password: 'pass123', role: 'Finance', department: 'Finance' },
  { username: 'gm', password: 'pass123', role: 'GM', department: 'Head Office' }
];

(async () => {
  for (const user of users) {
    try {
      const res = await axios.post(baseURL, user);
      console.log(`Registered: ${user.username}`);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        console.log(`Error for ${user.username}: ${err.response.data.error}`);
      } else {
        console.log(`Error for ${user.username}:`, err.message);
      }
    }
  }
})();
