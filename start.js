import {createService} from './service.js'
import {commit} from './storage.js'
import {docs} from './manifest.js'
const action=createService({docs,async readDoc(file){
 const response=await fetch('./docs/'+encodeURIComponent(file))
 if(!response.ok)throw Error('Document unavailable')
 return response.text()
}})
window.sakuraDemo=async input=>{
 const result=await action(input)
 if(!['data','doc','search'].includes(input.op))commit()
 return result
}
await import('./app.js')
