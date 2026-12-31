extends SceneTree

const CLIP := &"hurt_1"
const COUNT := 72
const FPS := 36.0
const P := Vector2(448,672)
const TOL := 0.1
var actor: Node2D
var player: AnimationPlayer
var model: Dictionary
var bones := {}
var sprites := {}
var expected_z: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://z.json"))
var peak_xy := 0.0
var peak_angle := 0.0
var peak_sprite := 0.0
var peak_follow := 0.0
var checks := 0
var layers_checked := 0
var solved := []


func _initialize() -> void:
    run.call_deferred()


func fail(reason: String) -> void:
    printerr("Reload validation failed: ",reason)
    if is_instance_valid(actor):
        actor.free()
    quit(1)


func sample(i: int, save: bool) -> String:
    var frame: Dictionary = model.frames[i]
    var result := {}
    for name in bones:
        var bone: Bone2D = bones[name]
        var joint: Array = frame.j[name]
        var pos := bone.global_position * 2.0
        var dist := pos.distance_to(Vector2(joint[0],joint[1]))
        var angle := absf(angle_difference(bone.global_rotation,joint[2]))
        if not bone.global_transform.is_finite() or dist > TOL or angle > 0.0001:
            return "Frame %04d bone %s error %.5f px, %.7f rad" % [i,name,dist,angle]
        if not bone.global_scale.is_equal_approx(Vector2(0.5,0.5)):
            return "Scale mismatch on " + name
        peak_xy = maxf(peak_xy,dist)
        peak_angle = maxf(peak_angle,angle)
        if save:
            result[name] = [pos.x,pos.y,bone.global_rotation]
    var prior: Sprite2D = null
    var used := {}
    for z in frame.sprites.size():
        var s: Array = frame.sprites[z]
        var sprite := sprites.get(s[0]) as Sprite2D
        if not sprite or sprite.get_parent() != bones[s[1]] or not sprite.visible:
            return "Frame %04d invalid binding/visibility %s" % [i,s[0]]
        if prior and (prior.z_index > sprite.z_index or (prior.z_index == sprite.z_index and not sprite.is_greater_than(prior))):
            return "Frame %04d bad draw order %s" % [i,s[0]]
        if sprite.z_index < 0 or sprite.z_index > 15 or sprite.z_index != int(expected_z[sprite.name]):
            return "Frame %04d wrong Z layer %s" % [i,s[0]]
        prior = sprite
        if not sprite.z_as_relative or sprite.centered or not sprite.region_enabled:
            return "Frame %04d draw order or anchor %s" % [i,s[0]]
        var t: Array = model.tiles[int(s[2])]
        var expected := Rect2(t[1],t[2],t[3],t[4])
        var page := "res://AstraHurt/skin/page%d.res" % int(t[0])
        if not sprite.texture or sprite.texture.resource_path != page or sprite.region_rect != expected:
            return "Frame %04d layer %s expected %s %s, got %s %s" % [
                i,s[0],page,expected,sprite.texture.resource_path if sprite.texture else "<null>",sprite.region_rect]
        var joint: Array = frame.j[s[1]]
        var xf := Transform2D(joint[2],Vector2(joint[0],joint[1]))
        var offset := Vector2(s[3],s[4])
        var delta := sprite.position.distance_to(offset)
        for corner in [Vector2.ZERO, expected.size]:
            delta = maxf(delta,(sprite.to_global(corner)*2.0).distance_to(xf*(offset+corner)))
        if not sprite.global_transform.is_finite() or delta > TOL:
            return "Frame %04d layer %s corner error %.6f" % [i,s[0],delta]
        peak_sprite = maxf(peak_sprite,delta)
        used[s[0]] = true
        layers_checked += 1
    for name in sprites:
        if not used.has(name) and sprites[name].visible:
            return "Frame %04d extra visible sprite %s" % [i,name]
    if save:
        solved.append(result)
    checks += 1
    return ""


func test_linkage() -> String:
    var checked := 0
    var targets := bones.values() + sprites.values()
    for parent in bones.values():
        var before: Transform2D = parent.global_transform
        var locations := {}
        for node in targets:
            locations[node] = node.global_position
        var local: Transform2D = parent.transform
        parent.position += Vector2(7.0,-5.0)
        parent.rotation += 0.125
        var delta: Transform2D = parent.global_transform * before.affine_inverse()
        for node in targets:
            var expected: Vector2 = locations[node]
            if node == parent or parent.is_ancestor_of(node):
                expected = delta * expected
                if node != parent:
                    checked += 1
            var error := expected.distance_to(node.global_position) * 2.0
            peak_follow = maxf(peak_follow,error)
            if error > TOL:
                return "Parent %s did not propagate correctly to %s" % [parent.name,node.name]
        parent.transform = local
    if checked == 0:
        return "No active descendants"
    return ""


func write_report(path: String, data: Variant) -> bool:
    var f := FileAccess.open(path,FileAccess.WRITE)
    if f == null:
        return false
    f.store_line(JSON.stringify(data,"  " if path.ends_with("validation.json") else "",false,true))
    f.close()
    return true


