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
    quit(0 if matched==93 and count==28 else 1)
