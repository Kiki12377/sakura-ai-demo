// Only the current tab owns these simulated records. No server writes.
const key='sakura.demo.1'
let records=JSON.parse(sessionStorage.getItem(key)||'{}')
export const all=kind=>Object.values(records[kind]||{})
export const get=(kind,id)=>records[kind]?.[id]??null
export function put(kind,value){
 const table=records[kind]??={}
 table[value.id]=value
 return value
}
export function clear(){records={}}
export function commit(){
 for(const [kind,n] of [['runs',20],['logs',300]]){
  for(const row of all(kind).slice(0,-n))delete records[kind][row.id]
 }
 sessionStorage.setItem(key,JSON.stringify(records))
}
export function sandbox(fn){
 const prev=records
 records={...prev,kb:{...prev.kb},tickets:{...prev.tickets},refunds:{SL1049:prev.refunds.SL1049}}
 try{return fn()}finally{records=prev}
}
