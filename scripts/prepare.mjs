import {build} from 'esbuild';
import {cp,mkdir} from 'node:fs/promises';
await mkdir('public/game',{recursive:true});
await build({entryPoints:['src/engine/game.js'],outfile:'public/game/game.js',bundle:true,minify:true,format:'iife',target:'es2020'});
await cp('node_modules/monaco-editor/min/vs','public/monaco/vs',{recursive:true,force:true});
