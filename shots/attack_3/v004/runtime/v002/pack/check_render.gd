extends SceneTree

# Offline test only. A clean project must load the packaged scene without
# access to any of the character's project-local resources.
func _initialize() -> void:
    call_deferred("render")

func render() -> void:
    var args := OS.get_cmdline_user_args()
    if args.size() != 2 or not ProjectSettings.load_resource_pack(args[0], false):
        quit(1)
        return
    var scene := load("res://mods/Astra/attack_3/Astra.tscn") as PackedScene
    var vp := SubViewport.new()
    vp.size = Vector2i(1024, 768)
    vp.disable_3d = true
    vp.transparent_bg = true
    vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
    vp.render_target_clear_mode = SubViewport.CLEAR_MODE_ALWAYS
    root.add_child(vp)
    var actor := scene.instantiate() as Node2D
    vp.add_child(actor)
    actor.position = Vector2(448,672)
    actor.scale = Vector2(.5,.5)
    var player := actor.get_node("AnimationPlayer") as AnimationPlayer
    player.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
    player.play("attack_3")
    player.advance(0)
    await process_frame
    await RenderingServer.frame_post_draw
    var matched := 0
    for i in 93:
        player.seek(i/96.0,true)
        await RenderingServer.frame_post_draw
        var frame := vp.get_texture().get_image()
        var reference := Image.load_from_file(args[1].path_join("%03d.png" % i))
        if not frame.is_empty() and frame.get_used_rect().has_area() and frame.get_data()==reference.get_data():
            matched += 1
        else:
            frame.save_png("res://diff%03d.png" % i)
    print("ASTRA_PIXELS compared=93 matched=",matched)
    var soft := ShaderMaterial.new()
    soft.shader = load("res://mods/Astra/uppercut/plate.gdshader") as Shader
    for kind in ["Sprite2D", "Polygon2D"]:
        for piece in actor.find_children("*",kind,true,false):
            if not piece.material:
                piece.material = soft
    var count := 0
    var common := {}
    for phase in ["attack_3","attack_3_032","attack_3_056","attack_3_079"]:
        player.play(phase,0)
        for i in [0,3,6,35,69,90,92]:
            player.seek(i/96.0,true)
            await RenderingServer.frame_post_draw
            var image := vp.get_texture().get_image()
            if i>=6:
                if phase=="attack_3":
                    common[i]=image.get_data()
                elif image.get_data()!=common[i]:
                    push_error("Inconsistent shared swing at %s / %03d" % [phase,i])
                    quit(2)
                    return
            if image.get_used_rect().get_area()>100000 and image.save_png("res://%s_%03d.png" % [phase,i])==OK:
                count+=1
    print("ASTRA_SHADER compared=28 populated=",count)
    var phase_map: Array = JSON.parse_string(FileAccess.get_file_as_string("res://mods/Astra/phase_map.json"))
    for folder in ["idle","upper","slash","old","atlas","edge"]:
        DirAccess.make_dir_absolute(ProjectSettings.globalize_path("res://"+folder))
    var calm: PackedByteArray
    var identical := [0,0,0]
    var exits := 0
    for i in 96:
        var cut := "attack_3" if int(phase_map[i])==1 else "attack_3_%03d" % int(phase_map[i])
        var clips := ["attack_2","attack_2",cut]
        var weights := [.066,.030,6.0/96]
        var reference: PackedByteArray
        for mode in 3:
            player.stop(true)
            player.play("idle",0)
            player.seek(i/24.0,true)
            if mode==0:
                await RenderingServer.frame_post_draw
                var still := vp.get_texture().get_image()
                reference = still.get_data()
                still.save_png("res://idle/%03d.png"%i)
                if i==0:
                    calm=reference
            player.play(clips[mode],weights[mode])
            player.seek(.15 if mode==1 else 0.0,true)
            await RenderingServer.frame_post_draw
            var join := vp.get_texture().get_image()
            if join.get_data()==reference:
                identical[mode]+=1
            elif i in [0,1,18,29,31,55,78,95]:
                join.save_png("res://edge/phase%03d_%d.png"%[i,mode])
    print("ASTRA_ENTRY phases=96 identical upper, fast upper, slash: ",identical)
    player.stop(true)
    for key in ["attack_2","attack_3","attack_3_032","attack_3_056","attack_3_079"]:
        var end := 72 if key=="attack_2" else 93
        var rate := 60.0 if key=="attack_2" else 96.0
        player.play(key,0.0)
        for i in range(0 if key in ["attack_2","attack_3"] else end,end+1):
            player.seek(i/rate,true)
            await RenderingServer.frame_post_draw
            var img := vp.get_texture().get_image()
            var folder := "upper" if key=="attack_2" else "slash"
            if key in ["attack_2","attack_3"]:
                img.save_png("res://%s/%03d.png"%[folder,i])
            if i==end:
                if img.get_data()==calm: exits+=1
                else: img.save_png("res://edge/"+key+"_end.png")
        player.play("idle",0)
        player.seek(0,true)
        await RenderingServer.frame_post_draw
        if vp.get_texture().get_image().get_data()!=calm:
            push_error("Stale pose after "+key)
    print("ASTRA_EXIT identical=",exits,"/5")
    actor.free()
    var old := (load("res://mods/Astra/uppercut/AstraVisuals.tscn") as PackedScene).instantiate() as Node2D
    old.position=Vector2(448,672)
    old.scale=Vector2(.5,.5)
    vp.add_child(old)
    for kind in ["Sprite2D","Polygon2D"]:
        for piece in old.find_children("*",kind,true,false):
            if not piece.material: piece.material=soft
    player=old.get_node("AnimationPlayer") as AnimationPlayer
    player.callback_mode_process=AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
    player.play("attack_2",0)
    for i in 73:
        player.seek(i/60.0,true)
        await RenderingServer.frame_post_draw
        vp.get_texture().get_image().save_png("res://old/%03d.png"%i)
    old.free()
    var legacy := (load("res://mods/Astra/AstraVisuals.tscn") as PackedScene).instantiate() as Node2D
    legacy.position=Vector2(448,672)
    vp.add_child(legacy)
    var body := legacy.get_node("Body") as AnimatedSprite2D
    body.pause()
    body.animation="idle"
    for i in [0,1,18,29,31,55,78,95]:
        body.frame=i
        await RenderingServer.frame_post_draw
        vp.get_texture().get_image().save_png("res://atlas/%03d.png"%i)
    print("ASTRA_SEAMS complete")
    quit(0 if matched==93 and count==28 and exits==5 and identical==[96,96,96] else 1)
