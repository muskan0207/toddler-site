import fs from 'fs';
import path from 'path';
import { parse } from '@babel/parser';

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      results = results.concat(walk(file));
    } else if (file.endsWith('.jsx')) { 
      results.push(file);
    }
  });
  return results;
}

const files = walk('./src');
files.forEach(f => {
  try {
    const code = fs.readFileSync(f, 'utf-8');
    parse(code, { sourceType: 'module', plugins: ['jsx'] });
  } catch (e) {
    console.error('Error in ' + f + ':', e.message);
  }
});
console.log("Done checking all JSX files!");
