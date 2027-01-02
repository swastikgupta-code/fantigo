class Vec
{
    constructor(x,y)
    {
        this.x = x;
        this.y = y;
    }
    get length()
    {
        return Math.hypot(this.x,this.y)
    }
    add(v)
    {
        return new Vec(this.x+v.x,this.y+v.y);
    }
    sub(v)
    {
        return new Vec(this.x-v.x,this.y-v.y);
    }
    mul(v)
    {
        return new Vec(this.x*v.x,this.y*v.y);
    }
    div(v)
    {
        return new Vec(this.x/v.x,this.y/v.y);
    }
    dot(v)
    {
        return (this.x*v.x+this.y*v.y);
    }
    cross(v)
    {
        return this.x*v.y-this.y*v.x;
    }
    abs()
    {
        return new Vec(Math.abs(this.x),Math.abs(this.y));
    }
    scale(s)
    {
        return new Vec(this.x*s,this.y*s);
    }
    static min(v1,v2)
    {
        return new Vec(Math.min(v1.x,v2.x),Math.min(v1.y,v2.y));
    }
    static max(v1,v2)
    {
        return new Vec(Math.max(v1.x,v2.x),Math.max(v1.y,v2.y));
    }
    static mix(v1,v2,t)
    {
        return new Vec(v1.x*(1.0-t)+v2.x*t,v1.y*(1.0-t)+v2.y*t);
    }
    normalize()
    {
        if(this.length==0.0) return new Vec(0.0,0.0);
        return new Vec(this.x/this.length,this.y/this.length);
    }
}
class Vec3
{
    constructor(x,y,z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }
    get length()
    {
        return Math.hypot(this.x,this.y,this.z);
    }
    add(v)
    {
        return new Vec3(this.x+v.x,this.y+v.y,this.z+(v.z??0.0));
    }
    sub(v)
    {
        return new Vec3(this.x-v.x,this.y-v.y,this.z-(v.z??0.0));
    }
    mul(v)
    {
        return new Vec3(this.x*v.x,this.y*v.y,this.z*(v.z??0.0));
    }
    div(v)
    {
        return new Vec3(this.x/v.x,this.y/v.y,this.z/(v.z??0.0));
    }
    dot(v)
    {
        return (this.x*v.x+this.y*v.y+this.z*(v.z??0.0));
    }
    cross(v)
    {
        return new Vec3(this.y*v.z-this.z*v.y,this.z*v.x-this.x*v.z,this.x*v.y-this.y*v.x);
    }
    abs()
    {
        return new Vec3(Math.abs(this.x),Math.abs(this.y),Math.abs(this.z));
    }
    scale(s)
    {
        return new Vec3(this.x*s,this.y*s,this.z*s);
    }
    static min(v1,v2)
    {
        return new Vec3(Math.min(v1.x,v2.x),Math.min(v1.y,v2.y),Math.min(v1.z,v2.z));
    }
    static max(v1,v2)
    {
        return new Vec3(Math.max(v1.x,v2.x),Math.max(v1.y,v2.y),Math.max(v1.z,v2.z));
    }
    static mix(v1,v2,t)
    {
        return new Vec3(v1.x*(1.0-t)+v2.x*t,v1.y*(1.0-t)+v2.y*t,v1.z*(1.0-t)+v2.z*t);
    }
    normalize()
    {
        if(this.length==0.0) return new Vec3(0.0,0.0,0.0);
        return new Vec3(this.x/this.length,this.y/this.length,this.z/this.length);
    }
}
class Colliders
{
    static is_inside_rect(p,b)
    {
        let d = p.abs().sub(b.abs());
        return (d.x<=0.0 && d.y<=0.0);
    }
    static is_inside_para(p,width,height,skew)
    {
        return (Math.abs(p.y)<=height) && (Math.abs(p.x*height-p.y*skew)<=width*height);
    }
    static is_inside_circle(p,r)
    {
        return p.length<=r;
    }
    static is_inside_capsule(p,a,b,r)
    {
        let line = b.sub(a);
        let point = p.sub(a);
        let t = Math.min(Math.max(point.dot(line)/line.dot(line),0.0),1.0) || 0.0;
        let closest = point.sub(line.scale(t));
        return closest.length<=r;
    }
}
class Sdf
{
    static para(p,width,height,skew)
    {
        var slant = new Vec(skew,height);
        var point = new Vec(p.x,p.y);
        if(point.y<0.0)
            point = point.scale(-1.0);
        var dis_top = point.sub(slant);
        dis_top.x -= Math.min(Math.max(dis_top.x,-width),width);
        var closest = new Vec(dis_top.dot(dis_top),-dis_top.y);
        var cross = point.x*slant.y-slant.x*point.y;
        if(cross<0.0)
            point = point.scale(-1.0);
        var dist_side = new Vec(point.x-width,point.y);
        var t = Math.min(Math.max(dist_side.dot(slant)/slant.dot(slant),-1.0),1.0);
        dist_side = dist_side.sub(slant.scale(t));
        var side = new Vec(dist_side.dot(dist_side),height*width-Math.abs(cross));
        closest = Vec.min(closest,side);
        return Math.sqrt(closest.x)*Math.sign(-closest.y);
    }
    static roundbox(p,b,r)
    {
        let d = {x: Math.abs(p.x)-b.x,y: Math.abs(p.y)-b.y,z: Math.abs(p.z)-b.z};
        let outer = {x: Math.max(d.x,0.0), y: Math.max(d.y,0.0),z: Math.max(d.z,0.0)};
        let out_len = Math.sqrt(outer.x*outer.x + outer.y*outer.y + outer.z*outer.z);
        let inner = Math.min(Math.max(d.x,Math.max(d.y,d.z)),0.0);
        return out_len + inner-r;
    }
}
class House
{
    constructor(pos,scale)
    {
        this.pos = pos;
        this.scale = scale;
    }
    sdf(p)
    {
        let hp = {x: (p.x-this.pos.x)/this.scale,y: (p.y-this.pos.y+0.45)/this.scale - 0.45,z: (p.z-this.pos.z)/this.scale}
        let size = {x: 0.95,y: 0.65,z:0.45};
        let wt = 0.08;
        let outer = Sdf.roundbox(hp,size,0.02);
        let inner = Sdf.roundbox(hp,{x: size.x-wt,y: size.y-wt,z: size.z-wt},0.01);
        return Math.max(outer,-inner)*this.scale;
    }
}
class Capsule
{
    constructor(pos,r,h,a)
    {
        this.pos = pos;
        this.vel = new Vec3(0.0,0.0,0.0);
        this.rad = r;
        this.height = h;
        this.an = a;
        this.blocked_dir = [false,false,false,false,false,false]; // top left down right inwards outwards
        this.r = r;
        this.health = 100.0;
        this.facing = 1.0;
        this.ani_state = 0.0;
        this.ani_time = 0.0;
        this.mana = 100.0;
        this.yaw = 0.0;
        this.gravity = 1.2;
        this.age = 0.0;
        this.morphed = false;
        this.type = "default";
    }
    get a()
    {
        return new Vec3(this.pos.x-this.height*Math.sin(this.an)/2,this.pos.y+this.height*Math.cos(this.an)/2,this.pos.z ??0.0);
    }
    get b()
    {
        return new Vec3(this.pos.x+this.height*Math.sin(this.an)/2,this.pos.y-this.height*Math.cos(this.an)/2,this.pos.z??0.0);
    }
    get_closest(platform)
    {
        let a = this.a;
        let b = this.b;
        let t0 = 0.0;
        let t1 = 1.0;
        let inv_phi = 0.61803398875;
        let c = t1 - inv_phi*(t1-t0);
        let d = t0 + inv_phi*(t1-t0);
        let sdfc = platform.sdf(Vec3.mix(a,b,c));
        let sdfd = platform.sdf(Vec3.mix(a,b,d));
        for(var i = 0;i<15;i++)
        {
            if(sdfc<sdfd)
            {
                t1 = d;
                d=c;
                sdfd = sdfc;
                c = t1 - inv_phi*(t1-t0);
                sdfc = platform.sdf(Vec3.mix(a,b,c));
            }
            else
            {
                t0 = c;
                c=d;
                sdfc = sdfd;
                d = t0 + inv_phi*(t1-t0);
                sdfd = platform.sdf(Vec3.mix(a,b,d));
            }
        }
        if(sdfc<sdfd) return [Vec3.mix(a,b,c),sdfc];
        else return [Vec3.mix(a,b,d),sdfd];
    }
    is_colliding_para(cen,width,height,skew)
    {
        let a = this.a;
        let b = this.b;
        let pa = cen.sub(a);
        let pb = cen.sub(b);
        if(Colliders.is_inside_para(pa,width,height,skew) || Colliders.is_inside_para(pb,width,height,skew))
        {
            return true;
        }
        let t0 = 0.0;
        let t1 = 1.0;
        let inv_phi = 0.61803398875;
        let c = t1 - inv_phi*(t1-t0);
        let d = t0 + inv_phi*(t1-t0);
        let sdfc = Sdf.para(Vec.mix(pa,pb,c),width,height,skew);
        let sdfd = Sdf.para(Vec.mix(pa,pb,d),width,height,skew);
        for(var i = 0;i<15;i++)
        {
            if(sdfc<sdfd)
            {
                t1 = d;
                d=c;
                sdfd = sdfc;
                c = t1 - inv_phi*(t1-t0);
                sdfc = Sdf.para(Vec.mix(pa,pb,c),width,height,skew);
            }
            else
            {
                t0 = c;
                c=d;
                sdfc = sdfd;
                d = t0 + inv_phi*(t1-t0);
                sdfd = Sdf.para(Vec.mix(pa,pb,d),width,height,skew);
            }
        }
        return Math.min(sdfc,sdfd) <= this.rad+0.005;
    }
    is_colliding_rect(cen,width,height)
    {
        return this.is_colliding_para(cen,width,height,0.0);
    }
    move(delta_time)
    {
        if(this.vel.x<0.0) this.facing = -1.0;
        if(this.vel.x>0.0) this.facing = 1.0;
        let speedXZ = Math.hypot(this.vel.x,this.vel.z);
        if(speedXZ>0.001)
        {
            let new_angle = Math.atan2(this.vel.z,this.vel.x);
            let diff = Math.atan2(Math.sin(new_angle-this.yaw),Math.cos(new_angle-this.yaw));
            let turnspeed = 12.0;
            this.yaw += diff*Math.min(1.0,turnspeed*delta_time);
        }
        this.pos = this.pos.add(this.vel.scale(delta_time));
    }
    update_vel()
    {
        let change = new Vec3(0.0,0.0,0.0)
        if(keypressed[0]) change.x = -1.0;
        if(keypressed[1]) change.x = 1.0;
        if(keypressed[2] && can_y_control) 
        {
            this.vel.y = 1.0;
            keypressed[2] = false;
        }
        if(keypressed[3]) change.z = -1.0;
        if(keypressed[4]) change.z = 1.0;
        change = change.normalize();
        if(can_x_control) this.vel.x = change.x;
        this.vel.z = change.z;
    }
    apply_physics(delta_time)
    {
        this.vel.y = this.vel.y - this.gravity*delta_time;
        if(this.blocked_dir[0] && this.vel.y>0)  this.vel.y = 0.0;
        if(this.blocked_dir[1] && this.vel.x<0)  this.vel.x = 0.0;
        if(this.blocked_dir[2] && this.vel.y<0)  this.vel.y = 0.0;
        if(this.blocked_dir[3] && this.vel.x>0)  this.vel.x = 0.0;
        if(this.blocked_dir[4] && this.vel.z<0)  this.vel.z = 0.0;
        if(this.blocked_dir[5] && this.vel.z>0)  this.vel.z = 0.0;
    }
    is_colliding_platform(platform)
    {
        let [point,sdf] = this.get_closest(platform);
        return sdf<=this.rad+0.005;
    }
    get_closest_to_segment(p,a,b)
    {
        let ab = b.sub(a);
        let ap = p.sub(a);
        let lenSq = ab.length*ab.length;
        let t = ab.dot(ap)/lenSq;
        t = Math.max(Math.min(t,1.0),0.0);
        return ab.scale(t).add(a);
    }
    is_intersecting(c)
    {
        let d1 = this.b.sub(this.a);
        let d2 = c.b.sub(c.a);
        let d = d1.cross(d2).z;
        if(d<0.001 && d>-0.001)
        {
            return false;
        }
        let a1a2 = c.a.sub(this.a);
        let t1 = a1a2.cross(d2).z/d;
        let t2 = a1a2.cross(d1).z/d;
        return t1>=0.0 && t1<=1.0 && t2>=0.0 && t2<=1.0;
    }
    is_colliding(c)
    {
        let r = this.r + c.r;
        let dz = Math.abs(this.pos.z-c.pos.z);
        if(dz>r) return {hit:false}
        if(this.is_intersecting(c))
        {
            let normal = null;
            if(dz>0.0) normal = new Vec3(0.0,0.0,Math.sign(c.pos.z-this.pos.z))
            return { hit:true , dist: dz, depth: r-dz, normal: normal};
        }
        let points = [
            [this.a, this.get_closest_to_segment(this.a,c.a,c.b)],
            [this.b, this.get_closest_to_segment(this.b,c.a,c.b)],
            [this.get_closest_to_segment(c.a,this.a,this.b),c.a],
            [this.get_closest_to_segment(c.b,this.a,this.b),c.b]
        ];
        let bestp1 = points[0][0];
        let bestp2 = points[0][1];
        let mindis = bestp2.sub(bestp1).length*bestp2.sub(bestp1).length;
        for(let i = 1;i<4;i++)
        {
            let d = points[i][0].sub(points[i][1]).length*points[i][0].sub(points[i][1]).length;
            if(d<mindis)
            {
                bestp1 = points[i][0];
                bestp2 = points[i][1];
                mindis = d;
            }
        }
        if(mindis>r*r) return {hit:false};
        let dis = Math.sqrt(mindis);
        let normal = dis>0 ? bestp2.sub(bestp1).scale(1/dis) : null;
        return { hit: true, dist: dis,depth: r-dis,normal: normal};
    }
    deplete_health(delta_time,damage=20.0)
    {
        this.health -= (delta_time*damage);
        if(this.health<=0.0) game_over=true;
    }
}
class Platformer
{
    constructor(pos,width,height,index,depth=0.55)
    {
        let half_w = 0.65 * width;
        let wall_half_h = 0.28 * height;
        let tophalf_h = 0.07 * height;
        let skewx = 0.08 * width;
        let wall_center = new Vec(0.0,-tophalf_h);
        let top_cen = new Vec(skewx,wall_half_h);
        this.rect = new Rect(pos.add(wall_center),half_w,wall_half_h);
        this.para = new Para(pos.add(top_cen),half_w,tophalf_h,skewx);
        this.pos = new Vec(pos.x,pos.y);
        this.width = width;
        this.height = height;
        this.depth=depth;
        this.index = index
    }
    sdf(p)
    {
        let po = p.sub(this.pos);
        let dimen = new Vec3(0.65*this.width,0.35*this.height,this.depth);
        let rad = 0.03;
        let d = {x: Math.abs(po.x)-dimen.x,y: Math.abs(po.y)-dimen.y,z:Math.abs(p.z ?? 0.0)-dimen.z}
        let outer = {x: Math.max(d.x,0.0), y: Math.max(d.y,0.0),z:Math.max(d.z,0.0)}
        let out_len = Math.sqrt(outer.x*outer.x + outer.y*outer.y+outer.z*outer.z);
        let inner = Math.min(Math.max(d.x,Math.max(d.z,d.y)),0.0) - rad;
        return out_len + inner;
    }
}

