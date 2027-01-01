extends SceneTree

const BASE := "res://mods/Astra/"
const UPPER := BASE + "uppercut/"

func _initialize() -> void:
    call_deferred("run")

func run() -> void:
    var args := OS.get_cmdline_user_args()
    var result := check(args)
    if result != "":
        push_error(result)
        quit(1)
        return
    print("ASTRA_OK ", args[0])
    quit(0)

func check(args: PackedStringArray) -> String:
    if args.size() != 3 or not Engine.get_version_info().string.begins_with("4.5.1-stable"):
        return "Expected Godot 4.5.1 and three arguments"
    var hashes: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://hashes.json"))
    if hashes.size() != 479:
        return "Incorrect manifest"
    if args[0] == "merge":
        var pack := PCKPacker.new()
        if FileAccess.file_exists(args[1]) or pack.pck_start(args[1]) != OK:
            return "Package already exists or failed to start"
        for path in hashes:
            var file := args[2].path_join(str(path).trim_prefix("res://"))
            if FileAccess.get_sha256(file) != hashes[path] or pack.add_file(path, file) != OK:
                return "Failed to add " + path
        if pack.flush() != OK:
            return "Failed to flush package"
        return ""
    if args[0] != "verify" or not ProjectSettings.load_resource_pack(args[1], false):
        return "Unable to load combined PCK"
    for path in hashes:
        if FileAccess.get_sha256(path) != hashes[path]:
            return "Wrong resource " + path
    var original := load(BASE + "AstraVisuals.tscn") as PackedScene
    var hurt := load("res://AstraHurt/Hurt1.tscn") as PackedScene
    var upper := load(UPPER + "AstraVisuals.tscn") as PackedScene
    if not original or not hurt or not upper or not load(UPPER + "plate.gdshader") is Shader:
        return "Missing scene or shader"
    var old_actor := original.instantiate() as Node2D
    var body := old_actor.get_node("Body") as AnimatedSprite2D
    if body.centered or body.position != Vector2(-448, -672):
        return "Base floor anchor changed"
    var frames := body.sprite_frames
    old_actor.free()
    var clips := {"idle":96, "in_001":6, "in_032":6, "in_056":6, "in_079":6, "attack_3":87, "die_1":72}
    for phase in [19,26,32,44,56,68,79,87]:
        clips["die_in_%03d" % phase] = 6
    if not frames or frames.get_animation_names().size() != clips.size():
        return "Base clip inventory"
    var total := 0
    for key in clips:
        var fps := 24 if key == "idle" or key.begins_with("die_") else 96
        if not frames.has_animation(key) or frames.get_frame_count(key) != clips[key] or frames.get_animation_speed(key) != fps or frames.get_animation_loop(key) != (key == "idle"):
            return "Base playback " + key
        for i in clips[key]:
            var tex := frames.get_frame_texture(key,i)
            if not tex or tex.get_size() != Vector2(1024,768) or frames.get_frame_duration(key,i) != 1.0:
                return "Invalid original frame %s/%d" % [key,i]
            total += 1
    if total != 327:
        return "Wrong base exposure count"
    var hit := hurt.instantiate() as Node2D
    var animator := hit.get_node("AnimationPlayer") as AnimationPlayer
    if hit.find_children("Ink_*","Sprite2D",true,false).size() != 28 or not animator.has_animation("hurt_1") or not is_equal_approx(animator.get_animation("hurt_1").length,2.0):
        return "Invalid hurt scene"
    hit.free()
    var rig := upper.instantiate() as Node2D
    var player := rig.get_node("AnimationPlayer") as AnimationPlayer
    if rig.find_children("*","Bone2D",true,false).size() != 96 or rig.get_node("Skeleton2D").position != Vector2(-896,-1344):
        return "Invalid uppercut skeleton"
    if player.has_animation("reference_take"):
        return "Reference footage present"
    for key in ["idle", "attack_2"]:
        var clip := player.get_animation(key)
        if not clip or clip.get_track_count() != 489 or not is_equal_approx(clip.length, 4.0 if key == "idle" else 1.2):
            return "Uppercut clip " + key
    rig.free()
    var cast := load(BASE + "cast_1/Starlight.tscn") as PackedScene
    if not cast:
        return "Missing cast_1"
    var actor := cast.instantiate() as Node2D
    root.add_child(actor)
    var result := check_cast(actor)
    actor.free()
    if result != "":
        return result
    var diagonal := load(BASE + "attack_3/Astra.tscn") as PackedScene
    if not diagonal:
        return "Missing attack_3"
    for path in hashes:
        if path.begins_with(BASE+"attack_3/art/"):
            var tex := load(path) as Texture2D
            if not tex or tex.get_width() < 1 or tex.get_height() < 1:
                return "Cannot load " + path
    actor = diagonal.instantiate() as Node2D
    root.add_child(actor)
    result = check_attack(actor)
    actor.free()
    if result != "":
        return result
    print("Cold load: base=327 hurt=28 uppercut=96 x 489 cast=46 x 107 diagonal=96 x 489")
    return ""

