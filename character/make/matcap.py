import bpy,math,sys
M={ # base, rough, metallic, sss, sheen, coat, spec
'skin':((.80,.46,.31),.48,0,.35,.0,.08),
'skin2':((.80,.40,.30),.5,0,.35,.0,.05),
'white':((.62,.61,.66),.75,0,.0,.25,0),
'black':((.016,.014,.034),.62,0,0,.5,0),
'velvet':((.014,.013,.026),.9,0,0,1.0,0),
'hair':((.22,.085,.035),.5,0,0,.35,.0),
'gloss':((.60,.59,.65),.22,0,.1,0,.6),
'dark':((.012,.011,.022),.12,0,0,0,1.0),
'purple':((.33,.07,.83),.35,0,0,.3,.3),
'gold':((.90,.62,.28),.22,1,0,0,0),
'glove':((.66,.65,.71),.6,0,.15,.3,0),
}
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=140; s.cycles.use_denoising=False
s.render.resolution_x=s.render.resolution_y=192; s.view_settings.view_transform='Standard'; s.render.film_transparent=False
bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=1); o=bpy.context.object; bpy.ops.object.shade_smooth()
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=2; co=bpy.data.objects.new('c',cam); co.location=(0,-5,0); co.rotation_euler=(math.pi/2,0,0); s.collection.objects.link(co); s.camera=co
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; n=w.node_tree; bg=n.nodes.get('Background') or n.nodes.new('ShaderNodeBackground')
tc=n.nodes.new('ShaderNodeTexCoord'); sep=n.nodes.new('ShaderNodeSeparateXYZ'); mr=n.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-1; ra=n.nodes.new('ShaderNodeValToRGB')
n.links.new(tc.outputs['Generated'],sep.inputs[0]); n.links.new(sep.outputs['Z'],mr.inputs[0]); n.links.new(mr.outputs[0],ra.inputs[0]); n.links.new(ra.outputs[0],bg.inputs[0])
ra.color_ramp.elements[0].color=(.30,.24,.46,1); ra.color_ramp.elements[1].color=(.95,.95,1,1); bg.inputs[1].default_value=.55
out=n.nodes.get('World Output') or n.nodes.new('ShaderNodeOutputWorld'); n.links.new(bg.outputs[0],out.inputs[0])
def area(loc,size,power,col):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=power; l.color=col; ob=bpy.data.objects.new('l',l); ob.location=loc; s.collection.objects.link(ob)
    import mathutils; ob.rotation_euler=(mathutils.Vector((0,0,0))-mathutils.Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-3.2,-4.2,3.6),2.6,330,(1,.96,.9)); area((3.8,-2.0,.6),2.2,70,(.78,.80,1)); area((3.0,3.2,1.6),2.4,420,(.72,.55,1)); area((-3.4,3.0,.8),1.8,180,(1,.75,.9))
for k,(c,r,m,ss,sh,co_) in M.items():
    mt=bpy.data.materials.new(k); mt.use_nodes=True; b=[x for x in mt.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0]; I=b.inputs
    I['Base Color'].default_value=(*c,1); I['Roughness'].default_value=r; I['Metallic'].default_value=m
    I['Subsurface Weight'].default_value=ss; I['Subsurface Radius'].default_value=(1,.35,.2); I['Subsurface Scale'].default_value=.12
    I['Sheen Weight'].default_value=sh; I['Sheen Roughness'].default_value=.4; I['Coat Weight'].default_value=co_; I['Coat Roughness'].default_value=.12
    o.data.materials.clear(); o.data.materials.append(mt); s.render.filepath=f'/home/user/char/cap/{k}.png'; bpy.ops.render.render(write_still=True)
