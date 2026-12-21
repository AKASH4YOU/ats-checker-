/**
 * ATSScan AI — Automated Functional Test Suite
 * Executes deterministic black-box and engine tests against index.html and script.js
 */

const fs = require('fs');
const vm = require('vm');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, 'script.js'), 'utf8');

const sandbox = {
    document: {
        readyState: 'complete',
        documentElement: { setAttribute: () => {}, getAttribute: () => 'light' },
        addEventListener: () => {},
        getElementById: () => null,
        querySelectorAll: () => []
    },
    window: {
        localStorage: { getItem: () => null, setItem: () => {} },
        matchMedia: () => ({ matches: false })
    },
    localStorage: { getItem: () => null, setItem: () => {} },
    navigator: {},
    console
};

vm.createContext(sandbox);
vm.runInContext(js, sandbox);

const app = vm.runInContext(`({
    TAXONOMY,
    SAMPLE_JOBS,
    SAMPLE_RESUME,
    COMPANY_SAMPLE_KEYS,
    extractTokens,
    extractKeywordsWithTaxonomy,
    evaluateResumeQuality,
    calculateATSScoreBreakdown,
    evaluateResumeAgainstJob,
    generateStarBullet,
    generatePersonalizedSuggestions,
    buildGalaxyNodes,
    GALAXY_STATE,
    generateInterviewPrepKit,
    generateCompanyTailoredResume,
    escapeHtml,
    formatFileSize
})`, sandbox);

const results = [];

function runTest(id, name, fn) {
    try {
        const [passed, note] = fn();
        results.push({ id, name, status: passed ? 'Pass' : 'Fail', note });
    } catch (err) {
        results.push({ id, name, status: 'Fail', note: err.message.slice(0, 60) });
    }
}

runTest('TC01', 'Core files & JS VM context load cleanly', () => [
    html.length > 1000 && typeof app.evaluateResumeAgainstJob === 'function',
    'Loaded index.html + script.js'
]);

