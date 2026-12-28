// A local pass-and-play match owns one course. Only round scores cross the turn boundary.
export function matchStats(first,second){
  const count=second.length;
  const total=results=>results.reduce((sum,g)=>sum+g.points,0);
  const a=total(first.slice(0,count)), b=total(second);
  return {a,b,margin:b-a,winner:a===b?0:a>b?1:2};
}

export function resultTitle(results){
  if(results.every(g=>g.grade==="perfect"))return "올 퍼펙트!";
  if(results.every(g=>g.grade!=="miss"))return "전부 돌파!";
  const count=results.filter(g=>g.grade!=="miss").length;
  return count===0?"한 번 더 도전!":count+"개 돌파!";
}

export function recordScore(storage,key,points,now=new Date()){
  const date=[now.getFullYear(),now.getMonth()+1,now.getDate()].join("-");
  const id="pose-break.best."+key;
  try{
    const entry=JSON.parse(storage.getItem(id)||"null");
    const previous=entry?.date===date&&Number.isInteger(entry.points)?entry.points:null;
    if(previous===null||points>previous){
      storage.setItem(id,JSON.stringify({date,points}));
      return {best:points,updated:previous!==null};
    }
    return {best:previous,updated:false};
  }catch{return null;}
}
