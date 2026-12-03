/* Shared Three.js 3D Interactive Science Lab Core */
(function (global) {
  "use strict";

  function createLab(container, opts) {
    opts = opts || {};
    var bgHex = opts.bg != null ? opts.bg : 0x0b1120;
    var fov = opts.fov || 45;
    var camPos = opts.cameraPos || [0, 3.5, 9];
    var camTarget = opts.target || [0, 0, 0];

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(bgHex);
    if (opts.fog) {
      scene.fog = new THREE.FogExp2(bgHex, opts.fog);
    }

    var w = container.clientWidth || window.innerWidth;
    var h = container.clientHeight || window.innerHeight;
    var camera = new THREE.PerspectiveCamera(fov, w / h, 0.1, 300);
    camera.position.set(camPos[0], camPos[1], camPos[2]);

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = opts.shadows !== false;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (THREE.ACESFilmicToneMapping) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = opts.exposure || 1.12;
    }
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    var controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(camTarget[0], camTarget[1], camTarget[2]);
    controls.minDistance = opts.minDistance || 2.2;
    controls.maxDistance = opts.maxDistance || 36;
    if (opts.maxPolarAngle) controls.maxPolarAngle = opts.maxPolarAngle;

    // Standard studio 3-point lighting unless custom
    if (opts.lighting !== "custom") {
      var amb = new THREE.AmbientLight(0xffffff, opts.ambientIntensity != null ? opts.ambientIntensity : 0.65);
      scene.add(amb);
      var key = new THREE.DirectionalLight(0xffffff, 1.05);
      key.position.set(6, 10, 7);
      key.castShadow = true;
      key.shadow.mapSize.width = 1024;
      key.shadow.mapSize.height = 1024;
      scene.add(key);
      var fill = new THREE.DirectionalLight(0x93c5fd, 0.45);
      fill.position.set(-7, 4, -5);
      scene.add(fill);
      var rim = new THREE.DirectionalLight(0xfde68a, 0.3);
      rim.position.set(0, -5, -8);
      scene.add(rim);
    }

    // Registered interactive parts
    var parts = [];
    var pickMeshes = [];
    var selectedPart = null;
    var hoveredPart = null;
    var explodeTarget = 0;
    var explodeCurrent = 0;
    var onSelectCb = opts.onSelect || function () {};

    function registerPart(obj, info) {
      var rec = {
        id: info.id,
        name: info.name,
        tag: info.tag || "核心结构",
        desc: info.desc || "",
        object: obj,
        basePos: obj.position.clone(),
        explodeVec: info.explodeVec ? new THREE.Vector3(info.explodeVec[0], info.explodeVec[1], info.explodeVec[2]) : new THREE.Vector3(0, 0, 0),
        meshes: []
      };
      obj.traverse(function (child) {
        if (child.isMesh) {
          child.userData.__labPart = rec;
          if (child.material && child.material.emissive) {
            child.userData.__origEmissive = child.material.emissive.clone();
            child.userData.__origEmissiveIntensity = child.material.emissiveIntensity != null ? child.material.emissiveIntensity : 1;
          }
          rec.meshes.push(child);
          pickMeshes.push(child);
        }
      });
      parts.push(rec);
      return rec;
    }

    function applyHighlight(part, mode) {
      if (!part) return;
      part.meshes.forEach(function (m) {
        if (!m.material || !m.material.emissive) return;
        if (mode === "select") {
          m.material.emissive.setHex(0x38bdf8);
          m.material.emissiveIntensity = 0.42;
        } else if (mode === "hover") {
          m.material.emissive.setHex(0x7dd3fc);
          m.material.emissiveIntensity = 0.22;
        } else {
          if (m.userData.__origEmissive) m.material.emissive.copy(m.userData.__origEmissive);
          m.material.emissiveIntensity = m.userData.__origEmissiveIntensity != null ? m.userData.__origEmissiveIntensity : 1;
        }
      });
    }

    function selectPart(part) {
      if (selectedPart && selectedPart !== part) applyHighlight(selectedPart, "none");
      selectedPart = part;
      if (selectedPart) {
        applyHighlight(selectedPart, "select");
        onSelectCb(selectedPart);
      }
    }

    function selectById(id) {
      var found = parts.find(function (p) { return p.id === id; });
      if (found) selectPart(found);
    }

    // Raycaster for hover + click (distinguish click from drag)
    var raycaster = new THREE.Raycaster();
    var pointer = new THREE.Vector2();
    var downXY = { x: 0, y: 0 };

    function getHit(clientX, clientY) {
      var rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      var hits = raycaster.intersectObjects(pickMeshes, false);
      for (var i = 0; i < hits.length; i++) {
        if (hits[i].object.visible && hits[i].object.userData.__labPart) {
          return hits[i].object.userData.__labPart;
        }
      }
      return null;
    }

    renderer.domElement.addEventListener("pointerdown", function (e) {
      downXY.x = e.clientX;
      downXY.y = e.clientY;
    });

    renderer.domElement.addEventListener("pointermove", function (e) {
      var hit = getHit(e.clientX, e.clientY);
      if (hit !== hoveredPart) {
        if (hoveredPart && hoveredPart !== selectedPart) applyHighlight(hoveredPart, "none");
        hoveredPart = hit;
        if (hoveredPart && hoveredPart !== selectedPart) applyHighlight(hoveredPart, "hover");
        container.classList.toggle("pointer", !!hoveredPart);
      }
    });

    renderer.domElement.addEventListener("pointerup", function (e) {
      var dist = Math.hypot(e.clientX - downXY.x, e.clientY - downXY.y);
      if (dist > 6) return;
      var hit = getHit(e.clientX, e.clientY);
      if (hit) selectPart(hit);
    });

    // Camera fly-to tween
    var flyState = null;
    function flyTo(posArr, targetArr, duration) {
      flyState = {
        t: 0,
        dur: duration || 0.75,
        startPos: camera.position.clone(),
        endPos: new THREE.Vector3(posArr[0], posArr[1], posArr[2]),
        startTgt: controls.target.clone(),
        endTgt: new THREE.Vector3(targetArr[0], targetArr[1], targetArr[2])
      };
    }

    function setExplode(val) {
      explodeTarget = Math.max(0, Math.min(1, val));
    }

    // Resize handling
    function onResize() {
      var nw = container.clientWidth || window.innerWidth;
      var nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    }
    window.addEventListener("resize", onResize);

    // Animation loop
    var tickCbs = [];
    var clock = new THREE.Clock();
    function onTick(fn) { tickCbs.push(fn); }

    function animate() {
      requestAnimationFrame(animate);
      var dt = Math.min(clock.getDelta(), 0.05);
      var elapsed = clock.elapsedTime;

      // Explode lerp
      if (Math.abs(explodeCurrent - explodeTarget) > 0.0005) {
        explodeCurrent += (explodeTarget - explodeCurrent) * Math.min(1, dt * 7);
        parts.forEach(function (p) {
          p.object.position.copy(p.basePos).addScaledVector(p.explodeVec, explodeCurrent);
        });
      }

      // Camera fly tween
      if (flyState) {
        flyState.t += dt / flyState.dur;
        var k = Math.min(1, flyState.t);
        var ease = 1 - Math.pow(1 - k, 3);
        camera.position.lerpVectors(flyState.startPos, flyState.endPos, ease);
        controls.target.lerpVectors(flyState.startTgt, flyState.endTgt, ease);
        if (k >= 1) flyState = null;
      }

      for (var i = 0; i < tickCbs.length; i++) {
        tickCbs[i](dt, elapsed);
      }

      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    return {
      scene: scene,
      camera: camera,
      renderer: renderer,
      controls: controls,
      registerPart: registerPart,
      selectPart: selectPart,
      selectById: selectById,
      setExplode: setExplode,
      getExplode: function () { return explodeTarget; },
      flyTo: flyTo,
      onTick: onTick,
      parts: parts
    };
  }

  global.Lab3D = { create: createLab };
})(window);
