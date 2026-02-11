const fs = require('fs');
const path = require('path');

function walk(dir) {
    if (!fs.existsSync(dir)) return;
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        if (stat.isDirectory()) {
            walk(filePath);
        } else if (filePath.endsWith('.js') || filePath.endsWith('.jsx')) {
            let content = fs.readFileSync(filePath, 'utf8');
            let changed = false;

            // Replace @shared/schema with @/lib/validation
            if (content.includes('@shared/schema')) {
                content = content.replace(/@shared\/schema/g, '@/lib/validation');
                changed = true;
            }

            // Replace @shared/routes with @/lib/api
            if (content.includes('@shared/routes')) {
                content = content.replace(/@shared\/routes/g, '@/lib/api');
                changed = true;
            }

            if (changed) {
                fs.writeFileSync(filePath, content);
                console.log(`Updated imports in ${filePath}`);
            }
        }
    }
}

walk('./src');
