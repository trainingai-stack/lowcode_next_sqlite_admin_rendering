import fs from 'fs';
let content = fs.readFileSync('src/components/SSRComponents/SSRComponentRenderer.tsx', 'utf8');

// 显示包含 'Divider' 或 'Datavider' 的行
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('Divider') || line.includes('Datavider')) {
    console.log(`行 ${idx + 1}: ${line.trim()}`);
    // 显示字符编码
    const chars = line.trim().split('').map(c => `${c}(${c.charCodeAt(0)})`).join(' ');
    console.log(`   字符: ${chars}`);
  }
});
