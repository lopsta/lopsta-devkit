import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig(({command}) => ({plugins:[react(),{
  name:'development-refresh-csp',
  transformIndexHtml:html => command === 'serve'
    ? html.replace("script-src 'self'", "script-src 'self' 'unsafe-inline'")
    : html,
}],base:'./',server:{watch:{ignored:['**/artifacts/**','**/out/**']}}}));
