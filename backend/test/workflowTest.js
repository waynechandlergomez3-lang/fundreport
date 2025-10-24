const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

// Test scenario: Branch-1 submits a fund request and follows the approval workflow
async function testFundRequestWorkflow() {
    try {
        // 1. Create a fund request from Branch-1
        console.log('1. Creating fund request from Branch-1...');
        const createResponse = await axios.post(`${API_URL}/fund-requests`, {
            department: 'Branch-1',
            amount: 5000,
            purpose: 'Office Equipment',
            submittedBy: 'Branch-1 Manager'
        });

        const request = createResponse.data;
        console.log('Fund request created:', request);
        console.log('\nRequest ID:', request.id);
        console.log('Initial Status:', request.status);
        console.log('Current Approver:', request.currentApprover);

        // 2. HR Reviews and Approves
        console.log('\n2. HR reviewing and approving...');
        await axios.post(`${API_URL}/fund-requests/${request.id}/action`, {
            action: 'approve',
            by: 'HR',
            note: 'Equipment request is justified'
        });

        // 3. Accounting Reviews and Approves
        console.log('\n3. Accounting reviewing and approving...');
        await axios.post(`${API_URL}/fund-requests/${request.id}/action`, {
            action: 'approve',
            by: 'Accounting',
            note: 'Within budget allocation'
        });

        // 4. Finance Reviews and Approves
        console.log('\n4. Finance reviewing and approving...');
        await axios.post(`${API_URL}/fund-requests/${request.id}/action`, {
            action: 'approve',
            by: 'Finance',
            note: 'Funds available'
        });

        // 5. GM Reviews and Approves
        console.log('\n5. GM reviewing and approving...');
        await axios.post(`${API_URL}/fund-requests/${request.id}/action`, {
            action: 'approve',
            by: 'GM',
            note: 'Final approval granted'
        });

        // 6. Get final status
        const finalResponse = await axios.get(`${API_URL}/fund-requests`);
        const finalRequest = finalResponse.data.find(r => r.id === request.id);
        
        console.log('\nFinal Request Status:');
        console.log('Status:', finalRequest.status);
        console.log('\nApproval History:');
        finalRequest.history.forEach(h => {
            console.log(`${h.at}: ${h.step} by ${h.by}${h.note ? ' - ' + h.note : ''}`);
        });

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
}

// Run the test
testFundRequestWorkflow();
