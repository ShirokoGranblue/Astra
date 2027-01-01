extends SceneTree
# Read transforms only from the installed-format PCK. No editor import paths.
func _initialize():
    call_deferred("main")

func main():
    var args = OS.get_cmdline_user_args()
    if args.size()!=3 or !ProjectSettings.load_resource_pack(args[0],false):
        quit(2)
        return
    var scene=load(args[1]) as PackedScene
    var actor=scene.instantiate()
    root.add_child(actor)
    await process_frame
    var sk:Skeleton2D = actor.get_node("Skeleton2D")
    var player:AnimationPlayer = actor.get_node("AnimationPlayer")
    player.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
    var clips=["attack_3","attack_3_032","attack_3_056","attack_3_079"] if args[2]=="slash" else ["attack_2","idle"]
    assert(sk.get_bone_count()==96 and player.has_animation(clips[0]))
    var info={"meshes":{}, "bones":[], "clips":[]}
    var bones=[]
    var blob=FileAccess.open("res://data.bin",FileAccess.WRITE)
    for i in sk.get_bone_count():
        var bone:Bone2D=sk.get_bone(i)
        bones.append(bone)
        info.bones.append(str(bone.name))
        var r=bone.get_skeleton_rest().affine_inverse()
        blob.store_buffer(PackedVector2Array([r.x,r.y,r.origin]).to_byte_array())
    for node in sk.get_children():
        if !(node is Polygon2D and str(node.name).ends_with("_Skin")): continue
        var mesh:Polygon2D=node
        var key=str(mesh.name)
        var v=mesh.polygon
        var triangles=PackedInt32Array()
        for f in mesh.polygons:
            for j in range(1,f.size()-1):
                triangles.append_array(PackedInt32Array([f[0],f[j],f[j+1]]))
        var mask=mesh.texture.get_image()
        if mask.is_compressed(): assert(mask.decompress()==OK)
        mask.convert(Image.FORMAT_RGBA8)
        var data={"v":v.size(), "n":triangles.size(), "bones":[], "w":mask.get_width(), "h":mask.get_height()}
        info.meshes[key]=data
        blob.store_buffer(v.to_byte_array())
        blob.store_buffer(mesh.uv.to_byte_array())
        blob.store_buffer(triangles.to_byte_array())
        blob.store_buffer(mask.get_data())
        for i in mesh.get_bone_count():
            var b=sk.get_node(mesh.get_bone_path(i))
            data.bones.append(str(b.name))
            blob.store_buffer(mesh.get_bone_weights(i).to_byte_array())
    assert(info.meshes.size()==11)
    var inv=sk.global_transform.affine_inverse()
    for clip in clips:
        var fps=60 if clip=="attack_2" else (24 if clip=="idle" else 96)
        var count=roundi(player.get_animation(clip).length*fps*4)+1
        if clip.begins_with("attack_3_"): count=25
        var anim=player.get_animation(clip)
        var track=anim.find_track(NodePath("Skeleton2D/Underarm_Skin:visible"),Animation.TYPE_VALUE)
        assert(track>=0)
        var shown=[]
        for k in anim.track_get_key_count(track):
            if anim.track_get_key_value(track,k):
                shown.append(roundi(anim.track_get_key_time(track,k)*fps))
        info.clips.append({"key":clip,"n":count,"underarm_visible_ticks":shown})
        player.play(clip,0)
        player.advance(0)
        for i in count:
            player.seek(i/(4.0*fps),true)
            var row=PackedVector2Array()
            for bone in bones:
                var t:Transform2D=inv*bone.global_transform
                row.append_array(PackedVector2Array([t.x,t.y,t.origin,t*Vector2(bone.get_length(),0)]))
            blob.store_buffer(row.to_byte_array())
    blob.close()
    FileAccess.open("res://data.json",FileAccess.WRITE).store_string(JSON.stringify(info,"  ",false))
    print("MESH_SAMPLE ",info.clips)
    quit()