func run() -> void:
    if FileAccess.file_exists("res://validation.json") or FileAccess.file_exists("res://solved.json"):
        return fail("Preserve the existing validation. Check a new project copy.")
    var args := OS.get_cmdline_user_args()
    if args.size()>0:
        if DirAccess.dir_exists_absolute("res://AstraHurt") or not ProjectSettings.load_resource_pack(args[0],false):
            return fail("Cannot load PCK into an empty verification project")
        if DirAccess.get_files_at("res://AstraHurt").size() != 2 or DirAccess.get_files_at("res://AstraHurt/skin").size() != 8:
            return fail("Unexpected PCK inventory")
    var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string("res://model.json").trim_prefix("\ufeff"))
    if not raw is Dictionary or raw.frames.size() != COUNT:
        return fail("Expected all 72 input frames")
    model = raw
    var packed := ResourceLoader.load("res://AstraHurt/Hurt1.tscn","PackedScene",ResourceLoader.CACHE_MODE_IGNORE) as PackedScene
    if not packed:
        return fail("Cannot reload Hurt1.tscn")
    actor = packed.instantiate() as Node2D
    if actor.get_script() != null or actor.position != Vector2.ZERO:
        return fail("Requested scriptless actor at origin")
    actor.position = P
    root.add_child(actor)
    var rig := actor.get_node("Skeleton2D") as Skeleton2D
    player = actor.get_node("AnimationPlayer") as AnimationPlayer
    if not rig or not player or not player.has_animation(CLIP) or actor.position != P or rig.global_position != P:
        return fail("Missing Skeleton2D, AnimationPlayer or incorrect P")
    player.play(CLIP)
    player.pause()
    var anim := player.get_animation(CLIP)
    if anim.resource_path != "res://AstraHurt/hurt_1.res" or anim.loop_mode != Animation.LOOP_NONE or not is_equal_approx(anim.length,COUNT/FPS) or not is_equal_approx(anim.step,1.0/FPS):
        return fail("Animation resource or duration mismatch")
    var keys := 0
    var discrete := 0
    for t in anim.get_track_count():
        var count := anim.track_get_key_count(t)
        keys += count
        if count < 2 or not is_zero_approx(anim.track_get_key_time(t,0)):
            return fail("Track %d is static or has no initial key" % t)
        if anim.value_track_get_update_mode(t) == Animation.UPDATE_DISCRETE:
            discrete += 1
        for k in count:
            var n := anim.track_get_key_time(t,k) * FPS
            if n < 0 or n > 71.001 or absf(n-roundf(n)) > .0001:
                return fail("Off-grid key %d on track %d" % [k,t])
    for j in rig.get_bone_count():
        var bone := rig.get_bone(j)
        bones[String(bone.name)] = bone
        for child in bone.get_children():
            if child is Sprite2D:
                sprites[String(child.name).trim_prefix("Ink_")] = child
    if bones.size() != model.bones.size() or sprites.is_empty():
        return fail("Skeleton or sprite count mismatch")
    for name in model.bones:
        var parent: String = model.bones[name] if model.bones[name] else ""
        if not bones.has(name) or bones[name].get_parent() != bones.get(parent,rig):
            return fail("Bone hierarchy mismatch: " + name)
    for i in COUNT:
        player.seek(float(i)/FPS,true)
        var error := sample(i,true)
        if not error.is_empty():
            return fail(error)
    # Random seeks must restore sparse, discrete keys even when stepping backwards.
    for i in [71,0,22,11,68,32,7,46,18]:
        player.seek(float(i)/FPS,true)
        var error := sample(i,false)
        if not error.is_empty():
            return fail(error)
    var link_error := test_linkage()
    if not link_error.is_empty():
        return fail(link_error)
    player.play(CLIP)
    player.seek(0,true)
    for i in COUNT:
        player.advance((0.5 if i == 0 else 1.0)/FPS)
        var error := sample(i,false)
        if not error.is_empty():
            return fail("Playback: " + error)
    player.advance(1.0/FPS)
    if player.is_playing():
        return fail("Single play must stop after the last exposure")
    if not write_report("res://solved.json",solved):
        return fail("Failed to write solved.json")
    var report := {
        "engine":Engine.get_version_info().string,"scene_sha256":FileAccess.get_sha256("res://AstraHurt/Hurt1.tscn"),
        "tracks_sha256":FileAccess.get_sha256("res://AstraHurt/hurt_1.res"),"source_sha256":FileAccess.get_sha256("res://model.json"),
        "frames":COUNT,"fps":FPS,"duration":anim.length,"loop":false,"pivot":[448,672],
        "size":[1024,768],"world_units":"2048x1536","bones":bones.size(),"sprites":sprites.size(),
        "tracks":anim.get_track_count(),"discrete":discrete,"keys":keys,"poses_checked":checks,
        "layer_checks":layers_checked,"max_joint_error_px":peak_xy,"max_angle_error_rad":peak_angle,
        "max_layer_corner_px":peak_sprite,"parent_transform_error_px":peak_follow,
        "relative_z":[0,15],"seek_and_step":true,"playback":true,"parent_linkage":true}
    if not write_report("res://validation.json",report):
        return fail("Failed to write validation.json")
    print(JSON.stringify(report))
    actor.free()
    quit(0)
