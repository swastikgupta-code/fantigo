struct VertexOutput
{
    @builtin(position) pos: vec4f,
    @location(0) ndc: vec2f
}
struct Fireball
{
    pos: vec3f,
    rad: f32,
    height: f32,
    facing: f32,
    age: f32,
    ani_state: f32
}
struct Creature
{
    pos: vec3f,
    rad: f32,
    ani_state: f32,
    ani_time: f32,
    dis_to_player: f32,
    yaw: f32
}
struct Uniforms
{
    aspect: vec2f,
    time: f32,
    delta_time: f32,
    mouse: vec2f,
    player: vec2f,
    platformers : array<vec4f,15>,
    anim_state : f32,
    anim_time: f32,
    facing: f32,
    door_open: f32,
    fireballs: array<Fireball,8>,
    creatures: array<Creature,15>,
    health:f32,
    mana:f32,
    is_inside:f32,
    pz: f32,
    yaw: f32,
    weapon: f32,
    firing: vec2f,
    houses: array<vec4f,15>,
    swinging: vec2f,
    switching: vec2f,
    stats: vec2f,
    level: f32,
    plat_depth: array<vec4f,4>,
    stones: array<vec4f,16>
}
struct Hit
{
    dist: f32,
    mat_id: f32,
    plat_id: i32
}
@group(0) @binding(0) var<uniform> u: Uniforms;
@fragment
fn frag_main(input: VertexOutput) -> @location(0) vec4f
{
    var input_uv = input.ndc*u.aspect-vec2f(0.0,0.4);
    var col = background(input_uv);
    var deadzone = vec2f(0.6,0.0);
    var cam = u.player-clamp(u.player,-deadzone,deadzone);
    var world_uv = input_uv+cam;
    var is_bar = false;
    var bar_col = vec4f(0.0);
    if(rectangle(-1.6,0.5,0.3,0.05,input_uv)>0.5 || rectangle(-1.6,0.35,0.3,0.05,input_uv)>0.5)
    {
        bar_col = vec4f(0.0,0.0,0.0,1.0);
        is_bar=true;
    }
    var w = (u.health/u.stats.x)*0.28;
    var x = -1.6-(1.0-(u.health/u.stats.x))*0.28;
    if(rectangle(x,0.5,w,0.03,input_uv)>0.5)
    {
        bar_col= vec4f(1.0,0.0,0.0,1.0);
        is_bar = true;
    }
    w = (u.mana/u.stats.y)*0.28;
    x = -1.6-(1.0-(u.mana/u.stats.y))*0.28;
    if(rectangle(x,0.35,w,0.03,input_uv)>0.5)
    {
        bar_col= vec4f(0.0,0.0,1.0,1.0);
        is_bar = true;
    }
    if(is_bar)
    { 
        return bar_col;
    }
    var ro:vec3f;
    var rd:vec3f;
    if(u.level<1.5)
    {
        ro=vec3f(cam.x,cam.y+0.45,3.2);
        var tar = vec3f(world_uv,0.0);
        if(u.is_inside>0.5)
        {
            ro=vec3f(u.player.x,u.player.y+0.25,0.15);
            tar = vec3f(input_uv+u.player,-0.95);
        }
        rd = normalize(tar-ro);
    }
    else
    {
        var uv = input.ndc*u.aspect;
        var cam_tar = vec3f(u.player.x,u.player.y,u.pz);
        var cam_offset = vec3f(0.0,4.5,2.8);
        var fov = 3.4;
        if(u.is_inside>0.5)
        {
            cam_offset=vec3f(0.0,2.8,1.8);
        }
        ro = cam_offset+cam_tar;
        var forw = normalize(cam_tar-ro);
        var right = normalize(cross(forw,vec3f(0.0,1.0,0.0)));
        var up = cross(right,forw);
        rd = normalize(forw*fov+right*uv.x+up*uv.y);
    }
    var t = 0.0;
    for(var i = 0;i<64;i++)
    {
        var p = ro + rd*t;
        var d = scene_sdf(p);
        if(d.dist<0.001)
        {
            let norm = calcNormal(p);
            let lightDir = normalize(vec3f(0.6,0.8,0.7));
            let diff = max(dot(norm,lightDir),0.0);
            var base_col = vec3f(0.0);
            if(d.mat_id>49.5)
            {
                if(d.mat_id<50.5)
                {
                    let viewdir=-rd;
                    let fresnel = pow(1.0-max(dot(norm,viewdir),0.0),0.2);
                    let r = 1.8+sin(p.z*0.45)*1.1;
                    let edge =smoothstep(0.65,1.25,abs(p.x-r));
                    let deep = vec3f(0.05,0.28,0.48);
                    let shallow = vec3f(0.14,0.52,0.68);
                    let spec =pow(max(dot(norm,normalize(lightDir+viewdir)),0.0),48.0);
                    let water_col = mix(deep,shallow,fresnel)+vec3f(0.95,0.88,0.95)*edge*0.55;
                    return vec4f(water_col*(0.45+diff*0.55)+vec3f(0.7)*spec,1.0);
                }
                else if(d.mat_id<51.5)
                {
                    let n = noise(p.xz*6.0+p.y*4.0);
                    base_col = mix(vec3f(0.28,0.29,0.27),vec3(0.52,0.51,0.46),n);
                }
            }
            else if(d.mat_id>40.5)
            {
                base_col=goblin_col(d.mat_id);
            }
            else if(d.mat_id>30.5)
            {
                let rim = 1.0 - max(dot(norm,-rd),0.0);
                if(d.mat_id<31.5)
                {
                    let c = mix(vec3f(0.95,0.25,0.05),vec3f(1.0,0.72,0.15),pow(rim,1.2));
                    return vec4f(c*(0.45+diff*0.65),1.0);
                }
                else if(d.mat_id<32.5)
                {
                    return vec4f(vec3f(1.0,0.85,0.22)*(0.5+diff*0.6),1.0);
                }
                else if(d.mat_id<33.5)
                {
                    return vec4f(0.08,0.06,0.1,1.0);
                }
                else
                {
                    return vec4f(mix(vec3f(1.0,0.98,0.7),vec3f(1.0,0.28,0.02),pow(rim,0.7)),1.0);
                }
            }
            else if(d.mat_id>22.5)
            {
                base_col = house_color(p,d.mat_id);
            }
            else if(d.mat_id>21.5)
            {
                let rim = 1.0-max(dot(norm,-rd),0.0);
                return vec4f(mix(vec3f(1.0,0.95,0.55),vec3f(1.0,0.25,0.02),pow(rim,0.7)),1.0);
            }
            else if(d.mat_id>20.5)
            {
                var viewdir = -rd;
                var dir = normalize(lightDir+viewdir);
                var fresnel = pow(1.0-max(dot(norm,viewdir),0.0),2.5);
                var power = pow(max(dot(norm,dir),0.0),32.0);
                var slime_core = vec3f(0.12,0.72,0.35);
                var slime_outer = vec3f(0.45,1.0,0.65);
                return vec4f(slime_core*(0.32+diff*0.65)+slime_outer*fresnel*0.55+0.8*vec3f(1.0)*power,1.0);
            }
            else if(d.mat_id>19.5)
            {
                base_col = platformer(p,norm,u.platformers[d.plat_id],u.plat_depth[d.plat_id/4][d.plat_id%4]);
            }
            else
            {
                base_col = hero_color(d.mat_id);
            }
            col = vec4f(base_col * (0.32 + diff*0.75),1.0);
            return col;
        }
        t += d.dist;
        if(t>=20.0)
        {
            break;
        }
    }
    return col;
}
fn scene_sdf(p: vec3f) -> Hit
{
    var best = Hit(10000.0,0.0,-1);
    var hp = p - vec3f(u.player,u.pz);
    if(u.is_inside>0.5) 
    {
        hp = p - vec3f(u.player.x,u.player.y,u.pz);
    }
    var hpXZ = rot_mat(-u.yaw) * hp.xz;
    hp.x = hpXZ.x;
    hp.z = hpXZ.y;
    var h = hero(hp);
    if(h.dist<best.dist)
    {
        best = h;
    }
    if(u.is_inside<0.5)
    {
        for(var i = 0;i<15;i++)
        {
            if(u.platformers[i].z<=0.01)
            {
                continue;
            }
            else
            {
                var plat = u.platformers[i];
                var d = sd_roundbox(p-vec3f(plat.xy,0.0),vec3f(0.65*plat.z,0.35*plat.w,u.plat_depth[i/4][i%4]),0.03);
                if(u.level>2.5)
                {
                    let r = 1.8+sin(p.z*0.45)*1.1;
                    let river_cut = sd_roundbox(vec3f(p.x-r,p.y+2.55,p.z),vec3f(0.95,0.22,10.5),0.15);
                    d=max(d,-river_cut);
                    let wave = sin(p.z*5.0-u.time*4.0+p.x*3.0)*0.015;
                    let water = sd_roundbox(vec3f(p.x-r,p.y+2.68-wave,p.z),vec3f(1.5,0.24,10.4),0.01);
                    if(water<best.dist)
                    {
                        best = Hit(water,50.0,-1);
                    }
                }
                if(d<best.dist)
                {
                    best = Hit(d,20.0,i);
                }
            }
        }
        for(var i = 0;i<15;i++)
        {
            if(u.creatures[i].rad<=0.0)
            {
                continue;
            }
            if(u.level<1.5)
            {
                h = slime(p-vec3f(u.creatures[i].pos.x-0.04,u.creatures[i].pos.y-0.02,0.0),0.2,u.creatures[i].ani_state,u.creatures[i].ani_time,u.creatures[i].dis_to_player);
            }
            else
            {
                h = goblin(p-u.creatures[i].pos,u.creatures[i].ani_state,u.creatures[i].ani_time,u.creatures[i].yaw);
            }
            if(h.dist<best.dist)
            {
                best = h;
            }
        }
        for(var i = 0;i<8;i++)
        {
            if(u.fireballs[i].rad<=0.0)
            {
                continue;
            }
            var fp = p-u.fireballs[i].pos;
            fp.x *= u.fireballs[i].facing;
            if(u.fireballs[i].ani_state%10<0.5)
            {
                h = fireball(fp,u.fireballs[i].rad+0.08,0.3);
            }
            else if(u.fireballs[i].ani_state%10>0.5)
            {
                h = slug(fp,u.fireballs[i].rad+0.08,u.fireballs[i].age,u.fireballs[i].ani_state);
            }
            if(h.dist<best.dist)
            {
                best = h;
            }
        }
        for(var i=0;i<16;i++)
        {
            if(u.stones[i].w<=0.0) {continue;}
            let sp = p-u.stones[i].xyz;
            let sd = length(sp*vec3f(1.0,1.35,1.0))-u.stones[i].w;
            if(sd<best.dist) 
            {
                best = Hit(sd,51.0,-1);
            }
        }
    }
    for(var i = 0;i<5;i++)
    {
        if(u.houses[i].z<=0.0)
        {
            continue;
        }
        h = house(p-vec3f(u.houses[i].xy,-0.55),u.door_open);
        if(h.dist<best.dist)
        {
            best = h;
        }
    }
    return best;
}
fn background(uv: vec2f) -> vec4f
{
    var b_uv = vec2f(uv.x*0.4,uv.y);
    var black = vec4f(0.0,0.0,0.0,1.0);
    var grape = vec4f(0.349, 0.231, 0.416,1.0);
    var purple = vec4f(0.2745, 0.1569, 0.4039,1.0);
    var galatic = vec4f(0.2275, 0.1216, 0.5412,1.0);
    var t = length(b_uv-vec2f(0.0,-0.5));
    var col = mix(galatic,grape,smoothstep(0.0,0.9,t));
    col = mix(col,black,smoothstep(0.9,2.0,t));
    return col;
}
fn rectangle(x:f32,y:f32,width:f32,height:f32,uv:vec2f) -> f32
{
    if(abs(uv.x-x)<width && abs(uv.y-y)<height)
    {
        return 1.0;
    }
    return 0.0;
}
fn flower(pos:vec2f,rot_angle: f32,n: f32,amp: f32,uv: vec2f) -> f32
{
    var f_uv = rotate(rot_angle,uv-pos);
    var r = length(f_uv);
    var a = atan2(f_uv.x,f_uv.y);
    var f = amp*cos(n*a);
    return 1.0-smoothstep(f-0.005,f+0.005,r);
}
fn polygon(pos: vec2f,rot_angle:f32,n: f32,amp: f32,uv: vec2f) -> f32
{
    var p_uv = rotate(rot_angle,uv-pos);
    var r = length(p_uv);
    var a = atan2(p_uv.x,p_uv.y);
    var angle = 6.28318530718/n;
    var d = cos(floor(0.5+a/angle)*angle-a)*r-amp;
    return 1.0-smoothstep(-0.01,0.01,d);
}
fn capsule(pos: vec2f,rot_angle:f32,r: f32,height: f32,uv: vec2f) -> f32
{
    var c_uv = rotate(rot_angle,uv-pos);
    var line = vec2f(0.0,height);
    var p = vec2f(0.0,height*0.5) + c_uv;
    var t = clamp(dot(p,line)/dot(line,line),0.0,1.0);
    var sd = length(p - t*line) - r;
    return 1.0 - smoothstep(-0.01,0.01,sd);
}
fn sd_capsule(a: vec3f,b:vec3f,r: f32,uv: vec3f) -> f32
{
    var line = b-a;
    var p = uv - a;
    var t = clamp(dot(p,line)/dot(line,line),0.0,1.0);
    var sd = length(p - t*line) - r;
    return sd;
}
fn sd_sphere(r: f32,p: vec3f) -> f32
{
    return length(p) -r;
}
fn rotate(a: f32,uv: vec2f) -> vec2f
{
    var rot: mat2x2f = mat2x2(cos(a),sin(a),-sin(a),cos(a));
    return rot*uv;
}
fn rot_mat(a: f32) -> mat2x2f
{
    var rot: mat2x2f = mat2x2(cos(a),sin(a),-sin(a),cos(a));
    return rot;
}
fn hash(p: vec2f) -> vec2f
{
    var p3 = fract(vec3f(p.xyx)*vec3f(0.1301,0.1030,0.0973));
    p3 += dot(p3,p3.yzx+33.33);
    return fract((p3.xx + p3.yz)*p3.zy);
}
fn noise(p: vec2f) -> f32
{
    var i = floor(p);
    var f = fract(p);
    var u = f*f*(3.0-2.0*f);
    var a = hash(i).x;
    var b = hash(i+vec2f(1.0,0.0)).x;
    var c = hash(i+vec2f(0.0,1.0)).x;
    var d = hash(i+vec2f(1.0,1.0)).x;
    return mix(mix(a,b,u.x),mix(c,d,u.x),u.y);
}
fn voronoi_cracks(p: vec2f) -> vec2f
{
    var cell = floor(p);
    var frac = fract(p);
    var v1 =vec2f(0.0);
    var v2 = vec2f(0,0);
    var min_dis = 1000.0;
    for(var i = -1;i<=1;i++)
    {
        for(var j = -1;j<=1;j++)
        {
            var offset = vec2f(f32(j),f32(i));
            var point = hash(cell+offset);
            var diff = offset + point - frac;
            var dis = dot(diff,diff);
            if(dis<min_dis)
            {
                min_dis = dis;
                v2 = diff;
                v1 = offset;
            }
        }
    }
    var edge_dis = 1000.0;
    for(var i = -1;i<=1;i++)
    {
        for(var j=-1;j<=1;j++)
        {
            var offset = v1+vec2f(f32(i),f32(j));
            let point = hash(cell + offset);
            let diff = offset + point - frac;
            let diff2 = diff - v2;
            if(dot(diff2,diff2)>0.00001)
            {
                edge_dis = min(edge_dis,dot(0.5*(v2+diff),normalize(diff2)));
            }
        }
    }
    return vec2f(length(v2),edge_dis);
}
fn sd_para(p: vec2f,cen: vec2f) -> f32
{
    var d = abs(p) - cen;
    return length(max(d,vec2f(0.0))) + min(max(d.x,d.y),0.0);
}
fn sd_rect(p: vec2f,width: f32,height: f32,skew: f32) -> f32
{
    var slant = vec2f(skew,height);
    var point = select(p,-p,p.y<0.0);
    var dis_top = point-slant;
    dis_top.x -= clamp(dis_top.x,-width,width);
    var closest = vec2f(dot(dis_top,dis_top),-dis_top.y);
    var cross = point.x*slant.y-slant.x*point.y;
    point = select(point,-point,cross<0.0);
    var dist_side = point - vec2f(width,0.0);
    var t = clamp(dot(dist_side,slant)/dot(slant,slant),-1.0,1.0);
    dist_side -= slant*t;
    var side = vec2f(dot(dist_side,dist_side),height*width-abs(cross));
    closest = min(closest,side);
    return sqrt(closest.x)*sign(-closest.y);
}
fn smin(a: f32,b: f32,t: f32)-> f32
{
    let h = clamp(0.5+0.5*(b-a)/t,0.0,1.0);
    return mix(b,a,h)-t*h*(1.0-h);
}
fn platformer(p: vec3f, norm: vec3f,plat: vec4f,depth: f32) -> vec3f
{
    var height = 0.35* plat.w;
    var pp = p - vec3f(plat.xy,0.0);
    var grass_dark = vec3f(0.14,0.34,0.05);
    var grass_mid = vec3f(0.28,0.56,0.08);
    var grass_light = vec3f(0.48,0.76,0.14);
    if(norm.y>0.5)
    {
        var top_uv = vec2f(pp.x,pp.z*2.5)*16.0;
        var top_noise = noise(top_uv)*0.6+noise(top_uv*2.2)*0.4;
        var col = mix(grass_mid,grass_light,top_noise);
        var front_edge_dis = depth - pp.z;
        col += vec3f(0.12,0.16,0.04) * (1.0-smoothstep(0.0,0.025,front_edge_dis));
        return col;
    }
    var sideuv = select(pp.xy,pp.zy,abs(norm.x)>0.5);
    var g_noise1 = noise(sideuv*14.0);
    var g_noise2 = noise(sideuv*32.0);
    var g_noise = g_noise1 * 0.7 + g_noise2 * 0.3;
    var grass_col = mix(grass_dark,grass_mid,smoothstep(0.2,0.6,g_noise));
    grass_col = mix(grass_col,grass_light,smoothstep(0.6,0.9,g_noise));
    var rock_uv = sideuv*7.0;
    var vor = voronoi_cracks(rock_uv);
    var crack_col = vec3f(0.08,0.09,0.04);
    var stone_dark = vec3f(0.24,0.25,0.11);
    var stone_light = vec3f(0.42,0.41,0.18);
    var rock_col = mix(stone_light,stone_dark,smoothstep(0.1,0.65,vor.x));
    rock_col = mix(crack_col,rock_col,smoothstep(0.02,0.12,vor.y));
    var frong_edge_dis = height-pp.y;
    var wave = noise(vec2f(sideuv.x*18.0,2.0))*0.055 + noise(vec2f(sideuv.x*45.0,5.0))*0.02;
    var thickness = 0.045+wave;
    if(frong_edge_dis<thickness)
    {
        var shadow = smoothstep(thickness,thickness-0.025,frong_edge_dis);
        return grass_col * mix(0.45,1.0,shadow);
    }
    else
    {
        var grass_shadow = smoothstep(thickness,thickness+0.06,frong_edge_dis);
        return rock_col * mix(0.45,1.0,grass_shadow);
    }
}
fn shape_union(d1: vec2f,d2: vec2f) -> vec2f
{
    return select(d1,d2,d1.x>d2.x);
}
fn sd_roundbox(p: vec3f,b: vec3f,r: f32) -> f32
{
    let d = abs(p) - b;
    return length(max(d,vec3f(0.0))) + min(max(d.x,max(d.y,d.z)),0.0) - r;
}
fn hero(p: vec3f) -> Hit
{
    let scale = 1.8;
    var h_uv = p*scale;
    var is_run = (u.anim_state>0.5) && (u.anim_state<1.5);
    var is_jump = (u.anim_state>1.5) && (u.anim_state<2.5);
    var is_firing = (u.anim_state>2.5) && (u.anim_state<3.5);
    var t = u.time;
    var at = u.anim_time;
    var breath = sin(t*2.8)*0.02;
    var lean = 0.04;
    var legSwing = 0.2;
    var armSwing = 0.45;
    if(is_run)
    {
        var r = at * 8.3;
        breath = abs(sin(r)) * 0.07 - 0.03;
        lean = 0.18;
        legSwing = sin(r) * 0.65;
        armSwing = -sin(r) * 0.55;
    }
    else if(is_jump)
    {
        breath = 0.12 + sin(at*4.0)*0.03;
        lean = 0.12;
        legSwing=0.50;
        armSwing=-0.55;
    }
    else if(is_firing)
    {
        breath = sin(at*4.0)*0.03;
        lean = 0.12;
        legSwing=0.50;
        armSwing=1.05;
    }
    h_uv.y -= breath;
    var swing_arm = armSwing;
    var swing_wrist = 0.0;
    if(u.swinging.x>0.5)
    {
        let st = clamp(u.swinging.y/0.32,0.0,1.0);
        if(st<0.28)
        {
            let t1 = smoothstep(0.0,0.28,st);
            lean = mix(lean,-0.22,t1);
            swing_arm= mix(armSwing,2.75,t1);
            swing_wrist=mix(0.0,-0.55,t1);
            armSwing=mix(armSwing,-0.65,t1);
        }
        else if(st<0.58)
        {
            let t = (st-0.28)/0.3;
            let t2 = 1.0 - pow(1.0-t,3.0);
            lean = mix(-0.22,0.34,t2);
            swing_arm=mix(2.75,0.25,t2);
            swing_wrist=mix(-0.55,0.75,t2);
            armSwing=mix(-0.65,0.85,t2);
        }
        else
        {
            let t3 = smoothstep(0.58,1.0,st);
            lean = mix(0.34,0.04,t3);
            swing_arm= mix(0.25,armSwing,t3);
            swing_wrist=mix(0.75,0.0,t3);
            armSwing=mix(0.85,armSwing,t3);
        }
    }
    var bodyXY = rot_mat(lean) * (h_uv.xy-vec2f(0.0,-0.14)) + vec2f(0.0,-0.14);
    h_uv.x = bodyXY.x;
    h_uv.y = bodyXY.y;
    var res = vec2f(100000.0,0.0);
    var torso = sd_capsule(vec3f(0.0,-0.14,0.0),vec3f(0.0,0.21,0.0),0.13,h_uv);
    res = shape_union(res,vec2f(torso,2.0));
    var headp = h_uv -vec3f(0.02,0.44,0.0);
    var head = sd_sphere(0.185,headp);
    res = shape_union(res,vec2f(head,1.0));
    var hipL = vec3f(0.0,-0.18,0.05);
    var hipR = vec3f(0.0,-0.18,-0.05);
    var footL = hipL + vec3f(sin(legSwing)*0.36,-cos(legSwing)*0.38,0.0);
    var footR = hipR + vec3f(sin(-legSwing)*0.36,-cos(-legSwing)*0.38,0.0);
    var legs = vec2f(min(sd_capsule(hipL,footL,0.052,h_uv),sd_capsule(hipR,footR,0.052,h_uv)),2.0);
    res = shape_union(res,legs);
    var ShoL = vec3f(0.0,0.15,0.175);
    var ShoR = vec3f(0.0,0.15,-0.175);
    let sw = clamp(u.switching.y/0.34,0.0,1.0);
    let curr_weapon = select(u.switching.x,u.weapon,sw>=0.5);
    let t0 = select((0.5-sw)*2.0,(sw-0.5)*2.0,sw>=0.5);
    let switch_t = smoothstep(0.0,1.0,t0);
    let switch_down = sin(sw*3.1415)*0.85;
    var left_hand_swing = select(armSwing,1.55,u.firing.x>0.5)-switch_down;
    if(u.swinging.x>0.5)
    {
        left_hand_swing=swing_arm;
    }
    var HandL = ShoL + vec3f(sin(left_hand_swing)*0.26,-cos(left_hand_swing)*0.26,0.015);
    var HandR = ShoR + vec3f(sin(-armSwing)*0.24,-cos(-armSwing)*0.24,-0.015);
    var hands = vec2f(min(sd_capsule(ShoL,HandL,0.048,h_uv),sd_capsule(ShoR,HandR,0.048,h_uv)),3.0);
    res = shape_union(res,hands);
    if(curr_weapon<1.5 && curr_weapon>0.5 && switch_t>0.02)
    {
        var gp = (h_uv-HandL)/switch_t;
        let ang = (1.0-switch_t)*1.3;
        let gpXY = rot_mat(ang)*gp.xy;
        gp = vec3f(gpXY.x,gpXY.y,gp.z);
        var gun = gun(gp,is_firing);
        gun.x*=switch_t;
        res = shape_union(res,gun);
    }
    else if(curr_weapon>1.5 && curr_weapon<2.5 && switch_t>0.02)
    {
        let ang = (3.14159-left_hand_swing)+swing_wrist+(1.0-switch_t)*1.5;
        var sword = sword((h_uv-HandL)/switch_t,ang);
        sword.x *= switch_t;
        res = shape_union(res,sword);
    }
    var bootL = sd_roundbox(h_uv-(footL+vec3f(0.035,-0.03,0.0)),vec3f(0.085,0.043,0.052),0.022);
    var bootR = sd_roundbox(h_uv-(footR+vec3f(0.035,-0.03,0.0)),vec3f(0.085,0.043,0.052),0.022);
    res = shape_union(res,vec2f(min(bootL,bootR),3.0));
    var hair = sd_sphere(0.195,headp-vec3f(-0.035,0.04,0.0));
    hair = min(hair,sd_capsule(vec3f(-0.02,0.14,0.0),vec3f(-0.24,0.27,0.0),0.065,headp));
    hair = min(hair,sd_capsule(vec3f(-0.06,0.05,0.0),vec3f(-0.27,0.10,0.0),0.06,headp));
    hair = min(hair,sd_capsule(vec3f(0.05,0.15,0.0),vec3f(0.21,0.2,0.0),0.05,headp));
    hair = min(hair,sd_capsule(vec3f(-0.02,0.05,0.0),vec3f(-0.21,0.10,0.3),0.05,headp));
    res = shape_union(res,vec2f(hair,4.0));
    var belt = sd_roundbox(h_uv-vec3f(0.0,-0.115,0.0),vec3f(0.132,0.026,0.125),0.012);
    res = shape_union(res,vec2f(belt,5.0));
    var belt_front = sd_roundbox(h_uv-vec3f(0.135,-0.12,0.0),vec3f(0.02,0.035,0.035),0.008);
    res = shape_union(res,vec2f(belt_front,6.0));
    var eyeP = vec3f(headp.x-0.145,headp.y,abs(headp.z)-0.065);
    res = shape_union(res,vec2f(sd_sphere(0.038,eyeP),7.0));
    res = shape_union(res,vec2f(sd_sphere(0.022,eyeP-vec3f(0.022,0.0,0.004)),8.0));
    var collar = sd_roundbox(h_uv-vec3f(0.0,0.23,0.0),vec3f(0.14,0.04,0.14),0.025);
    var tailP = h_uv - vec3f(-0.12,0.21,0.0);
    tailP.y += sin(u.time*5.5-tailP.x*7.0)*0.045;
    var tail = sd_capsule(vec3f(0.0),vec3f(-0.4,-0.06,0.0),0.04,tailP);
    res = shape_union(res,vec2f(min(collar,tail),9.0));
    return Hit(res.x/scale,res.y,-1);
}
fn slime(p: vec3f,r:f32,ani_state: f32,ani_time:f32,dis_to_player:f32) -> Hit
{
    var sp = p;
    if(ani_state>0.5)
    {
        var hp = p;
        var hpXZ = rot_mat(-u.yaw) * hp.xz;
        hp.x = hpXZ.x;
        hp.z = hpXZ.y;
        hp = hp*(2.0*dis_to_player+1.0);
        let impact = exp(-ani_time*3.5)+sin(ani_time*24.0)*0.16;
        let wobble = sin(u.time*7.0+hp.y*6.0)*0.04;
        let squash = 1.0+impact+wobble;
        let stretch = 1.0/sqrt(max(squash,0.4));
        hp.y += 0.35;
        hp = vec3f(hp.x/stretch,hp.y/squash,hp.z/stretch);
        hp.y -= 0.35;
        hp.x += sin(hp.y*11.0-u.time*8.0)*0.032;
        hp.y += sin(hp.x*12.0+u.time*7.5)*0.02;
        hp.z += cos(hp.y*9.0+u.time*6.5)*0.025;
        var res = hero(hp);
        res.dist /= (2.0*dis_to_player+1.0);
        let sli = slime2(p,r);
        res.dist = smin(res.dist,sli.dist,0.14);
        let ripple = sin(p.x*22.0+u.time*9.0)*cos(p.y*20.0-u.time*7.0)*0.008;
        res.dist -= (0.022+ripple);
        res.mat_id = 21.0;
        return res;
    }
    var bounce = sin(u.time*4.5);
    var squash = 1.0 + bounce*0.14;
    var strech = 1.0/sqrt(squash);
    sp.y += r*0.5;
    sp = vec3f(sp.x/strech,sp.y/squash,sp.z/strech);
    sp.y -= r*0.5;
    sp.x += sin(sp.y*10.0+u.time*6.0)*0.015;
    var base = sd_sphere(r,sp*vec3f(0.85,1.15,0.85));
    var top = sd_sphere(r*0.72,sp-vec3f(0.0,r*0.35,0.0));
    var body = min(base,top);
    var floor_cut = -(sp.y+r*0.45);
    body = max(floor_cut,body);
    var res = Hit(body,21.0,-1);
    return res;
}
fn slime2(p: vec3f,r:f32) -> Hit
{
    var sp = p;
    var bounce = sin(u.time*4.5);
    var squash = 1.0 + bounce*0.14;
    var strech = 1.0/sqrt(squash);
    sp.y += r*0.5;
    sp = vec3f(sp.x/strech,sp.y/squash,sp.z/strech);
    sp.y -= r*0.5;
    sp.x += sin(sp.y*10.0+u.time*6.0)*0.015;
    var base = sd_sphere(r,sp*vec3f(0.85,1.15,0.85));
    var top = sd_sphere(r*0.72,sp-vec3f(0.0,r*0.35,0.0));
    var body = min(base,top);
    var floor_cut = -(sp.y+r*0.45);
    body = max(floor_cut,body);
    var res = Hit(body,21.0,-1);
    return res;
}
fn fireball(p: vec3f,r: f32,dir: f32) -> Hit
{
    let n = noise(p.xy*14.0-vec2f(dir*u.time*12.0,u.time*4.0))*0.035;
    let inner = sd_sphere(0.032,p)-n;
    let tail_end = vec3f(-dir*r*2.2,sin(u.time*18.0+p.x*12.0)*0.02,0.0);
    let tail = sd_capsule(vec3f(0.0),tail_end,r*0.55,p)-n*0.7;
    let res = Hit(min(inner,tail),22.0,-1);
    return res;
}
fn hero_color(id: f32) -> vec3f
{
    if(id<1.5) { return vec3f(0.95,0.76,0.62); }
    if(id<2.5) { return vec3f(0.10,0.16,0.34); }
    if(id<3.5) { return vec3f(0.36,0.20,0.11); }
    if(id<4.5) { return vec3f(0.11,0.28,0.82); }
    if(id<5.5) { return vec3f(0.22,0.13,0.08); }
    if(id<6.5) { return vec3f(0.94,0.74,0.22); }
    if(id<7.5) { return vec3f(0.82,0.88,0.95); }
    if(id<8.5) { return vec3f(0.06,0.08,0.14); }
    if(id<9.5) { return vec3f(0.84,0.12,0.16); }
    if(id<10.5) { return vec3f(0.10,0.16,0.34); }
    if(id<11.5) { return vec3f(0.28,0.16,0.09); }
    if(id<12.5) { return vec3f(0.18,0.2,0.25); }
    if(id<13.5) { return vec3f(1.00,0.45,0.08); }
    if(id<14.5) { return vec3f(0.24,0.14,0.08); }
    if(id<15.5) { return vec3f(0.92,0.74,0.2); }
    if(id<16.5) { return vec3f(0.82,0.88,0.96);}
    return vec3f(0.0);
}
fn calcNormal(p: vec3f) -> vec3f
{
    let gap = vec2f(0.015,-0.015);
    let normal = normalize(gap.xyy *scene_sdf(p+gap.xyy).dist + gap.yyx * scene_sdf(p+gap.yyx).dist + gap.xxx*scene_sdf(p+gap.xxx).dist + gap.yxy*scene_sdf(p+gap.yxy).dist);
    return normal;
}
fn house(p: vec3f,open: f32) -> Hit
{
    var scale = 1.0;
    if(u.is_inside>0.5)
    {
        scale = 1.8;
    }
    var hp = (p+vec3f(0.0,0.45,0.0))/scale-vec3f(0.0,0.45,0.0);
    var res = vec2f(1000.0,22.0);
    let size = vec3f(0.95,0.65,0.45);
    let wall_t = 0.08;
    let outer = sd_roundbox(hp,size,0.02);
    let inner = sd_roundbox(hp-vec3f(0.0,0.0,0.05),size-vec3f(wall_t),0.01);
    var walls = max(outer,-inner);
    var rp = hp-vec3f(0.0,size.y+0.22,0.0);
    rp.x = abs(rp.x);
    var roofrot = rot_mat(0.48)*(rp.xy-vec2f(0.45,0.0));
    var roof = sd_roundbox(vec3f(roofrot.x,roofrot.y,rp.z),vec3f(0.72,0.07,size.z+0.14),0.02);
    res = shape_union(res,vec2f(roof,24.0));
    if(u.is_inside>0.5)
    {
        walls = max(walls,hp.z-(size.z-wall_t));
        let mat = sd_roundbox(hp-vec3f(0.0,-0.568,-0.02),vec3f(0.34,0.008,0.18),0.004);
        res = shape_union(res,vec2f(mat,28.0));
        let table = sd_roundbox(hp-vec3f(-0.45,-0.37,-0.02),vec3f(0.11,0.02,0.07),0.01);
        let leg_p = vec3f(abs(hp.x+0.45)-0.07,hp.y+0.44,abs(hp.z+0.02)-0.05);
        let legs = sd_roundbox(leg_p,vec3f(0.02,0.1,0.02),0.0005);
        res = shape_union(res,vec2f(min(legs,table),25.0));
    }
    else
    {
        let dp = hp-vec3f(-0.35,-0.25,size.z+0.01);
        let door_gap = sd_roundbox(dp,vec3f(0.2,0.36,0.03),0.06);
        walls = max(walls,-door_gap);
        let hinge = vec2f(-0.23,0.0);
        let door_rot = rot_mat(open*1.5707)*(dp.xz-hinge)+hinge;
        let door_p = vec3f(door_rot.x,dp.y,door_rot.y);
        let door = sd_roundbox(door_p,vec3f(0.2,0.36,0.03),0.03);
        res = shape_union(res,vec2f(door,25.0));
        let knob_rot = rot_mat(1.5707-open*1.5707)*vec2f(0.12,0.035);
        let knob = sd_sphere(0.03,vec3f(door_p.x-0.13,door_p.y+0.02,abs(door_p.z)-0.065));
        res = shape_union(res,vec2f(knob,26.0));
        let wp = hp - vec3f(0.35,0.08,size.z+0.01);
        let glass = sd_roundbox(wp+vec3f(0.0,0.0,0.01),vec3f(0.17,0.15,0.03),0.001);
        res = shape_union(res,vec2f(glass,27.0));
        for(var i =0;i<3;i++)
        {
            var fi = f32(i);
            var frame = sd_roundbox(wp+vec3f(-0.2+fi*0.2,0.0,0.0),vec3f(0.02,0.21,0.03),0.01);
            res = shape_union(res,vec2f(frame,25.0));
            frame = sd_roundbox(wp+vec3f(0.0,-0.2+fi*0.2,0.0),vec3f(0.21,0.02,0.03),0.01);
            res = shape_union(res,vec2f(frame,25.0));
        }
        var topwall = sd_roundbox(vec3f(roofrot.x,roofrot.y+0.3,rp.z),vec3f(0.72,0.3,size.z),0.02);
        res = shape_union(res,vec2f(topwall,23.0));
    }
    res = shape_union(res,vec2f(walls,23.0));
    return Hit(res.x*scale,res.y,-1);
}
fn house_color(p: vec3f,id:f32)-> vec3f
{
    if(id<23.5)
    {
        let n = noise(p.xy*12.0)*0.12;
        let is_inside = p.z<-0.55;
        let base = select(vec3f(0.76,0.7,0.58),vec3f(0.42,0.34,0.26),is_inside);
        return base - vec3f(n);
    }
    else if(id<24.5)
    {
        var roof = step(0.5,fract(p.y*14.0))*0.08;
        return vec3f(0.52,0.16,0.12)-vec3f(roof);
    }
    else if(id<25.5)
    {
        return vec3f(0.36,0.2,0.1);
    }
    else if(id<26.5) { return vec3f(0.92,0.75,0.22); }
    else if(id<27.5) { return vec3f(1.00,0.88,0.48); }
    else if(id<28.5) 
    {
        let stripe = step(0.5,fract(p.x*8.0));
        return vec3f(0.965,0.694,0.396)-vec3f(stripe*0.13,stripe*0.16,stripe*0.05);
    }
    return vec3f(0.0);
}
fn slug(p: vec3f,r: f32,age: f32,ani_state:f32) -> Hit
{
    let is_ground = (ani_state%10)>1.5;
    if(is_ground)
    {
        var sp = p;
        sp.y -= abs(sin(u.time*5.0))*0.012;
        let body = sd_capsule(vec3f(0.0,-0.06,0.0),vec3f(0.0,0.05,0.0),0.048,sp);
        let tail = sd_capsule(vec3f(-0.02,-0.065,0.0),vec3f(-0.075,-0.08,0.0),0.022,sp);
        var res = vec2f(min(body,tail),31.0);
        let ear_p = vec3f(sp.x,sp.y,abs(sp.z));
        let horns = sd_capsule(vec3f(0.0,0.08,0.02),vec3f(-0.025,0.145,0.042),0.012,ear_p);
        res = shape_union(res,vec2f(horns,32.0));
        let eyes = sd_sphere(0.015,ear_p-vec3f(0.042,0.045,0.022));
        res = shape_union(res,vec2f(eyes,33.0));
        return Hit(res.x,res.y,-1);
    }
    let morph = select(smoothstep(0.18,0.3,age),0.0,is_ground);
    let flash = select(exp(-pow((age-0.24)*14.0,2.0)),0.0,is_ground);
    var sp = p;
    sp.y += sin(u.time*24.0-sp.x*16.0)*mix(0.005,0.012,morph);
    let len = mix(0.06,0.14,morph);
    let rad = mix(0.042,0.062,morph);
    let body = sd_capsule(vec3f(-len,0.0,0.0),vec3f(len*0.6,0.0,0.0),rad,sp);
    var res = vec2f(body,31.0);
    let ear_p = vec3f(sp.x,sp.y,abs(sp.z));
    let horn_tip = mix(vec3f(0.02,0.09,0.035),vec3f(-0.08,0.14,0.065),morph);
    let horns = sd_capsule(vec3f(0.04,0.03,0.025),horn_tip,mix(0.012,0.018,morph),ear_p);
    res = shape_union(res,vec2f(horns,32.0));
    let eyep = mix(vec3f(0.06,0.022,0.032),vec3f(0.095,0.025,0.045),morph);
    let eyes = sd_sphere(0.016,ear_p-eyep);
    res = shape_union(res,vec2f(eyes,33.0));
    let n = noise(sp.xy*14.0-vec2f(u.time*16.0,u.time*5.0))*0.03;
    let tail_end = vec3f(-0.28*morph-0.05,sin(u.time*22.0+sp.x*14.0)*0.025,0.0);
    let tail = sd_capsule(vec3f(-0.14,0.0,0.0),tail_end,mix(0.015,0.055,morph),sp)-n;
    let wings = sd_capsule(vec3f(0.01,0.0,0.04),vec3f(-0.16,0.08,0.14),0.028*morph,ear_p)-n*0.6;
    if(morph>0.05)
    {
        res = shape_union(res,vec2f(min(tail,wings),34.0));
    }
    if(flash>0.05)
    {
        let burst = sd_sphere(flash*0.19,p)-n*0.5;
        res = shape_union(res,vec2f(burst,35.0));
    }
    return Hit(res.x,res.y,-1);
}
fn gun(p: vec3f,is_firing: bool) -> vec2f
{
    var gp =p;
    let gunAngle = select(0.5,0.0,u.firing.x>0.5);
    if(u.firing.x>0.5)
    {
        gp.x += exp(-u.firing.y*12.0)*0.045;
    }
    var gpXY = rot_mat(gunAngle)*gp.xy;
    gp = vec3f(gpXY.x,gpXY.y,gp.z);
    let gunhandle = sd_roundbox(gp-vec3f(-0.015,-0.045,0.0),vec3f(0.022,0.052,0.02),0.008);
    var res = vec2f(gunhandle,11.0);
    let gunbody = sd_roundbox(gp-vec3f(0.045,0.015,0.0),vec3f(0.09,0.035,0.026),0.008);
    let gunbarrel = sd_capsule(vec3f(0.11,0.02,0.0),vec3f(0.24,0.02,0.0),0.022,gp);
    res = shape_union(res,vec2f(min(gunbody,gunbarrel),12.0));
    let front_rad = select(0.024,0.032+sin(u.firing.y*30.0)*0.006,is_firing);
    let gunfront = sd_sphere(front_rad,gp-vec3f(0.255,0.02,0.0));
    res = shape_union(res,vec2f(gunfront,13.0));
    return res;
}
fn sword(p: vec3f,angle: f32) -> vec2f
{
    var sp = p;
    var spXY = rot_mat(angle)*sp.xy;
    sp = vec3f(spXY.x,spXY.y,sp.z);
    var handle = sd_capsule(vec3f(0.0,-0.09,0.0),vec3f(0.0,0.06,0.0),0.018,sp);
    var res = vec2f(handle,14.0);
    handle = sd_sphere(0.026,sp-vec3f(0.0,-0.105,0.0));
    var side =sd_roundbox(sp-vec3f(0.0,0.075,0.0),vec3f(0.075,0.016,0.024),0.006);
    res = shape_union(res,vec2f(min(handle,side),15.0));
    let blade = sd_roundbox(sp-vec3f(0.0,0.34,0.0),vec3f(0.026,0.24,0.008),0.004);
    let tip = sd_capsule(vec3f(0.0,0.56,0.0),vec3f(0.0,0.63,0.0),0.014,sp);
    res = shape_union(res,vec2f(min(blade,tip),16.0));
    return res;
}
fn goblin(p:vec3f,ani_state:f32,ani_time:f32 ,yaw:f32) -> Hit
{
    var gp = p;
    let gpXZ = rot_mat(-yaw)*gp.xz;
    gp.x = gpXZ.x;
    gp.z = gpXZ.y;
    let is_chase = ani_state%10>0.5 && ani_state%10<1.5;
    let is_attack = ani_state%10>1.5 &&ani_state%10<2.5;
    let is_archer = ani_state>9.5;
    var breath = sin(u.time*4.5)*0.025;
    var lean = 0.24;
    var legSwing = sin(u.time*6.0)*0.35;
    var armSwing = -sin(u.time*6.0)*0.4;
    var clubSwing = 0.35;
    if(is_chase)
    {
        breath = abs(sin(ani_time*10.0))*0.06-0.02;
        lean = 0.34;
        legSwing=sin(ani_time*10.0)*0.7;
        armSwing=-sin(ani_time*10.0)*0.6;
    }
    if(is_attack)
    {
        lean = 0.24+sin(ani_time*12.0)*0.18;
        clubSwing=1.4+sin(ani_time*12.0)*1.1;
    }
    gp.y -= breath;
    let torso = sd_capsule(vec3f(0.0,-0.12,0.0),vec3f(0.0,0.16,0.0),0.125,gp);
    var res = vec2f(torso,41.0);
    let headp = gp-vec3f(0.05,0.36,0.0);
    let head = sd_sphere(0.175,headp*vec3f(0.95,1.05,0.95));
    res = shape_union(res,vec2f(head,41.0));
    let hipL = vec3f(0.0,-0.17,0.065);
    let feetL = hipL + vec3f(sin(legSwing)*0.28,-cos(legSwing)*0.3,0.0);
    let hipR = vec3f(0.0,-0.17,-0.065);
    let feetR = hipR + vec3f(-sin(legSwing)*0.28,-cos(-legSwing)*0.3,0.0);
    let legs = min(sd_capsule(hipL,feetL,0.048,gp),sd_capsule(hipR,feetR,0.048,gp));
    res = shape_union(res,vec2f(legs,41.0));
    let ShoL = vec3f(0.0,0.13,0.16);
    let HandL = hipL + vec3f(sin(armSwing)*0.18,-cos(armSwing)*0.16,0.02);
    let ShoR = vec3f(0.0,0.13,-0.16);
    let HandR = hipR + vec3f(-sin(armSwing)*0.18,-cos(-armSwing)*0.16,-0.02);
    let hands = min(sd_capsule(ShoL,HandL,0.042,gp),sd_capsule(ShoR,HandR,0.042,gp));
    res = shape_union(res,vec2f(hands,41.0));
    let earp = vec3f(headp.x,headp.y,abs(headp.z));
    let ear = sd_capsule(vec3f(0.0,0.03,0.13),vec3f(-0.14,0.11,0.34),0.032,earp);
    res = shape_union(res,vec2f(ear,42.0));
    let nose = sd_capsule(vec3f(0.14,-0.01,0.0),vec3f(0.25,-0.06,0.0),0.028,headp);
    res = shape_union(res,vec2f(nose,42.0));
    let cloth = sd_roundbox(gp-vec3f(0.0,-0.11,0.0),vec3f(0.135,0.075,0.135),0.02);
    res = shape_union(res,vec2f(cloth,43.0));
    let eye = sd_sphere(0.034,earp-vec3f(0.14,0.035,0.068));
    res = shape_union(res,vec2f(eye,44.0));
    if(is_archer)
    {
        res = shape_union(res,bow(gp-HandL-vec3f(0.11,0.15,0.09)));
        let arrow_holder = sd_capsule(vec3f(-0.15,0.05,0.05),vec3f(-0.22,0.22,-0.06),0.055,gp);
        res = shape_union(res,vec2f(arrow_holder,43.0));
        res = shape_union(res,arrow(gp-HandL));
    }
    else
    {
        res = shape_union(res,club(gp-HandL,clubSwing));
    }
    return Hit(res.x,res.y,-1);
}
fn club(p: vec3f,angle: f32)->vec2f
{
    var cp = p;
    let cpXY = rot_mat(1.57-angle)*cp.xy;
    cp.x = cpXY.x;
    cp.y = cpXY.y;
    let handle = sd_capsule(vec3f(0.0,-0.06,0.0),vec3f(0.0,0.24,0.0),0.024,cp);
    let head = sd_capsule(vec3f(0.0,0.18,0.0),vec3f(0.0,0.36,0.0),0.055,cp);
    var res = vec2f(min(handle,head),45.0);
    let spike = sd_sphere(0.022,vec3f(abs(cp.x)-0.055,cp.y-0.38,cp.z));
    res = shape_union(res,vec2f(spike,46.0));
    return res;
}
fn bow(p:vec3f) -> vec2f
{
    let top= sd_capsule(vec3f(0.08,0.0,0.0),vec3f(-0.04,0.28,0.0),0.018,p);
    let bot = sd_capsule(vec3f(0.08,0.0,0.0),vec3f(-0.04,-0.28,0.0),0.018,p);
    var res = vec2f(min(top,bot),47.0);
    let string = sd_capsule(vec3f(-0.04,-0.28,0.0),vec3f(-0.04,0.28,0.0),0.006,p);
    res = shape_union(res,vec2f(string,48.0));
    return res;
}
fn arrow(p:vec3f) -> vec2f
{
    let arrow = sd_capsule(vec3f(-0.22,0.0,0.0),vec3f(0.22,0.0,0.0),0.014,p);
    var res = vec2f(arrow,47.0);
    let tip = sd_sphere(0.028,p-vec3f(0.23,0.0,0.0));
    return res;
}
fn goblin_col(mat_id:f32) -> vec3f
{
    if(mat_id<41.5) { return vec3f(0.28,0.52,0.16); }
    else if(mat_id<42.5) { return vec3f(0.2,0.39,0.12); }
    else if(mat_id<43.5) { return vec3f(0.32,0.18,0.09);}
    else if(mat_id<44.5) { return vec3f(1.0,0.82,0.12); }
    else if(mat_id<45.5) { return vec3f(0.42,0.24,0.11); }
    else if(mat_id<46.5) { return vec3f(0.65,0.68,0.72); }
    else if(mat_id<47.5) { return vec3f(0.45,0.28,0.12);}
    else if(mat_id<48.5) { return vec3f(0.82,0.78,0.68);}
    return vec3f(0.0);
}