// The colour chosen in the menu, on the body of the car. '' is the paint the model came with.
function savedPaint(T,car,id){
 let value=''
 try{value=localStorage.getItem('neon.paint.'+id)||''}catch{}
 if(!/^#[0-9a-f]{6}$/i.test(value))return
 car.traverse(({material})=>{
  if(!material?.userData.bodyPaint)return
  material.color.set(value)
  if(material.map){material.map=null;material.needsUpdate=true}
 })
}
