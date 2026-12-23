import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(path.join(root, file), "utf8");

function flattenKeys(value, prefix = "") {
  return Object.entries(value).flatMap(([key, child]) => {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    return child && typeof child === "object" && !Array.isArray(child)
      ? flattenKeys(child, fullKey)
      : [fullKey];
  }).sort();
}

function filesUnder(directory) {
  return readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const relative = path.join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(relative) : [relative];
  });
}

test("Firestore rules validate known schemas and preserve ownership", () => {
  const rules = read("firestore.rules");

  assert.match(rules, /keys\(\)\.hasOnly\(/);
  assert.match(rules, /keys\(\)\.hasAll\(/);
  assert.match(rules, /title is string/);
  assert.match(rules, /content is string/);
  assert.match(rules, /title\.size\(\)\s*<=\s*200/);
  assert.match(rules, /content\.size\(\)\s*<=\s*10000/);
  assert.match(rules, /content\.size\(\)\s*<=\s*5000/);
  assert.match(rules, /data\.userId\.size\(\)\s*<=\s*128/);
  assert.match(rules, /get\('authorId', ''\)\s*==\s*resource\.data\.get\('authorId', ''\)/);
  assert.match(rules, /get\('userId', ''\)\s*==\s*resource\.data\.get\('userId', ''\)/);
  assert.match(rules, /validReply/);
  assert.match(rules, /validLike/);
  assert.match(rules, /isReplyLikeCountUpdate/);
  assert.doesNotMatch(rules, /allow\s+write\s*:\s*if\s+true/);
  assert.match(rules, /request\.auth\s*!=\s*null/);
});

test("Capacitor navigation is limited to the verified app origin", () => {
  const config = read("capacitor.config.ts");

  assert.doesNotMatch(config, /\*\.vercel\.app/);
  assert.match(config, /allowNavigation:\s*\[\s*['"]mindwell-navy\.vercel\.app['"]\s*\]/);
  assert.match(config, /cleartext:\s*false/);
  assert.match(config, /allowMixedContent:\s*false/);
  assert.match(config, /webContentsDebuggingEnabled:\s*false/);
  const androidManifest = read("android/app/src/main/AndroidManifest.xml");
  assert.match(androidManifest, /android:allowBackup="false"/);
  assert.match(androidManifest, /android:usesCleartextTraffic="false"/);
});

test("English and Bangla translation key paths stay in parity", () => {
  const en = JSON.parse(read("messages/en.json"));
  const bn = JSON.parse(read("messages/bn.json"));

  assert.deepEqual(flattenKeys(bn), flattenKeys(en));
});

test("manifest and service-worker precache paths resolve to local assets", () => {
  const manifest = JSON.parse(read("public/manifest.json"));
  for (const icon of manifest.icons ?? []) {
    assert.ok(icon.src.startsWith("/"), `Manifest icon must be local: ${icon.src}`);
    assert.ok(path.isAbsolute(path.join(root, "public", icon.src.slice(1))));
    assert.doesNotThrow(() => readFileSync(path.join(root, "public", icon.src.slice(1))));
  }

  const serviceWorker = read("public/sw.js");
  const precache = serviceWorker.match(/const STATIC_ASSETS\s*=\s*\[([\s\S]*?)\]/)?.[1];
  assert.ok(precache, "Service worker must declare its precache list");
  const assets = [...precache.matchAll(/["']([^"']+)["']/g)].map((match) => match[1]);
  assert.ok(assets.length > 0);
  for (const asset of assets) {
    assert.ok(asset.startsWith("/"), `Precache entry must be same-origin: ${asset}`);
    if (asset !== "/") {
      assert.doesNotThrow(() => readFileSync(path.join(root, "public", asset.slice(1))));
    }
  }

  assert.match(serviceWorker, /request\.method\s*!==\s*["']GET["']/);
  assert.match(serviceWorker, /response\.type\s*!==\s*["']opaque["']/);
  assert.match(serviceWorker, /caches\.match\(["']\/["']\)/);
  assert.match(serviceWorker, /status:\s*503/);
  assert.ok(serviceWorker.includes("url.pathname.startsWith('/__/auth/')"));
  assert.match(serviceWorker, /cacheNames\s*\.filter\(\(cacheName\)\s*=>\s*cacheName\.startsWith\(CACHE_PREFIX\)\)/);
  assert.match(serviceWorker, /mindwell-static-v\d+/);
  assert.match(serviceWorker, /mindwell-dynamic-v\d+/);
});

test("deployment and Next.js configs include compatible security headers", () => {
  const deployment = JSON.parse(read("vercel.json"));
  const globalHeaders = deployment.headers.find((rule) => rule.source === "/(.*)")?.headers ?? [];
  const deploymentKeys = new Set(globalHeaders.map(({ key }) => key.toLowerCase()));
  for (const header of [
    "content-security-policy",
    "strict-transport-security",
    "x-content-type-options",
    "x-frame-options",
    "referrer-policy",
    "permissions-policy",
  ]) {
    assert.ok(deploymentKeys.has(header), `Missing Vercel security header: ${header}`);
  }

  const nextConfig = read("next.config.mjs");
  for (const header of [
    "Content-Security-Policy",
    "Strict-Transport-Security",
    "X-Content-Type-Options",
    "X-Frame-Options",
    "Referrer-Policy",
    "Permissions-Policy",
  ]) {
    assert.ok(nextConfig.includes(header), `Missing Next.js security header: ${header}`);
  }
  assert.match(nextConfig, /www\.googletagmanager\.com/);
  assert.match(nextConfig, /google-analytics\.com/);
  assert.match(nextConfig, /accounts\.google\.com/);
  assert.match(nextConfig, /identitytoolkit\.googleapis\.com/);
  assert.match(nextConfig, /frame-ancestors 'self'/);
  assert.match(nextConfig, /X-Frame-Options', value: 'SAMEORIGIN'/);
  const csp = globalHeaders.find(({ key }) => key.toLowerCase() === "content-security-policy")?.value ?? "";
  assert.match(csp, /frame-ancestors 'self'/);
  assert.match(globalHeaders.find(({ key }) => key.toLowerCase() === "x-frame-options")?.value ?? "", /^SAMEORIGIN$/);
});

test("API handlers reject malformed request data and avoid user-controlled email headers", () => {
  const contactRoute = read("src/app/api/contact/route.ts");
  const sessionRoute = read("src/app/api/request-session/route.ts");

  for (const [file, source] of [["contact", contactRoute], ["session", sessionRoute]]) {
    assert.match(source, /isRecord\(body\)/, `${file} route must reject non-object JSON`);
    assert.match(source, /isBoundedString\(/, `${file} route must bound user text`);
    assert.match(source, /isEmailAddress\(/, `${file} route must validate email addresses`);
    assert.match(source, /request\.text\(\)/, `${file} route must enforce a body size cap without Content-Length`);
    assert.match(source, /TextEncoder\(\).*64 \* 1024/, `${file} route must cap actual request bytes`);
  }
  assert.doesNotMatch(sessionRoute, /subject:\s*`[^`]*\$\{fullName/);
  assert.match(sessionRoute, /const subject\s*=\s*["'][^"']+["']/);
});

test("crisis contact data matches the verified Bangladesh source", () => {
  const hotlineSource = read("src/data/verified-crisis-hotlines.ts");
  const resources = JSON.parse(read("src/data/crisis-resources.json"));
  const kaanPeteRoi = resources.find((resource) => resource.name === "Kaan Pete Roi");

  assert.match(hotlineSource, /phone: "09612-119911"/);
  assert.match(hotlineSource, /hours: "Daily 3:00 PM–3:00 AM \(no holidays\)"/);
  assert.doesNotMatch(hotlineSource, /01779-554391/);
  assert.equal(kaanPeteRoi.phone, "09612-119911");
  assert.equal(kaanPeteRoi.available, "Daily 3:00 PM–3:00 AM (no holidays)");
  assert.equal(kaanPeteRoi.website, "https://kaanpeteroi.org/helpline-service");

  const staleArticles = filesUnder("content/blog/posts").filter((file) =>
    /01779-554391|09678\s*676\s*777/.test(read(file)),
  );
  assert.deepEqual(staleArticles, []);
  assert.match(read("README.md"), /Kaan Pete Roi: 09612-119911/);
  assert.doesNotMatch(read("README.md"), /01779-554391|09678\s*676\s*777/);
});

test("PHQ-9 and GAD-7 datasets use the expected 0–3 sum scales", () => {
  const assessments = JSON.parse(read("src/data/assessments.json"));

  for (const [slug, questionCount] of [["phq-9", 9], ["gad-7", 7]]) {
    const assessment = assessments.find((item) => item.slug === slug);
    assert.ok(assessment, `Missing assessment data: ${slug}`);
    const questions = JSON.parse(assessment.questions);
    const guide = JSON.parse(assessment.scoringGuide);

    assert.equal(questions.length, questionCount);
    assert.equal(guide.maxScore, questionCount * 3);
    for (const question of questions) {
      assert.deepEqual(question.options.map((option) => option.value), [0, 1, 2, 3]);
    }
  }
});

test("assessment disclaimers and mobile layout safeguards remain visible", () => {
  const assessmentModal = read("src/components/AssessmentModal.tsx");
  const disclaimer = read("src/components/safety/AssessmentDisclaimer.tsx");
  const tabsModal = read("src/components/DisordersModal.tsx");
  const gamesModal = read("src/components/GamesModal.tsx");
  const disordersLanding = read("src/app/disorders/page.tsx");
  const disorderCluster = read("src/app/disorders/cluster/[clusterId]/page.tsx");
  const blogCard = read("src/components/blog/BlogCard.tsx");
  const meditationModal = read("src/components/MeditationModal.tsx");
  const focusTracker = read("src/components/games/FocusTracker.tsx");

  assert.ok((assessmentModal.match(/<AssessmentDisclaimer\s*\/>/g) ?? []).length >= 3);
  assert.match(disclaimer, /শিক্ষামূলক উদ্দেশ্যে/);
  assert.match(tabsModal, /Tabs defaultValue="symptoms" className="w-full min-w-0"/);
  assert.match(tabsModal, /TabsList className="flex flex-wrap[^\"]*h-auto/);
  for (const [file, source] of [
    ["assessment card buttons", assessmentModal],
    ["disorder card buttons", tabsModal],
    ["game card buttons", gamesModal],
  ]) {
    assert.match(source, /className="[^"]*whitespace-normal/, `${file} must wrap text`);
  }
  for (const [file, source] of [
    ["disorder grid", disordersLanding],
    ["disorder cluster grid", disorderCluster],
    ["blog grid card", blogCard],
    ["meditation grid cards", meditationModal],
  ]) {
    assert.match(source, /min-w-0/, `${file} must allow grid children to shrink`);
  }
  assert.match(focusTracker, /onTouchStart=\{handleCanvasTouchStart\}/);
  assert.match(focusTracker, /onTouchMove=\{handleCanvasTouchMove\}/);
  assert.match(focusTracker, /onTouchEnd=\{handleCanvasTouchEnd\}/);
  assert.match(focusTracker, /getBoundingClientRect\(\)/);

  const violations = [];
  for (const file of filesUnder("src").filter((entry) => entry.endsWith(".tsx"))) {
    const source = read(file);
    for (const [, attributes] of source.matchAll(/<DialogContent\b([^>]*)>/g)) {
      for (const requiredClass of ["break-words", "whitespace-normal", "overflow-x-hidden"]) {
        if (!attributes.includes(requiredClass)) violations.push(`${file}: ${requiredClass}`);
      }
    }
  }
  assert.deepEqual(violations, []);

  for (const file of [
    "src/components/games/CosmicMemoryPortal.tsx",
    "src/components/games/ZenGarden3D.tsx",
    "src/components/games/LogicRivers3D.tsx",
  ]) {
    const source = read(file);
    assert.match(source, /new ResizeObserver\(/, `${file} must observe its viewport`);
    assert.match(source, /camera\.updateProjectionMatrix\(\)/, `${file} must update its camera`);
    assert.match(source, /renderer\.setSize\(/, `${file} must resize its renderer`);
    assert.doesNotMatch(source, /<line\b/i, `${file} must use THREE.Line, not JSX line`);
  }
});

test("no common hardcoded secret patterns appear in src or scripts", () => {
  const secretPatterns = [
    /\bAIza[0-9A-Za-z_-]{30,}\b/,
    /\bsk_(?:live|test)_[A-Za-z0-9]{16,}\b/,
    /\bre_[A-Za-z0-9_-]{20,}\b/,
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /password\s*[:=]\s*(["'])[^"'\r\n]{8,}\1/i,
  ];
  const offenders = [];

  for (const file of [...filesUnder("src"), ...filesUnder("scripts")]) {
    const source = read(file);
    for (const pattern of secretPatterns) {
      if (pattern.test(source)) offenders.push(file);
    }
  }

  assert.deepEqual([...new Set(offenders)], []);
});

test("assessment scoring clamps invalid values and preserves PHQ-9 safety escalation", async () => {
  const { calculateAssessmentScore, getScoreFromAnswerToken, shouldShowCrisisSupport } =
    await import("../src/lib/assessment-scoring.mjs");

  assert.equal(getScoreFromAnswerToken("1:0:3"), 3);
  assert.equal(getScoreFromAnswerToken(""), 0);
  assert.equal(getScoreFromAnswerToken("1:0:NaN"), 0);
  assert.equal(getScoreFromAnswerToken("1:0:-2"), 0);
  assert.equal(calculateAssessmentScore(["1:0:3", "2:0:3"], 27), 6);
  assert.equal(calculateAssessmentScore([], 27), 0);
  assert.equal(calculateAssessmentScore(["1:0:27", "2:0:27"], 27), 27);
  assert.equal(calculateAssessmentScore(["1:0:3"], Number.NaN), 0);
  assert.equal(shouldShowCrisisSupport("phq-9", { 9: "9:0:0" }, "Mild"), false);
  assert.equal(shouldShowCrisisSupport("phq-9", { 9: "9:0:1" }, "Mild"), true);
  assert.equal(shouldShowCrisisSupport("gad-7", { 9: "9:0:1" }, "Mild"), false);
  assert.equal(shouldShowCrisisSupport("gad-7", {}, "Severe"), true);
});

test("API validation helpers reject malformed records and injection-shaped email values", async () => {
  const { isBoundedString, isEmailAddress, isRecord } = await import("../src/lib/api-validation.mjs");

  assert.equal(isRecord({ message: "hello" }), true);
  assert.equal(isRecord(null), false);
  assert.equal(isRecord([]), false);
  assert.equal(isBoundedString("hello", 5), true);
  assert.equal(isBoundedString("hello!", 5), false);
  assert.equal(isBoundedString(42, 100), false);
  assert.equal(isEmailAddress("person@example.org"), true);
  assert.equal(isEmailAddress("person@example.org\r\nBcc: victim@example.org"), false);
});