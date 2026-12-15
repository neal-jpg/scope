import { build } from 'vite';
import react from '@vitejs/plugin-react';
import ts from 'typescript';
import { fileURLToPath } from 'node:url';
import { copyFile, writeFile, readFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';

const root = fileURLToPath(new URL('../../', import.meta.url));
const source = join(root,'src');
const demo = join(root,'website/demo-src');
const output = join(root,'website/demo');
const nativeComponents = new Set(['Intelligence','AppleIntegrations','GmailIntegrations','SlackConnections','AudioSettings']);

// Missing the native entry's final styles previously broke navigation. Refuse
// to publish a demo that silently skips a newly added shared style layer.
const nativeEntry = await readFile(join(source, 'main.tsx'), 'utf8');
const demoEntry = await readFile(join(demo, 'app-entry.ts'), 'utf8');
const nativeStyles = [...nativeEntry.matchAll(/import\s+['"]\.\/([^'"]+\.css)['"]/g)].map(match => match[1]);
const demoStyles = [...demoEntry.matchAll(/import\s+['"]\.\.\/\.\.\/src\/([^'"]+\.css)['"]/g)].map(match => match[1]);
if (JSON.stringify(nativeStyles) !== JSON.stringify(demoStyles)) throw new Error('Native entry styles changed; synchronize demo-src/app-entry.ts before publishing.');

function replaceFunctionBody(code, name, body) {
  const ast = ts.createSourceFile('component.tsx',code,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  const declaration = ast.statements.find(statement => ts.isFunctionDeclaration(statement) && statement.name?.text === name);
  if (!declaration?.body) throw new Error(`Demo boundary missing: ${name}`);
  return code.slice(0,declaration.body.getStart(ast)) + `{${body}}` + code.slice(declaration.body.end);
}

await build({
  configFile:false,
  root:demo,
  base:'./',
  publicDir:false,
  plugins:[{
    name:'scope-demo-boundaries',
    enforce:'pre',
    resolveId(id, importer) {
      if (importer?.startsWith(source) && id.startsWith('.') && nativeComponents.has(id.split('/').at(-1).replace(/\.tsx?$/,''))) return join(demo,'native-features.tsx');
    },
    transform(code,id) {
      if (!id.startsWith(source+'/') || !/\.tsx?$/.test(id)) return;
      let updated = code.replace(/\b(?:window\.)?localStorage\b/g,'window.__scopeDemoStorage');
      if (id === join(source,'Appearance.tsx')) updated = updated.replaceAll('src="/scope-','src="./scope-');
      if (id === join(source,'App.tsx')) {
        const anchor = 'const setTheme = (value: ThemeChoice) => setThemeChoice(value);';
        if (!updated.includes(anchor)) throw new Error('App theme bridge changed; review demo build.');
        updated = updated.replace(anchor, anchor+`\n  useEffect(() => { const update = (event: Event) => setThemeChoice((event as CustomEvent).detail); window.addEventListener('scope-site-theme-change',update); return () => window.removeEventListener('scope-site-theme-change',update); }, []);`);
        updated = updated.replace('<div className="avatar">NB</div>','<div className="avatar">JD</div>');
        updated = updated.replace('<div className="avatar">{t("NB")}</div>','<div className="avatar">JD</div>');
      }
      if (id === join(source,'Operations.tsx')) updated = replaceFunctionBody(updated,'GlobalMeetingRecorder','return <button type="button" className="button secondary" disabled title="Live recording is available in Scope for Mac.">Mac-only recording</button>;');
      return {code:updated,map:null};
    },
  },react()],
  build:{outDir:output,emptyOutDir:true,sourcemap:false,chunkSizeWarningLimit:1500},
});
for (const name of ['scope-white.png','scope-blue.png']) await copyFile(join(root,'public',name),join(output,name));
await copyFile(join(source, 'DesignTokens.css'), join(root, 'website/assets/scope-tokens.css'));
const executable = join(root,'src-tauri/target/release/bundle/macos/Scope.app/Contents/MacOS/scope');
await writeFile(join(output,'build.json'),JSON.stringify({builtAt:new Date().toISOString(),source:'Scope React browser interface',nativeExecutableSha256:createHash('sha256').update(await readFile(executable)).digest('hex'),nativeBuiltAt:(await stat(executable)).mtime.toISOString(),storage:'isolated local browser storage',nativeFeatures:false},null,2)+'\n');
console.log(`Built live demo: ${resolve(output)}`);
