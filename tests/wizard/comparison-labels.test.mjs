import test from 'node:test'
import assert from 'node:assert/strict'
import {translateText} from '../../src/app/zh-cn.js'
import {comparisonLabels,comparisonSheet} from '../../src/wizard/comparison.js'

test('all four fitting comparisons render localized or default labels without dropping a frame',async t=>{
  const drawn=[],captions=[]
  const ctx={fillRect(){},drawImage(...args){drawn.push(args)},fillText(text){captions.push(text)}}
  const previous=Object.getOwnPropertyDescriptors(globalThis)
  t.after(()=>{
    for(const name of ['document','createImageBitmap']){
      if(previous[name])Object.defineProperty(globalThis,name,previous[name])
      else delete globalThis[name]
    }
  })
  globalThis.document={createElement:()=>({getContext:()=>ctx,toBlob:cb=>cb(new Blob(['rendered'],{type:'image/png'}))})}
  globalThis.createImageBitmap=async()=>({width:320,height:400,close(){}})
  const frame=new Blob(['fixture'],{type:'image/png'})
  const frames={front:frame,side:frame}
  const labels=Object.fromEntries(Object.entries(comparisonLabels).map(([key,value])=>[key,translateText(value)??value]))
  for(const nodeId of ['body','head','hair','clothing']){
    for(const [localized,expected] of [[undefined,['FRONT','Approved view','Fitted result','LEFT PROFILE','Approved view','Fitted result']],
      [labels,['正面','已确认的参考图','拟合结果','左侧面','已确认的参考图','拟合结果']]]){
      captions.length=0
      drawn.length=0
      const file=await comparisonSheet({nodeId,reference:frames,result:frames,labels:localized})
      assert.equal(file.name,nodeId+'-review.png')
      assert.deepEqual(captions,expected)
      assert.equal(drawn.length,4)
    }
  }
})
