import fs from 'fs';
import path from 'path';
import { KNOWLEDGE_CORPUS } from '../server/engines/knowledgeCorpus';

const root = process.cwd();
const androidAssetsDir = path.join(root, 'android-companion', 'app', 'src', 'main', 'assets');
const distDir = path.join(root, 'dist');
const wwwDir = path.join(androidAssetsDir, 'www');

fs.mkdirSync(androidAssetsDir, { recursive: true });

// 1. Export full 114-topic bilingual knowledge corpus for embedded Kotlin AI engine
const corpusOut = path.join(androidAssetsDir, 'imran_corpus.json');
fs.writeFileSync(corpusOut, JSON.stringify(KNOWLEDGE_CORPUS), 'utf8');
console.log(`Exported ${KNOWLEDGE_CORPUS.length} topics -> ${corpusOut}`);

// 2. Copy compiled React frontend (dist/) -> android-companion/app/src/main/assets/www/
if (fs.existsSync(distDir)) {
  fs.rmSync(wwwDir, { recursive: true, force: true });
  fs.cpSync(distDir, wwwDir, { recursive: true });
  const fileCount = fs.readdirSync(wwwDir, { recursive: true }).length;
  console.log(`Copied dist/ (${fileCount} entries) -> ${wwwDir}`);
} else {
  console.warn('dist/ not found — run "npm run build" before exporting full www assets.');
}
