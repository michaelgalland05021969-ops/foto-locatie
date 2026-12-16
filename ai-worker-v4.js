const send=(type,text,percent)=>self.postMessage({type,text,percent});
function progress(stage){return p=>{if(p.status==='progress'){send('progress',stage+' – '+(p.file||'modelbestand')+' '+Math.round(p.progress||0)+'%',p.progress)}else if(p.status==='initiate'||p.status==='download'){send('progress',stage+' – '+(p.file||'modelbestand'))}}}
self.onmessage=async e=>{
let model,translator;
try{
send('progress','AI-bibliotheek laden…');
const {Florence2ForConditionalGeneration,AutoProcessor,AutoTokenizer,pipeline,env,RawImage}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
env.allowLocalModels=false;env.useBrowserCache=true;env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false;
const modelId='onnx-community/Florence-2-base-ft';
send('progress','Florence-2 voorbereiden…');
model=await Florence2ForConditionalGeneration.from_pretrained(modelId,{device:'wasm',dtype:'q8',progress_callback:progress('Florence-2 laden')});
const processor=await AutoProcessor.from_pretrained(modelId);
const tokenizer=await AutoTokenizer.from_pretrained(modelId);
const image=await RawImage.fromBlob(e.data.image);
const vision=await processor(image);
async function analyze(task,limit){
 const prompt=processor.construct_prompts(task);
 const tokens=tokenizer(prompt);
 const ids=await model.generate({...tokens,...vision,max_new_tokens:limit,num_beams:1,do_sample:false});
 const decoded=tokenizer.batch_decode(ids,{skip_special_tokens:false})[0];
 return processor.post_process_generation(decoded,task,image.size)[task];
}
send('progress','Stap 1 van 3: volledige foto in detail analyseren…');
const raw=await analyze('<MORE_DETAILED_CAPTION>',160);
const caption=typeof raw==='string'?raw.trim():'';
if(!caption)throw Error('Geen gedetailleerde beschrijving gevonden.');
send('english',caption);
let details=[];
try{
 send('progress','Stap 2 van 3: afzonderlijke beelddetails herkennen…');
 const regions=await analyze('<DENSE_REGION_CAPTION>',144);
 if(Array.isArray(regions?.labels)){
 const seen=new Set();
 details=regions.labels.map(x=>String(x).trim()).filter(x=>{const key=x.toLowerCase();if(!key||seen.has(key))return false;seen.add(key);return true}).slice(0,8);
 }
}catch(e){console.warn('Region analysis unavailable',e)}
const english=caption+(details.length?'\n\nAfzonderlijke details (Engels):\n• '+details.join('\n• '):'');
send('english',english);
await model.dispose();model=null;
send('progress','Stap 3 van 3: Nederlands vertaalmodel laden…');
translator=await pipeline('translation','Xenova/opus-mt-en-nl',{device:'wasm',dtype:'q8',progress_callback:progress('Vertaalmodel laden')});
async function translate(t){const r=await translator(t,{max_new_tokens:192});const v=String(r?.[0]?.translation_text||'').trim();if(!v)throw Error('Nederlandse vertaling niet beschikbaar.');return v}
const sentences=caption.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[caption];let chunks=[],chunk='';
for(const sentence of sentences){if(chunk.length+sentence.length>300&&chunk){chunks.push(chunk.trim());chunk=''}chunk+=' '+sentence.trim()}if(chunk.trim())chunks.push(chunk.trim());
let translated=[];
for(const part of chunks){send('progress','Stap 3 van 3: fotobeschrijving vertalen…');translated.push(await translate(part))}
let text=translated.join(' ').trim();text=text.charAt(0).toUpperCase()+text.slice(1);if(!/[.!?]$/.test(text))text+='.';
if(details.length){
 let nlDetails=[];
 for(let i=0;i<details.length;i++){send('progress','Stap 3 van 3: detail '+(i+1)+' van '+details.length+' vertalen…');try{nlDetails.push(await translate(details[i]))}catch{nlDetails.push(details[i]+' (Engels)')}}
 text+='\n\nAfzonderlijke herkende details:\n• '+nlDetails.join('\n• ');
}
await translator.dispose();translator=null;send('done',text);
}catch(e){send('error','AI-analyse niet volledig gelukt: '+String(e?.message||e).slice(0,200))}
finally{if(model)try{await model.dispose()}catch{}if(translator)try{await translator.dispose()}catch{}}
};