const fs = require('fs');
const path = require('path');
const CleanCSS = require('clean-css');
const { minify } = require('terser');

// Ensure output directories exist
const distDir = path.join(__dirname, 'dist');
const cssDistDir = path.join(distDir, 'css');
const jsDistDir = path.join(distDir, 'js');

if (!fs.existsSync(distDir)) fs.mkdirSync(distDir);
if (!fs.existsSync(cssDistDir)) fs.mkdirSync(cssDistDir);
if (!fs.existsSync(jsDistDir)) fs.mkdirSync(jsDistDir);

// Bundles configuration
const pages = [
  {
    name: 'index.html',
    stylesheets: ['css/main.css', 'css/blog.css'],
    cssOutName: 'index.min.css'
  },
  {
    name: 'composer.html',
    stylesheets: ['css/main.css', 'css/composer.css'],
    cssOutName: 'composer.min.css'
  },
  {
    name: 'dashboard.html',
    stylesheets: ['css/main.css', 'css/dashboard.css'],
    cssOutName: 'dashboard.min.css'
  },
  {
    name: 'subscribe.html',
    stylesheets: ['css/main.css'],
    cssOutName: 'subscribe.min.css'
  }
];

async function build() {
  console.log('🚀 Starting CHRONICLE Publishing Platform Build Pipeline...');
  
  // 1. Process JS Files
  const uniqueScripts = ['js/main.js', 'js/blog.js', 'js/composer.js', 'js/dashboard.js', 'js/subscribe.js'];
  for (const srcScript of uniqueScripts) {
    const scriptPath = path.join(__dirname, srcScript);
    if (fs.existsSync(scriptPath)) {
      const code = fs.readFileSync(scriptPath, 'utf8');
      const minified = await minify(code, {
        mangle: true,
        compress: {
          drop_console: false,
          dead_code: true
        }
      });
      const destScript = srcScript.replace('.js', '.min.js');
      const destPath = path.join(distDir, destScript);
      
      // Ensure subdirectories exist inside dist
      const destDirName = path.dirname(destPath);
      if (!fs.existsSync(destDirName)) {
        fs.mkdirSync(destDirName, { recursive: true });
      }

      fs.writeFileSync(destPath, minified.code, 'utf8');
      console.log(`✓ Minified JS: ${srcScript} -> dist/${destScript}`);
    }
  }

  // 2. Process and bundle CSS files for each page
  const cleanCss = new CleanCSS({ level: 2 });
  for (const page of pages) {
    let combinedCSS = '';
    for (const cssFile of page.stylesheets) {
      const cssPath = path.join(__dirname, cssFile);
      if (fs.existsSync(cssPath)) {
        combinedCSS += fs.readFileSync(cssPath, 'utf8') + '\n';
      }
    }
    const minifiedCSS = cleanCss.minify(combinedCSS);
    if (minifiedCSS.errors.length) {
      console.error(`Error minifying CSS for ${page.name}:`, minifiedCSS.errors);
    }
    const destCSSPath = path.join(cssDistDir, page.cssOutName);
    fs.writeFileSync(destCSSPath, minifiedCSS.styles, 'utf8');
    console.log(`✓ Bundled & Minified CSS for ${page.name} -> dist/css/${page.cssOutName}`);
  }

  // 3. Process HTML files
  for (const page of pages) {
    const htmlPath = path.join(__dirname, page.name);
    if (fs.existsSync(htmlPath)) {
      let htmlContent = fs.readFileSync(htmlPath, 'utf8');

      // Replace stylesheet blocks
      const cssRegex = /<link\s+rel="stylesheet"\s+href="css\/main\.css">\s*<link\s+rel="stylesheet"\s+href="css\/[a-zA-Z0-9_-]+\.css">/gi;
      const replacementLink = `<link rel="stylesheet" href="css/${page.cssOutName}">`;
      
      if (htmlContent.match(cssRegex)) {
        htmlContent = htmlContent.replace(cssRegex, replacementLink);
      } else {
        htmlContent = htmlContent.replace(/<link\s+rel="stylesheet"\s+href="css\/main\.css">/gi, replacementLink);
      }

      // Remove any leftover direct CSS links
      htmlContent = htmlContent.replace(/<link\s+rel="stylesheet"\s+href="css\/(blog|composer|dashboard)\.css">/gi, '');

      // Replace JS scripts references to point to min.js versions
      htmlContent = htmlContent.replace(/js\/main\.js/gi, 'js/main.min.js');
      htmlContent = htmlContent.replace(/js\/blog\.js/gi, 'js/blog.min.js');
      htmlContent = htmlContent.replace(/js\/composer\.js/gi, 'js/composer.min.js');
      htmlContent = htmlContent.replace(/js\/dashboard\.js/gi, 'js/dashboard.min.js');
      htmlContent = htmlContent.replace(/js\/subscribe\.js/gi, 'js/subscribe.min.js');

      // Strip unnecessary comments
      htmlContent = htmlContent.replace(/<!--(?![\s\S]*?\[if)[\s\S]*?-->/g, '');
      
      // Clean multiple consecutive blank lines
      htmlContent = htmlContent.replace(/\n\s*\n+/g, '\n');

      const destHtmlPath = path.join(distDir, page.name);
      fs.writeFileSync(destHtmlPath, htmlContent, 'utf8');
      console.log(`✓ Processed & Optimized HTML: ${page.name} -> dist/${page.name}`);
    }
  }

  console.log('🎉 CHRONICLE Publishing Platform Build Completed Successfully!');
}

build().catch(err => {
  console.error('❌ Build failed:', err);
  process.exit(1);
});
