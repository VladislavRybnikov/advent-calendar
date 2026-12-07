export type BoxFace={x:number;y:number;width:number;height:number;score:number;corners?:{x:number;y:number}[]};
type Point={x:number;y:number};
function cross(a:Point,b:Point,c:Point){return (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);}
function hull(points:Point[]){
  points.sort((a,b)=>a.x-b.x||a.y-b.y);
  const lower:Point[]=[],upper:Point[]=[];
  for(const p of points){while(lower.length>=2&&cross(lower[lower.length-2],lower[lower.length-1],p)<=0)lower.pop();lower.push(p);}
  for(let i=points.length-1;i>=0;i--){const p=points[i];while(upper.length>=2&&cross(upper[upper.length-2],upper[upper.length-1],p)<=0)upper.pop();upper.push(p);}
  lower.pop();upper.pop();return lower.concat(upper);
}
function area(p:Point[]){return Math.abs(p.reduce((a,v,i)=>a+v.x*p[(i+1)%p.length].y-v.y*p[(i+1)%p.length].x,0))/2;}
/** Fast edge/quad proposal, not semantic object recognition. The user can select any missed surface. */
export function detectBoxFace(rgba:ArrayLike<number>,width:number,height:number):BoxFace|null{
  const size=width*height;if(width<32||height<32||rgba.length<size*4)return null;
  const grey=new Uint8Array(size),edge=new Uint8Array(size),joined=new Uint8Array(size);
  for(let i=0;i<size;i++)grey[i]=(rgba[i*4]*.299+rgba[i*4+1]*.587+rgba[i*4+2]*.114);
  let sum=0;const strength=new Uint16Array(size);
  for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
    const p=y*width+x,gx=-grey[p-width-1]+grey[p-width+1]-2*grey[p-1]+2*grey[p+1]-grey[p+width-1]+grey[p+width+1],gy=-grey[p-width-1]-2*grey[p-width]-grey[p-width+1]+grey[p+width-1]+2*grey[p+width]+grey[p+width+1];
    strength[p]=Math.abs(gx)+Math.abs(gy);sum+=strength[p];
  }
  const threshold=Math.max(65,sum/size*2.2);
  for(let i=0;i<size;i++)edge[i]=strength[i]>threshold?1:0;
  for(let y=2;y<height-2;y++)for(let x=2;x<width-2;x++){
    const p=y*width+x;joined[p]=edge[p]|edge[p-1]|edge[p+1]|edge[p-width]|edge[p+width]|edge[p-width-1]|edge[p-width+1]|edge[p+width-1]|edge[p+width+1];
  }
  const seen=new Uint8Array(size),queue=new Int32Array(size);let best:BoxFace|null=null;
  for(let origin=0;origin<size;origin++){
    if(!joined[origin]||seen[origin])continue;
    let head=0,tail=1;queue[0]=origin;seen[origin]=1;
    const points:Point[]=[];
    while(head<tail){const p=queue[head++],x=p%width,y=Math.floor(p/width);if(head%2===0)points.push({x,y});
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy,n=ny*width+nx;if(nx>=0&&nx<width&&ny>=0&&ny<height&&!seen[n]&&joined[n]){seen[n]=1;queue[tail++]=n;}}
    }
    if(points.length<40)continue;
    const outline=hull(points),hullArea=area(outline);if(hullArea<size*.055||hullArea>size*.88)continue;
    const quad=[...outline];
    while(quad.length>4){let least=Infinity,index=0;for(let i=0;i<quad.length;i++){const weight=Math.abs(cross(quad[(i+quad.length-1)%quad.length],quad[i],quad[(i+1)%quad.length]));if(weight<least){least=weight;index=i;}}quad.splice(index,1);}
    if(quad.length!==4||area(quad)/hullArea<.84)continue;
    let supported=0;
    for(let i=0;i<4;i++){const a=quad[i],b=quad[(i+1)%4];let hits=0;for(let j=2;j<19;j++){const x=Math.round(a.x+(b.x-a.x)*j/20),y=Math.round(a.y+(b.y-a.y)*j/20);let hit=false;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const nx=x+dx,ny=y+dy;if(nx>=0&&nx<width&&ny>=0&&ny<height&&edge[ny*width+nx])hit=true;}if(hit)hits++;}if(hits>=11)supported++;}
    if(supported<3)continue;
    const minX=Math.min(...quad.map(p=>p.x)),minY=Math.min(...quad.map(p=>p.y)),maxX=Math.max(...quad.map(p=>p.x)),maxY=Math.max(...quad.map(p=>p.y));
    const w=maxX-minX,h=maxY-minY;if(w/h<.3||w/h>3)continue;
    const central=1-Math.hypot((minX+w/2-width/2)/width,(minY+h/2-height/2)/height);
    const score=hullArea/size*.6+central*.25+supported*.0375;
    if(!best||score>best.score)best={x:minX/width,y:minY/height,width:w/width,height:h/height,score,corners:quad.map(p=>({x:p.x/width,y:p.y/height}))};
  }
  return best;
}

export function cameraCrop(sourceWidth:number,sourceHeight:number,video:{left:number;top:number;width:number;height:number},guide:{left:number;top:number;width:number;height:number}) {
  const scale=Math.max(video.width/sourceWidth,video.height/sourceHeight);
  return {
    x:(guide.left-video.left+(sourceWidth*scale-video.width)/2)/scale,
    y:(guide.top-video.top+(sourceHeight*scale-video.height)/2)/scale,
    width:guide.width/scale,height:guide.height/scale,
  };
}
