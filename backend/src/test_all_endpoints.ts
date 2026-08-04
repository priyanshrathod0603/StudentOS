import dotenv from 'dotenv';
dotenv.config();

const API_BASE = 'http://127.0.0.1:4000/api';
const AUTH_HEADER = { 'Authorization': 'Bearer 379cbc14-b45a-4d13-9c2e-95d9f6c755b9', 'Content-Type': 'application/json' };

async function testModule(name: string, endpoint: string, createPayload: any, updatePayload: any) {
  console.log(`\n========================================`);
  console.log(`Testing Module: ${name} (${endpoint})`);
  console.log(`========================================`);

  // 1. GET (List)
  const getRes = await fetch(`${API_BASE}${endpoint}`, { headers: AUTH_HEADER });
  const getJson = await getRes.json();
  console.log(`GET ${endpoint} -> Status: ${getRes.status}`, getJson.success ? `Success (Count: ${getJson.data?.length})` : getJson);
  if (!getRes.ok) throw new Error(`GET ${endpoint} failed with ${getRes.status}`);

  // 2. POST (Create)
  const postRes = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: AUTH_HEADER,
    body: JSON.stringify(createPayload)
  });
  const postJson = await postRes.json();
  console.log(`POST ${endpoint} -> Status: ${postRes.status}`, postJson.success ? `Created ID: ${postJson.data?.id}` : postJson);
  if (!postRes.ok || !postJson.data?.id) throw new Error(`POST ${endpoint} failed with ${postRes.status}`);

  const createdId = postJson.data.id;

  // 3. PUT (Update)
  const putRes = await fetch(`${API_BASE}${endpoint}/${createdId}`, {
    method: 'PUT',
    headers: AUTH_HEADER,
    body: JSON.stringify(updatePayload)
  });
  const putJson = await putRes.json();
  console.log(`PUT ${endpoint}/${createdId} -> Status: ${putRes.status}`, putJson.success ? `Updated ID: ${putJson.data?.id}` : putJson);
  if (!putRes.ok) throw new Error(`PUT ${endpoint}/${createdId} failed with ${putRes.status}`);

  // 4. DELETE (Remove)
  const delRes = await fetch(`${API_BASE}${endpoint}/${createdId}`, {
    method: 'DELETE',
    headers: AUTH_HEADER
  });
  const delJson = await delRes.json();
  console.log(`DELETE ${endpoint}/${createdId} -> Status: ${delRes.status}`, delJson);
  if (!delRes.ok) throw new Error(`DELETE ${endpoint}/${createdId} failed with ${delRes.status}`);

  console.log(`✅ Module ${name} PASSED all CRUD operations cleanly!`);
}

async function runAllTests() {
  try {
    await testModule('Attendance', '/attendance', { subject: 'Math 101', status: 'present', date: '2026-08-05' }, { status: 'absent' });
    await testModule('Finance', '/finance', { title: 'Textbook purchase', amount: 45.00, type: 'expense', category: 'Books' }, { amount: 50.00 });
    await testModule('Todo', '/todo', { title: 'Finish assignment 1', priority: 'high' }, { completed: true });
    await testModule('Study Planner', '/study', { title: 'Physics study', durationMinutes: 90 }, { durationMinutes: 120 });
    await testModule('Notes', '/notes', { title: 'Lecture 1 Notes', content: 'Key concepts: quantum mechanics' }, { title: 'Lecture 1 Notes (Revised)' });
    await testModule('Assignments', '/assignments', { title: 'Lab Report 2', subject: 'Chemistry', dueDate: '2026-08-15', priority: 'medium' }, { priority: 'high' });
    await testModule('Calendar', '/calendar', { title: 'Midterm Exam', date: '2026-08-20', type: 'exam' }, { title: 'Midterm Exam (Room 302)' });

    console.log(`\n🎉 ALL 7 BACKEND ENDPOINTS PASSED FULL CRUD VERIFICATION WITH ZERO 500 ERRORS!`);
  } catch (err) {
    console.error(`❌ Test failed:`, err);
    process.exit(1);
  }
}

runAllTests();