func check_attack(actor: Node2D) -> String:
    var bones := actor.get_node("Skeleton2D") as Skeleton2D
    var player := actor.get_node("AnimationPlayer") as AnimationPlayer
    if bones.get_bone_count()!=96 or bones.position!=Vector2(-896,-1344):
        return "Invalid diagonal rig"
    var rib := actor.find_child("NearRib",true,false) as Bone2D
    var arm := actor.find_child("UpperR",true,false) as Bone2D
    var plate := actor.find_child("PauldronR",true,false) as Bone2D
    if not rib or not arm or not plate or arm.get_parent()!=rib or plate.get_parent()!=rib:
        return "Incorrect shoulder hierarchy"
    player.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
    for key in ["idle","attack_3","attack_3_032","attack_3_056","attack_3_079"]:
        var clip := player.get_animation(key)
        var ticks := 96 if key=="idle" else 93
        var rate := 24.0 if key=="idle" else 96.0
        if not clip or clip.get_track_count()!=489 or not is_equal_approx(clip.length, ticks/rate):
            return "Invalid clip " + key
        player.play(key)
        for tick in range(ticks+1):
            player.seek(tick/rate,true)
            if key!="idle" and tick>=34:
                if arm.position.distance_to(arm.rest.origin)>.01 or plate.position.distance_to(arm.position)>.01:
                    return "Shoulder drift " + key
    return ""

func check_cast(actor: Node2D) -> String:
    var bones := actor.get_node("Skeleton2D") as Skeleton2D
    var ground := bones.get_node("Ground") as Bone2D
    var animator := actor.get_node("AnimationPlayer") as AnimationPlayer
    if bones.get_bone_count() != 46 or ground.position != Vector2(896,1344):
        return "Incorrect cast_1 skeleton or anchor"
    var clip := animator.get_animation("cast_1")
    if not clip or clip.get_track_count() != 107 or not is_equal_approx(clip.length,117.8/96.0):
        return "Unexpected cast_1 timeline"
    var eyes := actor.find_child("Lids") as Sprite2D
    var fingers := actor.find_child("Fingers") as Sprite2D
    var cuff := actor.find_child("GildedCuff") as Sprite2D
    var lowered := actor.find_child("ReleaseHand") as Sprite2D
    var bridge := actor.find_child("BridgeHand") as Sprite2D
    animator.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
    animator.play("cast_1")
    # Sweep the closed-fist interval in each direction as consecutive cards refresh it.
    var held := 0
    for tick in range(193):
        var t := 0.55 + (0.8624 - 0.55) * (1.0 - absf(float(tick - 96) / 96.0))
        if t < animator.current_animation_position:
            animator.seek(0.0,true)
            animator.advance(0.0)
        animator.seek(t,true)
        animator.advance(0.0)
        if ground.position != Vector2(896,1344) or eyes.frame != 44 or not eyes.visible:
            return "Cast eyes or anchor at %f" % t
        if not fingers.visible or fingers.frame < 48 or fingers.frame > 50 or not cuff.visible or lowered.visible or bridge.visible:
            return "Cast fist or cuff at %f" % t
        held += 1
    print("Cast held fist and closed eyes: ", held, " samples")
    return ""
