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
        } else if (filePath.endsWith('.js')) {
            // Check if file contains JSX
            const content = fs.readFileSync(filePath, 'utf8');
            // Check for JSX-like syntax or React import
            if (content.includes('React.createElement') || content.match(/<[A-Za-z0-9]+/) || content.includes('jsx(') || content.includes('jsxs(')) {
                // Since we used jsx: preserve, we look for JSX tags directly
                if (content.match(/<[A-Z][a-zA-Z0-9]* /) || content.match(/<[a-z][a-z0-9]* /) || content.match(/<>/)) {
                    const newPath = filePath.replace('.js', '.jsx');
                    fs.renameSync(filePath, newPath);
                    console.log(`Renamed ${filePath} to ${newPath}`);
                }
            }
        }
    }
}

walk('./src');
