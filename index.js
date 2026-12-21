const BACKGROUND = "#101010"
const FOREGROUND = "#50FF50"

// Camera settings
const FOV = Math.PI / 2; // Vertical field of view in radians (90° = original behaviour, smaller = less fisheye)
const FOCAL = 1 / Math.tan(FOV / 2); // Focal length used by project()
const NEAR = 0.1; // Near clipping plane in view space

console.log(game)
game.width = 800
game.height = 800
const ctx = game.getContext("2d")
console.log(ctx)

function clear() {
    ctx.fillStyle = BACKGROUND
    ctx.fillRect(0, 0, game.width, game.height)
}

function point({x, y}) {
    const s = 20;
    ctx.fillStyle = FOREGROUND
    ctx.fillRect(x - s/2, y - s/2, s, s)
}

function line(p1, p2) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = FOREGROUND
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
}

function screen(p) {
    // -1..1 => 0..2 => 0..1 => 0..w
    return {
        x: (p.x + 1)/2*game.width,
        y: (1 - (p.y + 1)/2)*game.height,
    }
}

function project({x, y, z}) {
    // Perspective divide. FOCAL turns the field of view into screen range:
    // with FOV = 90° FOCAL = 1 and this is the original x/z, y/z mapping.
    return {
        x: x/z*FOCAL,
        y: y/z*FOCAL,
    }
}

function clip_near(a, b) {
    // Clip segment a->b against the near plane (z = NEAR) in view space.
    // Without this, points behind the camera (z <= 0) get divided by a
    // negative z and are mirrored to the wrong side of the screen (issue #3).
    if (a.z < NEAR && b.z < NEAR) return null;
    if (a.z < NEAR) {
        const t = (NEAR - a.z)/(b.z - a.z);
        a = {x: a.x + (b.x - a.x)*t, y: a.y + (b.y - a.y)*t, z: NEAR};
    } else if (b.z < NEAR) {
        const t = (NEAR - b.z)/(a.z - b.z);
        b = {x: b.x + (a.x - b.x)*t, y: b.y + (a.y - b.y)*t, z: NEAR};
    }
    return [a, b];
}

const FPS = 60;


function translate_z({x, y, z}, dz) {
    return {x, y, z: z + dz};
}

function rotate_xz({x, y, z}, angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return {
        x: x*c-z*s,
        y,
        z: x*s+z*c,
    };
}

let dz = 1;
let angle = 0;

function frame() {
    const dt = 1/FPS;
    // dz += 1*dt;
    angle += Math.PI*dt;
    clear()
    // for (const v of vs) {
    //     point(screen(project(translate_z(rotate_xz(v, angle), dz))))
    // }
    const vertices = vs.map(v => translate_z(rotate_xz(v, angle), dz));
    for (const f of fs) {
        for (let i = 0; i < f.length; ++i) {
            const segment = clip_near(vertices[f[i]], vertices[f[(i+1)%f.length]]);
            if (!segment) continue;
            line(screen(project(segment[0])), screen(project(segment[1])));
        }
    }
    setTimeout(frame, 1000/FPS);
}
setTimeout(frame, 1000/FPS);
