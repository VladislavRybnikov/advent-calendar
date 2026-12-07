/** Recognize a closed uppercase handwritten D: one counter, straight stem, curved bowl. */
export type MarkerBounds = { x: number; y: number; width: number; height: number };
export type MarkerAnchor = { x: number; y: number; width: number; height: number };
export type MarkerResult = { detected: boolean; score: number; bounds?: MarkerBounds };
export function detectHandwrittenD(rgba: ArrayLike<number>, width: number, height: number): MarkerResult {
  const empty = { detected: false, score: 0 };
  if (width < 32 || height < 32 || rgba.length < width * height * 4) return empty;
  const length = width * height, grey = new Uint8Array(length), histogram = new Uint32Array(256);
  let sum = 0;
  for (let i = 0; i < length; i++) {
    const value = Math.round(rgba[i * 4] * .299 + rgba[i * 4 + 1] * .587 + rgba[i * 4 + 2] * .114);
    grey[i] = value; histogram[value]++; sum += value;
  }
  // Otsu threshold accommodates dark ink on both white and coloured wrapping paper.
  let weight = 0, backgroundSum = 0, bestVariance = 0, threshold = 0;
  for (let t = 0; t < 255; t++) {
    weight += histogram[t]; backgroundSum += t * histogram[t];
    const foreground = length - weight;
    if (!weight || !foreground) continue;
    const delta = backgroundSum / weight - (sum - backgroundSum) / foreground;
    const variance = weight * foreground * delta * delta;
    if (variance > bestVariance) { bestVariance = variance; threshold = t; }
  }
  if (!bestVariance) return empty;
  const binary = new Uint8Array(length);
  let dark = 0, lightSum = 0, darkSum = 0;
  for (let i = 0; i < length; i++) {
    if (grey[i] <= threshold) { binary[i] = 1; dark++; darkSum += grey[i]; }
    else lightSum += grey[i];
  }
  if (!dark || dark > length * .65 || lightSum / (length - dark) - darkSum / dark < 24) return empty;
  // Close small pen-stroke gaps; a large opening should still not match a D.
  const expanded = new Uint8Array(length), closed = new Uint8Array(length);
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    const p = y * width + x;
    expanded[p] = binary[p] | binary[p-1] | binary[p+1] | binary[p-width] | binary[p+width] | binary[p-width-1] | binary[p-width+1] | binary[p+width-1] | binary[p+width+1];
  }
  for (let y = 2; y < height - 2; y++) for (let x = 2; x < width - 2; x++) {
    const p = y * width + x;
    closed[p] = expanded[p] & expanded[p-1] & expanded[p+1] & expanded[p-width] & expanded[p+width] & expanded[p-width-1] & expanded[p-width+1] & expanded[p+width-1] & expanded[p+width+1];
  }
  const visited = new Uint8Array(length), queue = new Int32Array(length);
  let best = 0;
  let bounds: MarkerBounds | undefined;
  for (let origin = 0; origin < length; origin++) {
    if (!closed[origin] || visited[origin]) continue;
    let head = 0, tail = 1, minX = width, maxX = 0, minY = height, maxY = 0;
    queue[0] = origin; visited[origin] = 1;
    while (head < tail) {
      const p = queue[head++], x = p % width, y = Math.floor(p / width);
      minX = Math.min(minX,x); maxX = Math.max(maxX,x); minY = Math.min(minY,y); maxY = Math.max(maxY,y);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy, n = ny * width + nx;
        if (nx >= 0 && nx < width && ny >= 0 && ny < height && !visited[n] && closed[n]) { visited[n] = 1; queue[tail++] = n; }
      }
    }
    const bw = maxX-minX+1, bh = maxY-minY+1;
    if (bh < Math.max(16,height*.055) || bw < Math.max(7,width*.025) || bw/bh < .25 || bw/bh > 1.55 || tail/(bw*bh) > .65 || minX < 3 || minY < 3 || maxX > width-4 || maxY > height-4) continue;
    // Isolate this component so nearby letters/background marks cannot create its counter.
    const component = new Uint8Array(bw*bh);
    for (let i=0;i<tail;i++) { const p=queue[i]; component[(Math.floor(p/width)-minY)*bw+p%width-minX]=1; }
    const seen = new Uint8Array(bw*bh), holes: { area:number; minY:number; maxY:number }[] = [];
    for (let o=0;o<component.length;o++) {
      if (component[o] || seen[o]) continue;
      let h=0,t=1,touchesEdge=false,hy0=bh,hy1=0;
      queue[0]=o; seen[o]=1;
      while(h<t) {
        const p=queue[h++],x=p%bw,y=Math.floor(p/bw);
        touchesEdge ||= x===0 || y===0 || x===bw-1 || y===bh-1;
        hy0=Math.min(hy0,y); hy1=Math.max(hy1,y);
        for (const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]) {
          const nx=x+dx,ny=y+dy,n=ny*bw+nx;
          if(nx>=0&&nx<bw&&ny>=0&&ny<bh&&!seen[n]&&!component[n]) {seen[n]=1;queue[t++]=n;}
        }
      }
      if(!touchesEdge&&t>bw*bh*.035) holes.push({area:t,minY:hy0,maxY:hy1});
    }
    if(holes.length>1) continue;
    const hole=holes[0];
    if(hole && (hole.area/(bw*bh)<.08 || (hole.maxY-hole.minY)/bh<.3 || Math.abs((hole.maxY+hole.minY)/2/bh-.5)>.23)) continue;
    const left:number[]=[],right:number[]=[],rows:number[]=[];
    for(let y=Math.ceil(bh*.1);y<=Math.floor(bh*.9);y++) {
      let l=-1,r=-1;
      for(let x=0;x<bw;x++) if(component[y*bw+x]) {if(l<0)l=x;r=x;}
      if(l>=0){left.push(l);right.push(r);rows.push(y);}
    }
    if(rows.length<bh*.55) continue;
    // Slanted stems are fine: measure curvature after fitting a straight line.
    function residual(xs:number[]) {
      const count=rows.length,ym=rows.reduce((a,b)=>a+b,0)/count,xm=xs.reduce((a,b)=>a+b,0)/count;
      let covariance=0,variance=0;
      for(let i=0;i<count;i++){covariance+=(rows[i]-ym)*(xs[i]-xm);variance+=(rows[i]-ym)**2;}
      const slope=covariance/variance;
      return Math.sqrt(xs.reduce((total,x,i)=>total+(x-xm-slope*(rows[i]-ym))**2,0)/count)/bw;
    }
    const stemCurve=residual(left),bowlCurve=residual(right);
    if(stemCurve>.12 || bowlCurve<.025 || stemCurve>.95*bowlCurve) continue;
    const score=Math.min(1,(1-stemCurve/.18)*.65+Math.min(bowlCurve/.12,1)*.35);
    if(score>best) { best=score; bounds={x:minX,y:minY,width:bw,height:bh}; }
  }
  return {detected:best>=.45,score:best,bounds};
}

/** Map the actual guide rectangle to the source camera, including object-fit: cover cropping. */
export function cameraCrop(sourceWidth:number,sourceHeight:number,video:{left:number;top:number;width:number;height:number},guide:{left:number;top:number;width:number;height:number}) {
  const scale=Math.max(video.width/sourceWidth,video.height/sourceHeight);
  return {
    x:(guide.left-video.left+(sourceWidth*scale-video.width)/2)/scale,
    y:(guide.top-video.top+(sourceHeight*scale-video.height)/2)/scale,
    width:guide.width/scale,height:guide.height/scale,
  };
}

/** Convert detected pixels into an anchor normalized to the visible camera. */
export function markerAnchor(bounds:MarkerBounds,draw:MarkerBounds,region:MarkerBounds,viewport:MarkerBounds):MarkerAnchor {
  return {
    x:(region.x+(bounds.x+bounds.width/2-draw.x)/draw.width*region.width-viewport.x)/viewport.width,
    y:(region.y+(bounds.y+bounds.height/2-draw.y)/draw.height*region.height-viewport.y)/viewport.height,
    width:bounds.width/draw.width*region.width/viewport.width,
    height:bounds.height/draw.height*region.height/viewport.height,
  };
}
