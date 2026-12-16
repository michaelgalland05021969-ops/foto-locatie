let lib;
const send=(type,text,percent)=>self.postMessage({type,text,percent});
function progress(stage){return p=>{if(p.status==='progress'){send('progress',stage+' – '+(p.file||'modelbestand')+' '+Math.round(p.progress||0)+'%',p.progress)}else if(p.status==='initiate'||p.status==='download'){send('progress',stage+' – '+(p.file||'modelbestand'))}}}
self.onmessage=async e=>{let captioner,translator;
try{
send('progress','AI-bibliotheek laden…');
lib=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
const {pipeline,env,RawImage}=lib;env.allowLocalModels=false;env.useBrowserCache=true;env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false;
send('progress','AI-beeldmodel laden…');
captioner=await pipeline('image-to-text','Xenova/vit-gpt2-image-captioning',{device:'wasm',dtype:'q8',progress_callback:progress('Beeldmodel laden')});
send('progress','AI bekijkt de foto…');
const image=await RawImage.fromBlob(e.data.image);
const result=await captioner(image,{max_new_tokens:32,num_beams:1});
const english=String(result?.[0]?.generated_text||'').trim();
if(!english)throw Error('Geen beschrijving gevonden.');
send('english',english);
await captioner.dispose();captioner=null;
send('progress','Nederlands vertaalmodel laden…');
translator=await pipeline('translation','Xenova/opus-mt-en-nl',{device:'wasm',dtype:'q8',progress_callback:progress('Vertaalmodel laden')});
send('progress','Beschrijving wordt vertaald…');
const translated=await translator(english,{max_new_tokens:64});
let text=String(translated?.[0]?.translation_text||'').trim();
if(!text)throw Error('Nederlandse vertaling niet beschikbaar.');
text=text.charAt(0).toUpperCase()+text.slice(1);if(!/[.!?]$/.test(text))text+='.';
await translator.dispose();translator=null;send('done',text);
}catch(e){send('error','AI-analyse niet volledig gelukt: '+String(e?.message||e).slice(0,200))}
finally{if(captioner)try{await captioner.dispose()}catch{}if(translator)try{await translator.dispose()}catch{}}
};