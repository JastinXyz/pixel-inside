// node lib/view.test.mjs: shapes and texture stay on the object, and outlines stay thin, at any zoom
import assert from'node:assert/strict'
import{View}from'./view.mjs'
for(const z of[.9,1.4,2.2]){const v=new View(270,480);v.look([200,300,z]);v.poly([[180,280],[220,280],[220,320],[180,320]],(x,y)=>x<200?1:2)
  const g=z*5*270/1080,at=(x,y)=>v.d[Math.floor((y-300)*g+240)*270+Math.floor((x-200)*g+135)]
  assert.equal(at(190,300),1);assert.equal(at(210,300),2);assert.equal(at(175,300),0)
  const[x,y]=v.unit(135,240);assert.ok(Math.abs(x-200)<1&&Math.abs(y-300)<1)
  v.px(230,300,3);assert.equal(at(230.5,300.5),3)}
console.log('view ok')
