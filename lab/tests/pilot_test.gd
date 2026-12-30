extends SceneTree

# Drive the actual preview controller with a deterministic clock.
const STEP := 1.0 / 96.0
const ENTRIES := [1, 32, 56, 79]
const IDLE := &"idle"
const ATTACK := &"attack_3"

var actor
var body: AnimatedSprite2D
var phases: Array
var hits := 0
var problem := ""
var scenario := "setup"


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var packed := load("res://Preview.tscn") as PackedScene
	if packed == null:
		printerr("FAIL missing Preview.tscn")
		quit(1)
		return
	var preview := packed.instantiate()
	root.add_child(preview)
	await process_frame
	actor = preview.get_node_or_null("AstraVisuals")
	if actor == null or not actor.has_signal("hit"):
		printerr("FAIL missing AstraVisuals or hit signal")
		quit(1)
		return
	body = actor.get_node_or_null("Body") as AnimatedSprite2D
	if body == null or body.sprite_frames == null:
		printerr("FAIL missing Body or SpriteFrames")
		quit(1)
		return
	actor.set_process(false)
	actor.hit.connect(_on_hit)
	_resources()
	if problem.is_empty():
		_idle_cycles()
		_all_starts()
		_sample_rates()
		_chain()
		_reset()
	if not problem.is_empty():
		printerr("FAIL ", problem)
		quit(1)
		return
	print("PASS textures=207 idle_loops=5 starts=96 hit_tick=35 return_tick=93",
			" rates_hz=30,60,120 half_speed=ok chain=10 reset=ok")
	quit(0)


func _on_hit() -> void:
	hits += 1


func _check(condition: bool, message: String) -> void:
	if not condition and problem.is_empty():
		problem = "%s: %s" % [scenario, message]


func _pose(clip: StringName, index: int) -> void:
	if body.animation != clip or body.frame != index:
		_check(false, "wanted %s[%d], got %s[%d]" % [clip, index, body.animation, body.frame])
	_check(body.position == Vector2(-448, -672) and body.offset == Vector2.ZERO
			and not body.centered and body.scale == Vector2.ONE, "ground anchor moved")


func _entry(phase: int) -> StringName:
	return StringName("in_%03d" % phase)


func _resources() -> void:
	var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string("res://mods/Astra/phase_map.json"))
	if not raw is Array or raw.size() != 96:
		_check(false, "invalid idle phase map")
		return
	phases = raw
	for value in phases:
		_check((value is float or value is int) and int(value) == value
				and int(value) in ENTRIES, "unknown entry number")
	for phase in ENTRIES:
		_check(phases[phase - 1] == phase, "original phase %d remapped" % phase)
	var frames := body.sprite_frames
	var expected := {IDLE: 96, ATTACK: 87}
	for phase in ENTRIES:
		expected[_entry(phase)] = 6
	_check(frames.get_animation_names().size() == expected.size(), "unexpected clip count")
	for clip: StringName in expected:
		if not frames.has_animation(clip) or frames.get_frame_count(clip) != expected[clip]:
			_check(false, "missing clip or wrong count for %s" % clip)
			return
		_check(frames.get_animation_loop(clip) == (clip == IDLE), "loop flag for %s" % clip)
		_check(frames.get_animation_speed(clip) == (24.0 if clip == IDLE else 96.0), "rate for %s" % clip)
		for i in range(expected[clip]):
			var path := "res://mods/Astra/frames/%s/%03d.png" % [clip, i]
			var texture := frames.get_frame_texture(clip, i)
			_check(texture != null and texture.resource_path == path
					and texture.get_size() == Vector2(1024, 768), "texture %s" % path)
			_check(frames.get_frame_duration(clip, i) == 1.0, "duration for %s" % path)


func _idle_cycles() -> void:
	scenario = "idle"
	actor.reset_idle(0)
	hits = 0
	for i in range(5 * 96):
		_pose(IDLE, i % 96)
		actor.advance(1.0 / 24.0)
	_pose(IDLE, 0)
	_check(hits == 0, "unexpected hit during idle")


func _all_starts() -> void:
	for i in range(96):
		scenario = "start at idle %03d" % (i + 1)
		actor.reset_idle(i)
		_pose(IDLE, i)
		hits = 0
		_check(actor.request_attack(), "attack not accepted")
		var entry := _entry(int(phases[i]))
		for tick in range(93):
			if tick < 6:
				_pose(entry, tick)
			else:
				_pose(ATTACK, tick - 6)
			_check(hits == (1 if tick >= 35 else 0), "hit count at tick %d" % tick)
			actor.advance(STEP)
		_pose(IDLE, 0)
		_check(hits == 1, "expected exactly one hit")


func _sample_rates() -> void:
	for hz: int in [30, 60, 120]:
		scenario = "%d Hz" % hz
		actor.reset_idle(31)
		hits = 0
		_check(actor.request_attack(), "attack not accepted")
		for sample in range(1, hz + 1):
			actor.advance(1.0 / hz)
			var due: bool = sample * 96 >= hz * 35
			_check(hits == (1 if due else 0), "hit at wrong sample %d" % sample)
			_check((body.animation == IDLE) == (sample * 96 >= hz * 93),
					"return at wrong sample %d" % sample)
	scenario = "half speed"
	actor.reset_idle(55)
	actor.rate = 0.5
	hits = 0
	_check(actor.request_attack(), "attack not accepted")
	for tick in range(186):
		_check(hits == (1 if tick >= 70 else 0), "hit at tick %d" % tick)
		_check(body.animation != IDLE, "early return")
		if tick == 70:
			_pose(ATTACK, 29)
		actor.advance(STEP)
	_pose(IDLE, 0)
	_check(hits == 1, "half speed hit count")
	actor.rate = 1.0


func _chain() -> void:
	scenario = "10 consecutive attacks"
	actor.reset_idle(78)
	hits = 0
	_check(actor.request_attack(), "first attack not accepted")
	for strike in range(10):
		_pose(_entry(79 if strike == 0 else 1), 0)
		actor.advance(34 * STEP)
		_check(hits == strike, "early or duplicate hit")
		if strike < 9:
			_check(actor.request_attack() and actor.queued, "next attack not buffered")
			_check(not actor.request_attack(), "accepted a second queued attack")
		actor.advance(STEP)
		_pose(ATTACK, 29)
		_check(hits == strike + 1, "hit count at strike %d" % (strike + 1))
		actor.advance(58 * STEP)
		_pose(IDLE, 0)
		if strike < 9:
			actor.advance(3 * STEP)
			_pose(IDLE, 0)
			actor.advance(STEP)
	actor.advance(4 * STEP)
	_pose(IDLE, 1)
	_check(hits == 10 and not actor.queued, "queue did not drain")


func _reset() -> void:
	scenario = "reset"
	actor.reset_idle(0)
	hits = 0
	_check(actor.request_attack(), "attack not accepted")
	actor.advance(20 * STEP)
	_check(actor.request_attack() and actor.queued, "attack not buffered")
	actor.reset_idle(0)
	_pose(IDLE, 0)
	_check(not actor.queued, "stale queued attack")
	actor.advance(1.0)
	_pose(IDLE, 24)
	_check(hits == 0, "cancelled attack fired")
