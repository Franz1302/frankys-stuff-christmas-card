/* Provide module metadata to the synchronous VM-only DOM test harnesses.
 * Browser integration tests execute the actual ES modules without rewriting. */
const vm=require('node:vm');

function runModuleInContext(source,context,filename){
 const moduleURL='https://ha.test/local/community/frankys-stuff-christmas-card/'+filename;
 const baseURL=new URL(moduleURL);
 context.window.location??={origin:baseURL.origin};
 context.URL=Object.assign(class extends URL{},context.URL);
 return vm.runInNewContext(source.replaceAll('import.meta.url',JSON.stringify(moduleURL)),context,{filename});
}
module.exports={runModuleInContext};
