import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const kbPath = path.join(root, 'public', 'data', 'knowledge-base.json');
const spatialPath = path.join(root, 'public', 'data', 'spatial-layout.json');
const registryPath = path.join(root, 'SOURCE_REGISTRY.json');

const kb = JSON.parse(fs.readFileSync(kbPath, 'utf-8'));
const spatial = JSON.parse(fs.readFileSync(spatialPath, 'utf-8'));
const registry = JSON.parse(fs.readFileSync(registryPath, 'utf-8'));

const errors = [];

const topicIds = new Set(kb.topics.map((t) => t.id));
const landmarkIds = new Set(spatial.landmarks.map((l) => l.id));

if (!Array.isArray(kb.emergencyResources) || kb.emergencyResources.length < 3) {
  errors.push('emergencyResources must contain at least 3 unrestricted safety/support entries.');
}

for (const topic of kb.topics) {
  if (!topic.source?.file || !topic.source?.year) {
    errors.push(`Topic ${topic.id} is missing source citation (file/year).`);
  }
  if (!landmarkIds.has(topic.landmarkId)) {
    errors.push(`Topic ${topic.id} references unknown landmarkId: ${topic.landmarkId}`);
  }
}

for (const lm of spatial.landmarks) {
  if (!Array.isArray(lm.topicIds) || lm.topicIds.length === 0) {
    errors.push(`Landmark ${lm.id} must link to at least one topicId.`);
  }
  for (const tid of lm.topicIds) {
    if (!topicIds.has(tid)) {
      errors.push(`Landmark ${lm.id} references unknown topicId: ${tid}`);
    }
  }
}

for (const quest of kb.quests) {
  for (const lid of quest.targetLandmarkIds) {
    if (!landmarkIds.has(lid)) {
      errors.push(`Quest ${quest.id} references unknown targetLandmarkId: ${lid}`);
    }
  }
}

if (!spatial.world?.bridge?.isVirtual) {
  errors.push('Cross-island bridge must be explicitly marked isVirtual: true.');
}

if (!registry.sources || registry.sources.length < 3) {
  errors.push('SOURCE_REGISTRY.json must contain verified official sources.');
}

if (errors.length > 0) {
  console.error('❌ Content validation failed:');
  for (const err of errors) console.error('  -', err);
  process.exit(1);
}

console.log(`✅ Content validation passed!`);
console.log(`   - Topics: ${kb.topics.length}`);
console.log(`   - Landmarks: ${spatial.landmarks.length} (Bo-Ai: ${spatial.landmarks.filter(l => l.campus === 'boai').length}, Tian-Mu: ${spatial.landmarks.filter(l => l.campus === 'tianmu').length})`);
console.log(`   - Quests: ${kb.quests.length}`);
console.log(`   - Emergency resources: ${kb.emergencyResources.length}`);
