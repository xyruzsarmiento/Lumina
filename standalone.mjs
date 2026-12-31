import {build} from 'vite'
import {writeFile} from 'node:fs/promises'
const {output}=await build({build:{write:false,assetsInlineLimit:2000000}})
const css=output.find(o=>o.fileName.endsWith('.css')).source
const js=output.find(o=>o.type==='chunk').code
const html=output.find(o=>o.fileName==='index.html').source
await writeFile('Lumina.html',html.replace(/<script type="module".*?<\/script>/,'').replace(/<link rel="stylesheet".*?>/,()=>'<style>'+css+'</style>').replace('</body>',()=>'<script type="module">'+js+'</script></body>'))

