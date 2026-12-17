// Half-tile navigation; edges sampled against the same collision rules as walking.
function routeTo(start,target) {
 const step=.5, N=SIZE*2, id=(x,y)=>y*N+x, pos=i=>({x:(i%N)*step,y:Math.floor(i/N)*step});
 const clear=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/.1));for(let j=1;j<=n;j++)if(blocked(a.x+(b.x-a.x)*j/n,a.y+(b.y-a.y)*j/n))return false;return true;};
 const tx=Math.max(1,Math.min(SIZE-2,target.x)),ty=Math.max(1,Math.min(SIZE-2,target.y));
 const h=i=>{const p=pos(i);return Math.hypot(p.x-tx,p.y-ty);};
 const g=new Float64Array(N*N).fill(Infinity), parent=new Int32Array(N*N).fill(-1), closed=new Uint8Array(N*N), heap=[];
 function push(i,f){let k=heap.length;heap.push({i,f});while(k){let p=(k-1)>>1;if(heap[p].f<=f)break;heap[k]=heap[p];k=p;}heap[k]={i,f};}
 function pop(){const top=heap[0],last=heap.pop();if(heap.length){let k=0;while(k*2+1<heap.length){let c=k*2+1;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=last.f)break;heap[k]=heap[c];k=c;}heap[k]=last;}return top.i;}
 for(let y=Math.floor(start.y*2)-1;y<=Math.ceil(start.y*2)+1;y++)for(let x=Math.floor(start.x*2)-1;x<=Math.ceil(start.x*2)+1;x++){if(x<0||y<0||x>=N||y>=N)continue;let i=id(x,y),p=pos(i);if(!blocked(p.x,p.y)&&clear(start,p)){g[i]=Math.hypot(p.x-start.x,p.y-start.y);push(i,g[i]+h(i));}}
 let best=-1;while(heap.length){let i=pop();if(closed[i])continue;closed[i]=1;if(best<0||h(i)<h(best))best=i;let a=pos(i);if(h(i)<.36&&!blocked(tx,ty)&&clear(a,{x:tx,y:ty}))break;
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;let x=i%N+dx,y=Math.floor(i/N)+dy;if(x<0||y<0||x>=N||y>=N)continue;let j=id(x,y),b=pos(j),v=g[i]+Math.hypot(dx,dy)*step;if(closed[j]||v>=g[j]||!clear(a,b))continue;if(dx&&dy&&(blocked(a.x+dx*step,a.y)||blocked(a.x,a.y+dy*step)))continue;g[j]=v;parent[j]=i;push(j,v+h(j));}}
 if(best<0)return [];let path=[];for(let i=best;i>=0;i=parent[i])path.push(pos(i));path.reverse();if(h(best)<.36&&!blocked(tx,ty)&&clear(pos(best),{x:tx,y:ty}))path.push({x:tx,y:ty});return path;
}
