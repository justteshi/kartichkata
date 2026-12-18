import * as THREE from 'three';

// Preserve the original procedural scene and interaction math.
export function mountPeonies() {
    const events = new AbortController();
    let disposed = false;
    let cleanup = () => {
    };
    const listen = (target, type, callback, options = {}) => target.addEventListener(type, callback, {
        ...options,
        signal: events.signal
    });
    const $ = i => document.getElementById(i), cv = $('c'), inp = $('t'), msg = $('msg');
    const FONT = '"Cormorant Garamond",Georgia,serif', FS = .045; // glyph height in world units
// the first line comes from the box at the bottom; add more lines here and they spread over the flowers
    const MORE = [
        "After all this time, I still can't tell what kind of person you are.",
        "I love how much I still don't know about you, and that I get to find out.",
        "If life writes rom-coms, I hope it hired a good screenwriter.",
        "Some people show up by chance; the curiosity they leave is no accident. You're proof.",
        "Your smile is a serious distraction, and I have no plans to fix that."];
    const NS = 1 + MORE.length, NV = Math.max(2, NS);
    const sentence = (i = 0) => ((i % NS ? MORE[i % NS - 1] : inp.value.trim().replace(/\s+/g, ' ')) || 'peony') + '  ';

// u = 0 base .. 1 tip along the petal, v = -1..1 across it
    function surf([th, phi, L, Wd, bend, cup, r0, y0, wave = 0, sd = 0], u, v) {
        const a = phi + bend * u, ca = Math.cos(a), sa = Math.sin(a), dx = Math.cos(th), dz = Math.sin(th);
        const R = r0 + L * u * sa, h = y0 + L * u * ca, lat = v * Wd,
            lift = cup * v * v * Wd + wave * Wd * Math.sin(v * 3.2 + sd) * u ** 1.5;
        return [dx * R - dz * lat - dx * ca * lift, h + sa * lift, dz * R + dx * lat - dz * ca * lift];
    }

    const petalShape = sd => (x, W, H) => {
        for (let i = 0; i <= 240; i++) {
            const t = i / 240 * Math.PI * 2;
            let u = Math.min(1, (.5 - .5 * Math.cos(t)) * 1.15);
            u *= 1 - (.06 * Math.sin(t * 5 + sd) ** 2 + .035 * Math.sin(t * 9 + sd * 2) ** 2) * u * u;
            const w = Math.min(1, Math.sqrt(u) * (1.3 - .35 * u) / .95);
            x.lineTo(u * W, H / 2 * (1 + Math.sin(t) * w))
        }
    };
    const leafShape = (x, W, H) => {
        for (let i = 0; i <= 200; i++) {
            const t = i / 200 * Math.PI * 2, u = .5 - .5 * Math.cos(t), w = Math.sin(Math.PI * u) ** .8 * .96;
            x.lineTo(u * W, H / 2 * (1 + Math.sin(t) * w))
        }
    };
    const fullShape = (x, W, H) => x.rect(0, 0, W, H);

// a texture: shape filled with a colour wash, then covered in rows of the sentence
    function makeTex(len, wid, shape, c0, c1, ink, start, vein, big = 1, si = 0) {
        const c = document.createElement('canvas');
        c.width = 768;
        c.height = Math.max(32, Math.round(768 * wid / len));
        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        tex.paint = () => {
            const x = c.getContext('2d'), W = c.width, H = c.height, px = FS * big / len * W, txt = sentence(si);
            x.clearRect(0, 0, W, H);
            x.save();
            x.beginPath();
            shape(x, W, H);
            x.closePath();
            x.clip();
            const g = x.createLinearGradient(0, 0, W, 0);
            g.addColorStop(0, c0);
            g.addColorStop(.5, c0);
            g.addColorStop(1, c1);
            x.fillStyle = g;
            x.fillRect(0, 0, W, H);
            if (vein) {
                x.strokeStyle = ink;
                x.globalAlpha = .55;
                x.lineWidth = px * .25;
                x.beginPath();
                x.moveTo(0, H / 2);
                x.lineTo(W, H / 2);
                x.stroke();
                x.globalAlpha = 1
            }
            x.fillStyle = ink;
            x.font = `italic 600 ${px}px ${FONT}`;
            x.textBaseline = 'middle';
            const long = txt.repeat(Math.ceil(W * 2 / Math.max(1, x.measureText(txt).width)) + 2);
            let off = start;
            for (let y = px * .62, r = 0; y < H + px; y += px * 1.08, r++) {
                if (!vein || Math.abs(y - H / 2) > px * .55) x.fillText(long.slice(off % txt.length), -(r * 37 % 60), y);
                off += 23
            }
            x.restore();
            x.beginPath();
            shape(x, W, H);
            x.closePath();
            x.strokeStyle = ink;
            x.globalAlpha = .6;
            x.lineWidth = Math.max(3, px * .12);
            x.stroke();
            x.globalAlpha = 1;
            tex.needsUpdate = true;
        };
        return tex;
    }

    function sheet(g, SU = 30, SV = 16) {
        const pos = [], uv = [], idx = [];
        for (let i = 0; i <= SU; i++) for (let j = 0; j <= SV; j++) {
            const u = i / SU, v = -1 + 2 * j / SV;
            pos.push(...surf(g, u, v));
            uv.push(u, (v + 1) / 2)
        }
        for (let i = 0; i < SU; i++) for (let j = 0; j < SV; j++) {
            const a = i * (SV + 1) + j, b = a + SV + 1;
            idx.push(a, b, a + 1, b, b + 1, a + 1)
        }
        return geo(pos, uv, idx);
    }

    function geo(pos, uv, idx) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        g.setIndex(idx);
        g.computeVertexNormals();
        return g
    }

    function start() {
        if (disposed) return;
        msg.hidden = true;
        const renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true});
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
        renderer.outputEncoding = THREE.sRGBEncoding;
        const aniso = renderer.capabilities.getMaxAnisotropy();
        const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 50);
        scene.add(new THREE.HemisphereLight(0xfff4f0, 0x9a5560, .8));
        const sun = new THREE.DirectionalLight(0xfff6f0, .7);
        sun.position.set(1.5, 3, 2.5);
        scene.add(sun);
        const rim = new THREE.DirectionalLight(0xffb3b8, .5);
        rim.position.set(-2, 1, -2);
        scene.add(rim);
        const flower = new THREE.Group();
        flower.position.y = .15;
        scene.add(flower);
        const texs = [], parts = [];
        const mat = tex => {
            tex.anisotropy = aniso;
            texs.push(tex);
            return new THREE.MeshStandardMaterial({
                map: tex,
                emissiveMap: tex,
                emissive: 0x2a2a2a,
                side: THREE.DoubleSide,
                alphaTest: .5,
                roughness: .75
            })
        };
        const add = (grp, g, m, delay, kind) => {
            const mesh = new THREE.Mesh(g, m);
            mesh.scale.setScalar(.001);
            grp.add(mesh);
            mesh.userData.grp = grp;
            parts.push({mesh, delay, kind, grp, from: 0, rel: delay, ph: Math.random() * 6});
            return mesh
        };

        // shared materials
        let seed = 7;
        const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5;
        const tiers = [['#f07f8f', '#fff0ec', '#8a1f3c'], ['#ec6b80', '#ffe3df', '#9a2843'], ['#e65670', '#ffd6d4', '#86203a'], ['#df4565', '#ffcfd0', '#741431']];
        const pm = tiers.flatMap((c, ti) => [...Array(NV).keys()].map(v => mat(makeTex(.55 - .12 * ti, .62, petalShape(ti * 3 + v * 5), ...c, ti * 31 + v * 57, false, [2.3, 1.5, 1, 1][ti], v))));  // outer petals carry big, readable lines
        const stemM = mat(makeTex(1, .2, fullShape, '#5b3a33', '#4f7343', '#f3e4dc', 11));
        const leafM = mat(makeTex(.85, .6, leafShape, '#234d2e', '#4b8a55', '#dcf1da', 41, true, 1, 2));

        // one peony: ~100 ruffled petals in 10 rings, open and pale outside, a tight coral dome inside; stem and leaves below
        function peony(pos, rz, sc, d0, sd) {
            seed = sd;
            const grp = new THREE.Group();
            grp.userData.d0 = d0;
            grp.position.set(...pos);
            grp.rotation.set(0, sd, rz);
            grp.scale.setScalar(sc);
            flower.add(grp);
            const R = 10;
            for (let i = 0; i < R; i++) {
                const t = i / (R - 1), m = Math.round(14 - 7 * t), ti = Math.min(3, Math.floor(t * 4));
                for (let j = 0; j < m; j++) {
                    const g = [j * 2 * Math.PI / m + i * 1.3 + rnd() * .35, 1.55 - 1.45 * t + rnd() * .15, (.62 - .24 * t) * (1 + rnd() * .2), .3 - .08 * t, .25 - 1.25 * t + rnd() * .2, .35 + .5 * t, .03 + .05 * (1 - t), .13 * t, .5 + rnd() * .4, rnd() * 12];
                    add(grp, sheet(g, 24, 14), pm[ti * NV + j % NV], d0 + t * 1.3 + rnd() * .2, 'petal');
                    Object.assign(parts.at(-1), {
                        dir: new THREE.Vector3(Math.cos(g[0]), .25, Math.sin(g[0])),
                        rt: t,
                        si: j % NV,
                        th: g[0],
                        len: g[2] * sc,
                        mid: new THREE.Vector3(...surf(g, .5, 0))
                    });
                }
            }
            return grp;
        }

        // bouquet: three heads close together; long stems run down to a tied bundle
        const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
        const tube = (a, b, r0, r1, d0) => { // cylinder from a down to b, text running along it
            const len = a.distanceTo(b), g = new THREE.CylinderGeometry(r1, r0, len, 16, 1, true),
                uvA = g.attributes.uv;
            for (let i = 0; i < uvA.count; i++) {
                const u = uvA.getX(i), v = uvA.getY(i);
                uvA.setXY(i, v * len, u)
            }
            g.translate(0, -len / 2, 0);
            const m = add(flower, g, stemM, d0, 'stem');
            m.position.copy(a);
            m.quaternion.setFromUnitVectors(UP, a.clone().sub(b).normalize());
        };
        stemM.map.wrapS = THREE.RepeatWrapping;
        const heads = [[V(0, .38, 0), 0, 1, 0, 7], [V(-.5, .08, .28), .38, .86, .35, 11], [V(.52, .14, -.2), -.34, .9, .6, 23]];
        const tie = V(0, -1.05, 0);
        heads.forEach(([h, rz, sc, d0, sd], i) => {
            peony([h.x, h.y, h.z], rz, sc, d0, sd);
            const off = V((i - 1) * .035, 0, (i % 2) * .03);
            tube(h, tie.clone().add(off), .03, .028, d0);
            tube(tie.clone().add(off), V(off.x * 1.6, -2.05, off.z * 1.6), .03, .03, d0);
        });
        // leaves gathered around the bundle
        const lg = new THREE.Group();
        lg.position.set(0, tie.y - .2, 0);
        flower.add(lg);
        for (let i = 0; i < 10; i++) add(lg, sheet([i * 2.4 + .4, 1.35 + rnd() * .5, .55 + rnd() * .2, .21, .35, .15, .06, .14 - .06 * i, .25, i]), leafM, .1 + i * .06, 'leaf');
        // a few more leaves higher up, between the blooms and the bundle
        const lg2 = new THREE.Group();
        lg2.position.set(0, -.55, 0);
        flower.add(lg2);
        for (let i = 0; i < 5; i++) add(lg2, sheet([i * 1.26 + .9, 1.45 + rnd() * .3, .48 + rnd() * .12, .18, .35, .15, .08, -.06 * i, .25, i + 3]), leafM, .3 + i * .06, 'leaf');

        const repaint = () => texs.forEach(t => t.paint());
        repaint();
        let timer;
        listen(inp, 'input', () => {
            clearTimeout(timer);
            timer = setTimeout(repaint, 120)
        });

        function size() {
            const w = innerWidth, h = innerHeight;
            renderer.setSize(w, h, false);
            cam.aspect = w / h;
            K = Math.max(1, 1.05 / cam.aspect);
            cam.updateProjectionMatrix()
        }

        let K = 1, zoom = 1, zoomTo = 1;
        const Z = f => zoomTo = Math.max(.3, Math.min(2, zoomTo * f));
        size();
        listen(window, 'resize', size);

        let yaw = .4, tilt = 0, spin = .28, drag = null, last = performance.now(), clock = 0;
        // zoom: wheel, pinch, +/- keys
        const touches = new Map();
        let pinch = 0;
        listen(cv, 'wheel', e => {
            e.preventDefault();
            Z(Math.exp(e.deltaY * .0012))
        }, {passive: false});
        listen(window, 'keydown', e => {
            if (e.target === inp) return;
            if (e.key === '+' || e.key === '=') Z(1 / 1.25);
            if (e.key === '-') Z(1.25)
        });
        const spread = () => {
            const [a, b] = [...touches.values()];
            return Math.hypot(a[0] - b[0], a[1] - b[1])
        };
        listen(cv, 'pointerdown', e => {
            touches.set(e.pointerId, [e.clientX, e.clientY]);
            if (touches.size === 2) {
                pinch = spread();
                drag = null;
                return
            }
            drag = [e.clientX, e.clientY];
            spin = 0;
            cv.setPointerCapture(e.pointerId)
        });
        listen(window, 'pointercancel', e => touches.delete(e.pointerId));
        listen(window, 'pointerup', e => {
            touches.delete(e.pointerId);
            pinch = 0
        });
        listen(cv, 'pointermove', e => {
            if (touches.has(e.pointerId)) touches.set(e.pointerId, [e.clientX, e.clientY]);
            if (touches.size === 2 && pinch) {
                const d = spread();
                Z(pinch / d);
                pinch = d;
                return
            }
            if (!drag) return;
            const dx = e.clientX - drag[0], dy = e.clientY - drag[1];
            yaw += dx * .008;
            tilt = Math.max(-.5, Math.min(.6, tilt + dy * .005));
            spin = spin * .5 + dx * .3;
            drag = [e.clientX, e.clientY]
        });
        listen(window, 'pointerup', () => drag = null);
        // the picked petal: a real petal, same colours and light, with the whole sentence written along it
        const fc = document.createElement('canvas');
        fc.width = 1024;
        fc.height = 700;
        const ftex = new THREE.CanvasTexture(fc);
        ftex.encoding = THREE.sRGBEncoding;
        ftex.anisotropy = aniso;
        const fshape = petalShape(4);
        ftex.paint = () => {
            const x = fc.getContext('2d'), W = fc.width, H = fc.height;
            x.clearRect(0, 0, W, H);
            x.save();
            x.beginPath();
            fshape(x, W, H);
            x.closePath();
            x.clip();
            const g = x.createLinearGradient(0, 0, W, 0);
            g.addColorStop(0, '#ec6b80');
            g.addColorStop(.45, '#f59aa6');
            g.addColorStop(1, '#fff0ec');
            x.fillStyle = g;
            x.fillRect(0, 0, W, H);
            x.strokeStyle = '#b8405a';
            x.globalAlpha = .18;
            x.lineWidth = 2;  // faint veins fanning from the base
            for (let i = -6; i <= 6; i++) {
                x.beginPath();
                x.moveTo(0, H / 2);
                x.quadraticCurveTo(W * .45, H / 2 + i * H * .05, W, H / 2 + i * H * .085);
                x.stroke()
            }
            x.globalAlpha = 1;
            const words = sentence(ftex.si || 0).trim().split(' ');
            let size = 96, lines;
            do {
                size -= 4;
                x.font = `italic 600 ${size}px ${FONT}`;
                lines = [];
                let l = '';
                for (const w of words) {
                    const tl = l ? l + ' ' + w : w;
                    if (x.measureText(tl).width > W * .6 && l) {
                        lines.push(l);
                        l = w
                    } else l = tl
                }
                lines.push(l)
            } while (lines.length * size * 1.15 > H * .58 && size > 28);
            x.fillStyle = '#7d1a36';
            x.textAlign = 'center';
            x.textBaseline = 'middle';
            lines.forEach((l, i) => x.fillText(l, W * .58, H / 2 + (i - (lines.length - 1) / 2) * size * 1.15));
            x.restore();
            x.beginPath();
            fshape(x, W, H);
            x.closePath();
            x.strokeStyle = '#9a2843';
            x.globalAlpha = .55;
            x.lineWidth = 5;
            x.stroke();
            x.globalAlpha = 1;
            ftex.needsUpdate = true;
        };
        texs.push(ftex);
        ftex.paint();
        // length 1 along x (base at left), slightly cupped, the tip curling back, a soft ruffle
        const fpos = [], fuv = [], fidx = [];
        for (let i = 0; i <= 24; i++) for (let j = 0; j <= 16; j++) {
            const u = i / 24, v = -1 + 2 * j / 16;
            fpos.push(u - .5, v * .34, -.09 * v * v - .12 * u * u + .015 * Math.sin(v * 7 + u * 4) * u);
            fuv.push(u, (v + 1) / 2)
        }
        for (let i = 0; i < 24; i++) for (let j = 0; j < 16; j++) {
            const a = i * 17 + j, b = a + 17;
            fidx.push(a, b, a + 1, b, b + 1, a + 1)
        }
        const feat = new THREE.Mesh(geo(fpos, fuv, fidx), new THREE.MeshStandardMaterial({
            map: ftex,
            emissiveMap: ftex,
            emissive: 0x3a3a3a,
            side: THREE.DoubleSide,
            alphaTest: .5,
            roughness: .75
        }));
        feat.visible = false;
        scene.add(feat);

        // tap a flower: its petals part, one lifts out and turns to you; tap again (or empty space) to close it
        const ray = new THREE.Raycaster(), tmp = new THREE.Vector3(), from = new THREE.Vector3(),
            to = new THREE.Vector3(), ctrl = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0),
            q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), qt = new THREE.Quaternion(),
            eu = new THREE.Euler();
        let picks = 0, focus = null, chosen = null, next = null, open = 0, down = null;
        listen(cv, 'pointerdown', e => down = [e.clientX, e.clientY, touches.size]);
        listen(cv, 'pointerup', e => {
            if (!down || down[2] > 1 || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
            ray.setFromCamera({x: e.clientX / innerWidth * 2 - 1, y: -(e.clientY / innerHeight) * 2 + 1}, cam);
            let hit = null;
            for (const h of ray.intersectObjects(flower.children, true)) {
                const img = h.object.material.map?.image;
                if (!img || !h.uv) continue;
                if (img.getContext('2d').getImageData(Math.min(img.width - 1, h.uv.x * img.width) | 0, Math.min(img.height - 1, (1 - h.uv.y) * img.height) | 0, 1, 1).data[3] < 128) continue; // see-through corner
                hit = parts.find(p => p.mesh === h.object);
                break;
            }
            if (hit?.kind !== 'petal' || hit.grp === focus) {
                next = null;
                if (focus) focus.closing = true;
                return
            }
            if (focus) {
                focus.closing = true;
                next = hit
            } else {
                focus = hit.grp;
                chosen = hit;
                ftex.si = picks++ % NS;
                ftex.paint()
            }
        });
        listen(window, 'keydown', e => {
            if (e.key === 'Escape' && focus) focus.closing = true
        });

        const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - (1 - t) ** 3;
        cleanup = () => {
            clearTimeout(timer);
            renderer.setAnimationLoop(null);
            scene.traverse(object => {
                object.geometry?.dispose();
            });
            new Set([...parts.map(p => p.mesh.material), feat.material]).forEach(material => material.dispose());
            texs.forEach(texture => texture.dispose());
            renderer.dispose();
        };
        renderer.setAnimationLoop(now => {
            const dt = Math.min(.05, (now - last) / 1000);
            last = now;
            clock += dt;
            if (!drag) {
                spin += ((focus ? 0 : .28) - spin) * Math.min(1, dt * 1.2);
                yaw += spin * dt
            }
            zoom += (zoomTo - zoom) * Math.min(1, dt * 8);
            const r = K * zoom * 1.5, ly = -.5 + .9 * Math.max(0, 1 - zoom) / .7;
            cam.position.set(0, 2.1 * r, 4.2 * r);
            cam.lookAt(0, ly, 0);
            flower.rotation.set(tilt + .03 * Math.sin(clock * .7), yaw, .02 * Math.sin(clock * .5));
            open = Math.max(0, Math.min(1, open + (focus && !focus.closing ? dt / 2.2 : -dt / 1.6)));
            if (focus?.closing && open <= 0) {
                focus.closing = false;
                focus = null;
                chosen = null;
                if (next) {
                    focus = next.grp;
                    chosen = next;
                    ftex.si = picks++ % NS;
                    ftex.paint();
                    next = null
                }
            }
            const sm = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), part = sm(open / .45),
                lift = sm((open - .3) / .7);
            for (const p of parts) {
                const b = p.from + (1 - p.from) * ease((clock - p.delay) / 1.6),
                    br = p.kind === 'petal' ? 1 + .015 * Math.sin(clock * 1.3 + p.ph) : 1;
                let sc = b * br;
                if (p.grp === focus && p.kind === 'petal') {
                    // petals near the picked one are pushed aside, as if by fingers; the rest just loosen
                    const d = Math.atan2(Math.sin(p.th - chosen.th), Math.cos(p.th - chosen.th)),
                        w = Math.exp(-((d / 1) ** 2)) * (1.1 - p.rt * .4);
                    p.mesh.rotation.y = -Math.sign(d) * part * (.95 * w + .05) + Math.sin(clock * 9 + p.ph) * .05 * w * lift * (1 - lift) * 4;
                    p.mesh.position.copy(p.dir).multiplyScalar(part * (.04 + .16 * w));
                    if (p === chosen) {
                        p.mesh.rotation.y = 0;
                        if (lift > 0) sc = 0
                    }
                } else if (p.dir) {
                    p.mesh.position.multiplyScalar(.9);
                    p.mesh.rotation.y *= .9
                }
                p.mesh.scale.setScalar(Math.max(.001, sc));
            }
            feat.visible = !!focus && lift > 0;
            if (feat.visible) {
                // from where it grew, up out of the flower, then drifting toward you, turning as it comes
                from.copy(chosen.mid);
                chosen.mesh.localToWorld(from);
                focus.getWorldPosition(tmp);
                to.copy(cam.position).sub(tmp).normalize().multiplyScalar(1.15).add(tmp);
                to.y += .08;
                ctrl.copy(from);
                ctrl.y += .7;
                const l = lift, a = (1 - l) ** 2, b = 2 * l * (1 - l), c = l * l;
                feat.position.set(a * from.x + b * ctrl.x + c * to.x, a * from.y + b * ctrl.y + c * to.y, a * from.z + b * ctrl.z + c * to.z);
                tmp.copy(chosen.dir).normalize();
                q0.setFromUnitVectors(X, tmp);
                chosen.grp.getWorldQuaternion(qt);
                q0.premultiply(qt);
                eu.set(-.25 + .06 * Math.sin(clock * .9), .22 * Math.sin(clock * .6), -.12 + .05 * Math.sin(clock * .75));
                q1.setFromEuler(eu).premultiply(cam.quaternion);
                feat.quaternion.copy(q0).slerp(q1, l);
                eu.set(Math.sin(l * Math.PI) * 1.1, 0, 0);
                feat.quaternion.multiply(qt.setFromEuler(eu)); // a twirl while it travels
                feat.scale.setScalar(chosen.len + (cam.position.distanceTo(to) * .21 - chosen.len) * l);
            }
            renderer.render(scene, cam);
        });
    }

    listen(document.getElementById('f'), 'submit', e => e.preventDefault());
    (document.fonts ? document.fonts.load(`italic 600 40px ${FONT}`).catch(() => {
    }) : Promise.resolve()).then(start);
    return () => {
        disposed = true;
        events.abort();
        cleanup();
    };
}
