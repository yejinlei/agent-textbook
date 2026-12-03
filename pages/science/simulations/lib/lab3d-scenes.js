/* 30 Dedicated High-Realism PBR-Textured 3D Science Scene Builders */
(function (global) {
  "use strict";

  function addDesk(scene, w, d) {
    var wood = Lab3DTex.wood("#6e4425", "#3b200e");
    var m = new THREE.Mesh(
      new THREE.BoxGeometry(w || 8.4, 0.3, d || 4.8),
      new THREE.MeshStandardMaterial({ map: wood, bumpMap: wood, bumpScale: 0.025, roughness: 0.65 })
    );
    m.position.y = -0.15; m.receiveShadow = true;
    scene.add(m);
    return m;
  }

  function addTube(parent, pts, r, hex) {
    var c = new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }));
    var m = new THREE.Mesh(new THREE.TubeGeometry(c, 22, r, 10, false), new THREE.MeshStandardMaterial({ color: hex, roughness: 0.45 }));
    parent.add(m);
    return m;
  }

  function reg4(lab, objs, cfg, vecs) {
    for (var i = 0; i < 4; i++) {
      if (objs[i] && cfg.parts[i]) {
        lab.registerPart(objs[i], {
          id: "p" + i,
          name: cfg.parts[i].name,
          tag: cfg.parts[i].tag,
          desc: cfg.parts[i].desc,
          explodeVec: vecs[i] || [0, 0.6, 0]
        });
      }
    }
  }

  var SCENES = {
    // 1. Potted Plant with Veined Leaves
    plant_potted: function (lab, cfg, st) {
      var s = lab.scene; addDesk(s);
      var pot = new THREE.Group();
      var clay = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.85, 1.25, 28), new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.78 }));
      clay.position.y = 0.62;
      var soil = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.16, 24), new THREE.MeshStandardMaterial({ map: Lab3DTex.stone("#451a03"), roughness: 0.95 }));
      soil.position.y = 1.2;
      pot.add(clay, soil);

      var stem = new THREE.Group();
      addTube(stem, [[0, 1.2, 0], [0.1, 2.3, 0], [0, 3.4, 0]], 0.11, 0x15803d);

      var leaves = new THREE.Group();
      var lfMat = new THREE.MeshStandardMaterial({ map: Lab3DTex.leaf(), roughness: 0.45 });
      [[-1, 2.0, 0.25], [1, 2.35, -0.2], [-0.9, 2.75, -0.3], [0.95, 2.95, 0.25]].forEach(function (v) {
        var lf = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 14), lfMat);
        lf.scale.set(1.45, 0.12, 0.68);
        lf.position.set(v[0] * 0.82, v[1], v[2]);
        lf.rotation.z = v[0] * 0.35;
        leaves.add(lf);
      });

      var flower = new THREE.Group(); flower.position.set(0, 3.55, 0);
      flower.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 18), new THREE.MeshStandardMaterial({ color: 0xfacc15 })));
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3;
        var p = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 }));
        p.scale.set(1.3, 0.14, 0.7); p.position.set(Math.cos(a) * 0.7, 0.05, Math.sin(a) * 0.7); p.rotation.y = -a;
        flower.add(p);
      }
      s.add(pot, stem, leaves, flower);
      reg4(lab, [pot, stem, leaves, flower], cfg, [[0, -0.7, 0], [-0.8, 0.1, 0.5], [1.2, 0.3, 0.4], [0, 1.35, 0]]);
      lab.onTick(function (dt, el) {
        if (!st.playing) return;
        flower.scale.setScalar(0.65 + st.pA * 0.45);
        leaves.rotation.y = Math.sin(el * 0.8) * 0.15;
      });
    },

    // 2. Human Senses (Sculpted Head + Eyes/Ears/Nose)
    human_senses: function (lab, cfg, st) {
      var s = lab.scene; s.add(new THREE.GridHelper(16, 16, 0x1e3a5f, 0x0f172a));
      var head = new THREE.Mesh(new THREE.SphereGeometry(1.45, 32, 32), new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.58 }));
      head.scale.set(0.92, 1.12, 0.96); head.position.y = 2.0;

      var eyes = new THREE.Group(); eyes.position.set(0, 2.25, 1.25);
      [-0.48, 0.48].forEach(function (x) {
        var wb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 }));
        wb.position.x = x;
        var iris = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 }));
        iris.position.set(x, 0, 0.17);
        eyes.add(wb, iris);
      });

      var ears = new THREE.Group();
      [-1.38, 1.38].forEach(function (x) {
        var ear = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.11, 12, 20), new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.55 }));
        ear.rotation.y = Math.PI / 2; ear.position.set(x, 2.05, 0);
        ears.add(ear);
      });

      var nose = new THREE.Group();
      var nb = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 16), new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.55 }));
      nb.rotation.x = Math.PI / 2; nb.position.set(0, 1.92, 1.48);
      var mouth = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 10, 20, Math.PI), new THREE.MeshStandardMaterial({ color: 0xe11d48 }));
      mouth.rotation.z = Math.PI; mouth.position.set(0, 1.52, 1.28);
      nose.add(nb, mouth);

      s.add(head, eyes, ears, nose);
      reg4(lab, [head, eyes, ears, nose], cfg, [[0, 0, -1.1], [0, 0.8, 1.2], [0, 0.2, 0.8], [0, -0.7, 1.3]]);
      lab.onTick(function (dt, el) {
        if (!st.playing) return;
        head.rotation.y = Math.sin(el * st.pA) * 0.22;
      });
    },

    // 3. Precision Pan Balance Scale (Comparing Objects / Mass)
    balance_scale: function (lab, cfg, st) {
      var s = lab.scene; addDesk(s);
      var metal = Lab3DTex.metal("#94a3b8");
      var stand = new THREE.Group();
      var base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 1.4), new THREE.MeshStandardMaterial({ map: metal, metalness: 0.65, roughness: 0.3 }));
      base.position.y = 0.125;
      var col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.5, 20), new THREE.MeshStandardMaterial({ map: metal, metalness: 0.8, roughness: 0.2 }));
      col.position.y = 1.4;
      stand.add(base, col);

      var beamPivot = new THREE.Group(); beamPivot.position.set(0, 2.6, 0);
      var beam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 0.18), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.78, roughness: 0.25 }));
      beamPivot.add(beam);

      var panL = new THREE.Group(); panL.position.set(-2.4, -0.1, 0);
      panL.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0xcbd5e1 })));
      var plateL = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.72, 0.12, 24), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75 }));
      plateL.position.y = -0.6;
      var woodCube = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), new THREE.MeshStandardMaterial({ map: Lab3DTex.wood("#d99b52", "#78350f"), roughness: 0.7 }));
      woodCube.position.y = -0.18;
      panL.add(plateL, woodCube);

      var panR = new THREE.Group(); panR.position.set(2.4, -0.1, 0);
      panR.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0xcbd5e1 })));
      var plateR = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.72, 0.12, 24), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75 }));
      plateR.position.y = -0.6;
      var ironCube = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), new THREE.MeshStandardMaterial({ map: metal, metalness: 0.85, roughness: 0.22 }));
      ironCube.position.y = -0.18;
      panR.add(plateR, ironCube);

      beamPivot.add(panL, panR);
      s.add(stand, beamPivot);
      reg4(lab, [stand, beam, panL, panR], cfg, [[0, -0.6, 0], [0, 0.9, 0], [-1.1, 0.2, 0.6], [1.1, 0.2, 0.6]]);
      lab.onTick(function (dt) {
        var tilt = (st.pA - st.pB) * 0.28;
        beamPivot.rotation.z += (tilt - beamPivot.rotation.z) * Math.min(1, dt * 6);
        panL.rotation.z = -beamPivot.rotation.z;
        panR.rotation.z = -beamPivot.rotation.z;
      });
    },

    // 4. Animal Terrarium / Fish Tank (Goldfish & Snail Habitat)
    animal_habitat: function (lab, cfg, st) {
      var s = lab.scene; addDesk(s);
      var tank = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 2.8, 3.2),
        new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.22, roughness: 0.08, side: THREE.DoubleSide })
      );
      tank.position.y = 1.45;
      tank.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(5.2, 2.8, 3.2)), new THREE.LineBasicMaterial({ color: 0x38bdf8 })));

      var pebbles = new THREE.Group();
      var stMat = new THREE.MeshStandardMaterial({ map: Lab3DTex.stone("#78716c"), roughness: 0.85 });
      for (var i = 0; i < 14; i++) {
        var p = new THREE.Mesh(new THREE.SphereGeometry(0.28 + (i % 3) * 0.1, 12, 10), stMat);
        p.scale.set(1.2, 0.55, 1.0);
        p.position.set(-2.0 + (i % 5) * 0.98, 0.18, -0.9 + Math.floor(i / 5) * 0.9);
        pebbles.add(p);
      }

      var weeds = new THREE.Group();
      var lfMat = new THREE.MeshStandardMaterial({ map: Lab3DTex.leaf(), roughness: 0.5 });
      [-1.5, 1.4].forEach(function (x) {
        for (var k = 0; k < 4; k++) {
          var b = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.6 + k * 0.2, 8), lfMat);
          b.position.set(x + (k - 1.5) * 0.18, 0.95, (k % 2 ? 0.3 : -0.3));
          weeds.add(b);
        }
      });

      var fish = new THREE.Group(); fish.position.set(0, 1.65, 0);
      var fBody = new THREE.Mesh(new THREE.SphereGeometry(0.45, 22, 18), new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 }));
      fBody.scale.set(1.45, 0.85, 0.55);
      var fTail = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.55, 4), new THREE.MeshStandardMaterial({ color: 0xfb923c }));
      fTail.rotation.z = Math.PI / 2; fTail.position.x = -0.78;
      fish.add(fBody, fTail);

      s.add(tank, pebbles, weeds, fish);
      reg4(lab, [tank, pebbles, weeds, fish], cfg, [[0, 0, -1.2], [0, -0.6, 0], [1.1, 0.3, 0.5], [0, 1.1, 0.8]]);
      lab.onTick(function (dt, el) {
        if (!st.playing) return;
        var ang = el * 0.9 * st.pA;
        fish.position.set(Math.cos(ang) * 1.35, 1.65 + Math.sin(el * 2) * 0.18, Math.sin(ang) * 0.7);
        fish.rotation.y = -ang - Math.PI / 2;
        fTail.rotation.y = Math.sin(el * 12) * 0.35;
      });
    },

    // 5. Brick & Timber House Structure (造房子)
    house_build: function (lab, cfg, st) {
      var s = lab.scene; s.add(new THREE.GridHelper(18, 18, 0x1e3a5f, 0x0f172a));
      var found = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.45, 4.2), new THREE.MeshStandardMaterial({ map: Lab3DTex.stone("#64748b"), roughness: 0.9 }));
      found.position.y = 0.225;

      var walls = new THREE.Group();
      var brickMat = new THREE.MeshStandardMaterial({ map: Lab3DTex.brick("#b91c1c", "#e2e8f0"), roughness: 0.8 });
      var wBox = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 3.2), brickMat);
      wBox.position.y = 1.55;
      var door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.45, 0.12), new THREE.MeshStandardMaterial({ map: Lab3DTex.wood("#78350f", "#451a03") }));
      door.position.set(0, 1.18, 1.62);
      walls.add(wBox, door);

      var beams = new THREE.Group();
      var woodMat = new THREE.MeshStandardMaterial({ map: Lab3DTex.wood("#d97706", "#78350f"), roughness: 0.6 });
      [-1.8, 0, 1.8].forEach(function (x) {
        var b = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 3.4), woodMat);
        b.position.set(x, 2.72, 0); beams.add(b);
      });

      var roof = new THREE.Mesh(new THREE.ConeGeometry(3.35, 1.65, 4), new THREE.MeshStandardMaterial({ map: Lab3DTex.brick("#9a3412", "#431407"), roughness: 0.72 }));
      roof.rotation.y = Math.PI / 4; roof.position.y = 3.6;

      s.add(found, walls, beams, roof);
      reg4(lab, [found, walls, beams, roof], cfg, [[0, -0.8, 0], [0, 0, 0.6], [0, 0.9, -0.5], [0, 1.85, 0]]);
    },

    // 6. Earth Habitat Diorama (Trees, River, Sun)
    earth_habitat: function (lab, cfg, st) {
      var s = lab.scene;
      var ground = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.6, 4.4), new THREE.MeshStandardMaterial({ map: Lab3DTex.stone("#4d7c0f"), roughness: 0.9 }));
      ground.position.y = 0.3;
      var river = new THREE.Mesh(new THREE.BoxGeometry(6.05, 0.14, 1.1), new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.8, roughness: 0.15 }));
      river.position.set(0, 0.58, 0.6);

      var trees = new THREE.Group();
      var lfMat = new THREE.MeshStandardMaterial({ map: Lab3DTex.leaf(), roughness: 0.55 });
      [[-1.8, -1.0], [-0.4, -1.2], [1.6, -0.9]].forEach(function (xz) {
        var tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.1, 12), new THREE.MeshStandardMaterial({ map: Lab3DTex.wood("#78350f", "#451a03") }));
        tr.position.set(xz[0], 1.1, xz[1]);
        var crown = new THREE.Mesh(new THREE.SphereGeometry(0.75, 18, 16), lfMat);
        crown.position.set(xz[0], 2.0, xz[1]);
        trees.add(tr, crown);
      });

      var sun = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 24), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      sun.position.set(2.2, 3.8, -1.2);
      s.add(ground, river, trees, sun);
      reg4(lab, [ground, river, trees, sun], cfg, [[0, -0.8, 0], [0, 0.2, 1.1], [-0.9, 0.8, -0.6], [0.8, 1.1, 0]]);
      lab.onTick(function (dt, el) {
        if (!st.playing) return;
        sun.position.x = Math.cos(el * 0.5 * st.pA) * 2.6;
        sun.position.y = 2.6 + Math.abs(Math.sin(el * 0.5 * st.pA)) * 1.8;
      });
    },

    // 7. Dinosaur Fossil Slab (Bone Texture + Sandstone)
    dino_fossil: function (lab, cfg, st) {
      var s = lab.scene;
      var boneMat = new THREE.MeshStandardMaterial({ map: Lab3DTex.bone(), bumpMap: Lab3DTex.bone(), bumpScale: 0.04, roughness: 0.68 });
      var slab = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.45, 3.4), new THREE.MeshStandardMaterial({ map: Lab3DTex.stone("#785a3c"), roughness: 0.9 }));
      slab.position.y = 0.22;

      var skull = new THREE.Group(); skull.position.set(1.8, 2.2, 0);
      skull.add(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.58, 0.62), boneMat));
      var jaw = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.2, 0.48), boneMat); jaw.position.set(0.1, -0.35, 0); jaw.rotation.z = -0.2; skull.add(jaw);

      var ribs = new THREE.Group();
      addTube(ribs, [[-1.8, 1.8, 0], [0, 2.0, 0], [1.5, 2.2, 0]], 0.13, 0xe7dcc5);
      for (var i = 0; i < 6; i++) {
        var rb = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 18, Math.PI * 1.4), boneMat);
        rb.rotation.y = Math.PI / 2; rb.rotation.x = Math.PI * 0.8; rb.position.set(-0.5 + i * 0.3, 1.75, 0);
        ribs.add(rb);
      }

      var legs = new THREE.Group();
      [-0.38, 0.38].forEach(function (z) {
        var l = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 1.5, 12), boneMat);
        l.position.set(-0.4, 1.15, z); legs.add(l);
      });
      s.add(slab, skull, ribs, legs);
      reg4(lab, [slab, skull, ribs, legs], cfg, [[0, -0.7, 0], [1.3, 0.8, 0.4], [0, 1.1, 0], [-0.8, 0.2, 0.9]]);
    },

    // 8. Bar Magnet & Field Loops (Painted N/S Texture)
    magnet_lab: function (lab, cfg, st) {
      var s = lab.scene; addDesk(s);
      var mag = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.62, 0.92), new THREE.MeshStandardMaterial({ map: Lab3DTex.magnetNS(), roughness: 0.32, metalness: 0.32 }));
      mag.position.y = 1.45;

      var field = new THREE.Group(); field.position.y = 1.45;
      for (var i = 0; i < 5; i++) {
        var loop = new THREE.Mesh(new THREE.TorusGeometry(1.5 + i * 0.32, 0.02, 8, 48), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 }));
        loop.rotation.x = Math.PI / 2 + (i - 2) * 0.25; field.add(loop);
      }

      var compass = new THREE.Group(); compass.position.set(0, 0.15, 2.0);
      compass.add(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.78, 0.18, 28), new THREE.MeshStandardMaterial({ map: Lab3DTex.compassDial() })));
      var needle = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.95, 8), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
      needle.rotation.z = Math.PI / 2; needle.position.y = 0.18; compass.add(needle);

      var nails = new THREE.Group();
      var nailMat = new THREE.MeshStandardMaterial({ map: Lab3DTex.metal("#cbd5e1"), metalness: 0.85, roughness: 0.2 });
      [-1.75, 1.75].forEach(function (x) {
        var n = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.7, 10), nailMat);
        n.position.set(x, 1.0, 0); nails.add(n);
      });

      s.add(mag, field, compass, nails);
      reg4(lab, [mag, field, compass, nails], cfg, [[0, 1.0, 0], [0, 1.5, 0], [0, -0.3, 1.2], [0, -0.6, -0.8]]);
      lab.onTick(function (dt, el) {
        if (!st.playing) return;
        field.scale.setScalar(0.75 + st.pA * 0.35);
        needle.rotation.y = Math.sin(el * 2.5) * 0.15 + (st.pB - 1) * 1.8;
      });
    },

    // 9. Weather Station (Anemometer + Rain Gauge + Cloud)
    weather_station: function (lab, cfg, st) {
      var s = lab.scene;
      var turf = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.35, 4.4), new THREE.MeshStandardMaterial({ map: Lab3DTex.stone("#4d7c0f"), roughness: 0.9 }));
      turf.position.y = 0.18;

      var anemo = new THREE.Group(); anemo.position.set(-1.6, 0.35, 0);
      anemo.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 14), new THREE.MeshStandardMaterial({ map: Lab3DTex.metal("#cbd5e1"), metalness: 0.7 })));
      var cups = new THREE.Group(); cups.position.y = 1.3;
      for (var c = 0; c < 3; c++) {
        var a = c * Math.PI * 2 / 3;
        var arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
        arm.rotation.z = Math.PI / 2; arm.rotation.y = a; arm.position.set(Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45);
        var cup = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0xf97316, side: THREE.DoubleSide }));
        cup.position.set(Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9); cup.rotation.y = -a;
        cups.add(arm, cup);
      }
      anemo.add(cups); anemo.children[0].position.y = 1.3; cups.position.y = 2.6;

      var gauge = new THREE.Group(); gauge.position.set(1.6, 1.15, 0.3);
      gauge.add(new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.55, 1.6, 24, 1, true), new THREE.MeshPhysicalMaterial({ map: Lab3DTex.beakerScale(), color: 0xe0f2fe, transparent: true, opacity: 0.45, side: THREE.DoubleSide })));
      var rWater = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.5, 0.65, 20), new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 }));
      rWater.position.y = -0.45; gauge.add(rWater);

      var cloud = new THREE.Group(); cloud.position.set(0, 4.1, -0.5);
      var cMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 });
      [[-0.7, 0], [0, 0.25], [0.7, 0]].forEach(function (xy) {
        var puff = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 16), cMat);
        puff.position.set(xy[0], xy[1], 0); cloud.add(puff);
      });

      s.add(turf, anemo, gauge, cloud);
      reg4(lab, [turf, anemo, gauge, cloud], cfg, [[0, -0.7, 0], [-1.1, 0.4, 0.4], [1.1, 0.4, 0.5], [0, 1.2, 0]]);
      lab.onTick(function (dt) {
        if (!st.playing) return;
        cups.rotation.y += dt * 3.8 * st.pA;
        rWater.scale.y = 0.35 + st.pB * 0.85;
      });
    },

    // 10. Water, Ice & Dissolving Beaker (Graduated Glass + Ice Cubes + Stirrer)
    water_ice: function (lab, cfg, st) {
      var s = lab.scene; addDesk(s);
      var beaker = new THREE.Mesh(
        new THREE.CylinderGeometry(1.35, 1.28, 2.6, 32, 1, true),
        new THREE.MeshPhysicalMaterial({ map: Lab3DTex.beakerScale(), color: 0xe0f2fe, transparent: true, opacity: 0.42, roughness: 0.08, side: THREE.DoubleSide })
      );
      beaker.position.y = 1.32;

      var water = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.22, 1.7, 28), new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.52, roughness: 0.1 }));
      water.position.y = 0.88;

      var ices = new THREE.Group();
      var iceMat = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72, roughness: 0.08, clearcoat: 1 });
      [[-0.4, 1.65, 0.2], [0.42, 1.62, -0.22], [0.05, 1.68, 0.38]].forEach(function (p) {
        var ic = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.5), iceMat);
        ic.position.set(p[0], p[1], p[2]); ic.rotation.set(0.2, 0.5, 0.1); ices.add(ic);
      });

      var stirrer = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 12), new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.75 }));
      stirrer.position.set(0.35, 1.9, 0); stirrer.rotation.z = -0.18;

      s.add(beaker, water, ices, stirrer);
      reg4(lab, [beaker, water, ices, stirrer], cfg, [[0, 0.5, 0.8], [0, -0.4, 0], [0, 1.2, 0.4], [1.2, 1.1, 0]]);
      lab.onTick(function (dt, el) {
        if (!st.playing) return;
        stirrer.position.x = Math.cos(el * 3.5 * st.pA) * 0.42;
        stirrer.position.z = Math.sin(el * 3.5 * st.pA) * 0.42;
        ices.scale.setScalar(Math.max(0.3, 1.3 - st.pB * 0.5));
        ices.position.y = Math.sin(el * 2) * 0.05;
      });
    },

    // 11. Motion Ramp & Textured-Tire Experimental Car
    motion_ramp: function (lab, cfg, st) {
      var s = lab.scene; s.add(new THREE.GridHelper(18, 18, 0x1e3a5f, 0x0f172a));
      var rampGroup = new THREE.Group(); rampGroup.position.set(0, 1.15, 0); rampGroup.rotation.z = -0.25;
      var ramp = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 1.9), new THREE.MeshStandardMaterial({ map: Lab3DTex.wood("#d99b52", "#78350f"), roughness: 0.6 }));
      rampGroup.add(ramp);

      var support = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.0, 1.9), new THREE.MeshStandardMaterial({ map: Lab3DTex.stone("#475569") }));
      support.position.set(-2.9, 1.0, 0);

      var cart = new THREE.Group();
      var body = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.45, 0.95), new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.25, clearcoat: 1 }));
      body.position.y = 0.36; cart.add(body);
      var tMat = new THREE.MeshStandardMaterial({ map: Lab3DTex.tire(), bumpMap: Lab3DTex.tire(), bumpScale: 0.05, roughness: 0.85 });
      [[-0.42, -0.5], [0.42, -0.5], [-0.42, 0.5], [0.42, 0.5]].forEach(function (xz) {
        var wh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 20), tMat);
        wh.rotation.x = Math.PI / 2; wh.position.set(xz[0], 0.24, xz[1]); cart.add(wh);
      });
      rampGroup.add(cart);

      var block = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 1.2), new THREE.MeshStandardMaterial({ map: Lab3DTex.wood("#10b981", "#065f46") }));
      block.position.set(3.4, 0.36, 0);

      s.add(rampGroup, support, block);
      reg4(lab, [ramp, cart, support, block], cfg, [[0, 0.8, 0], [0, 1.4, 0.6], [-1.1, -0.4, 0], [1.2, 0.2, 0]]);
      var t = 0;
      lab.onTick(function (dt) {
        if (!st.playing) return;
        rampGroup.rotation.z = -(0.12 + st.pB * 0.2);
        t = (t + dt * 0.45 * st.pA) % 1;
        cart.position.set(-2.4 + (t * t) * 4.8, 0.12, 0);
      });
    },

    // 12. Compass Courtyard (East-South-West-North)
    compass_campus: function (lab, cfg, st) {
      var s = lab.scene;
      var dial = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.0, 0.3, 48), [
        new THREE.MeshStandardMaterial({ color: 0x475569 }),
        new THREE.MeshStandardMaterial({ map: Lab3DTex.compassDial(), roughness: 0.65 }),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
      ]);
      dial.position.y = 0.15;

      var needlePivot = new THREE.Group(); needlePivot.position.y = 0.55;
      var nRed = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.6, 8), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
      nRed.rotation.x = -Math.PI / 2; nRed.position.z = -0.8;
      var sBlue = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.6, 8), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
      sBlue.rotation.x = Math.PI / 2; sBlue.position.z = 0.8;
      needlePivot.add(nRed, sBlue);

      var bldg = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 0.9), new THREE.MeshStandardMaterial({ map: Lab3DTex.brick("#b91c1c", "#e2e8f0") }));
      bldg.position.set(0, 0.9, -2.5);

      var sun = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 20), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      sun.position.set(3.4, 3.2, 0);
      s.add(dial, needlePivot, bldg, sun);
      reg4(lab, [dial, needlePivot, bldg, sun], cfg, [[0, -0.7, 0], [0, 1.2, 0], [0, 0.8, -1.2], [1.2, 1.0, 0]]);
      lab.onTick(function (dt, el) {
        if (!st.playing) return;
        needlePivot.rotation.y = Math.sin(el * 2) * 0.08 + (st.pB - 1) * 1.5;
        sun.position.x = Math.cos((st.pA - 0.5) * 1.8) * 3.6;
        sun.position.y = 2.0 + Math.abs(Math.sin((st.pA - 0.5) * 1.8)) * 2.2;
      });
    },

    // 13. Silkworm 4-Stage Life Cycle Turntable
    silkworm_life: function (lab, cfg, st) {
      var s = lab.scene;
      var stage = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.35, 48), new THREE.MeshStandardMaterial({ map: Lab3DTex.wood("#784826", "#3e220f") }));
      stage.position.y = 0.18;

      var eggs = new THREE.Group(); eggs.position.set(-1.6, 0.45, -1.2);
      for (var e = 0; e < 7; e++) {
        var eg = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), new THREE.MeshStandardMaterial({ color: 0xfef08a }));
        eg.position.set((e % 3 - 1) * 0.25, 0.08, Math.floor(e / 3) * 0.25); eggs.add(eg);
      }

      var larva = new THREE.Group(); larva.position.set(1.5, 0.55, -1.1);
      for (var k = 0; k < 6; k++) {
        var seg = new THREE.Mesh(new THREE.SphereGeometry(0.24 - k * 0.015, 16, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 }));
        seg.position.x = -0.6 + k * 0.26; larva.add(seg);
      }

      var cocoon = new THREE.Mesh(new THREE.SphereGeometry(0.58, 24, 20), new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.85 }));
      cocoon.scale.set(1.35, 0.85, 0.85); cocoon.position.set(1.5, 0.85, 1.2);

      var moth = new THREE.Group(); moth.position.set(-1.5, 1.05, 1.2);
      var mBody = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), new THREE.MeshStandardMaterial({ color: 0xfef9c3 })); mBody.scale.set(1.6, 0.8, 0.8);
      var wL = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); wL.scale.set(0.9, 0.08, 1.3); wL.position.z = 0.5;
      var wR = wL.clone(); wR.position.z = -0.5;
      moth.add(mBody, wL, wR);

      s.add(stage, eggs, larva, cocoon, moth);
      reg4(lab, [eggs, larva, cocoon, moth], cfg, [[-1.0, 0.8, -0.8], [1.0, 0.8, -0.8], [1.0, 0.8, 0.8], [-1.0, 1.2, 0.8]]);
      lab.onTick(function (dt, el) {
        if (!st.playing) return;
        wL.rotation.x = Math.sin(el * 12 * st.pA) * 0.35;
        wR.rotation.x = -wL.rotation.x;
        larva.position.y = 0.55 + Math.abs(Math.sin(el * 3)) * 0.08;
      });
    },

    // 14. Textured Earth-Moon-Sun Space System
    earth_moon_sun: function (lab, cfg, st) {
      var s = lab.scene;
      var pos = new Float32Array(1200 * 3);
      for (var i = 0; i < 1200; i++) {
        var r = 45 + Math.random() * 50, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
        pos[i * 3] = r * Math.sin(ph) * Math.cos(th); pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th); pos[i * 3 + 2] = r * Math.cos(ph);
      }
      var sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      s.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.28 })));

      var sun = new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 32), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      var orbit = new THREE.Mesh(new THREE.RingGeometry(4.65, 4.72, 96), new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.35 }));
      orbit.rotation.x = Math.PI / 2;

      var ePiv = new THREE.Group(); ePiv.position.set(4.7, 0, 0);
      var earth = new THREE.Mesh(new THREE.SphereGeometry(0.9, 32, 32), new THREE.MeshStandardMaterial({ map: Lab3DTex.earth(), roughness: 0.6 }));
      earth.rotation.z = 0.41;
      var axis = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 10), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
      earth.add(axis);
      var moon = new THREE.Mesh(new THREE.SphereGeometry(0.3, 22, 22), new THREE.MeshStandardMaterial({ map: Lab3DTex.stone("#cbd5e1"), roughness: 0.85 }));
      moon.position.set(1.85, 0, 0);
      ePiv.add(earth, moon);
      s.add(sun, orbit, ePiv);
      reg4(lab, [sun, earth, moon, orbit], cfg, [[-1.1, 0.6, 0], [0.8, 0.9, 0.4], [1.4, -0.5, 0.8], [0, -1.1, 0]]);
      var a = 0, ma = 0;
      lab.onTick(function (dt) {
        if (!st.playing) return;
        a += dt * 0.4 * st.pA; ma += dt * 1.8 * st.pA;
        ePiv.position.set(Math.cos(a) * 4.7, 0, Math.sin(a) * 4.7);
        earth.rotation.y += dt * 1.2 * st.pA;
        moon.position.set(Math.cos(ma) * 1.85, 0, Math.sin(ma) * 1.85);
      });
    },

    // 15. Air Compression Syringe & Hot Air Balloon
    air_syringe: function (lab, cfg, st) {
      var s = lab.scene; addDesk(s);
      var barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.2, 28, 1, true), new THREE.MeshPhysicalMaterial({ map: Lab3DTex.beakerScale(), color: 0xe0f2fe, transparent: true, opacity: 0.4, side: THREE.DoubleSide }));
      barrel.position.set(-1.3, 1.65, 0);
      var plunger = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.25, 24), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));
      plunger.position.set(-1.3, 2.8, 0);

      var balloon = new THREE.Group(); balloon.position.set(1.8, 1.6, 0);
      var env = new THREE.Mesh(new THREE.SphereGeometry(1.05, 24, 24), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 }));
      env.scale.set(1, 1.25, 1); env.position.y = 1.2;
      var basket = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.55), new THREE.MeshStandardMaterial({ map: Lab3DTex.wood("#92400e", "#451a03") }));
      balloon.add(env, basket);

      var mols = new THREE.Group();
      for (var i = 0; i < 18; i++) {
        var m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        m.position.set(-1.3 + (Math.random() - 0.5) * 1.2, 0.4 + Math.random() * 1.8, (Math.random() - 0.5) * 1.2);
        mols.add(m);
      }
      s.add(barrel, plunger, balloon, mols);
      reg4(lab, [barrel, plunger, mols, balloon], cfg, [[-0.8, 0.4, 0.6], [-0.8, 1.3, 0], [0, 0.2, 1.2], [1.2, 1.1, 0]]);
      lab.onTick(function (dt, el) {
        if (!st.playing) return;
        var py = 1.0 + st.pB * 1.6;
        plunger.position.y = py;
        balloon.position.y = 0.6 + st.pA * 1.4 + Math.sin(el * 2) * 0.12;
        mols.children.forEach(function (c, idx) {
          c.position.y = 0.25 + ((idx * 0.37 + el * st.pA) % Math.max(0.4, py - 0.35));
        });
      });
    },

    // 16. Respiratory & Digestive Torso Anatomy
    respiratory_digest: function (lab, cfg, st) {
      var s = lab.scene; s.add(new THREE.GridHelper(16, 16, 0x1e3a5f, 0x0f172a));
      var torso = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.45, 4.4, 28), new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.16 }));
      torso.scale.set(1.1, 1, 0.65); torso.position.y = 2.2;
      var lungs = new THREE.Group();
      [-0.78, 0.78].forEach(function (x) {
        var l = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 24), new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.5 }));
        l.scale.set(0.85, 1.3, 0.75); l.position.set(x, 2.85, 0); lungs.add(l);
      });
      var stomach = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.24, 14, 24, Math.PI * 1.2), new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 }));
      stomach.position.set(0.25, 1.55, 0.15);
      var diaph = new THREE.Mesh(new THREE.SphereGeometry(1.35, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.35), new THREE.MeshStandardMaterial({ color: 0xa855f7, side: THREE.DoubleSide }));
      diaph.scale.set(1, 0.45, 0.7); diaph.position.set(0, 1.9, 0);
      s.add(torso, lungs, stomach, diaph);
      reg4(lab, [torso, lungs, diaph, stomach], cfg, [[0, 0, -1.3], [0, 1.0, 0.6], [-1.1, 0, 0.8], [1.1, -0.7, 0.8]]);
      lab.onTick(function (dt, el) {
        if (!st.playing) return;
        var w = 1 + Math.sin(el * 2.5 * st.pA) * 0.12;
        lungs.scale.set(w, 1 + (w - 1) * 0.5, w);
      });
    },

    // 17. Sound Drum & Vibrating Waves
    sound_drum: function (lab, cfg, st) {
      var s = lab.scene; addDesk(s);
      var drumBody = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 1.15, 32), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 }));
      drumBody.position.y = 0.6;
      var membrane = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.06, 32), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 }));
      membrane.position.y = 1.2;

      var beads = new THREE.Group();
      for (var i = 0; i < 10; i++) {
        var b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xf59e0b : 0x38bdf8 }));
        b.position.set((Math.random() - 0.5) * 1.6, 1.32, (Math.random() - 0.5) * 1.6); beads.add(b);
      }

      var waves = new THREE.Group(); waves.position.y = 1.6;
      for (var w = 0; w < 4; w++) {
        var ring = new THREE.Mesh(new THREE.TorusGeometry(0.9 + w * 0.45, 0.03, 8, 40), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.6 }));
        ring.rotation.x = Math.PI / 2; waves.add(ring);
      }
      s.add(drumBody, membrane, beads, waves);
      reg4(lab, [drumBody, membrane, beads, waves], cfg, [[0, -0.6, 0], [0, 0.4, 0.8], [0, 1.1, 0.5], [0, 1.7, 0]]);
      lab.onTick(function (dt, el) {
        if (!st.playing) return;
        beads.children.forEach(function (b, idx) {
          b.position.y = 1.32 + Math.abs(Math.sin(el * (8 * st.pA) + idx)) * (0.65 * st.pB);
        });
        waves.children.forEach(function (r, idx) {
          var ph = (el * 0.8 * st.pA + idx * 0.25) % 1;
          r.scale.setScalar(0.5 + ph * 2.2); r.position.y = ph * 2.2; r.material.opacity = (1 - ph) * 0.7;
        });
      });
    },

    // 18. Electronics Circuit Board
    circuit_board: function (lab, cfg, st) {
      var s = lab.scene; addDesk(s);
      var bat = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.6, 24), new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.35 }));
      bat.rotation.z = Math.PI / 2; bat.position.set(-2.0, 0.45, 0);
      var sw = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.25, 0.7), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.7 }));
      sw.position.set(0, 0.15, 1.4);
      var bulb = new THREE.Group(); bulb.position.set(1.8, 0.15, 0);
      bulb.add(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.45, 20), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8 })));
      var glass = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 24), new THREE.MeshPhysicalMaterial({ color: 0xfef08a, transparent: true, opacity: 0.55, emissive: 0xfacc15, emissiveIntensity: 0.6 }));
      glass.position.y = 0.72;
      var pt = new THREE.PointLight(0xfde047, 1.8, 7); pt.position.y = 0.85;
      bulb.add(glass, pt);
      var wires = new THREE.Group();
      addTube(wires, [[-1.2, 0.45, 0], [0, 0.2, -0.9], [1.4, 0.25, 0]], 0.045, 0xef4444);
      addTube(wires, [[1.8, 0.25, 0.3], [0.6, 0.2, 1.4], [-0.6, 0.2, 1.4], [-2.8, 0.45, 0]], 0.045, 0x3b82f6);
      s.add(bat, sw, bulb, wires);
      reg4(lab, [bat, sw, bulb, wires], cfg, [[-1.1, 0.8, 0], [0, 0.6, 1.2], [1.1, 1.0, 0], [0, -0.4, -0.8]]);
      lab.onTick(function () {
        var on = st.pA > 0.35;
        glass.material.emissiveIntensity = on ? (0.4 + st.pA * 0.6) : 0;
        pt.intensity = on ? (1.2 + st.pA * 1.4) : 0;
      });
    },

    // 19. Rock Crystals & Soil Jar
    rock_soil: function (lab, cfg, st) {
      var s = lab.scene; addDesk(s);
      var quartz = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.85, 6), new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.72, roughness: 0.1, clearcoat: 1 }));
      quartz.position.set(-1.9, 0.95, 0);
      var granite = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), new THREE.MeshStandardMaterial({ map: Lab3DTex.stone("#9ca3af"), bumpMap: Lab3DTex.stone("#9ca3af"), bumpScale: 0.06, roughness: 0.85 }));
      granite.position.set(0, 0.85, 0);
      var jar = new THREE.Group(); jar.position.set(2.0, 0, 0);
      jar.add(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.88, 2.2, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.3, side: THREE.DoubleSide })));
      var sand = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.82, 0.7, 20), new THREE.MeshStandardMaterial({ color: 0xd97706 })); sand.position.y = -0.7;
      var clay = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.82, 0.6, 20), new THREE.MeshStandardMaterial({ color: 0x78350f })); clay.position.y = -0.05;
      jar.position.y = 1.1; jar.add(sand, clay);
      var mica = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.18, 6), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.18 }));
      mica.position.set(0, 0.1, 1.5);
      s.add(quartz, granite, jar, mica);
      reg4(lab, [quartz, granite, jar, mica], cfg, [[-1.1, 0.8, 0], [0, 1.1, 0], [1.1, 0.8, 0], [0, 0.5, 1.2]]);
      lab.onTick(function (dt) { if (st.playing) { quartz.rotation.y += dt * 0.5 * st.pA; granite.rotation.y -= dt * 0.35 * st.pA; } });
    },

    // 20. Magnifying Lens & 3D Cell Model
    micro_lens: function (lab, cfg, st) {
      var s = lab.scene; s.add(new THREE.GridHelper(16, 16, 0x1e3a5f, 0x0f172a));
      var cellWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 2.4), new THREE.MeshPhysicalMaterial({ color: 0x22c55e, transparent: true, opacity: 0.25, roughness: 0.2, side: THREE.DoubleSide }));
      cellWall.position.y = 1.2;
      var nucleus = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 24), new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.35 }));
      nucleus.position.set(0.3, 1.25, 0);
      var vacuole = new THREE.Mesh(new THREE.SphereGeometry(0.65, 24, 24), new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 }));
      vacuole.scale.set(1.2, 0.8, 0.9); vacuole.position.set(-0.65, 1.15, 0.2);
      var lens = new THREE.Group(); lens.position.set(0, 3.1, 0.6);
      lens.add(new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.08, 12, 32), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8 })));
      lens.add(new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.08, 28), new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.42, roughness: 0.05 })));
      lens.children[1].rotation.x = Math.PI / 2; lens.rotation.x = Math.PI / 2;
      s.add(cellWall, nucleus, vacuole, lens);
      reg4(lab, [cellWall, nucleus, vacuole, lens], cfg, [[0, 0, -1.2], [0.9, 0.8, 0.5], [-0.9, 0.6, 0.6], [0, 1.2, 0.6]]);
      lab.onTick(function (dt) { if (st.playing) { nucleus.rotation.y += dt * st.pA; lens.position.y = 2.6 + st.pB * 0.7; } });
    },

    // 21. Simple Machines (Lever + Meshed Gears)
    simple_machines: function (lab, cfg, st) {
      var s = lab.scene; addDesk(s);
      var metal = Lab3DTex.metal("#94a3b8");
      var frame = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.25, 1.8), new THREE.MeshStandardMaterial({ map: metal, metalness: 0.7 }));
      frame.position.y = 0.125;
      function mkGear(r, teeth, hex) {
        var g = new THREE.Group();
        g.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.24, 24), new THREE.MeshStandardMaterial({ color: hex, metalness: 0.65, roughness: 0.28 })));
        for (var i = 0; i < teeth; i++) {
          var a = i * Math.PI * 2 / teeth;
          var t = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.16), new THREE.MeshStandardMaterial({ color: hex, metalness: 0.65 }));
          t.position.set(Math.cos(a) * (r + 0.07), 0, Math.sin(a) * (r + 0.07)); t.rotation.y = -a; g.add(t);
        }
        g.rotation.x = Math.PI / 2; return g;
      }
      var g1 = mkGear(0.65, 10, 0xf59e0b); g1.position.set(-1.1, 1.65, 0);
      var g2 = mkGear(1.05, 16, 0x38bdf8); g2.position.set(0.68, 1.65, 0);
      var lever = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 0.22), new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.5 }));
      lever.position.set(0, 3.15, 0);
      s.add(frame, g1, g2, lever);
      reg4(lab, [frame, g1, g2, lever], cfg, [[0, -0.7, 0], [-1.1, 0.4, 0.6], [1.1, 0.4, 0.6], [0, 1.2, 0]]);
      lab.onTick(function (dt) {
        if (!st.playing) return;
        g1.rotation.y += dt * 3.0 * st.pA;
        g2.rotation.y -= dt * 1.875 * st.pA;
        lever.rotation.z = Math.sin(g1.rotation.y * 0.5) * 0.22 * st.pB;
      });
    },

    // 22. Geology Crust & Tectonic Fault Block
    geology_crust: function (lab, cfg, st) {
      var s = lab.scene;
      var core = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.8, 3.6), new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.45 }));
      core.position.y = 0.4;
      var mantle = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.85, 3.6), new THREE.MeshStandardMaterial({ map: Lab3DTex.stone("#b45309") }));
      mantle.position.y = 1.22;
      var plateL = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.75, 3.6), new THREE.MeshStandardMaterial({ map: Lab3DTex.stone("#65a30d") }));
      plateL.position.set(-1.28, 2.02, 0);
      var plateR = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.75, 3.6), new THREE.MeshStandardMaterial({ map: Lab3DTex.stone("#4d7c0f") }));
      plateR.position.set(1.28, 2.02, 0);
      s.add(core, mantle, plateL, plateR);
      reg4(lab, [core, mantle, plateL, plateR], cfg, [[0, -0.9, 0], [0, -0.1, -0.7], [-1.2, 0.9, 0.3], [1.2, 0.9, 0.3]]);
      lab.onTick(function (dt, el) {
        if (!st.playing || lab.getExplode() > 0.1) return;
        var shift = Math.sin(el * 2.5 * st.pA) * 0.18 * st.pB;
        plateL.position.y = 2.02 + Math.max(0, shift);
        plateR.position.y = 2.02 + Math.max(0, -shift);
      });
    },

    // 23. Boat & Buoyancy Glass Water Tank
    boat_tank: function (lab, cfg, st) {
      var s = lab.scene;
      var tank = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.6, 3.4), new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.28, roughness: 0.1, side: THREE.DoubleSide }));
      tank.position.y = 1.3;
      tank.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(5.6, 2.6, 3.4)), new THREE.LineBasicMaterial({ color: 0x38bdf8 })));

      var hull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 1.5), new THREE.MeshStandardMaterial({ map: Lab3DTex.wood("#d97706", "#78350f"), roughness: 0.6 }));
      hull.position.y = 2.35;
      var cargo = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.9), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.5 }));
      cargo.position.y = 2.95;
      var sail = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.6, 3), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }));
      sail.position.set(0, 3.5, 0);
      s.add(tank, hull, cargo, sail);
      reg4(lab, [tank, hull, cargo, sail], cfg, [[0, -0.7, 0], [0, 0.3, 0.7], [0, 1.0, 0.9], [0, 1.8, 0]]);
      lab.onTick(function (dt, el) {
        if (!st.playing || lab.getExplode() > 0.1) return;
        var sink = (st.pB - 1) * 0.55;
        hull.position.y = 2.35 - sink + Math.sin(el * 2.2) * 0.06;
        cargo.position.y = hull.position.y + 0.6;
        sail.position.y = hull.position.y + 1.15;
      });
    },

    // 24. Ecosphere Bottle / Environment
    eco_recycle: function (lab, cfg, st) {
      var s = lab.scene; addDesk(s);
      var jar = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.5, 3.4, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.25, side: THREE.DoubleSide }));
      jar.position.y = 1.75;
      var gravel = new THREE.Mesh(new THREE.CylinderGeometry(1.46, 1.44, 0.55, 24), new THREE.MeshStandardMaterial({ map: Lab3DTex.stone("#78716c") }));
      gravel.position.y = 0.3;
      var plants = new THREE.Group();
      var lfMat = new THREE.MeshStandardMaterial({ map: Lab3DTex.leaf() });
      [-0.5, 0, 0.5].forEach(function (x) {
        var p = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.4, 8), lfMat); p.position.set(x, 1.25, 0); plants.add(p);
      });
      var sun = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 20), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      sun.position.set(2.4, 3.8, 0);
      s.add(jar, gravel, plants, sun);
      reg4(lab, [jar, gravel, plants, sun], cfg, [[0, 0.5, 1.1], [0, -0.7, 0], [0, 0.8, 0], [1.1, 1.1, 0]]);
      lab.onTick(function (dt, el) { if (st.playing) { plants.scale.y = 0.7 + st.pA * 0.4; sun.rotation.y += dt; } });
    },

    // 25. Heat Conduction & Thermal Bar
    heat_conduction: function (lab, cfg, st) {
      var s = lab.scene; addDesk(s);
      var lamp = new THREE.Group(); lamp.position.set(-1.8, 0.45, 0);
      lamp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 0.85, 24), new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.5 })));
      var fl = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.6, 14), new THREE.MeshBasicMaterial({ color: 0xf97316 })); fl.position.y = 0.75; lamp.add(fl);
      var barMat = new THREE.MeshStandardMaterial({ map: Lab3DTex.metal("#d97706"), metalness: 0.7, roughness: 0.25, emissive: 0xef4444, emissiveIntensity: 0.1 });
      var bar = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.25, 0.35), barMat); bar.position.set(0.3, 1.75, 0);
      var stand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 14), new THREE.MeshStandardMaterial({ map: Lab3DTex.metal("#64748b"), metalness: 0.7 })); stand.position.set(2.4, 1.1, 0);
      var thermo = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.0, 12), new THREE.MeshStandardMaterial({ color: 0xef4444 })); thermo.position.set(1.2, 2.6, 0);
      s.add(lamp, bar, stand, thermo);
      reg4(lab, [lamp, bar, stand, thermo], cfg, [[-1.1, -0.4, 0.6], [0, 0.9, 0], [1.1, -0.4, 0], [0.8, 1.3, 0.5]]);
      lab.onTick(function (dt, el) {
        if (!st.playing) return;
        fl.scale.y = 0.7 + st.pA * 0.5 + Math.sin(el * 18) * 0.12;
        barMat.emissiveIntensity = Math.min(0.85, st.pA * 0.45);
      });
    },

    // 26. Beating Heart & Circulation
    health_heart: function (lab, cfg, st) {
      var s = lab.scene; s.add(new THREE.GridHelper(16, 16, 0x1e3a5f, 0x0f172a));
      var heart = new THREE.Mesh(new THREE.SphereGeometry(1.15, 28, 28), new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.42 }));
      heart.scale.set(0.92, 1.18, 0.85); heart.position.y = 2.0;
      var aorta = new THREE.Group(); addTube(aorta, [[0, 2.8, 0], [0.4, 3.6, 0], [0.85, 3.2, -0.2]], 0.22, 0xef4444);
      var vein = new THREE.Group(); addTube(vein, [[-0.5, 2.8, 0], [-0.7, 3.6, 0]], 0.2, 0x3b82f6);
      var shield = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.06, 10, 48), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.4 }));
      shield.position.y = 2.0;
      s.add(heart, aorta, vein, shield);
      reg4(lab, [heart, aorta, vein, shield], cfg, [[0, 0, 0.8], [0.9, 1.0, 0], [-0.9, 1.0, 0], [0, -0.8, -0.8]]);
      lab.onTick(function (dt, el) {
        if (!st.playing) return;
        var b = 1 + Math.sin(el * 4.5 * st.pA) * 0.11;
        heart.scale.set(0.92 * b, 1.18 * b, 0.85 * b);
      });
    },

    // 27. Optics Laser Rail
    optics_bench: function (lab, cfg, st) {
      var s = lab.scene;
      var rail = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.24, 1.3), new THREE.MeshStandardMaterial({ map: Lab3DTex.metal("#475569"), metalness: 0.75 }));
      rail.position.y = 0.12;
      var laser = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.1, 20), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7 }));
      laser.rotation.z = Math.PI / 2; laser.position.set(-3.2, 1.45, 0);
      var prism = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.45, 3), new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.48, roughness: 0.06, clearcoat: 1 }));
      prism.position.set(0, 1.45, 0);
      var scr = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.2, 2.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
      scr.position.set(3.4, 1.45, 0);
      var beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.4, 10), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      beam.rotation.z = Math.PI / 2; beam.position.set(0.1, 1.45, 0);
      s.add(rail, laser, prism, scr, beam);
      reg4(lab, [rail, laser, prism, scr], cfg, [[0, -0.7, 0], [-1.2, 0.4, 0], [0, 1.2, 0.5], [1.2, 0.4, 0]]);
      lab.onTick(function () { prism.rotation.y = (st.pB - 1) * 1.2; });
    },

    // 28. Ancient Drip Water Clock (水钟)
    water_clock: function (lab, cfg, st) {
      var s = lab.scene; addDesk(s);
      var upper = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.2, 1.35, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.42, side: THREE.DoubleSide }));
      upper.position.y = 3.2;
      var lower = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.92, 1.8, 28, 1, true), new THREE.MeshPhysicalMaterial({ map: Lab3DTex.beakerScale(), color: 0xe0f2fe, transparent: true, opacity: 0.45, side: THREE.DoubleSide }));
      lower.position.y = 0.95;
      var water = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.86, 1.0, 24), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.65 }));
      water.position.y = 0.55;
      var drop = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      s.add(upper, lower, water, drop);
      reg4(lab, [upper, drop, lower, water], cfg, [[0, 1.1, 0], [0, 0.4, 0.9], [0, -0.4, 0.7], [0, -0.2, -0.7]]);
      var fill = 0.15;
      lab.onTick(function (dt, el) {
        if (!st.playing) return;
        drop.position.set(0, 2.5 - ((el * 1.4 * st.pA) % 1) * 1.8, 0);
        fill = (fill + dt * 0.08 * st.pA) % 1;
        water.scale.y = 0.1 + fill * 1.4; water.position.y = 0.08 + (water.scale.y * 0.5);
      });
    },

    // 29. Engineering Truss Tower
    tower_truss: function (lab, cfg, st) {
      var s = lab.scene;
      var base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.35, 4.4), new THREE.MeshStandardMaterial({ map: Lab3DTex.stone("#334155") }));
      base.position.y = 0.18;
      var t1 = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.45, 1.8, 4, 1, true), new THREE.MeshStandardMaterial({ color: 0x38bdf8, wireframe: true }));
      t1.position.y = 1.25;
      var t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.0, 1.8, 4, 1, true), new THREE.MeshStandardMaterial({ color: 0xf59e0b, wireframe: true }));
      t2.position.y = 3.05;
      var deck = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 1.5), new THREE.MeshStandardMaterial({ color: 0x10b981 }));
      deck.position.y = 4.05;
      s.add(base, t1, t2, deck);
      reg4(lab, [base, t1, t2, deck], cfg, [[0, -0.7, 0], [0, 0.2, 0], [0, 1.0, 0], [0, 1.8, 0]]);
      lab.onTick(function (dt, el) { if (st.playing) { t2.rotation.y = Math.sin(el * 3 * st.pA) * 0.05; } });
    },

    // 30. Chemistry Reaction Lab Bench
    chem_reaction: function (lab, cfg, st) {
      var s = lab.scene; addDesk(s);
      var rack = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.25, 1.5), new THREE.MeshStandardMaterial({ map: Lab3DTex.wood("#92400e", "#451a03") }));
      rack.position.y = 0.13;
      var f1 = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.82, 1.85, 24), new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, roughness: 0.1 }));
      f1.position.set(-1.35, 1.15, 0);
      var f2 = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.82, 1.85, 24), new THREE.MeshPhysicalMaterial({ color: 0xa855f7, transparent: true, opacity: 0.55, roughness: 0.1 }));
      f2.position.set(1.35, 1.15, 0);
      var mol = new THREE.Group(); mol.position.set(0, 2.85, 0);
      mol.add(new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 20), new THREE.MeshStandardMaterial({ color: 0xef4444 })));
      [-0.55, 0.55].forEach(function (x) {
        var a = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
        a.position.set(x, 0.22, 0); mol.add(a);
      });
      s.add(rack, f1, f2, mol);
      reg4(lab, [rack, f1, f2, mol], cfg, [[0, -0.6, 0], [-1.1, 0.5, 0.4], [1.1, 0.5, 0.4], [0, 1.2, 0]]);
      lab.onTick(function (dt) { if (st.playing) { mol.rotation.y += dt * 1.2 * st.pA; f2.material.color.setHSL((0.72 + st.pB * 0.25) % 1, 0.72, 0.55); } });
    }
  };

  function mount(cfg) {
    var wrap = document.getElementById("canvas-wrap");
    var infoTitle = document.getElementById("infoTitle");
    var infoTag = document.getElementById("infoTag");
    var infoBody = document.getElementById("infoBody");

    var isSpace = (cfg.scene === "earth_moon_sun");
    var lab = Lab3D.create(wrap, {
      bg: isSpace ? 0x050814 : 0x0b1120,
      cameraPos: isSpace ? [0, 6.8, 12.2] : [2.8, 4.0, 8.2],
      target: [0.3, isSpace ? 0 : 1.6, 0],
      minDistance: 3.5,
      maxDistance: 26,
      ambientIntensity: 0.72,
      onSelect: function (p) { infoTitle.textContent = p.name; infoTag.textContent = p.tag; infoBody.textContent = p.desc; }
    });

    var st = { playing: true, pA: 1.0, pB: 1.0 };
    (SCENES[cfg.scene] || SCENES.chem_reaction)(lab, cfg, st);

    var exploded = false;
    var btnExp = document.getElementById("btnExplode");
    if (btnExp) btnExp.onclick = function () { exploded = !exploded; lab.setExplode(exploded ? 1 : 0); this.textContent = exploded ? "🧲 复位合拢" : "💥 一键拆解"; };
    var btnPlay = document.getElementById("btnPlay");
    if (btnPlay) btnPlay.onclick = function () { st.playing = !st.playing; this.textContent = st.playing ? "⏸ 暂停动态" : "▶ 继续动态"; };
    var rngA = document.getElementById("rngA"), valA = document.getElementById("valA");
    if (rngA) rngA.oninput = function () { st.pA = parseFloat(this.value) / 10; if (valA) valA.textContent = st.pA.toFixed(1) + "x"; };
    var rngB = document.getElementById("rngB"), valB = document.getElementById("valB");
    if (rngB) rngB.oninput = function () { st.pB = parseFloat(this.value) / 10; if (valB) valB.textContent = Math.round(st.pB * 100) + "%"; };
    document.querySelectorAll("[data-pick]").forEach(function (b) { b.onclick = function () { lab.selectById(b.dataset.pick); }; });
  }

  global.Lab3DScenes = { mount: mount };
})(window);
