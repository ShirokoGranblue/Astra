extends SceneTree

const FPS := 36.0
const COUNT := 72
const P := Vector2(448, 672)
const CLIP := &"hurt_1"
const SCENE := "res://AstraHurt/Hurt1.tscn"
const MOTION := "res://AstraHurt/hurt_1.res"
var actor := Node2D.new()
var rig := Skeleton2D.new()
var player := AnimationPlayer.new()
var anim := Animation.new()
var atlas: Array[Texture2D] = []
var model: Dictionary
var poses: Array[Dictionary] = []
var layers: Array[Dictionary] = []
var bindings := {}
var nodes := {}


func _initialize() -> void:
    build.call_deferred()


func fail(reason: String) -> void:
    printerr("Build failed: ",reason)
    if not rig.get_parent():
        rig.free()
    if not player.get_parent():
        player.free()
    actor.free()
    quit(1)


func attach(parent: Node, child: Node, title: String) -> void:
    child.name = title
    parent.add_child(child)
    child.owner = actor


func load_data() -> String:
    var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string("res://model.json").trim_prefix("\ufeff"))
    if not raw is Dictionary or not raw.has_all(["frames","bones","pages","tiles"]):
        return "Incomplete model.json"
    model = raw
    if model.frames.size() != COUNT or model.bones.is_empty():
        return "Expected 72 poses and a skeleton"
    for page in int(model.pages):
        var path := "res://AstraHurt/skin/page%d.ctex" % page
        if not ResourceLoader.exists(path):
            return "Import PNG textures before building: " + path
        var tex := load(path) as Texture2D
        if not tex:
            return "Cannot load " + path
        var direct := PortableCompressedTexture2D.new()
        direct.keep_compressed_buffer = true
        direct.create_from_image(tex.get_image(),PortableCompressedTexture2D.COMPRESSION_MODE_LOSSLESS)
        var path_res := "res://AstraHurt/skin/page%d.res" % page
        if ResourceSaver.save(direct,path_res,ResourceSaver.FLAG_CHANGE_PATH) != OK:
            return "Cannot save "+path_res
        direct.take_over_path(path_res)
        atlas.append(direct)
    for t in model.tiles:
        if t.size() != 5 or int(t[0]) < 0 or int(t[0]) >= atlas.size():
            return "Invalid atlas page"
        var rect := Rect2(t[1],t[2],t[3],t[4])
        if not rect.has_area() or not Rect2(Vector2.ZERO,atlas[int(t[0])].get_size()).encloses(rect):
            return "Out-of-bounds atlas region " + str(t)
    for i in COUNT:
        var frame: Dictionary = model.frames[i]
        if frame.get("n",-1) != i or not frame.has_all(["j","sprites"]):
            return "Missing or unordered frame %04d" % i
        var worlds := {}
        for name in model.bones:
            var q: Variant = frame.j.get(name)
            if not q is Array or q.size() != 3:
                return "Missing %s at %04d" % [name,i]
            var xf := Transform2D(q[2],Vector2(q[0],q[1]))
            if not xf.is_finite():
                return "Invalid transform for " + name
            worlds[name] = xf
        poses.append(worlds)
        var draw := {}
        for z in frame.sprites.size():
            var s: Array = frame.sprites[z]
            if s.size() != 5 or not worlds.has(s[1]) or int(s[2]) < 0 or int(s[2]) >= model.tiles.size():
                return "Invalid binding on %04d" % i
            var name: String = s[0]
            if draw.has(name) or bindings.get(name,s[1]) != s[1]:
                return "Duplicate or reparented sprite " + name
            bindings[name] = s[1]
            var tile: Array = model.tiles[int(s[2])]
            var position := Vector2(s[3],s[4])
            if not position.is_finite():
                return "Invalid layer offset for " + name
            draw[name] = {"texture":atlas[int(tile[0])], "region_rect":Rect2(tile[1],tile[2],tile[3],tile[4]),
                          "position":position,"z_index":z,"visible":true}
        layers.append(draw)
    return ""


func track(node: Node, prop: String, values: Array, discrete: bool) -> void:
    node.set(prop,values[0])
    var changes: Array[int] = []
    for i in range(1,COUNT):
        if values[i] != values[i-1]:
            changes.append(i)
    if changes.is_empty():
        return
    var t := anim.add_track(Animation.TYPE_VALUE)
    anim.track_set_path(t,NodePath("%s:%s" % [actor.get_path_to(node),prop]))
    # Hold the same 36 fps cel and pose together between exposure boundaries.
    anim.track_set_interpolation_type(t,Animation.INTERPOLATION_NEAREST)
    anim.track_set_interpolation_loop_wrap(t,false)
    if discrete:
        anim.value_track_set_update_mode(t,Animation.UPDATE_DISCRETE)
    anim.track_insert_key(t,0.0,values[0])
    for i in changes:
        anim.track_insert_key(t,i/FPS,values[i])


