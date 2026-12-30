extends Node2D

signal hit
signal started(idle_number: int, entry_number: int)
signal returned

# Tick zero is the first exposure, not the end of it. A single clock drives
# both resources. Changing clips never discards the fraction of a render step.
const HZ := 96.0
const IDLE_STEP := 4
const LOOP := 384
const ENTRY := 6
const HIT := ENTRY + 29
const END := ENTRY + 87
const EPS := 0.0000001
@onready var body: AnimatedSprite2D = $Body
var entries: Array
var elapsed := 0.0
var attacking := false
var queued := false
var paused := false
var rate := 1.0
var entry: StringName
var idle_number := 1
var entry_number := 1
var _last_flash := 0.0

func _ready() -> void:
	entries = JSON.parse_string(FileAccess.get_file_as_string("res://mods/Astra/phase_map.json"))
	assert(entries.size() == 96)
	body.pause()
	reset_idle()
	# The contact shadow belongs only to the preview. Its centre is the ground
	# point, so neither breathing nor a change of exposure can lift it.
	var ramp := Gradient.new()
	ramp.colors = PackedColorArray([Color("070a20bf"),Color("0b0e2000")])
	var tex := GradientTexture2D.new()
	tex.width = 512
	tex.height = 64
	tex.fill = GradientTexture2D.FILL_RADIAL
	tex.fill_from = Vector2(0.5, 0.5)
	tex.fill_to = Vector2(1.0, 0.5)
	tex.gradient = ramp
	$Shadow.texture = tex
	$Shadow.position = Vector2(-6, -1)
	$Shadow.scale = Vector2(0.97, 0.57)

func reset_idle(frame_index: int = 0) -> void:
	attacking = false
	queued = false
	_last_flash = 0.0
	elapsed = posmod(frame_index, 96) * IDLE_STEP
	_sample()

func request_attack() -> bool:
	if queued:
		return false
	if attacking:
		queued = true
	else:
		_start()
	return true

func _start() -> void:
	idle_number = body.frame + 1
	entry_number = int(entries[idle_number - 1])
	entry = StringName("in_%03d" % entry_number)
	attacking = true
	queued = false
	elapsed = 0.0
	_last_flash = 0.0
	_sample()
	started.emit(idle_number, entry_number)

func _process(delta: float) -> void:
	if not paused:
		advance(delta)

func advance(seconds: float) -> void:
	var remaining := maxf(0.0, seconds * rate * HZ)
	var crossed := false
	while remaining > EPS:
		if not attacking and not queued:
			elapsed = fposmod(elapsed + remaining, LOOP)
			if elapsed >= LOOP - EPS:
				elapsed = 0.0
			break
		var boundary := float(END if attacking else IDLE_STEP)
		var step := minf(remaining, boundary - elapsed)
		var previous := elapsed
		elapsed += step
		remaining -= step
		if attacking and previous < HIT - EPS and elapsed >= HIT - EPS:
			crossed = true
			_last_flash = HIT + 13.0
			_show(&"attack_3", 29.0)
			hit.emit()
		if elapsed >= boundary - EPS:
			if attacking:
				attacking = false
				elapsed = 0.0
				_last_flash = 0.0
				_sample()
				returned.emit()
			else:
				# One approved idle exposure separates consecutive plays.
				_start()
				crossed = false
	_sample()
	# At low refresh rates preserve the contact drawing for a displayed
	# sample, without delaying the swing clock or a following request.
	if crossed and attacking and elapsed >= HIT and elapsed < HIT + 5.0:
		_show(&"attack_3", 29.0)

func _show(clip: StringName, value: float) -> void:
	if body.animation != clip:
		body.animation = clip
	var index := floori(value + EPS)
	body.set_frame_and_progress(index, clampf(value - index, 0.0, 1.0))

func _sample() -> void:
	if not attacking:
		_show(&"idle", elapsed / IDLE_STEP)
	elif elapsed < ENTRY - EPS:
		_show(entry, elapsed)
	else:
		_show(&"attack_3", elapsed - ENTRY)

func flash() -> float:
	return clampf((_last_flash - elapsed) / 13.0, 0.0, 1.0)

func exposure_name() -> String:
	if not attacking:
		return "待机  %03d" % [body.frame + 1]
	if body.animation != &"attack_3":
		return "起手  %02d" % [body.frame + 1]
	if body.frame < 80:
		return "斜劈  %03d" % [body.frame + 1]
	return "收势  %02d" % [body.frame - 79]