runTest('TC02', 'All DOM IDs referenced in JS exist in HTML', () => {
    const ids = [...new Set([...js.matchAll(/getElementById\('([^']+)'\)/g)].map(m => m[1]))];
    const missing = ids.filter(id => !html.includes(`id="${id}"`));
    return [missing.length === 0, `${ids.length} IDs checked, ${missing.length} missing`];
});

runTest('TC03', 'All inline HTML event handlers exist in JS', () => {
    const handlers = [...new Set([...html.matchAll(/(?:onclick|onchange|oninput)="([a-zA-Z0-9_]+)\(/g)].map(m => m[1]))];
    const missing = handlers.filter(fn => !new RegExp(`function\\s+${fn}\\s*\\(`).test(js));
    return [missing.length === 0, `${handlers.length} handlers verified`];
});

runTest('TC04', 'All 25 sample role/company options map to SAMPLE_JOBS', () => {
    const opts = [...html.matchAll(/<option value="([^"]+)"/g)].map(m => m[1]);
    const missing = opts.filter(o => !app.SAMPLE_JOBS[o]);
    return [opts.length === 25 && missing.length === 0, `${opts.length} options mapped`];
});

runTest('TC05', 'Token extractor removes stop words & keeps tech tokens', () => {
    const tokens = app.extractTokens('The candidate has experience in Node.js, C++, and CI/CD.');
    return [!tokens.includes('the') && tokens.includes('node.js') && tokens.includes('c++'), `${tokens.length} tokens extracted`];
});

runTest('TC06', 'Keyword taxonomy matches Full Stack skills accurately', () => {
    const res = app.extractKeywordsWithTaxonomy(app.SAMPLE_RESUME, app.SAMPLE_JOBS.fullstack.text);
    return [res.allMatched.length >= 15 && res.categories.technicalSkills.length > 0, `${res.allMatched.length} matched, ${res.allMissing.length} missing`];
});

runTest('TC07', 'Resume quality checklist detects all 4 standard sections', () => {
    const q = app.evaluateResumeQuality(app.SAMPLE_RESUME);
    return [q.contact.passed && q.education.passed && q.experience.passed && q.skills.passed && q.sectionsScore === 100, `sectionsScore=${q.sectionsScore}%`];
});

runTest('TC08', 'Impact audit detects action verbs & decimal/plus metrics', () => {
    const q = app.evaluateResumeQuality(app.SAMPLE_RESUME);
    return [q.actionVerbs.count >= 8 && q.metrics.count >= 5, `${q.actionVerbs.count} verbs, ${q.metrics.count} metrics`];
});

runTest('TC09', 'Score breakdown returns bounded score & pillar points', () => {
    const q = app.evaluateResumeQuality(app.SAMPLE_RESUME);
    const sb = app.calculateATSScoreBreakdown(18, 24, q);
    return [sb.total >= 5 && sb.total <= 98 && sb.keywordPts <= 50 && sb.skillsPts <= 25, `total=${sb.total}% (${sb.keywordPts}+${sb.skillsPts}+${sb.sectionPts}+${sb.impactPts})`];
});

runTest('TC10', '5-Axis Radar scores fall within 0..100 range', () => {
    const ev = app.evaluateResumeAgainstJob(app.SAMPLE_RESUME, app.SAMPLE_JOBS.fullstack.text);
    const vals = Object.values(ev.axisScores);
    return [vals.length === 5 && vals.every(v => v >= 0 && v <= 100), JSON.stringify(ev.axisScores)];
});

runTest('TC11', 'Empty job description returns zero score gracefully', () => {
    const ev = app.evaluateResumeAgainstJob(app.SAMPLE_RESUME, '');
    return [ev.score === 0 && ev.totalKeywords === 0, 'score=0, totalKeywords=0'];
});

runTest('TC12', 'Strong resume outscores minimal resume on same JD', () => {
    const strong = app.evaluateResumeAgainstJob(app.SAMPLE_RESUME, app.SAMPLE_JOBS.fullstack.text);
    const weak = app.evaluateResumeAgainstJob('John Doe\nHardworking student seeking job.', app.SAMPLE_JOBS.fullstack.text);
    return [strong.score > weak.score + 30, `strong=${strong.score}% vs weak=${weak.score}%`];
});

runTest('TC13', 'Company Matcher ranks all 11 IT & Tech companies', () => {
    const ranked = app.COMPANY_SAMPLE_KEYS.map(k => ({
        key: k,
        score: app.evaluateResumeAgainstJob(app.SAMPLE_RESUME, app.SAMPLE_JOBS[k].text).score
    })).sort((a, b) => b.score - a.score);
    return [ranked.length === 11 && ranked[0].score >= ranked[10].score, `Top: ${ranked[0].key} (${ranked[0].score}%)`];
});

runTest('TC14', 'STAR bullet builder generates tailored IT skill bullet', () => {
    const b = app.generateStarBullet('Kubernetes');
    return [b.includes('Kubernetes') && /\d+%/.test(b), `len=${b.length} chars`];
});

runTest('TC15', 'STAR bullet builder provides fallback for custom skill', () => {
    const b = app.generateStarBullet('Apache Kafka');
    return [b.includes('Apache Kafka') && b.length > 40, 'Fallback template valid'];
});

runTest('TC16', 'Recommendations engine flags missing keywords as high priority', () => {
    const ev = app.evaluateResumeAgainstJob(app.SAMPLE_RESUME, app.SAMPLE_JOBS.google.text);
    const recs = app.generatePersonalizedSuggestions(ev.score, ev.allMissing, ev.quality);
    return [recs.some(r => r.priority === 'high'), `${recs.length} suggestions generated`];
});

runTest('TC17', '3D Skill Galaxy builds Fibonacci sphere coordinates', () => {
    const ev = app.evaluateResumeAgainstJob(app.SAMPLE_RESUME, app.SAMPLE_JOBS.fullstack.text);
    app.buildGalaxyNodes(ev);
    const valid = app.GALAXY_STATE.nodes.every(n => Number.isFinite(n.x) && Number.isFinite(n.y) && Number.isFinite(n.z));
    return [app.GALAXY_STATE.nodes.length > 10 && valid, `${app.GALAXY_STATE.nodes.length} 3D nodes`];
});

runTest('TC18', 'escapeHtml prevents XSS tag injection in X-Ray view', () => {
    const out = app.escapeHtml('<script>alert("xss")</script>');
    return [!out.includes('<script>') && out.includes('&lt;script&gt;'), 'HTML entities escaped'];
});

runTest('TC19', 'formatFileSize formats Bytes, KB, and MB accurately', () => [
    app.formatFileSize(512) === '512 Bytes' && app.formatFileSize(2048) === '2 KB' && app.formatFileSize(2097152) === '2 MB',
    `${app.formatFileSize(512)}, ${app.formatFileSize(2048)}, ${app.formatFileSize(2097152)}`
]);

runTest('TC20', 'What-If Simulator increases score after inserting missing skill', () => {
    const base = app.evaluateResumeAgainstJob(app.SAMPLE_RESUME, app.SAMPLE_JOBS.google.text);
    const bullet = app.generateStarBullet('Kubernetes');
    const sim = app.evaluateResumeAgainstJob(`${app.SAMPLE_RESUME}\n- ${bullet}\n- C++, Go, gRPC, GCP, Data Structures, Algorithms, Distributed Systems`, app.SAMPLE_JOBS.google.text);
    return [sim.score > base.score, `${base.score}% -> ${sim.score}% (+${sim.score - base.score}%)`];
});

runTest('TC21', 'Non-alphanumeric symbol skill matching (.NET / C#)', () => {
    const res = app.extractKeywordsWithTaxonomy('Skills: C#, .NET Core, Azure', 'Looking for C# and .NET developer');
    const names = res.allMatched.map(i => i.name);
    return [names.includes('c#') && names.includes('.net'), `matched=${JSON.stringify(names)}`];
});

runTest('TC22', 'Interview prep generator produces unique gap, claim, and role questions', () => {
    const ev = app.evaluateResumeAgainstJob(app.SAMPLE_RESUME, app.SAMPLE_JOBS.fullstack.text);
    const prep = app.generateInterviewPrepKit(app.SAMPLE_RESUME, app.SAMPLE_JOBS.fullstack.text, ev, 'Senior Full Stack Software Engineer');
    const uniqueQs = new Set(prep.questions.map(q => q.question)).size;
    const uniqueWhys = new Set(prep.questions.map(q => q.whyAsked)).size;
    const uniqueTips = new Set(prep.questions.map(q => q.answerFramework)).size;
    return [
        prep.counts.gap > 0 && prep.counts.claim > 0 && prep.counts.role === 2
            && uniqueQs === prep.questions.length && uniqueWhys === prep.questions.length && uniqueTips === prep.questions.length,
        `total=${prep.counts.all} (unique Q=${uniqueQs}, Why=${uniqueWhys}, Tip=${uniqueTips})`
    ];
});

runTest('TC23', 'Company tailored resume generator upgrades HCLTech & Google resumes cleanly', () => {
    const hclEv = app.evaluateResumeAgainstJob(app.SAMPLE_RESUME, app.SAMPLE_JOBS.hcltech.text);
    const hclDraft = app.generateCompanyTailoredResume(app.SAMPLE_RESUME, app.SAMPLE_JOBS.hcltech.text, hclEv, app.SAMPLE_JOBS.hcltech.title);
    const googleEv = app.evaluateResumeAgainstJob(app.SAMPLE_RESUME, app.SAMPLE_JOBS.google.text);
    const googleDraft = app.generateCompanyTailoredResume(app.SAMPLE_RESUME, app.SAMPLE_JOBS.google.text, googleEv, app.SAMPLE_JOBS.google.title);
    return [
        hclDraft.afterScore > hclDraft.beforeScore
            && googleDraft.afterScore > googleDraft.beforeScore
            && hclDraft.plainText.includes('HCLTech')
            && googleDraft.plainText.includes('Google')
            && hclDraft.gapsToCover.length > 0,
        `HCLTech: ${hclDraft.beforeScore}%->${hclDraft.afterScore}%, Google: ${googleDraft.beforeScore}%->${googleDraft.afterScore}%`
    ];
});

const passed = results.filter(r => r.status === 'Pass').length;
const failed = results.length - passed;
console.log(JSON.stringify({ total: results.length, passed, failed, passRate: ((passed / results.length) * 100).toFixed(1) + '%', results }, null, 2));
