extends SceneTree

const ROOT := "res://mods/Astra/"
const EXPECTED := {
	"idle": [1, 24, 96],
	"in_001": [0, 96, 6], "in_032": [0, 96, 6],
	"in_056": [0, 96, 6], "in_079": [0, 96, 6],
	"attack_3": [0, 96, 87],
}

func _initialize() -> void:
	quit(build())

func build() -> int:
	var frames := SpriteFrames.new()
	frames.remove_animation(&"default")
	var total := 0
	for raw in FileAccess.get_file_as_string(ROOT + "clips.txt").split("\n", false):
		var cols := raw.strip_edges().split(" ", false)
		if cols.size() != 4 or not EXPECTED.has(cols[0]) or frames.has_animation(cols[0]):
			return fail("Unexpected clip: " + raw)
		var key := StringName(cols[0])
		var spec := [int(cols[1]), int(cols[2]), int(cols[3])]
		if spec != EXPECTED[cols[0]]:
			return fail("Clip does not match v003: " + raw)
		frames.add_animation(key)
		frames.set_animation_loop(key, spec[0] == 1)
		frames.set_animation_speed(key, float(spec[1]))
		for i in int(spec[2]):
			var file := ROOT + "frames/%s/%03d.png" % [key, i]
			if not ResourceLoader.exists(file):
				return fail("Import is missing: " + file)
			var tex := load(file) as Texture2D
			if tex == null or tex.get_size() != Vector2(1024, 768):
				return fail("Invalid frame: " + file)
			frames.add_frame(key, tex, 1.0)
			total += 1
	if total != 207 or frames.get_animation_names().size() != EXPECTED.size():
		return fail("Incomplete set of clips.")
	var err := ResourceSaver.save(frames, ROOT + "AstraFrames.tres")
	print("ASTRA_BUILD clips=", frames.get_animation_names().size(), " images=", total, " save=", err)
	return 0 if err == OK else 1

func fail(message: String) -> int:
	push_error(message)
	return 1
