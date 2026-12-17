// Adds isolated demo classes through local application APIs for student-test.
const fs = require("node:fs");
const path = require("node:path");
const { login } = require("../openspec/changes/add-community-topics-and-posts/local-community-auth.cjs");
const base = "http://localhost:8090/roadmap/api/";
const samples = [
  { name: "Java Backend Lab", roadmapId: "local-accounts-v1-d32b463f-course-2",
    description: "Practice object-oriented programming and build a REST API.",
    assignments: ["Build a REST API with Spring Boot", "Review object-oriented design principles"] },
  { name: "SQL and Database Design", roadmapId: "local-accounts-v1-d32b463f-course-3",
    description: "Design relational schemas and practice SQL queries.",
    assignments: ["Design a library database schema", "Write JOIN queries and explain your indexes"] },
];
async function main() {
  const teacher = await login("teacher-test");
  const student = await login("student-test");
  async function api(token, route, method = "GET", body) {
    const response = await fetch(base + route, { method, headers: {
      Authorization: "Bearer " + token, "Content-Type": "application/json",
    }, body: body === undefined ? undefined : JSON.stringify(body) });
    const payload = await response.json();
    if (!response.ok || payload.code !== 1000) throw new Error(method + " " + route + " HTTP " + response.status + " code " + payload.code);
    return payload.result;
  }
  const existing = await api(teacher, "classes");
  const inventory = [];
  for (const sample of samples) {
    const matches = existing.filter(item => item.name === sample.name);
    if (matches.length > 1) throw new Error("Ambiguous demo class");
    const classroom = matches[0] || await api(teacher, "classes", "POST",
      { name: sample.name, description: sample.description });
    const detail = await api(teacher, "classes/" + classroom.classId);
    await api(student, "classes/join", "POST", { code: detail.joinCode });
    const list = await api(teacher, "classes/" + classroom.classId + "/allocations");
    let allocation = list.find(item => item.roadmapId === sample.roadmapId && !item.groupId);
    if (!allocation) allocation = await api(teacher, "classes/" + classroom.classId + "/allocations", "POST", { roadmapId: sample.roadmapId });
    const route = "classes/" + classroom.classId + "/allocations/" + allocation.allocationId;
    const placements = await api(teacher, route + "/activities/teacher");
    const workspace = await api(teacher, "assignment/my-assignments?roadmapId=" + sample.roadmapId + "&allocationId=" + allocation.allocationId + "&page=1&size=100");
    const deadlines = {};
    for (let i = 0; i < sample.assignments.length; i++) {
      const title = sample.assignments[i];
      let assignment = (workspace.data || []).find(item => item.title === title);
      if (!assignment) assignment = await api(teacher, "roadmap/" + sample.roadmapId + "/assignments", "POST", {
        title, description: "Demo task for student-test. Explain your approach and include a small working example.",
        type: "TEXT_SUBMISSION", visible: true, startDate: null, endDate: null,
      });
      let placement = placements.find(item => item.assetId === assignment.id);
      if (!placement) placement = await api(teacher, route + "/activities", "POST", {
        requestId: "dashboard-demo-" + i, scope: "ROADMAP", assetType: "ASSIGNMENT",
        assetId: assignment.id, position: i,
      });
      deadlines[placement.logicalActivityId] = new Date(Date.now() + (i + 2) * 86400000).toISOString();
    }
    await api(teacher, route + "/schedule", "PUT", {
      startAt: null, deadlineAt: new Date(Date.now() + 7 * 86400000).toISOString(),
      nodeDeadlines: {}, activityDeadlines: deadlines,
    });
    const published = await api(student, route + "/published");
    const items = await api(student, route + "/learning-items");
    inventory.push({ classId: classroom.classId, name: classroom.name, allocationId: allocation.allocationId,
      published: !!published.published, assignments: items.filter(item => item.assetType === "ASSIGNMENT").length,
      scheduled: items.filter(item => item.effectiveDeadlineAt).length });
  }
  fs.writeFileSync(path.join(__dirname, "../openspec/changes/add-classes-dashboard-overview/demo-inventory.json"),
    JSON.stringify({ account: "student-test", createdAt: new Date().toISOString(), classes: inventory }, null, 2));
  const summary = { classes: inventory, dashboard: {} };
  for (const endpoint of ["upcoming", "recent-content", "progress"]) {
    const response = await fetch(base + "classes/dashboard/" + endpoint, { headers: { Authorization: "Bearer " + student } });
    summary.dashboard[endpoint] = response.status;
  }
  console.log(JSON.stringify(summary));
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
