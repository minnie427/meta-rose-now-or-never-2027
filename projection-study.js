/* Lens-centre study for the reference interior, in metres.
   Points run [distance from entry, height above floor, distance from near glass].
   Corner order is perimeter order as seen along the beam. */
(function () {
  'use strict';

  // The optional interior surfaces and exterior display use separate equipment.
  window.pavilionScreenSchemes = Object.freeze({
    'wall-only': {},
    exterior: { exterior: true },
    floor: { floor: true },
    projection: { floor: true, ceiling: 'projection' },
    screen: { floor: true, ceiling: 'screen' }
  });

  const outer = { w: 6.058, d: 2.438, h: 3.000 };
  const inner = { w: 5.808, d: 2.188, h: 2.620 };
  const midX = inner.w / 2;
  const midZ = inner.d / 2;
  const bed = 0.420;
  const ceilingLength = 2.25;
  const ceilingWidth = ceilingLength * 10 / 16;
  const ceilingStart = midX - ceilingLength / 2;
  const ceilingEnd = midX + ceilingLength / 2;
  const ceilingNear = midZ - ceilingWidth / 2;
  const ceilingFar = midZ + ceilingWidth / 2;
  function horizontalQuad(x0, x1, y, z0, z1) {
    return [[x0,y,z0], [x1,y,z0], [x1,y,z1], [x0,y,z1]];
  }
  const wallDisplay = {
    id: 'W', surface: 'wall', target: [inner.w,inner.h/2,midZ],
    corners: [[inner.w,0,0], [inner.w,0,inner.d], [inner.w,inner.h,inner.d], [inner.w,inner.h,0]]
  };
  const ceilingDisplay = {
    id: 'C', surface: 'ceiling', target: [midX,inner.h,midZ],
    corners: horizontalQuad(ceilingStart,ceilingEnd,inner.h,ceilingNear,ceilingFar)
  };
  const units = [
    {
      id: 'P1', surface: 'floor', lens: [midX,2.12,1.94], target: [midX,0,midZ],
      corners: horizontalQuad(0,inner.w,0,bed,inner.d-bed)
    },
    {
      id: 'P2', surface: 'ceiling', lens: [midX,1.83,.32], target: [midX,inner.h,midZ],
      corners: horizontalQuad(ceilingStart,ceilingEnd,inner.h,ceilingNear,ceilingFar)
    }
  ];
  window.pavilionProjectionStudy = function (layout) {
    const shell = layout.shell;
    // The editor draws the glass box's external footprint. Map the interior
    // reference onto that outline; keep vertical positions in real floor metres.
    const innerWallX = shell.w - layout.items.projection.w;
    const heightScale = shell.h / outer.h;
    const toDrawing = ([x,y,z]) => [x / inner.w * innerWallX, y * heightScale, z / inner.d * shell.d];
    const drawDisplay = face => ({...face, target:toDrawing(face.target), corners:face.corners.map(toDrawing)});
    return {
      wall: drawDisplay(wallDisplay), ceilingDisplay: drawDisplay(ceilingDisplay),
      interior: {w: inner.w * shell.w/outer.w, d: inner.d * shell.d/outer.d, h: inner.h * heightScale},
      units: units.map(unit => ({
        id: unit.id, surface: unit.surface, lens: toDrawing(unit.lens),
        target: toDrawing(unit.target), corners: unit.corners.map(toDrawing)
      }))
    };
  };
  function mountScreenDetails() {
    const panel = document.querySelector('[data-pv-screen-study]');
    if (!panel) return;
    const light = panel.querySelector('[data-screen-light]');
    const arrangement = panel.querySelector('[data-screen-arrangement]');
    const summary = panel.querySelector('[data-screen-summary]');
    const view = panel.querySelector('[data-screen-view]');
    function describe() {
      const afterDark = light.value === 'dark';
      const scheme = arrangement.value;
      if (view.value === 'street') {
        summary.textContent = scheme === 'exterior'
          ? 'With venue and equipment support, an optional display could fill the street-facing end wall. Its brightness and content could be set independently.'
          : 'The solid end wall is unlit on the street side. Through the long glass sides, passers-by can see visitors touch the roses and the indoor projection respond.';
      } else if (scheme === 'screen') {
        summary.textContent = afterDark
          ? 'The indoor wall projection continues. An optional ceiling screen repeats the image overhead while a second projector carries it along the floor.'
          : 'The wall receives the base projection. An optional ceiling screen repeats the image overhead. Floor projection is reserved for low light.';
      } else if (scheme === 'projection') {
        summary.textContent = afterDark
          ? 'Two additional projectors extend the indoor wall image along the floor and onto a central ceiling panel, subject to available equipment and safe sightlines.'
          : 'The wall receives the base projection. Floor and ceiling projection are options for low light.';
      } else if (scheme === 'floor') {
        summary.textContent = afterDark
          ? 'With an additional projector, the wall image could extend onto the aisle floor between the rose beds.'
          : 'The indoor wall carries the image. This option adds a floor projection when ambient light falls.';
      } else {
        summary.textContent = afterDark
          ? 'The indoor end-wall projection carries the touch-responsive image behind the console.'
          : 'The indoor end-wall projection carries the touch-responsive image behind the console. Its daylight contrast would be tested on site.';
      }
    }
    for (const [control, name] of [[light, 'lighting'], [arrangement, 'ceiling']]) {
      control.addEventListener('change', () => {
        document.dispatchEvent(new CustomEvent('pavilion:'+name, {detail:control.value}));
        if (control === arrangement) {
          view.value = arrangement.value === 'exterior' ? 'street' : 'inside';
          view.dispatchEvent(new Event('change', {bubbles:true}));
        }
        describe();
      });
    }
    view.addEventListener('change',describe);
    document.addEventListener('pavilion:modes-changed',event=>{
      light.value=event.detail.light;
      arrangement.value=event.detail.ceiling;
      describe();
    });
    const observer=new MutationObserver(describe);
    observer.observe(panel,{attributes:true,attributeFilter:['hidden']});
    describe();

    // Scaled transverse section. Lens coordinates and lit intervals come from
    // the same reference geometry as the model, before mapping to its outline.
    const [floorUnit,ceilingUnit]=units;
    const scale=84, left=128, bottom=242;
    const pt=([,y,z])=>[left+z*scale,bottom-y*scale];
    const point=(y,z)=>pt([0,y,z]).join(',');
    const cone = (unit, dashed) => {
      const ends=[unit.corners[0],unit.corners[2]];
      const rays = [unit.lens,...ends].map(p=>pt(p).join(',')).join(' ');
      const [cx,cy] = pt(unit.lens);
      return '<polygon points="'+rays+'" stroke="'+(dashed?'#b7d0cb':'#dd8fb3')+'" stroke-width="1.5" '+(dashed?'fill="none" stroke-dasharray="5 4"':'fill="#6d3856" fill-opacity=".53"')+'/>'+
        '<circle cx="'+cx+'" cy="'+cy+'" r="4" fill="#ffdaeb"/>';
    };
    function lensLabel(unit, text, side) {
      const [cx,cy] = pt(unit.lens);
      const tip = side==='left' ? left-8 : left+inner.d*scale+8;
      return '<path d="M'+cx+','+cy+' H'+tip+'" fill="none" stroke="#d4c4d0" stroke-width=".85"/>'+
        '<text x="'+(tip+(side==='left'?-3:3))+'" y="'+(cy+4)+'" text-anchor="'+(side==='left'?'end':'start')+'" fill="#f1e6ed" font-size="12">'+text+'</text>';
    }
    const personX=left+midZ*scale;
    const wallWidth=inner.d*scale;
    const planterDepth=bed*scale;
    panel.querySelector('[data-screen-section]').innerHTML=
      '<rect x="'+left+'" y="'+(bottom-inner.h*scale)+'" width="'+wallWidth+'" height="'+inner.h*scale+'" fill="#171417" stroke="#878087"/>'+
      cone(floorUnit,false)+cone(ceilingUnit,true)+
      '<path d="M'+point(0,bed)+' H'+(left+(inner.d-bed)*scale)+'" stroke="#fda6ce" stroke-width="4"/>'+
      '<path d="M'+point(inner.h,ceilingNear)+' H'+(left+ceilingFar*scale)+'" stroke="#ffc7df" stroke-width="4"/>'+
      [0,inner.d-bed].map(z=>'<rect x="'+(left+z*scale)+'" y="'+(bottom-.58*scale)+'" width="'+planterDepth+'" height="'+.58*scale+'" fill="#40363c" stroke="#8c7784"/>').join('')+
      '<g stroke="#e8dfe6" stroke-linecap="round" stroke-width="3" fill="none"><circle cx="'+personX+'" cy="'+(bottom-1.65*scale)+'" r="'+(.10*scale)+'" fill="#251f25"/>'+
      '<path d="M'+point(1.53,midZ)+' L'+point(.92,midZ)+' M'+point(1.43,midZ)+' l-9,28 m9,-28 9,28 M'+point(.92,midZ)+' L'+point(.02,midZ-.12)+' M'+point(.92,midZ)+' L'+point(.02,midZ+.12)+'"/></g>'+
      lensLabel(ceilingUnit,'Optional ceiling lens','left')+lensLabel(floorUnit,'Floor lens','right');
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mountScreenDetails,{once:true});
  else mountScreenDetails();
})();
