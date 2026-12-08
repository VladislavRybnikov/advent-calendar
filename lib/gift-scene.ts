import * as THREE from "three";
import type { GiftType, GiftEffect } from "./gifts";

/** All effects live in this 3D group, which is parented to the AR tracker's target pose. */
export function createGiftMagic(type: GiftType, effect?: GiftEffect) {
  const group = new THREE.Group();
  let rollingCylinder: { body: THREE.Group; shadow: THREE.Mesh; radius: number } | undefined;
  let travelFlight: { plane: THREE.Group; route: THREE.CatmullRomCurve3 } | undefined;
  const animated: { mesh: THREE.Object3D; origin: THREE.Vector3; phase: number; kind: "float" | "twinkle" | "rotate" }[] = [];
  const gold = new THREE.MeshStandardMaterial({ color: "#f1d89d", metalness: .6, roughness: .3 });
  const leaf = new THREE.MeshStandardMaterial({ color: "#96ab78", side: THREE.DoubleSide, roughness: .8 });
  const dot = new THREE.MeshBasicMaterial({ color: "#fff0ce", transparent: true, opacity: .8 });
  const reduced = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function animate(mesh: THREE.Object3D, phase: number, kind: "float" | "twinkle" | "rotate") { animated.push({mesh,origin:mesh.position.clone(),phase,kind}); }
  function flower(x:number,y:number,height:number,color:string,size:number) {
    const bloom=new THREE.Group(); bloom.position.set(x,y,0);
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.008,.01,height,7),leaf);
    stem.rotation.x=Math.PI/2; stem.position.z=height/2; bloom.add(stem);
    const head=new THREE.Group(); head.position.z=height;
    const petals=new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide,roughness:.65});
    for(let i=0;i<7;i++) {
      const angle=i*Math.PI*2/7;
      const petal=new THREE.Mesh(new THREE.SphereGeometry(size,10,7),petals);
      petal.scale.set(.7,1.3,.28); petal.rotation.z=angle-Math.PI/2;
      petal.position.set(Math.cos(angle)*size*.9,Math.sin(angle)*size*.9,.008);
      head.add(petal);
    }
    const centre=new THREE.Mesh(new THREE.SphereGeometry(size*.55,12,8),gold); centre.scale.z=.5; centre.position.z=.02; head.add(centre);
    for(let i=0;i<2;i++) {
      const blade=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),leaf);
      blade.scale.set(1,.35,.15); blade.position.set(i ? -.035 : .035,0,height*(.35+i*.2)); blade.rotation.y=i ? -.7 : .7; bloom.add(blade);
    }
    bloom.add(head);group.add(bloom);animate(head,x*5,"float");
  }
  if(effect==="brush-strokes") {
    group.name="diana-brush-strokes";
    // Opaque, broad paint sweeps remain readable against real wrapping paper.
    const colors=["#f0b5c5","#f7d8b7","#e8a9c5"];
    for(let i=0;i<3;i++){
      const points=Array.from({length:45},(_,j)=>{const u=j/44,a=(u-.5)*Math.PI*1.35+i*.4;return new THREE.Vector3(Math.sin(a)*(.34-i*.045),Math.cos(a)*(.23+i*.02)-.15+i*.095,.025+i*.035+Math.sin(u*Math.PI)*.07);});
      const path=new THREE.CatmullRomCurve3(points);
      const ribbon=new THREE.Mesh(new THREE.TubeGeometry(path,44,.023+i*.004,8,false),new THREE.MeshStandardMaterial({color:colors[i],roughness:.5,metalness:.18,emissive:colors[i],emissiveIntensity:.3}));
      ribbon.name="powder-stroke";group.add(ribbon);
      const tip=new THREE.Mesh(new THREE.SphereGeometry(.037,12,8),gold);tip.position.copy(points[points.length-1]);group.add(tip);animate(tip,i,"twinkle");
      for(let j=0;j<20;j++){
        const u=j/19,point=path.getPoint(u);
        const fleck=new THREE.Mesh(new THREE.OctahedronGeometry(.008+(j%3)*.002),new THREE.MeshBasicMaterial({color:j%3?colors[i]:"#fff2d6"}));
        fleck.position.copy(point).add(new THREE.Vector3(Math.sin(j*2.4+i)*.075,Math.cos(j*2.1)*.06,.02+(j%5)*.02));group.add(fleck);animate(fleck,j*.6+i,"float");
      }
    }
    // A footprint on the actual plane makes the attachment point unambiguous.
    const footprint=new THREE.Mesh(new THREE.RingGeometry(.39,.397,72),new THREE.MeshBasicMaterial({color:"#eed0a4",transparent:true,opacity:.7,side:THREE.DoubleSide}));footprint.position.z=.006;footprint.name="surface-footprint";group.add(footprint);
  } else if(effect==="travel-beauty") {
    group.name="diana-travel-beauty";
    // Unlit, opaque ivory/champagne stays bright on the real black bag.
    const champagne=new THREE.MeshBasicMaterial({color:"#ffe3a5"});
    const ivory=new THREE.MeshBasicMaterial({color:"#fff4e5",side:THREE.DoubleSide});
    const blush=new THREE.MeshBasicMaterial({color:"#f4afc7"});
    const route=new THREE.CatmullRomCurve3([
      new THREE.Vector3(-.4,.15,.2),new THREE.Vector3(-.21,.29,.26),
      new THREE.Vector3(.08,.31,.29),new THREE.Vector3(.4,.13,.22),
    ]);
    const trail=new THREE.Mesh(new THREE.TubeGeometry(route,64,.009,6,false),champagne);
    trail.name="flight-route";group.add(trail);
    // A rectangular hand mirror and a lipstick cannot read as a ringed planet.
    const mirror=new THREE.Group();mirror.name="beauty-mirror";mirror.position.set(-.13,-.04,.075);
    const face=new THREE.Mesh(new THREE.BoxGeometry(.17,.22,.012),ivory);mirror.add(face);
    const frame=new THREE.Shape();frame.moveTo(-.1,-.125);frame.lineTo(.1,-.125);frame.lineTo(.1,.125);frame.lineTo(-.1,.125);frame.closePath();
    const inset=new THREE.Path();inset.moveTo(-.085,-.11);inset.lineTo(-.085,.11);inset.lineTo(.085,.11);inset.lineTo(.085,-.11);inset.closePath();frame.holes.push(inset);
    const rim=new THREE.Mesh(new THREE.ShapeGeometry(frame),champagne);rim.position.z=.009;mirror.add(rim);
    const handle=new THREE.Mesh(new THREE.BoxGeometry(.035,.12,.02),champagne);handle.position.set(0,-.18,0);mirror.add(handle);
    const shine=new THREE.Mesh(new THREE.BoxGeometry(.012,.14,.003),blush);shine.rotation.z=-.55;shine.position.set(.015,.005,.009);mirror.add(shine);
    const shineSmall=new THREE.Mesh(new THREE.BoxGeometry(.008,.075,.003),blush);shineSmall.rotation.z=-.55;shineSmall.position.set(-.032,-.005,.009);mirror.add(shineSmall);group.add(mirror);
    const lipstick=new THREE.Group();lipstick.name="travel-lipstick";lipstick.position.set(.14,-.12,.08);lipstick.rotation.z=-.18;
    const caseMesh=new THREE.Mesh(new THREE.BoxGeometry(.09,.15,.055),champagne);caseMesh.position.y=-.035;lipstick.add(caseMesh);
    const collar=new THREE.Mesh(new THREE.BoxGeometry(.077,.045,.06),ivory);collar.position.y=.06;lipstick.add(collar);
    const lipShape=new THREE.Shape();lipShape.moveTo(-.029,.075);lipShape.lineTo(.029,.075);lipShape.lineTo(.029,.165);lipShape.lineTo(-.029,.135);lipShape.closePath();
    const color=new THREE.Mesh(new THREE.ExtrudeGeometry(lipShape,{depth:.045,bevelEnabled:false}),blush);color.position.z=-.02;lipstick.add(color);group.add(lipstick);
    const silhouette=new THREE.Shape();
    silhouette.moveTo(0,.12);silhouette.lineTo(.018,.035);silhouette.lineTo(.105,-.025);silhouette.lineTo(.105,-.046);silhouette.lineTo(.018,-.015);silhouette.lineTo(.014,-.071);silhouette.lineTo(.045,-.092);silhouette.lineTo(.045,-.108);silhouette.lineTo(0,-.092);silhouette.lineTo(-.045,-.108);silhouette.lineTo(-.045,-.092);silhouette.lineTo(-.014,-.071);silhouette.lineTo(-.018,-.015);silhouette.lineTo(-.105,-.046);silhouette.lineTo(-.105,-.025);silhouette.lineTo(-.018,.035);silhouette.closePath();
    const plane=new THREE.Group();plane.name="travel-plane";plane.scale.setScalar(1.2);
    const body=new THREE.Mesh(new THREE.ExtrudeGeometry(silhouette,{depth:.012,bevelEnabled:false}),ivory);plane.add(body);
    const nose=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),blush);nose.position.set(0,.06,.016);plane.add(nose);
    travelFlight={plane,route};plane.position.copy(route.getPointAt(0));group.add(plane);
    for(let i=0;i<10;i++){
      const a=i*2.39996;
      const sparkle=new THREE.Mesh(new THREE.OctahedronGeometry(.009+(i%3)*.003),i%2?champagne:blush);
      sparkle.position.set(-.35+(i%5)*.17,-.27+Math.floor(i/5)*.42,.04+(i%4)*.045);group.add(sparkle);animate(sparkle,i,"twinkle");
    }
  } else if(effect==="rolling-cylinder") {
    group.name="diana-rolling-cylinder";
    const radius=.12,length=.52;
    const body=new THREE.Group();body.name="rolling-cylinder";body.position.z=radius+.012;
    const foam=new THREE.MeshStandardMaterial({color:"#eeb4c3",roughness:.7,emissive:"#b96b86",emissiveIntensity:.2});
    const trim=new THREE.MeshBasicMaterial({color:"#ffe0a3"});
    const capMaterial=new THREE.MeshBasicMaterial({color:"#fff0d9",side:THREE.DoubleSide});
    const cylinder=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,40),foam);cylinder.rotation.z=Math.PI/2;body.add(cylinder);
    // Long ridges and contrasting end caps make rotation readable at phone size.
    for(let i=0;i<10;i++){
      const a=i*Math.PI*2/10;
      const ridge=new THREE.Mesh(new THREE.BoxGeometry(length-.035,.013,.009),i%2?trim:capMaterial);
      ridge.position.set(0,Math.sin(a)*(radius+.001),Math.cos(a)*(radius+.001));ridge.rotation.x=-a;body.add(ridge);
    }
    for(const side of [-1,1]){
      const rim=new THREE.Mesh(new THREE.TorusGeometry(radius,.008,8,40),trim);rim.rotation.y=Math.PI/2;rim.position.x=side*length/2;body.add(rim);
      const cap=new THREE.Mesh(new THREE.RingGeometry(.035,radius-.008,32),capMaterial);cap.rotation.y=Math.PI/2;cap.position.x=side*(length/2+.002);body.add(cap);
      const centre=new THREE.Mesh(new THREE.CircleGeometry(.032,24),new THREE.MeshBasicMaterial({color:"#6f2a43",side:THREE.DoubleSide}));centre.rotation.y=Math.PI/2;centre.position.x=side*(length/2+.003);body.add(centre);
      const spoke=new THREE.Mesh(new THREE.BoxGeometry(.006,.014,.078),trim);spoke.position.set(side*(length/2+.004),0,.05);body.add(spoke);
    }
    group.add(body);
    const shadow=new THREE.Mesh(new THREE.CircleGeometry(.22,32),new THREE.MeshBasicMaterial({color:"#371421",transparent:true,opacity:.3,depthWrite:false}));shadow.scale.set(1.4,.48,1);shadow.position.z=.002;shadow.name="roller-contact-shadow";group.add(shadow);
    for(const side of [-1,1]){
      const rail=new THREE.Mesh(new THREE.BoxGeometry(.006,.66,.003),trim);rail.position.set(side*.31,0,.003);group.add(rail);
    }
    rollingCylinder={body,shadow,radius};
  } else if(type==="perfume") {
    flower(-.24,-.06,.27,"#e9b5cb",.065);flower(.21,-.02,.37,"#d6b7ed",.075);
    flower(-.02,.06,.5,"#f6d5dc",.09);flower(-.36,.1,.2,"#d9b8e3",.05);flower(.34,.13,.24,"#f2c8b7",.055);
    for(let i=0;i<9;i++) {
      const petal=new THREE.Mesh(new THREE.SphereGeometry(.023,8,5),new THREE.MeshStandardMaterial({color:i%2 ? "#eec0d1" : "#d6b7ed",side:THREE.DoubleSide}));
      petal.scale.set(.7,1.5,.15);petal.position.set(Math.sin(i*2.4)*.35,Math.cos(i*1.8)*.2,.15+(i%4)*.13);group.add(petal);animate(petal,i,"float");
    }
  } else if(type==="cosmetics") {
    for(let i=0;i<13;i++) {
      const material=new THREE.MeshPhongMaterial({color:i%2 ? "#efb8ca" : "#f5d9bb",transparent:true,opacity:.28,shininess:110,specular:"#ffffff",depthWrite:false});
      const bubble=new THREE.Mesh(new THREE.SphereGeometry(.035+(i%4)*.014,16,12),material);
      bubble.position.set(Math.sin(i*2.4)*.32,Math.cos(i*1.7)*.2,.1+(i%5)*.11);group.add(bubble);animate(bubble,i,"float");
      const shine=new THREE.Mesh(new THREE.SphereGeometry(.006,6,5),dot);shine.position.set(-.018,.015,.025);bubble.add(shine);
    }
  } else if(type==="wellness") {
    for(let i=0;i<3;i++) {
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.24+i*.055,.006,8,64),new THREE.MeshBasicMaterial({color:i%2 ? "#eab3c3" : "#efd7a7",transparent:true,opacity:.8}));
      ring.position.z=.21+i*.09;ring.rotation.set(i*.65,.4+i*.3,0);group.add(ring);animate(ring,i,"rotate");
    }
    const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.1,0),gold);core.position.z=.3;group.add(core);animate(core,0,"twinkle");
  } else {
    for(let i=0;i<16;i++) {
      const sparkle=new THREE.Mesh(new THREE.OctahedronGeometry(.02+(i%3)*.008),i%2 ? gold : dot);
      sparkle.scale.set(.6,.6,1.8);sparkle.position.set(Math.sin(i*2.4)*.35,Math.cos(i*1.7)*.23,.1+(i%5)*.1);group.add(sparkle);animate(sparkle,i,"twinkle");
    }
  }
  for(let i=0;i<12;i++) {
    const spark=new THREE.Mesh(new THREE.SphereGeometry(.005,5,4),dot);
    spark.position.set(Math.sin(i*2.8)*.42,Math.cos(i*1.5)*.24,.15+(i%4)*.13);group.add(spark);animate(spark,i,"twinkle");
  }
  function update(seconds:number) {
    if(reduced)return;
    if(rollingCylinder){
      const distance=.18*Math.sin(seconds*1.1);
      rollingCylinder.body.position.y=distance;
      // Arc length = radius × angle: the cylinder rolls, rather than sliding.
      rollingCylinder.body.rotation.x=-distance/rollingCylinder.radius;
      rollingCylinder.shadow.position.y=distance;
    }
    if(travelFlight){
      const phase=((seconds/7)%1+1)%1;
      travelFlight.plane.position.copy(travelFlight.route.getPointAt(phase));
      const tangent=travelFlight.route.getTangentAt(phase);
      travelFlight.plane.rotation.z=Math.atan2(tangent.y,tangent.x)-Math.PI/2;
      travelFlight.plane.rotation.x=Math.sin(seconds*.7)*.09;
    }
    for(const {mesh,origin,phase,kind} of animated) {
      if(kind==="float") {mesh.position.z=origin.z+Math.sin(seconds*1.4+phase)*.025;mesh.rotation.z=Math.sin(seconds*.6+phase)*.12;}
      if(kind==="twinkle") {mesh.scale.setScalar(.7+Math.sin(seconds*2+phase)*.3);mesh.rotation.z=seconds*.2+phase;}
      if(kind==="rotate") mesh.rotation.z=seconds*.4+phase;
    }
  }
  function dispose() {
    const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>();
    group.traverse(object=>{if(object instanceof THREE.Mesh){geometries.add(object.geometry);(Array.isArray(object.material)?object.material:[object.material]).forEach(m=>materials.add(m));}});
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
  }
  return {group,update,dispose};
}
