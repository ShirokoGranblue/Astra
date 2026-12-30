extends Node2D

const Hud := preload("res://hud.gd")
@onready var actor := $AstraVisuals
var hud
var closer := false
var ground := false
var plain := false

func _ready() -> void:
	hud = Hud.new()
	hud.host = self
	$Interface.add_child(hud)
	hud.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	hud.command.connect(command)
	actor.started.connect(_started)
	actor.hit.connect(_contact)
	actor.returned.connect(_finish)

func _started(source: int, entry: int) -> void:
	print("ASTRA_START idle=%03d entry=%03d" % [source, entry])

func _contact() -> void:
	print("ASTRA_HIT tick=35 sample=%.3f" % actor.elapsed)

func _finish() -> void:
	print("ASTRA_RETURN tick=93 queue=", actor.queued)

func _draw() -> void:
	if plain:
		draw_rect(Rect2(0, 0, 1280, 720), Color("293247"))

func command(action: String) -> void:
	match action:
		"attack":
			actor.request_attack()
			actor.paused = false
		"speed":
			actor.rate = 1.0 if actor.rate < 1.0 else 0.5
		"reset":
			actor.reset_idle()
			actor.paused = false
		"pause":
			actor.paused = not actor.paused
		"next":
			actor.paused = true
			var step := 1.0 if actor.attacking else 4.0
			actor.advance((step - fposmod(actor.elapsed, step)) / 96.0 / actor.rate)
		"zoom":
			closer = not closer
			# A019 reaches y=27. Leave nine pixels above the raised point.
			actor.scale = Vector2.ONE * (0.80 if closer else 0.55)
		"line":
			ground = not ground
		"plain":
			plain = not plain
			$Observatory.visible = not plain
			queue_redraw()
		"ui":
			$Interface.visible = not $Interface.visible
	hud.queue_redraw()

func _unhandled_key_input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo:
		return
	match event.keycode:
		KEY_SPACE, KEY_3: command("attack")
		KEY_P: command("pause")
		KEY_RIGHT: command("next")
		KEY_S: command("speed")
		KEY_R: command("reset")
		KEY_Z: command("zoom")
		KEY_G: command("line")
		KEY_B: command("plain")
		KEY_TAB: command("ui")
		KEY_ESCAPE: get_tree().quit()
		_: return
	get_viewport().set_input_as_handled()
