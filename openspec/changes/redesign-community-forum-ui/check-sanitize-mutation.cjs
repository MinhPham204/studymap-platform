// Writes only a temporary mutation to the Community service and restores exact bytes in finally.
// Run explicitly from repo root; compiles/tests only, no stack or data writes.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const root = path.resolve(__dirname, '../../..');
const service = path.join(root, 'roadmap-service');
const file = path.join(service, 'src/main/java/com/techmap/learning/community/CommunityService.java');
const original = fs.readFileSync(file);
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const from = '? sanitizer.sanitize(value) : plainBody(value)';
if (original.toString().split(from).length !== 2) throw Error('Mutation anchor changed');
const result = { before: hash(original) };
try {
    fs.writeFileSync(file, original.toString().replace(from, '? value : plainBody(value)'));
    const run = spawnSync('mvnw.cmd', ['"-Dtest=CommunityServiceTest#htmlCreateSanitizedBeforeSave+htmlEditSanitizedBeforePartialUpdate"', 'test'],
        { cwd: service, shell: true, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    fs.writeFileSync(path.join(service, 'target/community-group2-mutation.log'), (run.stdout || '') + (run.stderr || ''));
    result.exitCode = run.status;
    const xml = fs.readFileSync(path.join(service, 'target/surefire-reports/TEST-com.techmap.learning.community.CommunityServiceTest.xml'), 'utf8');
    const header = xml.match(/<testsuite\b[^>]+>/)[0];
    result.tests = Number(header.match(/\btests="(\d+)"/)[1]);
    result.failures = Number(header.match(/\bfailures="(\d+)"/)[1]);
    result.errors = Number(header.match(/\berrors="(\d+)"/)[1]);
} finally {
    fs.writeFileSync(file, original);
    result.after = hash(fs.readFileSync(file));
    result.restoredExactBytes = result.before === result.after;
    fs.writeFileSync(path.join(__dirname, 'SANITIZE-MUTATION-RESULT.json'), JSON.stringify(result, null, 2) + '\n');
}
console.log(JSON.stringify(result));
if (!result.restoredExactBytes || result.exitCode === 0 || result.tests !== 2 || result.failures !== 2 || result.errors !== 0) process.exitCode = 1;
