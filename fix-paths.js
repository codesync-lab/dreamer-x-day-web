const fs = require('fs');
const path = require('path');

// Directory where next build exports to
const outDir = 'out';

// Function to process files (HTML and JS)
function processFiles(directory) {
  const files = fs.readdirSync(directory);
  
  files.forEach(file => {
    const filePath = path.join(directory, file);
    const stats = fs.statSync(filePath);
    
    if (stats.isDirectory()) {
      // Recursively process subdirectories
      processFiles(filePath);
    } else if (file.endsWith('.html') || file.endsWith('.js')) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Replace absolute paths with relative paths
      if (file.endsWith('.html')) {
        // Convert /_next/ to ./_next/
        content = content.replace(/\/_next\//g, './_next/');
        
        // Convert links that start with / but aren't protocol-based
        content = content.replace(/href="\//g, 'href="./');
        content = content.replace(/src="\//g, 'src="./');
        
        // Fix asset paths
        content = content.replace(/\/assets\//g, './assets/');
        
        // Fix logo path issue - replace ../assets with ./assets
        content = content.replace(/"\.\.\/(assets\/.*?)"/g, '"./\$1"');
        content = content.replace(/'\.\.\/(assets\/.*?)'/g, "'./\$1'");
        
        console.log(`Processed HTML: ${filePath}`);
      } else if (file.endsWith('.js')) {
        // Fix path references in JavaScript files
        content = content.replace(/"(\/_next\/)/g, '"./_next/');
        content = content.replace(/"(\/assets\/)/g, '"./assets/');
        content = content.replace(/path:"\/"/g, 'path:"./"');
        
        // Fix other common patterns in JS files
        content = content.replace(/"\/"/g, '"./"');
        
        // Fix logo path issue - replace ../assets with ./assets
        content = content.replace(/"\.\.\/(assets\/.*?)"/g, '"./\$1"');
        content = content.replace(/'\.\.\/(assets\/.*?)'/g, "'./\$1'");
        
        console.log(`Processed JS: ${filePath}`);
      }
      
      // Save the modified file
      fs.writeFileSync(filePath, content);
    }
  });
}

// Main execution
console.log('Starting to fix paths in all files...');
processFiles(outDir);
console.log('Path fixing completed!'); 