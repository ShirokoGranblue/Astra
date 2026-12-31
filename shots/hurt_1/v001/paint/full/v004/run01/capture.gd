extends SceneTree

const SIZE := Vector2i(2048,1536)
const COUNT := 72
const OUT := "res://gpu/"


func _initialize() -> void:
    render_frames.call_deferred()


func fail(reason: String) -> void:
    printerr("Capture failed: ",reason)
    quit(1)


func render_frames() -> void:
    if DisplayServer.get_name() == "headless":
        return fail("Use a GPU-backed display driver for SubViewport rendering")
    if not FileAccess.file_exists("res://validation.json"):
        return fail("Run check.gd before capture")
    var report: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://validation.json"))
    if report.get("scene_sha256") != FileAccess.get_sha256("res://Hurt1.tscn") or report.get("tracks_sha256") != FileAccess.get_sha256("res://hurt_1.res"):
        return fail("Scene or animation has changed since reload verification")
    var folder := ProjectSettings.globalize_path(OUT)
    if DirAccess.dir_exists_absolute(folder) or DirAccess.make_dir_recursive_absolute(folder) != OK:
        return fail("Use a fresh project copy. Existing GPU output is preserved.")
    var ignore := FileAccess.open(OUT+".gdignore",FileAccess.WRITE)
    if not ignore:
        return fail("Cannot mark capture directory")
    ignore.close()
    var viewport := SubViewport.new()
    viewport.size = SIZE
    viewport.transparent_bg = true
    viewport.disable_3d = true
    viewport.render_target_update_mode = SubViewport.UPDATE_ALWAYS
    viewport.render_target_clear_mode = SubViewport.CLEAR_MODE_ALWAYS
    root.add_child(viewport)
    viewport.canvas_transform = Transform2D.IDENTITY.scaled(Vector2(2.0,2.0))
    # Test the actual framebuffer before any character drawing. Remove the
    # probe completely so it cannot appear in the 72 delivered frames.
    var probe := ColorRect.new()
    probe.size = Vector2(12.0,12.0)
    probe.color = Color(1.0,1.0,1.0,0.5)
    viewport.add_child(probe)
    await process_frame
    RenderingServer.force_draw(false)
    var calibration := viewport.get_texture().get_image()
    if not calibration or calibration.is_empty():
        return fail("Empty calibration framebuffer")
    var pixel := calibration.get_pixel(6,6)
    if absf(pixel.a - 0.5) > 0.03 or calibration.get_pixel(80,80).a > 0.0:
        return fail("Transparent framebuffer probe failed: " + str(pixel))
    var alpha := "unclassified"
    if absf(pixel.r - pixel.a) < 0.03:
        alpha = "premultiplied"
    elif pixel.r > .97:
        alpha = "straight"
    print("Framebuffer alpha: ",alpha,". Half-opacity white: ",pixel)
    probe.free()
    var actor := (load("res://Hurt1.tscn") as PackedScene).instantiate() as Node2D
    viewport.add_child(actor)
    var player := actor.get_node("AnimationPlayer") as AnimationPlayer
    player.pause()
    var output := []
    for n in COUNT:
        actor.call("seek_frame",n)
        if actor.call("current_frame") != n:
            return fail("Frame selection: %04d" % n)
        await process_frame
        RenderingServer.force_draw(false)
        var image := viewport.get_texture().get_image()
        if image == null or image.is_empty() or image.get_size() != SIZE:
            return fail("No 2048x1536 image on frame %04d" % n)
        if image.get_format() != Image.FORMAT_RGBA8:
            image.convert(Image.FORMAT_RGBA8)
        if image.get_pixel(0,0).a > 0.0 or not image.get_used_rect().has_area():
            return fail("Missing transparency or blank frame %04d" % n)
        var file := OUT + "%04d.png" % n
        if image.save_png(file) != OK:
            return fail("Cannot save " + file)
        output.append({"n":n,"sha256":FileAccess.get_sha256(file)})
    viewport.free()
    var result := FileAccess.open("res://capture.json",FileAccess.WRITE)
    if not result:
        return fail("Cannot save capture manifest")
    result.store_line(JSON.stringify({"size":[SIZE.x,SIZE.y],"source":"SubViewport.get_texture().get_image()",
        "alpha":alpha,"white_at_50_percent":[pixel.r,pixel.g,pixel.b,pixel.a],
        "driver":RenderingServer.get_current_rendering_driver_name(),
        "renderer":RenderingServer.get_current_rendering_method(),"frames":output},"  "))
    result.close()
    print("Raw GPU captures written to res://gpu/0000.png through 0071.png")
    quit(0)