func make_bone(name: String, parent: String) -> void:
    var bone := Bone2D.new()
    bone.set_autocalculate_length_and_angle(false)
    attach(nodes.get(parent,rig),bone,name)
    nodes[name] = bone
    var positions: Array[Vector2] = []
    var rotations: Array[float] = []
    for i in COUNT:
        var base: Transform2D = poses[i].get(parent,Transform2D(0,P*2.0))
        var pose: Transform2D = base.affine_inverse() * poses[i][name]
        positions.append(pose.origin)
        var spin := pose.get_rotation()
        if i:
            spin = rotations.back() + angle_difference(rotations.back(),spin)
        rotations.append(spin)
    track(bone,"position",positions,false)
    track(bone,"rotation",rotations,false)
    bone.rest = bone.transform
    # Bone display length is independent of the actual descendant transforms.
    var direction := Vector2(12,0)
    for child in model.bones:
        if model.bones[child] == name:
            var local: Transform2D = poses[0][name].affine_inverse() * poses[0][child]
            if local.origin.length() > 0.01:
                direction = local.origin
                break
    bone.set_length(direction.length())
    bone.set_bone_angle(direction.angle())


func make_sprite(name: String) -> void:
    var sprite := Sprite2D.new()
    attach(nodes[bindings[name]],sprite,"Ink_"+name)
    sprite.centered = false
    sprite.region_enabled = true
    sprite.z_as_relative = true
    sprite.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
    var first: Dictionary
    for draw in layers:
        if draw.has(name):
            first = draw[name]
            break
    for property in ["texture","region_rect","position","z_index","visible"]:
        var values := []
        var previous: Variant = first[property]
        for draw in layers:
            if draw.has(name):
                previous = draw[name][property]
            elif property == "visible":
                previous = false
            values.append(previous)
        track(sprite,property,values,true)


func build() -> void:
    if FileAccess.file_exists(SCENE) or FileAccess.file_exists(MOTION):
        return fail("Use a new output directory. Existing resources are preserved.")
    var problem := load_data()
    if not problem.is_empty():
        return fail(problem)
    actor.name = "Hurt1"
    actor.position = Vector2.ZERO
    attach(actor,rig,"Skeleton2D")
    rig.scale = Vector2(0.5,0.5)
    attach(actor,player,"AnimationPlayer")
    # Godot's default discrete mode ignores unchanged keys on non-sequential
    # seeks. With nearest sampling these discrete values also scrub correctly.
    player.callback_mode_discrete = AnimationMixer.ANIMATION_CALLBACK_MODE_DISCRETE_FORCE_CONTINUOUS
    anim.resource_name = CLIP
    anim.length = COUNT/FPS
    anim.step = 1.0/FPS
    anim.loop_mode = Animation.LOOP_NONE
    var todo: Array = model.bones.keys()
    while not todo.is_empty():
        var left := todo.size()
        for name in todo.duplicate():
            var parent: String = model.bones[name] if model.bones[name] else ""
            if parent.is_empty() or nodes.has(parent):
                make_bone(name,parent)
                todo.erase(name)
        if todo.size() == left:
            return fail("Unknown or cyclic bone parent: " + str(todo))
    for name in bindings:
        make_sprite(name)
    if ResourceSaver.save(anim,MOTION,ResourceSaver.FLAG_CHANGE_PATH) != OK:
        return fail("Cannot save " + MOTION)
    anim.take_over_path(MOTION)
    var library := AnimationLibrary.new()
    if library.add_animation(CLIP,anim) != OK or player.add_animation_library(&"",library) != OK:
        return fail("Cannot bind animation")
    root.add_child(actor)
    # Keep the original layer ordering but use shared z for nodes whose
    # real tree order already draws them in the requested sequence.
    var prior: Sprite2D = null
    var stack: Array[Sprite2D] = []
    var band := 0
    for name in bindings:
        var ink := nodes[bindings[name]].get_node("Ink_"+name) as Sprite2D
        if prior and not ink.is_greater_than(prior):
            band += 1
        ink.z_index = band
        stack.append(ink)
        prior = ink
    for ink in stack:
        ink.z_index -= floori(band/2.0)
    print("Relative z ",stack.front().z_index," through ",stack.back().z_index)
    var packed := PackedScene.new()
    if packed.pack(actor) != OK or ResourceSaver.save(packed,SCENE) != OK:
        return fail("Cannot save " + SCENE)
    ProjectSettings.set_setting("application/run/main_scene","res://Preview.tscn")
    if ProjectSettings.save() != OK:
        return fail("Failed to set the generated main scene")
    print("Hurt1 built: ",nodes.size()," bones, ",bindings.size()," sprites, ",atlas.size(),
          " atlas pages, ",anim.get_track_count()," tracks, 72 frames at 36 fps.")
    actor.free()
    var pack := PCKPacker.new()
    var path := ProjectSettings.globalize_path("res://../"+ProjectSettings.globalize_path("res://").trim_suffix("/").get_file()+".pck")
    if FileAccess.file_exists(path) or pack.pck_start(path) != OK:
        return fail("PCK output exists or not writable")
    var files := [SCENE, MOTION]
    for i in atlas.size():
        files.append("res://AstraHurt/skin/page%d.res" % i)
    for file in files:
        if pack.add_file(file,file) != OK:
            return fail("Could not store "+file)
    if pack.flush() != OK:
        return fail("Could not finalize PCK")
    print("PCK built: ",path)
    quit(0)
