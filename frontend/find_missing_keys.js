const fs = require('fs');
const path = require('path');

const configContent = fs.readFileSync('d:/SIH ROUND 2/frontend/src/i18n/config.ts', 'utf8');
const srcDir = 'd:/SIH ROUND 2/frontend/src';

const getAllFiles = function(dirPath, arrayOfFiles) {
  files = fs.readdirSync(dirPath);

  arrayOfFiles = arrayOfFiles || [];

  files.forEach(function(file) {
    if (fs.statSync(dirPath + "/" + file).isDirectory()) {
      arrayOfFiles = getAllFiles(dirPath + "/" + file, arrayOfFiles);
    } else {
      if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        arrayOfFiles.push(path.join(dirPath, "/", file));
      }
    }
  });

  return arrayOfFiles;
};

const allFiles = getAllFiles(srcDir);
const foundKeys = new Set();
const regex = /t\(['"]([^'"]+)['"]\)/g;

allFiles.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  let match;
  while ((match = regex.exec(content)) !== null) {
    foundKeys.add(match[1]);
  }
});

const missingKeys = [];
foundKeys.forEach(key => {
  // Simple check: does the key exist with quotes in config.ts?
  if (!configContent.includes(`"${key}":`) && !configContent.includes(`'${key}':`)) {
    // Dynamic keys or keys starting with variables might slip through, but we can filter
    if (!key.includes('$')) {
      missingKeys.push(key);
    }
  }
});

console.log("Missing Keys:");
missingKeys.forEach(k => console.log(k));
