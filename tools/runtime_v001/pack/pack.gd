extends SceneTree

const BASE := "res://mods/Astra/"
const CANVAS := Vector2i(1024, 768)
const CLIPS := {"idle": 96, "in_001": 6, "in_032": 6, "in_056": 6, "in_079": 6, "attack_3": 87}
var lab: String
var package: String
var pixels := 0

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size() != 3 or not Engine.get_version_info().string.begins_with("4.5.1-stable"):
		push_error("Expected Godot 4.5.1 and arguments: build|verify source package")
		quit(1)
		return
	lab = args[1].replace("\\", "/")
	package = args[2].replace("\\", "/")
	var passed := build() if args[0] == "build" else verify()
	if passed:
		print("ASTRA_PCK ", args[0], " PASS clips=6 frames=207 files=210 RGBA8_bytes=", pixels * 4)
	else:
		push_error("Package check failed in " + args[0])
	quit(0 if passed else 1)

func read_source(name: String) -> Image:
	var img := Image.load_from_file(lab.path_join(name + ".png"))
	if img == null or img.get_size() != CANVAS or img.get_format() != Image.FORMAT_RGBA8 or img.is_invisible():
		push_error("Invalid RGBA frame " + name)
		return null
	return img

func build() -> bool:
	var packer := PCKPacker.new()
	if packer.pck_start(package) != OK:
		return false
	for config in ["AstraVisuals.tscn", "phase_map.json"]:
		if packer.add_file(BASE + config, lab.path_join(config)) != OK:
			return false
	var original := FileAccess.get_file_as_string(lab.path_join("AstraFrames.tres"))
	if original.count(".png\"") != 207 or original.count("path=\"" + BASE + "frames/") != 207:
		return false
	var table := FileAccess.open("res://AstraFrames.tres", FileAccess.WRITE)
	if table == null:
		return false
	table.store_string(original.replace(".png\"", ".res\""))
	table.close()
	if packer.add_file(BASE + "AstraFrames.tres", "res://AstraFrames.tres") != OK:
		return false
	for clip in CLIPS:
		for i in CLIPS[clip]:
			var name := "frames/%s/%03d" % [clip, i]
			var img := read_source(name)
			if img == null:
				return false
			var rect := img.get_used_rect().grow(1).intersection(Rect2i(Vector2i.ZERO, CANVAS))
			var cropped := img.get_region(rect)
			# Fill transparent edge RGB for linear sampling. Restore even alpha 1/255
			# from the approved drawing, since fix_alpha_edges touches small alphas.
			cropped.fix_alpha_edges()
			cropped.blit_rect_mask(img, img, rect, Vector2i.ZERO)
			var tex := PortableCompressedTexture2D.new()
			tex.keep_compressed_buffer = true
			tex.create_from_image(cropped, PortableCompressedTexture2D.COMPRESSION_MODE_LOSSLESS)
			var frame := AtlasTexture.new()
			frame.atlas = tex
			frame.region = Rect2(Vector2.ZERO, rect.size)
			frame.margin = Rect2(rect.position, CANVAS - rect.size)
			var path := "res://%s_%03d.res" % [clip, i]
			if ResourceSaver.save(frame, path) != OK or packer.add_file(BASE + name + ".res", path) != OK:
				push_error("Failed to store " + name)
				return false
			pixels += rect.get_area()
	return packer.flush() == OK

# Compare every nonzero-alpha pixel at its restored canvas coordinate, including
# thin sword highlights outside the opaque body. Ignore RGB only at zero alpha.
func verify_frame(texture: Texture2D, name: String) -> bool:
	var frame := texture as AtlasTexture
	if frame == null or frame.resource_path != BASE + name + ".res" or frame.get_size() != Vector2(CANVAS):
		return false
	if frame.atlas == null or frame.region != Rect2(Vector2.ZERO, frame.atlas.get_size()):
		return false
	var img := read_source(name)
	var crop := frame.atlas.get_image()
	if img == null or crop == null or crop.get_format() != Image.FORMAT_RGBA8:
		return false
	var rect := img.get_used_rect().grow(1).intersection(Rect2i(Vector2i.ZERO, CANVAS))
	if frame.margin != Rect2(rect.position, CANVAS - rect.size) or crop.get_size() != rect.size:
		return false
	var expected := Image.create_empty(CANVAS.x, CANVAS.y, false, Image.FORMAT_RGBA8)
	var actual := Image.create_empty(CANVAS.x, CANVAS.y, false, Image.FORMAT_RGBA8)
	expected.blit_rect_mask(img, img, Rect2i(Vector2i.ZERO, CANVAS), Vector2i.ZERO)
	actual.blit_rect_mask(crop, crop, Rect2i(Vector2i.ZERO, crop.get_size()), Vector2i(frame.margin.position))
	pixels += crop.get_size().x * crop.get_size().y
	return expected.get_data() == actual.get_data()

func inventory(folder: String, files: Dictionary) -> void:
	for file in DirAccess.get_files_at(folder):
		files[folder.path_join(file)] = true
	for child in DirAccess.get_directories_at(folder):
		inventory(folder.path_join(child), files)

func verify() -> bool:
	# The verification project contains no source scene, textures or import cache.
	var expected := {}
	inventory("res://", expected)
	if DirAccess.dir_exists_absolute(BASE) or not ProjectSettings.load_resource_pack(package, false):
		return false
	for file in ["AstraVisuals.tscn", "AstraFrames.tres", "phase_map.json"]:
		expected[BASE + file] = true
	for clip in CLIPS:
		for i in CLIPS[clip]:
			expected[BASE + "frames/%s/%03d.res" % [clip, i]] = true
	var actual := {}
	inventory("res://", actual)
	if actual != expected:
		push_error("Missing or unexpected package entries")
		return false
	if FileAccess.get_file_as_bytes(BASE + "phase_map.json") != FileAccess.get_file_as_bytes(lab.path_join("phase_map.json")):
		return false
	if FileAccess.get_file_as_bytes(BASE + "AstraVisuals.tscn") != FileAccess.get_file_as_bytes(lab.path_join("AstraVisuals.tscn")):
		return false
	var scene := load(BASE + "AstraVisuals.tscn") as PackedScene
	if scene == null:
		return false
	var root_node := scene.instantiate() as Node2D
	if root_node == null:
		return false
	var body := root_node.get_node_or_null("Body") as AnimatedSprite2D
	var valid := root_node.get_script() == null and body != null and body.get_script() == null and not body.centered and body.position == Vector2(-448, -672)
	var frames := body.sprite_frames if valid else null
	root_node.free()
	if frames == null or frames.get_animation_names().size() != CLIPS.size():
		return false
	for clip in CLIPS:
		if not frames.has_animation(clip) or frames.get_frame_count(clip) != CLIPS[clip]:
			return false
		if frames.get_animation_loop(clip) != (clip == "idle") or frames.get_animation_speed(clip) != (24.0 if clip == "idle" else 96.0):
			return false
		for i in CLIPS[clip]:
			var name := "frames/%s/%03d" % [clip, i]
			if frames.get_frame_duration(clip, i) != 1.0 or not verify_frame(frames.get_frame_texture(clip, i), name):
				push_error("Canvas or timing mismatch " + name)
				return false
	return true