class Rect
{
    constructor(pos,w,h)
    {
        this.pos = pos;
        this.w = w;
        this.h = h;
    }
}
class Para
{
    constructor(pos,w,h,sk)
    {
        this.pos = pos;
        this.w = w;
        this.h = h;
        this.s = sk;
    }
}
let canvas,context,adapter,device,pipeline,UniformBuffer,bindGroup;
let data = new Float32Array(521);
let last_time = 0.0;
let mouse = new Vec(0.0,0.0);
let player = new Capsule(new Vec3(-0.83,-0.3,0.0),0.15,0.55,0.0);
let keypressed = [false,false,false,false,false];
let platforms = [];
let can_y_control = true;
let can_x_control = true;
let jumps = 0;
let door_open = 0.0;
let fireballs = [];
let houses = [];
let slugs = [];
let creatures = [player];
let game_over = false;
let won = false;
let is_inside = 0;
let win_x = Math.random()*300.0-150.0;
let house = null;
let pause = false;
let is_firing = 0.0;
let firing_time = 0.0;
let last_platfrom,first_platform;
let weapon = 1.0;
let is_swinging = 0.0;
let swinging_time = 0.0;
let prev_weapon = 1.0;
let switching_time = 1.0;
let slug_ammo = 3;
let max_health = 100.0;
let max_mana = 100.0;
let max_slugs =3;
let player_level = 1;
let exp=0;
let points =0;
let game_level = 2;
let wave = 0;
let wait_time = 0.0;
let is_wave = false;
let max_waves = 5;
let stones = [];
const isdevmode = true;
const Max_Level = 3;
const morphing_sound = new Audio("./morphing_sound.mp3");
const sword_sound = new Audio("./sword_whoosh.mp3");
async function init()
{
    console.log(win_x);
    if(isdevmode)
    {
        win_x=0.0;
        max_waves=1;
    }
    canvas = document.getElementById("gpucanvas");
    context = canvas.getContext("webgpu");
    adapter = await navigator.gpu.requestAdapter();
    device = await adapter.requestDevice();
    context.configure({
        device,
        format: navigator.gpu.getPreferredCanvasFormat(),
        alphaMode: "opaque"
    });
    let [vert_shader, frag_shader] = await Promise.all([
        fetch("./vertex.wgsl").then((res) => res.text()),
        fetch("./fragment.wgsl").then((res) => res.text()),
    ]);
    vert_shader = device.createShaderModule({code: vert_shader});
    frag_shader = device.createShaderModule({code: frag_shader});
    pipeline = device.createRenderPipeline({
        layout: "auto",
        vertex: {
            module: vert_shader,
            entryPoint: "vert_main"
        },
        fragment: {
            module: frag_shader,
            entryPoint: "frag_main",
            targets: [{format: navigator.gpu.getPreferredCanvasFormat()}]
        },
        primitive: {
            topology: "triangle-list"
        }
    });
    UniformBuffer = device.createBuffer({
        size: data.byteLength,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
    });
    bindGroup = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [
            {
                binding: 0,
                resource: {buffer: UniformBuffer}
            }
        ]
    });
    create_environment();
    requestAnimationFrame(render);
}
function render(time)
{
    if(game_over || won || pause)
    {
        if(game_over) game_over_screen();
        else if(won) game_win();
        return;
    }
    if(game_level>1.5) show_wave();
    time = time * 0.001;
    if(last_time==0.0) last_time = time;
    let delta_time = Math.min(time - last_time,0.05);
    creatures[0].ani_time += delta_time;
    if(is_firing>0.5) firing_time+=delta_time;
    if(is_swinging>0.5) swinging_time+=delta_time;
    if(switching_time<1.0) switching_time+= delta_time;
    if(is_wave) wait_time+=delta_time;
    creatures[0].update_vel();
    creatures[0].apply_physics(delta_time);
    creatures[0].move(delta_time);
    creatures[0].blocked_dir = [false,false,false,false,false,false];
    for(let i = 1;i<creatures.length;i++)
    {
        if(creatures[i].ani_state>1.5 && game_level<1.5) continue;
        creatures[i].blocked_dir = [false,false,false,false,false,false];
    }
    if(is_inside<0.5)
    {
        for(let i = 1;i<creatures.length;i++)
        {
            if(creatures[i].ani_state>1.5 && game_level<1.5) continue;
            creatures[i].apply_physics(delta_time);
            creatures[i].move(delta_time);
        }
        if(game_level<1.5) slime_attack(delta_time);
        else if(game_level<2.5) goblin_attack(delta_time);
        creatures_collision();
        for(let j = 0;j<creatures.length;j++)
        {
            for(let i = 0;i<platforms.length;i++)
            {
                if (creatures[j].is_colliding_platform(platforms[i]))
                {
                    if(game_level<1.5)
                    {
                        if(creatures[j].ani_state>0.5 && creatures[j].ani_state<1.5 && j>0.5 && creatures[j].ani_time>3.0)
                        {
                            creatures[j].ani_state = 0.0;
                            creatures[j].vel = creatures[j].vel.normalize().scale(0.5);
                            creatures[j].gravity = 1.2;
                        }
                        else if(creatures[j].ani_state>0.5 && creatures[j].ani_state<1.5 && j>0.5) continue;
                    }   
                    let closest = creatures[j].get_closest(platforms[i]);
                    let min_sdf = closest[1];
                    let playerpos = closest[0];
                    let small = 0.01;
                    let dx = platforms[i].sdf(playerpos.add(new Vec3(small,0,0))) - platforms[i].sdf(playerpos.sub(new Vec3(small,0,0)));
                    let dy = platforms[i].sdf(playerpos.add(new Vec3(0,small,0))) - platforms[i].sdf(playerpos.sub(new Vec3(0,small,0)));
                    let dz = platforms[i].sdf(playerpos.add(new Vec3(0,0,small))) - platforms[i].sdf(playerpos.sub(new Vec3(0,0,small)));
                    let n = new Vec3(dx,dy,dz).normalize();
                    if(min_sdf<creatures[j].rad) creatures[j].pos = creatures[j].pos.add(n.scale(creatures[j].rad-min_sdf))
                    if(n.y < -0.5) creatures[j].blocked_dir[0] = true;
                    if(n.x > 0.5) creatures[j].blocked_dir[1] = true;
                    if(n.y > 0.5)
                    {
                        creatures[j].blocked_dir[2] = true;
                        if(j==0)
                        {
                            if(creatures[j].vel.y<=0.0) 
                            {
                                jumps = 0;
                                if(creatures[0].ani_state>1.5 && creatures[0].ani_state<2.5)
                                {
                                    if(creatures[j].vel.x<0.001 && creatures[j].vel.x>-0.001)
                                    {
                                        creatures[0].ani_state = 0.0;
                                    }
                                    else 
                                    {
                                        creatures[0].ani_state = 1.0;
                                    }
                                }
                            }
                        }
                    }
                    if(n.x < -0.5) creatures[j].blocked_dir[3] = true;
                    if(n.z<-0.5) creatures[j].blocked_dir[5] = true;
                    if(n.z>0.5) creatures[j].blocked_dir[4] = true;
                }
            }
        }
        for(let i = 1;i<creatures.length;i++)
        {
            if(creatures[i].ani_state>0.5) continue;
            if(creatures[i].vel.x>0.0 && creatures[i].blocked_dir[3])
            {
                creatures[i].vel.x*=-1.0;
            }
            if(creatures[i].vel.x<0.0 && creatures[i].blocked_dir[1])
            {
                creatures[i].vel.x*=-1.0;
            }
            if(creatures[i].blocked_dir[2])
            {
                let dir_x = Math.sign(creatures[i].vel.x);
                let dir_z = Math.sign(creatures[i].vel.z);
                let width = creatures[i].height*0.5+creatures[i].rad;
                let bottom_y = Math.min(creatures[i].a.y,creatures[i].b.y)-creatures[i].rad;
                let pox = new Vec3(creatures[i].pos.x + width*dir_x,bottom_y-0.1,creatures[i].pos.z);
                let poz = new Vec3(creatures[i].pos.x,bottom_y-0.1,creatures[i].pos.z+ width*dir_z);
                let ground = false;
                for(let k=0;k<platforms.length;k++)
                {
                    if(platforms[k].sdf(pox)<=0.01)
                    {
                        ground = true;
                        break;
                    }
                }
                if(!ground) creatures[i].vel.x *= -1.0;
                ground = false;
                for(let k=0;k<platforms.length;k++)
                {
                    if(platforms[k].sdf(poz)<=0.01)
                    {
                        ground = true;
                        break;
                    }
                }
                if(!ground) creatures[i].vel.z *= -1.0;
            }
        }
        if(slugs.length==0&&!morphing_sound.paused)
        {
            morphing_sound.pause();
            morphing_sound.currentTime = 0;
        }
        if(game_level<1.5) env_control1()
        else if(game_level<2.5) env_control2();
    }
    else
    {
        if (creatures[0].is_colliding_platform(house))
        {
            let closest = creatures[0].get_closest(house);
            let min_sdf = closest[1];
            let playerpos = closest[0];
            let small = 0.01;
            let dx = house.sdf(playerpos.add(new Vec3(small,0,0))) - house.sdf(playerpos.sub(new Vec3(small,0,0)));
            let dy = house.sdf(playerpos.add(new Vec3(0,small,0))) - house.sdf(playerpos.sub(new Vec3(0,small,0)));
            let dz = house.sdf(playerpos.add(new Vec3(0,0,small))) - house.sdf(playerpos.sub(new Vec3(0,0,small)));
            let n = new Vec3(dx,dy,dz).normalize();
            if(min_sdf<creatures[0].rad) creatures[0].pos = creatures[0].pos.add(n.scale(creatures[0].rad-min_sdf))
            if(n.y < -0.5) creatures[0].blocked_dir[0] = true;
            if(n.x > 0.5) creatures[0].blocked_dir[1] = true;
            if(n.y > 0.5)
            {
                creatures[0].blocked_dir[2] = true;
                if(creatures[0].vel.y<=0.0) 
                {
                    jumps = 0;
                    if(creatures[0].ani_state>1.5 && creatures[0].ani_state<2.5)
                    {
                        if(creatures[0].vel.x<0.001 && creatures[0].vel.x>-0.001)
                        {
                            creatures[0].ani_state = 0.0;
                        }
                        else 
                        {
                            creatures[0].ani_state = 1.0;
                        }
                    }
                }
            }
            if(n.x < -0.5) creatures[0].blocked_dir[3] = true;
            if(n.z<-0.5) creatures[0].blocked_dir[5] = true;
            if(n.z>0.5) creatures[0].blocked_dir[4] = true;
        }
    }
    for(let i = 0;i<slugs.length;i++)
    {
        if(slugs[i].ani_state>1.5)
        {
            slugs[i].blocked_dir = [false,false,false,false,false,false];
            for(let j =0;j<platforms.length;j++)
            {
                if(slugs[i].is_colliding_platform(platforms[j]))
                {
                    let closest = slugs[i].get_closest(platforms[j]);
                    let min_sdf = closest[1];
                    let playerpos = closest[0];
                    let small = 0.01;
                    let dx = platforms[j].sdf(playerpos.add(new Vec3(small,0,0))) - platforms[j].sdf(playerpos.sub(new Vec3(small,0,0)));
                    let dy = platforms[j].sdf(playerpos.add(new Vec3(0,small,0))) - platforms[j].sdf(playerpos.sub(new Vec3(0,small,0)));
                    let dz = platforms[j].sdf(playerpos.add(new Vec3(0,0,small))) - platforms[j].sdf(playerpos.sub(new Vec3(0,0,small)));
                    let n = new Vec3(dx,dy,dz).normalize();
                    if(min_sdf<slugs[i].rad) slugs[i].pos = slugs[i].pos.add(n.scale(slugs[i].rad-min_sdf))
                    if(n.y < -0.5) slugs[i].blocked_dir[0] = true;
                    if(n.x > 0.5) slugs[i].blocked_dir[1] = true;
                    if(n.y > 0.5)
                    {
                        slugs[i].blocked_dir[2] = true;
                    }
                    if(n.x < -0.5) slugs[i].blocked_dir[3] = true;
                    if(n.z<-0.5) slugs[i].blocked_dir[5] = true;
                    if(n.z>0.5) slugs[i].blocked_dir[4] = true;
                }
            }
            slugs[i].apply_physics(delta_time);
            slugs[i].move(delta_time);
        }
    }
    for(let i =slugs.length-1;i>-1;i--)
    {
        if(slugs[i].ani_state>1.5 && slugs[i].pos.sub(creatures[0].pos).length<0.4)
        {
            slugs.splice(i,1);
            slug_ammo++;
        }
    }
    if(creatures[0].mana<max_mana) creatures[0].mana += delta_time*10.0;
    if(creatures[0].health<max_health) creatures[0].health += delta_time*3.0;
    if(creatures[0].ani_state==3.0 && creatures[0].ani_time>0.1)
    {
        if(Math.hypot(creatures[0].vel.x,creatures[0].vel.z)<0.01)creatures[0].ani_state = 0.0;
        else creatures[0].ani_state = 1.0;
    }
    if(is_inside<0.5)
    {
        let near_house = null;
        for(let i = 0;i<houses.length;i++)
        {
            if(Math.abs(player.pos.x-houses[i].pos.x+0.4)<0.2)
            {
                near_house = houses[i];
                break;
            }
        }
        if(near_house)
        {
            door_open = Math.min(1.0,door_open+delta_time);
            if(door_open>=1.0) house = near_house;
        }
        else
        {
            door_open = Math.max(0.0,door_open-delta_time);
            if(door_open<=1.0) house = null;
        }
    }
    let velXZ = Math.hypot(creatures[0].vel.x,creatures[0].vel.z);
    if(creatures[0].ani_state<1.5)
    {
        if(velXZ>0.001)
        {
            if(creatures[0].ani_state<0.5) creatures[0].ani_time=0.0;
            creatures[0].ani_state = 1.0;
        }
        else
        {
            creatures[0].ani_state = 0.0;
        }
    }
    if(is_swinging>0.5)
    {
        if(swinging_time>0.08 && swinging_time<0.24)
        {
            let f = creatures[0].facing;
            let slash = (swinging_time-0.08)/0.16;
            let slash_angle = (0.8-1.4*slash)*f;
            let sword_pos = new Vec3(
                creatures[0].pos.x +f*0.28,
                creatures[0].pos.y+0.25-0.5*slash,
                creatures[0].pos.z
            );
            let sword_collider = new Capsule(sword_pos,0.18,0.45,slash_angle);
            for(let j = 1;j<creatures.length;j++)
            {
                if(creatures[j].ani_state>1.5 || sword_collider.is_colliding(creatures[j]).hit)
                {
                    creatures[j].health -= 700.0*delta_time;
                }
            }
        }
    }
    if(swinging_time>0.32)
    {
        is_swinging=0.0;
        swinging_time=0.0;
    }
    for(let i = 0;i<fireballs.length+slugs.length;i++)
    {
        if(i<fireballs.length)
        {
            for(let j=1;j<creatures.length;j++)
            {
                if(fireballs[i].is_colliding(creatures[j]).hit)
                {
                    creatures[j].health -= 40;
                    creatures[j].pos.x += fireballs[i].facing*0.2;
                    fireballs[i].vel = new Vec3(0.0,0.0,0.0);
                }
            }
            fireballs[i].pos = fireballs[i].pos.add(fireballs[i].vel.scale(delta_time));
            data[i*8+72] = fireballs[i].pos.x;
            data[i*8+73] = fireballs[i].pos.y;
            data[i*8+74] = fireballs[i].pos.z;
            data[i*8+75] = fireballs[i].r;
            data[i*8+76] = fireballs[i].height;
            data[i*8+77] = fireballs[i].facing;
            data[i*8+78] = fireballs[i].age;
            data[i*8+79] = fireballs[i].ani_state;
        }
        else
        {
            if(slugs[i-fireballs.length].ani_state<1.5)
            {
                slugs[i-fireballs.length].age += delta_time;
                slugs[i-fireballs.length].vel.x = Math.min(Math.abs(slugs[i-fireballs.length].vel.x)+1.8*delta_time,2.8)*slugs[i-fireballs.length].facing;
                if(!slugs[i-fireballs.length].morphed && slugs[i-fireballs.length].age>=0.22)
                {
                    slugs[i-fireballs.length].morphed = true;
                }
                if(slugs[i-fireballs.length].pos.sub(creatures[0].pos).length>4.5)
                {
                    slugs[i-fireballs.length].vel = new Vec3(0.0,0.0,0.0);
                    slugs[i-fireballs.length].ani_state=2.0;
                    slugs[i-fireballs.length].morphed=false;
                    slugs[i-fireballs.length].age=0.0;
                    slugs[i-fireballs.length].an=0.0;
                    slugs[i-fireballs.length].rad=0.05;
                    slugs[i-fireballs.length].r=0.05;
                    slugs[i-fireballs.length].height=0.12;
                }
                for(let j=1;j<creatures.length;j++)
                {
                    if(slugs[i-fireballs.length].is_colliding(creatures[j]).hit)
                    {
                        creatures[j].health -= slugs[i-fireballs.length].morphed ? 60.0:20.0;
                        creatures[j].pos.x += (slugs[i-fireballs.length].morphed ? 0.35:0.1)*slugs[i-fireballs.length].facing;
                        slugs[i-fireballs.length].vel = new Vec3(0.0,0.0,0.0);
                        if(slugs[i-fireballs.length].pos.sub(creatures[0].pos).length<0.4) slugs[i-fireballs.length].pos = slugs[i-fireballs.length].pos.add(new Vec3(slugs[i-fireballs.length].facing*0.4*3.0,0.0,0.0));
                        slugs[i-fireballs.length].ani_state=2.0;
                        slugs[i-fireballs.length].morphed=false;
                        slugs[i-fireballs.length].age=0.0;
                        slugs[i-fireballs.length].an=0.0;
                        slugs[i-fireballs.length].rad=0.05;
                        slugs[i-fireballs.length].r=0.05;
                        slugs[i-fireballs.length].height=0.12;
                    }
                }
                slugs[i-fireballs.length].pos = slugs[i-fireballs.length].pos.add(slugs[i-fireballs.length].vel.scale(delta_time));
            }
            data[i*8+72] = slugs[i-fireballs.length].pos.x;
            data[i*8+73] = slugs[i-fireballs.length].pos.y;
            data[i*8+74] = slugs[i-fireballs.length].pos.z;
            data[i*8+75] = slugs[i-fireballs.length].r;
            data[i*8+76] = slugs[i-fireballs.length].height;
            data[i*8+77] = slugs[i-fireballs.length].facing;
            data[i*8+78] = slugs[i-fireballs.length].age;
            data[i*8+79] = slugs[i-fireballs.length].ani_state+10.0;
        }
    }
    for(let j = creatures.length-1;j>0.0;j--)
    {
        if(creatures[j].health<=0.0)
        {
            creatures.splice(j,1);
            if(game_level<1.5) exp+=5;
            else if(game_level<2.5) exp+=15;
            if(exp>=20)
            {
                points++;
                player_level++;
                exp =0;
            }
        }
    }
    for(let i = fireballs.length-1;i>-1;i--)
    {
        if(fireballs[i].vel.length<=0.001 || fireballs[i].pos.sub(creatures[0].pos).length>=3.0)
        {
            fireballs.splice(i,1);
        }
    }
    if(is_firing>0.5 && firing_time>0.22)
    {
        is_firing = 0.0;
        firing_time=0.0;
    }
    passing(time,delta_time);
    device.queue.writeBuffer(UniformBuffer,0,data);
    const commandEncoder = device.createCommandEncoder();
    const textureView = context.getCurrentTexture().createView();
    const renderPass = commandEncoder.beginRenderPass({
        colorAttachments: [
            {
                view: textureView,
                clearValue: {r: 0,g: 0,b: 0.4,a: 1.0},
                loadOp : "clear",
                storeOp: "store"
            }
        ]
    });
    renderPass.setPipeline(pipeline);
    renderPass.setBindGroup(0,bindGroup);
    renderPass.draw(6);
    renderPass.end();
    device.queue.submit([commandEncoder.finish()]);
    last_time=time;
    requestAnimationFrame(render);
}
function passing(time,delta_time)
{
    data[0] = canvas.width/canvas.height;
    data[1] = 1.0;
    data[2] = time;
    data[3] = delta_time;
    data[4] = mouse.x;
    data[5] = mouse.y;
    data[6] = creatures[0].pos.x;
    data[7] = creatures[0].pos.y;
    for(let i =0;i<platforms.length;i++)
    {
        data[8+i*4] = platforms[i].pos.x;
        data[9+i*4] = platforms[i].pos.y;
        data[10+i*4] = platforms[i].width;
        data[11+i*4] = platforms[i].height;
    }
    for(let i =platforms.length;i<15;i++)
    {
        data[8+i*4] = 0.0;
        data[9+i*4] = 0.0;
        data[10+i*4] = 0.0;
        data[11+i*4] = 0.0;
    }
    data[68] = creatures[0].ani_state
    data[69] = creatures[0].ani_time;
    data[70] = creatures[0].facing;
    data[71] = door_open;
    for(let i = fireballs.length+slugs.length;i<8;i++)
    {
        data[i*8+72] = 0.0;
        data[i*8+73] = 0.0;
        data[i*8+74] = 0.0;
        data[i*8+75] = 0.0;
        data[i*8+76] = 0.0;
        data[i*8+77] = 0.0;
        data[i*8+78] = 0.0;
        data[i*8+79] = 0.0;
    }
    let max_creat = Math.min(creatures.length,15);
    for(let i = 1;i<max_creat;i++)
    {
        data[i*8+128] = creatures[i].pos.x;
        data[i*8+129] = creatures[i].pos.y;
        data[i*8+130] = creatures[i].pos.z;
        data[i*8+131] = creatures[i].rad;
        data[i*8+132] = creatures[i].ani_state;
        if(creatures[i].type=="archer") data[i*8+132]=creatures[i].ani_state+10;
        data[i*8+133] = creatures[i].ani_time;
        data[i*8+134] = creatures[i].pos.sub(creatures[0].pos).length;
        data[i*8+135] = creatures[i].yaw;
    }
    for(let i = creatures.length;i<15;i++)
    {
        data[i*8+128] = 0.0;
        data[i*8+129] = 0.0;
        data[i*8+130] = 0.0;
        data[i*8+131] = 0.0;
        data[i*8+132] = 0.0;
        data[i*8+133] = 0.0;
        data[i*8+134] = 0.0;
        data[i*8+135] = 0.0;
    }
    data[256] = creatures[0].health;
    data[257] = creatures[0].mana;
    data[258] = is_inside;
    data[259] = creatures[0].pos.z;
    data[260] = creatures[0].yaw;
    data[261] = weapon;
    data[262] = is_firing;
    data[263] = firing_time;
    for(let i = 0;i<houses.length;i++)
    {
        data[264+i*4] = houses[i].pos.x;
        data[265+i*4] = houses[i].pos.y;
        data[266+i*4] = houses[i].scale;
        data[267+i*4] = 0.0;
    }
    for(let i = houses.length;i<15;i++)
    {
        data[264+i*4] = 0.0;
        data[265+i*4] = 0.0;
        data[266+i*4] = 0.0;
        data[267+i*4] = 0.0;
    }
    data[324] = is_swinging;
    data[325] = swinging_time;
    data[326] = prev_weapon;
    data[327] = switching_time;
    data[328] = max_health;
    data[329] = max_mana;
    data[330] = game_level;
    for(let i=0;i<platforms.length;i++)
    {
        data[332+i] = platforms[i].depth;
    }
    for(let i=platforms.length;i<15;i++)
    {
        data[332+i]=0.0;
    }
    for(let i =0;i<16;i++)
    {
        if(i<stones.length)
        {
            data[348+i*4]=stones[i].pos.x;
            data[349+i*4]=stones[i].pos.y;
            data[350+i*4]=stones[i].pos.z;
            data[351+i*4]=stones[i].rad;
        }
        else
        {
            data[348+i*4]=0.0;
            data[349+i*4]=0.0;
            data[350+i*4]=0.0;
            data[351+i*4]=0.0;
        }
    }
}
function game_over_screen()
{
    let gameover = document.getElementById("gameover");
    gameover.style.display = "flex";
    let div = gameover.querySelector("div");
    div.textContent = "Game Over!"
    let next = document.getElementById("next");
    next.style.display = "none";
}
function game_win()
{
    let gameover = document.getElementById("gameover");
    gameover.style.display = "flex";
    let div = gameover.querySelector("div");
    div.textContent = "You Win!"
    let next = document.getElementById("next");
    if(game_level<(Max_Level+0.5)) next.style.display = "flex";
    else next.style.display = "none";
}
function next_level()
{
    let gameover = document.getElementById("gameover");
    gameover.style.display="none";
    won=false;
    creatures[0].pos = new Vec3(0,-1.7,0);
    init();
}
function clear_level()
{
    last_time = 0.0;
    mouse = new Vec(0.0,0.0);
    player = new Capsule(new Vec3(-0.83,0.3,0.0),0.15,0.55,0.0);
    keypressed = [false,false,false,false,false];
    platforms = [];
    can_y_control = true;
    can_x_control = true;
    jumps = 0;
    door_open = 0.0;
    fireballs = [];
    houses = [];
    slugs = [];
    creatures = [player];
    game_over = false;
    won = false;
    is_inside = 0;
    win_x = Math.random()*300.0-150.0;
    house = null;
    pause = false;
}
function create_environment()
{
    if(game_level<1.5)
    {
        let prev_y = 0.0;
        for(let i = 0;i<15;i++)
        {
            let y =0.0;
            if(i==0)
            {
                y = -1.2;
            }
            else
            {
                if(Math.random()<0.5) y = prev_y+0.5;
                else y = prev_y-0.5;
            }
            prev_y = y;
            let x = i*2.6-1.0;
            let width = 2.0;
            let height = 1.0;
            let plat = new Platformer(new Vec3(x,y,0.0),width,height,i);
            platforms.push(plat);
            if(i%10==1)
            {
                spawn_house(plat);
            }
            else if(i!==0)
            {
                creatures.push(new Capsule(new Vec3(x,y+height,0.0),0.12,0.24,1.5707));
                creatures[creatures.length-1].vel = new Vec3(0.6,0.0,0.0);
            }
        }
        last_platfrom = platforms[14];
        first_platform = platforms[0];
    }
    else if(game_level<2.5)
    {
        let plat = new Platformer(new Vec3(-1.0,-4.0,0.0),20.0,5.0,0,10.0);
        platforms.push(plat);
        wave = 1;
        spawn_wave(wave);
    }
    else if(game_level<3.5)
    {
        let plat = new Platformer(new Vec3(-1.0,-4.0,0.0),20.0,5.0,0,10.0);
        platforms.push(plat);
        let ground_y = -2.22;
        for(let i=0;i<4;i++)
        {
            let z = -8.0+i*7.0;
            let x = rx(z);
            let x2 = rx(z+1.4);
            stones.push({pos: new Vec3(x-1.45,ground_y-0.06+Math.random()*0.3,z),rad:0.38});
            stones.push({pos: new Vec3(x2+1.65,ground_y-0.06+Math.random()*0.3,z+1.4),rad:0.38});
        }
        let gob = new Capsule(new Vec3(-0.6,-0.7,-0.6),0.12,0.24,1.5707);
        gob.type = "archer"
        creatures.push(gob);
    }
}
function env_control1()
{
    for(let i = platforms.length-1;i>-1;i--)
    {
        if(Math.abs(platforms[i].pos.sub(creatures[0].pos).x)>=12.5)
        {
            platforms.splice(i,1);
        }
    }
    for(let i = houses.length-1;i>-1;i--)
    {
        if(Math.abs(houses[i].pos.sub(creatures[0].pos).x)>=12.5)
        {
            houses.splice(i,1);
        }
    }
    for(let i = creatures.length-1;i>0;i--)
    {
        if(Math.abs(creatures[i].pos.sub(creatures[0].pos).x)>=12.5)
        {
            creatures.splice(i,1);
        }
    }
    last_platfrom = platforms[0];
    first_platform = platforms[0];
    for(let i = 0;i<platforms.length;i++)
    {
        if(platforms[i].pos.x>=last_platfrom.pos.x)
        {
            last_platfrom = platforms[i];
        }
        if(platforms[i].pos.x<=first_platform.pos.x)
        {
            first_platform = platforms[i];
        }
    }
    if(Math.abs(last_platfrom.pos.sub(creatures[0].pos).x)<9.0)
    {
        let y = last_platfrom.pos.y;
        if(Math.random()<0.5) y -= 0.5;
        else y+=0.5;
        let next_id = last_platfrom.index + 1;
        platforms.push(new Platformer(new Vec3(2.6+last_platfrom.pos.x,y,0.0),2.0,1.0,next_id));
        last_platfrom = platforms[platforms.length-1];
        if(next_id%10==1)
        {
            spawn_house(last_platfrom);
        }
        else
        {
            creatures.push(new Capsule(new Vec3(last_platfrom.pos.x,y+1.0,0.0),0.12,0.24,1.5707));
            creatures[creatures.length-1].vel = new Vec3(0.6,0.0,0.0);
        }
    }
    if(Math.abs(first_platform.pos.sub(creatures[0].pos).x)<9.0)
    {
        let y = first_platform.pos.y;
        let prev_id = first_platform.index-1;
        if(Math.random()<0.5) y -= 0.5;
        else y+=0.5;
        platforms.push(new Platformer(new Vec3(first_platform.pos.x-2.6,y,0.0),2.0,1.0,prev_id));
        first_platform = platforms[platforms.length-1];
        if(((prev_id%10)+10)%10==1)
        {
            spawn_house(first_platform);
        }
        else
        {
            creatures.push(new Capsule(new Vec3(first_platform.pos.x,y+1.0,0.0),0.12,0.24,1.5707));
            creatures[creatures.length-1].vel = new Vec3(0.6,0.0,0.0);
        }
    }
}
function clamp(val,max,min)
{
    return Math.max(Math.min(val,max),min);
}
function env_control2()
{
    if(creatures.length<1.5)
    {
        if(wave>(max_waves-0.5)) 
        {
            won=true;
            game_level++;
            game_win();
            return;
        }
        if(!is_wave)
        {
            is_wave=true;
            wait_time=0.0;
        }
        if(wait_time>=1.0)
        {
            wave++;
            is_wave=false;
            wait_time=0.0;
            spawn_wave(wave);
        }
    }
    else
    {
        wait_time=0.0;
        is_wave=false;
    }
}
function spawn_wave(n)
{
    let num = fibonacci(n+3);
    for(let i = 0;i<num;i++)
    {
        let x_val = clamp(normal_dist(0.0,1.4),20.0,-20.0);
        let z_val = clamp(normal_dist(0.0,1.4),10.0,-10.0);
        let gob= new Capsule(new Vec3(x_val,-1.8,z_val),0.14,0.85,0.0);
        gob.yaw = Math.random()*6.283;
        gob.health = 150.0;
        gob.vel = new Vec3(Math.random(),0.0,Math.random())
        creatures.push(gob);
    }
}
function fibonacci(n)
{
    if(n==1) return 0;
    if(n==2) return 1;
    return fibonacci(n-1)+fibonacci(n-2);
}
function spawn_house(platform,scale=1.8)
{
    let plat_top = platform.pos.y + 0.35*platform.height+0.03;
    let house_y = plat_top + 0.45 + 0.13*scale;
    houses.push(new House(new Vec3(platform.pos.x,house_y,-0.55),scale));
}
function show_info()
{
    pause = true;
    let info = document.getElementById("info");
    let stats = info.querySelectorAll("p");
    stats[0].textContent="LEVEL: "+player_level;
    stats[1].textContent="MAX HEALTH: "+max_health;
    stats[2].textContent="MAX MANA: "+max_mana;
    stats[3].textContent="MAX SLUGS: "+max_slugs;
    stats[4].textContent="POINTS: "+points;
    let buttons = info.querySelectorAll("button");
    buttons.forEach(button => {
        if(points<=0) button.disabled=true;
        else button.disabled=false;
    });
    if(max_slugs>=5) buttons[2].disabled=true;
    info.style.display = "flex";
}
function show_wave()
{
    let wavediv = document.getElementById("waves");
    wavediv.style.display="flex";
    let para = wavediv.querySelector("p");
    para.textContent = "WAVE: " + wave;
}
function slime_attack(delta_time)
{
    for(let i=1;i<creatures.length;i++)
    {
        if(creatures[i].ani_state>1.5)
        {
            creatures[0].deplete_health(delta_time);
        }
    }
    for(let i=1;i<creatures.length;i++)
    {
        if(creatures[i].pos.sub(creatures[0].pos).length<1.5 && creatures[i].ani_state<0.5)
        {
            creatures[i].ani_state = 1.0;
            creatures[i].vel = creatures[0].pos.sub(creatures[i].pos).add(new Vec3(0.0,1.1,0.0)).normalize().scale(1.8);
        }
        if(creatures[i].ani_state>0.5 && creatures[i].ani_state<1.5 && Math.abs(creatures[i].pos.sub(creatures[0].pos).x)<0.02)
        {
            creatures[i].vel = creatures[0].pos.sub(creatures[i].pos).normalize().scale(1.8);
            creatures[i].pos.x = creatures[0].pos.x;
        }
        if(creatures[i].ani_state>0.5) creatures[i].ani_time += delta_time;
        if(creatures[i].ani_state>0.5 && creatures[i].ani_state<1.5 && creatures[i].pos.sub(creatures[0].pos).length<0.3)
        {
            creatures[i].ani_state = 2.0;
            creatures[i].pos = creatures[0].pos;
        }
        if(creatures[i].ani_state>0.5 && creatures[i].vel.y<0.0) creatures[i].gravity = 0.0;
        if(creatures[i].ani_state>0.5 && creatures[i].ani_time>4.0 && creatures[i].pos.sub(creatures[0].pos).length>2.4 && creatures[i].ani_state<1.5) creatures[i].ani_state = 0.0;
        if(creatures[i].ani_state>1.5) creatures[i].pos = creatures[0].pos;
    }
}
function goblin_attack(delta_time)
{
    for(let i=1;i<creatures.length;i++)
    {
        if(creatures[i].ani_state>1.5)
        {
            creatures[0].deplete_health(delta_time,35.0);
        }
    }
    for(let i=1;i<creatures.length;i++)
    {
        if(creatures[i].ani_state>0.5) creatures[i].ani_time+=delta_time;
        if(creatures[i].pos.sub(creatures[0].pos).length<2.5 && creatures[i].ani_state<0.5)
        {
            creatures[i].ani_state = 1.0;
            creatures[i].ani_time=0.0;
            creatures[i].vel = creatures[i].pos.sub(creatures[0].pos).normalize().scale(-0.9);
        }
        else if(creatures[i].ani_state>0.5&&!creatures[i].is_colliding(creatures[0]).hit)
        {
            creatures[i].vel = creatures[i].pos.sub(creatures[0].pos).normalize().scale(-0.9);
        }
        else if(creatures[i].ani_state>0.5&&creatures[i].is_colliding(creatures[0]).hit &&creatures[i].ani_state<1.5)
        {
            creatures[i].ani_state=2.0;
            creatures[i].ani_time=0.0;
        }
        if(creatures[i].ani_state>1.5 && creatures[i].pos.sub(creatures[0].pos).length>creatures[0].rad+creatures[i].rad+0.2)
        {
            creatures[i].ani_state=1.0;
            creatures[i].ani_time=0.0;
        }
        else if(creatures[i].ani_state>0.5 && creatures[i].ani_state<1.5 && creatures[i].pos.sub(creatures[0].pos).length>2.8)
        {
            creatures[i].ani_state=0.0;
            creatures[i].ani_time=0.0;
        }
    }
}
function creatures_collision()
{
    for(let i =0;i<creatures.length;i++)
    {
        for(let j=i+1;j<creatures.length;j++)
        {
            if(game_level<1.5)
            {
                if(i>0&&creatures[i].ani_state>0.5) continue;
                if(creatures[j].ani_state>0.5) continue;
            }
            let res = creatures[i].is_colliding(creatures[j]);
            if(!res.hit) continue;
            if(i==0)
            {
                creatures[0].pos = creatures[0].pos.sub(res.normal.scale(res.depth*0.5));
                creatures[j].pos = creatures[j].pos.add(res.normal.scale(res.depth*0.5));
                creatures[0].vel = new Vec3(0.0,0.0,0.0);
                creatures[j].vel = new Vec3(0.0,0.0,0.0);
            }
            else
            {
                creatures[i].pos = creatures[i].pos.sub(res.normal.scale(res.depth*0.5));
                creatures[j].pos = creatures[j].pos.add(res.normal.scale(res.depth*0.5));
                let temp = creatures[i].vel;
                creatures[i].vel = creatures[j].vel;
                creatures[j].vel = temp;
            }
        }
    }
}
function normal_dist(mean,std)
{
    let sum =0;
    for(let i =0;i<12;i++)
    {
        sum+=Math.random();
    }
    return (sum-6)*std+mean;
}
function rx(z)
{
    return 1.8+Math.sin(z*0.45)*1.1;
}
document.getElementById("menu_btn").addEventListener("click",()=>{
    document.getElementById("menu_btn").blur();
    if(pause)
    {
        document.getElementById("menu_btn").textContent= "PAUSE";
        pause=false;
        requestAnimationFrame(render);
    }
    else
    {
        document.getElementById("menu_btn").textContent= "RESUME";
        pause=true;
    }
});
document.getElementById("add_health").addEventListener("click",()=>{
    if(points>0)
    {
        points--;
        max_health+=25;
        creatures[0].health=max_health;
        show_info();
    }
});
document.getElementById("add_mana").addEventListener("click",()=>{
    if(points>0)
    {
        points--;
        max_mana+=25;
        creatures[0].mana=max_mana;
        show_info();
    }
});
document.getElementById("add_slug").addEventListener("click",()=>{
    if(points>0)
    {
        points--;
        max_slugs+=1;
        slug_ammo+=1;
        show_info();
    }
});
document.getElementById("next").addEventListener("click",()=>{
    clear_level();
    next_level();
});
document.addEventListener("mousemove",(event)=>{
    const aspect = window.innerWidth/window.innerHeight;
    mouse.x = (event.clientX/window.innerWidth*2.0-1.0)*aspect;
    mouse.y = -(event.clientY/window.innerHeight*2.0-1.0);
});
document.addEventListener("keydown",(event)=>{
    if(event.code=="KeyA")
    {
        keypressed[0] = true;
    } 
    if(event.code=="KeyD")
    {
        keypressed[1] = true;
    } 
    if(event.code=="Space" && jumps<2) 
    {
        if(event.repeat) return;
        keypressed[2] = true;
        jumps += 1;
        if(creatures[0].ani_state>2.5 || creatures[0].ani_state<1.5) creatures[0].ani_time=0.0;
        creatures[0].ani_state = 2.0;
    }
    if(event.code=="KeyF")
    {
        if(event.repeat) return;
        if(weapon>-0.5 && weapon<0.5)
        {
            if(fireballs.length<5 && creatures[0].mana>=30.0)
            {
                is_firing=1.0;
                firing_time = 0.0;
                creatures[0].mana -= 30.0;
                fireballs.push(new Capsule(new Vec3(creatures[0].pos.x+creatures[0].facing*0.32,creatures[0].pos.y,creatures[0].pos.z),0.12,0.17,1.5707));
                fireballs[fireballs.length-1].vel = new Vec3(creatures[0].facing*2.0,0.0,0.0);
                fireballs[fireballs.length-1].facing = creatures[0].facing;
                creatures[0].pos.x -= creatures[0].facing*0.1;
                creatures[0].ani_state = 3.0;
                creatures[0].ani_time=0.0;
            }
        }
        else if(weapon>0.5 && weapon<1.5)
        {
            if(slug_ammo>0 && slugs.length<5)
            {
                slug_ammo-=1;
                morphing_sound.currentTime=0.0;
                morphing_sound.play();
                is_firing=1.0;
                firing_time = 0.0;
                slugs.push(new Capsule(new Vec3(creatures[0].pos.x+creatures[0].facing*0.32,creatures[0].pos.y,creatures[0].pos.z),0.12,0.17,1.5707));
                slugs[slugs.length-1].vel = new Vec3(creatures[0].facing,0.0,0.0);
                slugs[slugs.length-1].facing = creatures[0].facing;
                slugs[slugs.length-1].ani_state = 1.0;
                creatures[0].pos.x -= creatures[0].facing*0.1;
                creatures[0].ani_state = 3.0;
                creatures[0].ani_time=0.0;
            }
        }
        else if(weapon>1.5 && weapon<2.5)
        {
            if(is_swinging<0.5)
            {
                is_swinging = 1.0;
                swinging_time = 0.0;
                sword_sound.currentTime=0.0;
                sword_sound.play();
            }
        }
    }
    if(event.code=="KeyK")
    {
        if(event.repeat) return;
        prev_weapon=weapon;
        weapon = (weapon+1.0)%3.0;
        switching_time=0.0;
        is_swinging=0.0;
        swinging_time=0.0;
    }
    if(event.code=="KeyW")
    {
        if(is_inside>0.5 || game_level>1.5) keypressed[3] = true;
    }
    if(event.code=="KeyS")
    {
        if(is_inside>0.5 || game_level>1.5) keypressed[4] = true;
    }
    if(event.code=="KeyI")
    {
        if(!pause && document.getElementById("menu_btn").textContent=="PAUSE")
        {
            document.getElementById("menu_btn").disabled = true;
            show_info();
        }
        else if(pause && document.getElementById("menu_btn").textContent=="PAUSE")
        {
            document.getElementById("menu_btn").disabled = false;
            pause = false;
            let info = document.getElementById("info");
            info.style.display = "none";
            requestAnimationFrame(render);
        }
    }
})
document.addEventListener("keyup",(event)=>{
    if(event.code=="KeyA")
    {
        keypressed[0] = false;
    } 
    if(event.code=="KeyD")
    {
        keypressed[1] = false;
    }
    if(event.code=="Space")
    {
        keypressed[2] = false;
    }
    if(event.code=="KeyW")
    {
        keypressed[3] = false;
    }
    if(event.code=="KeyS")
    {
        keypressed[4] = false;
    }
})
document.addEventListener("mousedown",(event)=>{
    if(is_inside==1)
    {
        if(event.repeat) return;
        is_inside=0;
        creatures[0].pos.z = 0.0;
        door_open=0.0;
        house = null;
    }
    else if(door_open>=1.0 && house!=null)
    {
        is_inside = 1;
        creatures[0].pos.z -= 0.85;
        if(house.pos.x>win_x && Math.abs(house.pos.x-win_x)<26.0)
        {
            won=true;
            game_level++;
            game_win();
        }
    }
});
init();