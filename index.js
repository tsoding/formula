const BACKGROUND = "#101010"
const FOREGROUND = "#50FF50"
const HEIGHT = 600
const WIDTH = 600

console.log(game)
game.width = WIDTH
game.height = HEIGHT
const game1_ctx = game.getContext("2d")
console.log(game1_ctx)

console.log(game2)
game2.width = WIDTH
game2.height = HEIGHT
const game2_ctx = game2.getContext("2d")
console.log(game2_ctx)

function clear(ctx) {
    ctx.fillStyle = BACKGROUND
    ctx.fillRect(0, 0, game.width, game.height)
}

function point({x, y}, ctx) {
    const s = 20;
    ctx.fillRect(x - s/2, y - s/2, s, s)
    ctx.fillStyle = FOREGROUND
}

function line(p1, p2, ctx) {
    ctx.lineWidth = 3
    ctx.strokeStyle = FOREGROUND
    ctx.beginPath(); 
    ctx.moveTo(p1.x, p1.y)
    ctx.lineTo(p2.x, p2.y)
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
    return {
        x: x/z,
        y: y/z,
    }
}

const FPS = 60
let dz = 1;
let angle = 0;

document.getElementById("current-fps").innerHTML = "FPS: " + FPS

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

function draw(fs, vs, ctx) {
    for(const f of fs) {
        for(let i=0;i<f.length;++i){
            const a = vs[f[i]];
            const b = vs[f[(i+1)%f.length]]
            line(screen(project(translate_z(rotate_xz(a, angle), dz))),
                 screen(project(translate_z(rotate_xz(b, angle), dz))),
                ctx)
        } 
    }
}

function show_points(vs, ctx) {
    for (const v of vs) {
        point(screen(project(translate_z(rotate_xz(v, angle), dz))), ctx)
    }
}


function frame() {
    const dt = 1/FPS;
    // dz += 1*dt;
    angle += Math.PI*dt;
    clear(game1_ctx)
    clear(game2_ctx)

    // show_points(vs, game1_ctx)

    draw(fs, vs, game1_ctx)
    draw(fs1, vs1, game2_ctx)

    const val = document.getElementById("speed").value

    setTimeout(frame, val/FPS);
}
setTimeout(frame, 1000/FPS);
