const fs = require('fs');
const vm = require('vm');
const path = require('path');
const root = __dirname;
const ids = ['home','quiz','results','quizTitle','counter','bar','progress','previous','next','dimension','question','answers','resultBody','menList','womenList'];
const elements = Object.fromEntries(ids.map(id => [id, {
  id, textContent:'', innerHTML:'', disabled:false, value:'', style:{}, attrs:{},
  classList:{add(){},remove(){},contains(){return false}},
  setAttribute(k,v){this.attrs[k]=v}, remove(){}
}]));
const document = {getElementById(id){return elements[id] ||= {id,innerHTML:'',textContent:'',style:{},classList:{add(){},remove(){}},setAttribute(){}}}, createElement(){return {setAttribute(){},style:{},select(){},remove(){}}}, body:{appendChild(){}}};
const context = {document, window:{scrollTo(){}}, console, alert(msg){throw new Error(msg)}, navigator:{}, Math, Object, Array, String, Number, JSON};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(root,'app.js'),'utf8'),context);
const cases = [
  {mode:'male', answers:Array.from({length:24},(_,i)=>i%2===0?0:1), keys:['caballero','samurai']},
  {mode:'female', answers:Array.from({length:24},(_,i)=>i%2===0?0:1), keys:['hada','sirena']}
];
for (const test of cases) {
  vm.runInContext(`mode=${JSON.stringify(test.mode)}; answers=${JSON.stringify(test.answers)}; analyze()`,context);
  const html=elements.resultBody.innerHTML;
  for(const key of test.keys){
    if(!html.includes(`assets/runes/${key}.png`)) throw new Error(`${test.mode}: no se incluyó la runa ${key}`);
    if(!html.includes('rune-name')) throw new Error(`${test.mode}: falta el nombre de la runa`);
    if(!html.includes(`assets/arcanas/${key}.webp`)) throw new Error(`${test.mode}: no se incluyó la imagen del arcano ${key}`);
    if(!html.includes(`assets/arcanas-sombra/${key}.webp`)) throw new Error(`${test.mode}: no se incluyó la imagen del arcano de sombra ${key}`);
    if(!fs.existsSync(path.join(root,'assets/runes',`${key}.svg`))) throw new Error(`Falta archivo SVG ${key}`);
  }
  if(!html.includes('Arquetipo dominante')||!html.includes('Segundo arquetipo')) throw new Error(`${test.mode}: faltan secciones de arquetipos`);
  if(!html.includes('Correspondencia con el tarot')||!html.includes('Arcano de sombra:')) throw new Error(`${test.mode}: faltan correspondencias de tarot en el resultado`);
}
const svgFiles=fs.readdirSync(path.join(root,'assets/runes')).filter(x=>x.endsWith('.png'));
if(svgFiles.length!==8) throw new Error(`Se esperaban 8 PNG de runas, hay ${svgFiles.length}`);
const arcanaFiles=fs.readdirSync(path.join(root,'assets/arcanas')).filter(x=>x.endsWith('.webp'));
if(arcanaFiles.length!==8) throw new Error(`Se esperaban 8 imágenes de arcanos, hay ${arcanaFiles.length}`);
const source=fs.readFileSync(path.join(root,'app.js'),'utf8');
const runeLabels=['Raidho','Tiwaz','Ehwaz','Fehu','Berkano','Laguz','Perthro','Isa'];
for(const label of runeLabels) if(!source.includes(`name:\"${label}\"`)) throw new Error(`Falta nombre de runa: ${label}`);
const mappings=['IV · El Emperador','XV · El Diablo','VIII · La Fuerza','IX · El Ermitaño','0 · El Loco','XVI · La Torre','VII · El Carro','I · El Mago','XVII · La Estrella','XVIII · La Luna','III · La Emperatriz','VI · Los Enamorados','II · La Sacerdotisa','V · El Sumo Sacerdote','XIX · El Sol','XIII · La Muerte'];
for(const arcana of mappings) if(!source.includes(arcana)) throw new Error(`Falta correspondencia: ${arcana}`);
console.log('OK: resultados masculino y femenino incluyen runas con nombre y carácter, imágenes de los 8 arcanos representativos y correspondencias luminosas/sombra.');
