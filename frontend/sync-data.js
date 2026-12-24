const fs = require('fs');
const path = require('path');

const source = path.join(__dirname, '../backend/data');
const target = path.join(__dirname, 'public/data');
fs.mkdirSync(target, { recursive: true });
for (const file of ['general_info.json', 'experience.json', 'skills.json', 'projects.json']) {
  fs.copyFileSync(path.join(source, file), path.join(target, file));
}
