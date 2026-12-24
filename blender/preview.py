"""Render a quick preview of a GLB with sun and sky: python3.11 blender/preview.py in.glb out.png [cam_x cam_y cam_z]"""
import bpy, sys, math
from mathutils import Vector
a=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else sys.argv[1:]
src,out=a[0],a[1];cam=tuple(float(v) for v in a[2:5]) if len(a)>=5 else (-14,-26,6)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
bpy.ops.import_scene.gltf(filepath=src)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,0));g=bpy.context.object;m=bpy.data.materials.new("ground");m.use_nodes=True;m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value=(0.32,0.32,0.33,1);g.data.materials.append(m)
w=bpy.data.worlds.new("w");S.world=w;w.use_nodes=True;nt=w.node_tree;sky=nt.nodes.new("ShaderNodeTexSky");sky.sky_type="NISHITA";sky.sun_elevation=math.radians(22);sky.sun_rotation=math.radians(205);nt.links.new(sky.outputs[0],nt.nodes["Background"].inputs[0]);nt.nodes["Background"].inputs[1].default_value=0.22
bpy.ops.object.light_add(type="SUN",rotation=(math.radians(62),0,math.radians(205)));bpy.context.object.data.energy=2.6;bpy.context.object.data.angle=math.radians(1.5)
bpy.ops.object.camera_add(location=cam);c=bpy.context.object;S.camera=c;d=(Vector(tuple(float(v) for v in a[5:8])) if len(a)>=8 else Vector((0,-6,8)))-c.location;c.rotation_euler=d.to_track_quat("-Z","Y").to_euler();c.data.lens=30
S.render.engine="CYCLES";S.cycles.samples=int(__import__("os").environ.get("SPP","48"));S.cycles.use_denoising=True;S.render.resolution_x=int(__import__("os").environ.get("RX","780"));S.render.resolution_y=int(__import__("os").environ.get("RY","1040"));S.view_settings.view_transform="AgX"
S.render.filepath=out;bpy.ops.render.render(write_still=True);print("rendered",out)
