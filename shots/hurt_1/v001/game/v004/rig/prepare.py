"""Adapt the approved 36 Hz packer to battle-grid bone ink, preserving the original parent tree."""
from pathlib import Path
import json
import shutil
import sys

root=Path(__file__).resolve().parent
old=root.parents[1]/'v001/rig'
out=root/sys.argv[1]
assert out.parent==root and out.name.startswith('run') and out.name[3:].isdigit()
src=old/'build02'
host=root/(out.name+'_host')
host.mkdir()
model=json.loads((out/'model.json').read_bytes())
assert len(model['frames'])==72 and len(model['bones'])==48
inputs=json.loads((old/'game03/model.json').read_bytes())
assert inputs['bones']==model['bones']
for a,b in zip(inputs['frames'],model['frames']):
    assert [s[:2] for s in a['sprites']]==[s[:2] for s in b['sprites']]
    for name in a['j']:
        if name not in ('TailMid','TailTip','HairTip','TrainTip','SkirtTip','SashTip'):
            assert a['j'][name]==b['j'][name],name
    assert a['record']['blink']==b['record']['blink']

def put(path,data):
    with path.open('x',encoding='utf-8',newline='\n') as f:
        f.write(data)
def transform(text,*pairs):
    for find,to in pairs:
        assert find in text,find
        text=text.replace(find,to)
    return text

build=(src/'build.gd').read_text(encoding='utf-8')
start=build.index('        var path := "res://AstraHurt/skin/page%d.ctex"')
end=build.index('        var direct :=',start)
build=build[:start]+'''        var path := "res://AstraHurt/skin/page%d.png" % page
        var image := Image.load_from_file(path)
        if not image or image.is_empty():
            return "Missing battle skin file " + path
        image.fix_alpha_edges()
'''+build[end:]
build=transform(build,('tex.get_image()','image'),('s.size() != 5','s.size() != 8'),
    ('"position":position,"z_index"','"position":position,"rotation":float(s[5]),"z_index"'),
    ('"region_rect","position","z_index"','"region_rect","position","rotation","z_index"'),
    ('sprite.centered = false','sprite.centered = false\n    sprite.scale = Vector2(2,2)'),
    ('    for ink in stack:\n        ink.z_index -= floori(band/2.0)\n',''))
put(out/'build.gd',build)
check=(old/'game03/check.gd').read_text(encoding='utf-8')
check=transform(check,('res://AstraHurt/skin").size() != 8','res://AstraHurt/skin").size() != '+str(model['pages'])),
    ('        var joint: Array = frame.j[s[1]]\n        var xf := Transform2D(joint[2],Vector2(joint[0],joint[1]))',
     '''        if not sprite.scale.is_equal_approx(Vector2(2,2)) or absf(angle_difference(sprite.rotation,s[5])) > .0001:
            return "Local ink basis mismatch %04d %s" % [i,s[0]]
        var start := Vector2(s[6],s[7])'''),
    ('(sprite.to_global(corner)*2.0).distance_to(xf*(offset+corner))','2.0*sprite.to_global(corner).distance_to(start+corner)'))
for project in (out,host):
    put(project/'check.gd',check)
    shutil.copyfile(old/'game03/z.json',project/'z.json')
shutil.copyfile(old/'game03/project.godot',host/'project.godot')
shutil.copyfile(out/'model.json',host/'model.json')
for name in ['Preview.tscn','actor.gd','project.godot']:
    shutil.copyfile(src/name,out/name)

capture=(root.parents[2]/'paint/full/v004/run01/capture.gd').read_text(encoding='utf-8')
put(out/'capture.gd',transform(capture,('2048,1536','1024,768'),('2048x1536','1024x768'),
    ('res://Hurt1.tscn','res://AstraHurt/Hurt1.tscn'),('res://hurt_1.res','res://AstraHurt/hurt_1.res'),
    ('Transform2D.IDENTITY.scaled(Vector2(2.0,2.0))','Transform2D.IDENTITY'),
    ('    viewport.add_child(actor)','    actor.position = Vector2(448,672)\n    viewport.add_child(actor)'),
    ('    player.pause()','    player.play("hurt_1")\n    player.pause()'),
    ('''        actor.call("seek_frame",n)
        if actor.call("current_frame") != n:
            return fail("Frame selection: %04d" % n)''','''        player.seek((n+.0001)/36.0,true)''')))
