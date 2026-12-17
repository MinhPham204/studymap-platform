// Local demo only. Create via classroom owner APIs; verify with student-test.
// No credentials are persisted, no membership/groups are changed, reruns preserve existing posts.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { login } = require('../openspec/changes/add-community-topics-and-posts/local-community-auth.cjs');
const base = 'http://localhost:8090/roadmap/api/classes';
const inventoryFile = path.resolve(__dirname, '../openspec/changes/improve-classroom-announcements-settings/demo-announcements-inventory.json');
const namespace = 'memap-announcements-student-test-v1';
// Lớp mẫu được nhận diện bằng classId trong inventory của các script seed, không dựa vào tên.
const classInventoryFiles = [
  inventoryFile,
  path.resolve(__dirname, '../openspec/changes/add-classes-dashboard-overview/demo-inventory.json'),
  path.resolve(__dirname, '../local-demo-backups/classes-demo-20261109.json'),
];
const inventory = fs.existsSync(inventoryFile) ? JSON.parse(fs.readFileSync(inventoryFile, 'utf8'))
  : { account: 'student-test', namespace, createdAt: new Date().toISOString(), classes: [] };
if (inventory.account !== 'student-test' || inventory.namespace !== namespace) throw Error('Unexpected demo inventory');
const persist = () => fs.writeFileSync(inventoryFile, JSON.stringify(inventory, null, 2));
function identity(value) {
  const bytes = crypto.createHash('sha256').update(namespace + '/' + value).digest().subarray(0, 16);
  bytes[6] = (bytes[6] & 15) | 80; bytes[8] = (bytes[8] & 63) | 128;
  const hex = bytes.toString('hex'); return [hex.slice(0,8), hex.slice(8,12), hex.slice(12,16), hex.slice(16,20), hex.slice(20)].join('-');
}
async function api(token, route, method = 'GET', body) {
  const response = await fetch(base + route, { method, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) });
  let data; try { data = await response.json(); } catch {}
  if (!response.ok || data?.code !== 1000) throw Error(`${method} ${route}: HTTP ${response.status}, code ${data?.code ?? 'none'}`);
  return data.result;
}
function topic(name) {
  if (/SQL|PostgreSQL|Database/i.test(name)) return { label: 'SQL and Database Design', lab: 'Design a library database', steps: ['Create tables for books, members and loans.', 'Write one JOIN query and explain which index could help.', 'Check your queries with a small set of sample rows.'], discuss: 'Compare normalization choices and explain how you would prevent duplicate records.' };
  if (/AI|Machine Learning/i.test(name)) return { label: 'AI and Machine Learning', lab: 'Explore a small classification dataset', steps: ['Inspect missing values and summarize the input features.', 'Split the data into training and test sets.', 'Explain one prediction and one limitation of your model.'], discuss: 'Share one source of bias in your dataset and a way to evaluate it.' };
  if (/Full-stack/i.test(name)) return { label: 'Full-stack Development', lab: 'Connect a frontend page to a REST API', steps: ['Build a small form and validate its inputs.', 'Connect the form to an API endpoint.', 'Show loading, success and error states clearly.'], discuss: 'Compare how your team handles validation, API errors and shared data models.' };
  if (/Java|Backend/i.test(name)) return { label: 'Java Backend Development', lab: 'Build and test a Spring Boot REST endpoint', steps: ['Create a request DTO and validate required fields.', 'Implement a service method with clear error handling.', 'Add a test for a successful request and an invalid request.'], discuss: 'Explain one design choice in your service layer and ask for feedback on your tests.' };
  if (/Web/i.test(name)) return { label: 'Web Fundamentals', lab: 'Build a responsive learning page', steps: ['Use semantic HTML for the page structure.', 'Create a responsive layout with Flexbox or CSS Grid.', 'Add a small JavaScript interaction and test it on mobile.'], discuss: 'Share one accessibility improvement and explain how you tested your layout.' };
  return { label: 'Programming Fundamentals', lab: 'Solve and explain a programming challenge', steps: ['Break the problem into small functions.', 'Test the normal case and at least two edge cases.', 'Explain your solution and name one possible improvement.'], discuss: 'Compare two ways to solve the same problem and discuss readability and test coverage.' };
}
function samples(classroom, groupId) {
  const t = topic(classroom.name), roadmapLink = `http://localhost:5173/classes/${encodeURIComponent(classroom.classId)}?section=roadmaps`;
  return [
    { key: 'welcome', pinned: true, title: `Getting started with ${t.label}`, groupId: null,
      body: `Welcome to our learning space!\n\n**Start here**\n- Review the class roadmaps and assigned learning materials.\n- Keep a short list of questions as you study.\n- Use class discussions to explain your thinking and help each other.\n\n[Open class roadmaps](${roadmapLink})\n\n*Demo announcement for the classroom preview.*` },
    { key: 'practice', edited: true, title: `Practice lab: ${t.lab}`, groupId: null,
      body: `**Learning goal:** ${t.lab}.\n\n${t.steps.map(s => '- ' + s).join('\n')}\n\nUse the Assignments area for actual submission instructions and deadlines.\n\n*Demo practice guidance; this announcement does not create a new assignment.*` },
    { key: 'resources', title: 'Resources: Your learning checklist', groupId: null,
      body: `Use this checklist as you work through **${t.label}**:\n\n- Read the assigned lesson before starting the practice task.\n- Run the examples yourself and record what changes.\n- Write a short summary in your own words.\n- Bring one question to the next discussion.\n\n[Review the class learning materials](${roadmapLink})\n\n*Demo announcement for the classroom preview.*` },
    { key: 'discussion', title: groupId ? 'Team discussion: Share your approach' : 'Class discussion: Share your approach', groupId,
      body: `**Discussion prompt**\n\n${t.discuss}\n\n- Describe what you tried.\n- Include a small example or a useful observation.\n- Give one constructive suggestion to a classmate.\n\n*Demo discussion prompt for the classroom preview.*` },
  ];
}
async function main() {
  const student = await login('student-test');
  const classrooms = await api(student, '');
  const sampleClassIds = new Set(classInventoryFiles.filter(file => fs.existsSync(file))
    .flatMap(file => JSON.parse(fs.readFileSync(file, 'utf8')).classes.map(c => c.classId)));
  if (!classrooms.length || classrooms.some(c => !sampleClassIds.has(c.classId)))
    throw Error('Refusing to seed outside the current local demo classrooms');
  const config = JSON.parse(execFileSync('docker', ['exec', 'memap-keycloak', 'cat', '/opt/keycloak/.keycloak/kcadm.config'], { encoding: 'utf8' }));
  const admin = config.endpoints['http://localhost:8080'].master.token;
  const owners = new Map(); const plan = [];
  // Validate ownership and existing group visibility before the first write.
  for (const classroom of classrooms) {
    if (!owners.has(classroom.ownerId)) {
      const response = await fetch(`http://localhost:8080/admin/realms/tech_map/users/${encodeURIComponent(classroom.ownerId)}`, { headers: { Authorization: 'Bearer ' + admin } });
      if (!response.ok) throw Error('Unable to resolve the local class owner');
      const owner = await response.json(); owners.set(classroom.ownerId, await login(owner.username));
    }
    const ownerToken = owners.get(classroom.ownerId), detail = await api(ownerToken, '/' + classroom.classId);
    if (!detail.owner || detail.ownerId !== classroom.ownerId) throw Error('Owner preflight failed');
    const groups = await api(student, '/' + classroom.classId + '/groups');
    plan.push({ classroom, ownerToken, groupId: groups[0]?.groupId ?? null });
  }
  let created = 0, reused = 0;
  for (const { classroom, ownerToken, groupId } of plan) {
    const route = '/' + classroom.classId + '/announcements';
    const existing = await api(ownerToken, route);
    let entry = inventory.classes.find(c => c.classId === classroom.classId);
    if (!entry) { entry = { classId: classroom.classId, name: classroom.name, announcements: [] }; inventory.classes.push(entry); }
    for (const sample of samples(classroom, groupId)) {
      const requestId = identity(classroom.classId + '/' + sample.key), id = classroom.classId + ':' + requestId;
      let record = entry.announcements.find(a => a.announcementId === id);
      let post = existing.find(a => a.announcementId === id);
      if (record && !post) { record.deletedOrUnavailable = true; continue; } // Never resurrect a user-deleted sample.
      if (!post) {
        post = await api(ownerToken, route, 'POST', { requestId, title: sample.title, body: sample.body, groupId: sample.groupId, bodyFormat: 'MARKDOWN' });
        created++;
      } else reused++;
      if (!record) { record = { announcementId: id, key: sample.key, title: sample.title, groupId: post.groupId ?? null }; entry.announcements.push(record); persist(); }
      // Only decorate an untouched sample; respect any subsequent manual edits or unpins.
      if (sample.pinned && !post.pinned && post.revision === 0) post = await api(ownerToken, route + '/' + encodeURIComponent(id) + '/pin', 'PATCH', { requestId: identity(classroom.classId + '/pin/' + sample.key), expectedRevision: 0, pinned: true });
      if (sample.edited && post.revision === 0) post = await api(ownerToken, route + '/' + encodeURIComponent(id), 'PUT', { requestId: identity(classroom.classId + '/edit/' + sample.key), expectedRevision: 0, title: sample.title, body: sample.body + '\n\n**Update:** Include a short note explaining the approach you chose and one thing you learned.', bodyFormat: 'MARKDOWN', notifyStudents: false });
      Object.assign(record, { pinned: post.pinned, revision: post.revision, edited: !!post.updatedAt, pendingNotifications: post.pendingNotifications }); persist();
    }
    const visible = await api(student, route);
    const expected = entry.announcements.filter(a => !a.deletedOrUnavailable);
    if (!expected.every(a => visible.some(v => v.announcementId === a.announcementId))) throw Error('Student visibility verification failed for ' + classroom.classId);
    const page = await api(student, route + '/page?audience=ALL&limit=50');
    if (expected.some(a => a.pinned) && !page.items[0]?.pinned) throw Error('Pinned announcement ordering verification failed');
    entry.verifiedAsStudent = true; entry.visibleSampleCount = expected.length; entry.visibleTotal = visible.length; persist();
  }
  const after = await api(student, '');
  if (after.length !== classrooms.length || !classrooms.every(c => after.some(a => a.classId === c.classId))) throw Error('Class membership changed unexpectedly');
  inventory.verifiedAt = new Date().toISOString(); inventory.createdOnLastRun = created; inventory.reusedOnLastRun = reused; persist();
  console.log(JSON.stringify({ account: 'student-test', classes: plan.length, created, reused, samples: inventory.classes.reduce((n,c) => n + c.visibleSampleCount,0), pinned: inventory.classes.flatMap(c => c.announcements).filter(a => a.pinned).length, edited: inventory.classes.flatMap(c => c.announcements).filter(a => a.edited).length, groupPosts: inventory.classes.flatMap(c => c.announcements).filter(a => a.groupId).length, verified: true }));
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
