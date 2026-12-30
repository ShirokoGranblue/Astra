extends SceneTree

# Exercise the same events as the desktop controls, not direct controller calls.
var view
var actor
var failures := 0
var hits := 0

func _initialize() -> void:
	_run.call_deferred()

func _check(ok: bool, detail: String) -> void:
	if not ok:
		failures += 1
		printerr("FAIL ", detail)

func _key(code: Key) -> void:
	for pressed in [true,false]:
		var e := InputEventKey.new()
		e.keycode = code
		e.pressed = pressed
		root.push_input(e, true)

func _click(point: Vector2) -> void:
	var m := InputEventMouseMotion.new()
	m.position = point
	root.push_input(m, true)
	for pressed in [true,false]:
		var event := InputEventMouseButton.new()
		event.button_index = MOUSE_BUTTON_LEFT
		event.position = point
		event.pressed = pressed
		root.push_input(event, true)

func _run() -> void:
	view = load("res://Preview.tscn").instantiate()
	root.add_child(view)
	actor = view.get_node("AstraVisuals")
	actor.hit.connect(func(): hits += 1)
	await process_frame
	await process_frame
	_key(KEY_R)
	_key(KEY_P)
	_check(actor.paused and not actor.attacking, "pause")
	_key(KEY_RIGHT)
	_check(actor.body.frame == 1, "idle step")
	_key(KEY_S)
	_check(actor.rate == 0.5, "speed")
	_click(Vector2(913,670))
	_check(actor.rate == 1.0, "speed click")
	_key(KEY_Z)
	_key(KEY_G)
	_key(KEY_B)
	_check(view.plain and view.ground and is_equal_approx(actor.scale.x,0.80), "zoom/ground/backdrop")
	_key(KEY_TAB)
	_check(not view.get_node("Interface").visible,"hide UI")
	_key(KEY_TAB)
	_click(Vector2(1124,671))
	_check(actor.attacking and not actor.paused,"attack click")
	_key(KEY_P)
	for i in 35:
		_key(KEY_RIGHT)
	_check(actor.body.animation == &"attack_3" and actor.body.frame == 29 and hits == 1, "step to contact")
	_key(KEY_SPACE)
	_check(actor.queued, "space queue")
	_key(KEY_R)
	_check(not actor.attacking and not actor.queued, "reset")
	_key(KEY_3)
	_check(actor.attacking, "key 3")
	for i in 100:
		await process_frame
	_check(hits == 2 and not actor.attacking and actor.body.animation == &"idle", "live process")
	if failures == 0:
		print("PASS controls, step, queue, automatic return")
	quit(0 if failures == 0 else 1)
