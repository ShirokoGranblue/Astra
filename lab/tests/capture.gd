extends SceneTree

# Real display driver and root viewport. Keep captured frames outside res://.
const OUT := "res://../output/godot_pilot_v001/"
var pilot
var actor
var dest := ""
var facts := {}
var timings := []
var failures := 0

func _initialize() -> void:
	_run.call_deferred()

func _run() -> void:
	var args := OS.get_cmdline_user_args()
	var mode := "proof" if args.is_empty() else args[0]
	dest = ProjectSettings.globalize_path(OUT).simplify_path().path_join(mode.validate_filename()) + "/"
	DirAccess.make_dir_recursive_absolute(dest)
	for i in 6:
		await process_frame
		await RenderingServer.frame_post_draw
	facts.device = RenderingServer.get_video_adapter_name()
	facts.renderer = RenderingServer.get_current_rendering_method()
	facts.before = _memory()
	var start := Time.get_ticks_msec()
	pilot = load("res://Preview.tscn").instantiate()
	root.add_child(pilot)
	actor = pilot.get_node("AstraVisuals")
	actor.set_process(false)
	actor.reset_idle()
	await process_frame
	await RenderingServer.frame_post_draw
	facts.load_ms = Time.get_ticks_msec() - start
	for i in 5:
		await process_frame
	facts.loaded = _memory()
	print("ASTRA_GPU ", facts)
	if mode.begins_with("film"):
		await _movie()
	elif mode.begins_with("bench"):
		await _benchmark()
	else:
		await _proof()
	facts.after = _memory()
	facts.failures = failures
	var file := FileAccess.open(dest+"metrics.json", FileAccess.WRITE)
	file.store_string(JSON.stringify(facts,"  ") + "\n")
	file.close()
	print("ASTRA_CAPTURE ", mode, " failures=",failures)
	quit(1 if failures else 0)

func _memory() -> Dictionary:
	return {"video":RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED),
		"texture":RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED),
		"buffer":RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_BUFFER_MEM_USED)}

func _picture(name: String) -> void:
	await process_frame
	await RenderingServer.frame_post_draw
	var img := root.get_texture().get_image()
	if img == null or img.get_size() != Vector2i(1280,720) or img.save_png(dest+name+".png") != OK:
		failures += 1
		push_error("Bad viewport grab " + name)

func _proof() -> void:
	await _picture("idle")
	pilot.command("zoom")
	await _picture("detail")
	actor.reset_idle(69)
	pilot.command("attack")
	actor.advance(24.0/96.0)
	await _picture("a019")
	actor.advance(11.0/96.0)
	await _picture("strike")
	actor.advance(50.0/96.0)
	await _picture("a080")
	actor.advance(1.0/96.0)
	await _picture("out01")
	actor.advance(7.0/96.0)
	pilot.command("line")
	pilot.command("plain")
	await _picture("floor")
	pilot.command("line")
	pilot.command("plain")
	actor.reset_idle(43)
	await _picture("idle044")
	actor.request_attack()
	await _picture("entry044")
	actor.reset_idle(69)
	await _picture("idle070")
	actor.request_attack()
	await _picture("entry070")

func _movie() -> void:
	var csv := FileAccess.open(dest+"timeline.csv",FileAccess.WRITE)
	csv.store_line("frame,clip,index,tick,queued")
	# A full idle cycle, one strike from 032 and a pair requested from 019.
	for i in 840:
		if i == 0:
			actor.reset_idle(31)
		else:
			actor.advance(1.0/96.0)
		if i == 384 or i == 549 or i == 580:
			actor.request_attack()
		csv.store_line("%d,%s,%d,%.2f,%d" % [i,actor.body.animation,actor.body.frame,actor.elapsed,int(actor.queued)])
		await _picture("%04d" % i)
	csv.close()

func _benchmark() -> void:
	var wall := Time.get_ticks_usec()
	var previous := wall
	var hits := []
	var started := 0
	for i in 7:
		actor.reset_idle([0,31,55,78,43,69,95][i])
		actor.request_attack()
		started = Time.get_ticks_usec()
		previous = started
		while actor.attacking:
			await process_frame
			var now := Time.get_ticks_usec()
			var delta := (now-previous)/1000000.0
			var before: float = actor.elapsed
			timings.append(now-previous)
			actor.advance(delta)
			if before < 35 and (actor.elapsed >= 35 or not actor.attacking):
				hits.append((now-started)/1000.0)
			previous = now
	facts.run_seconds = (Time.get_ticks_usec()-wall)/1000000.0
	facts.step_count = timings.size()
	timings.sort()
	facts.frame_p50_ms = timings[floori(timings.size()*0.5)]/1000.0
	facts.frame_p95_ms = timings[floori(timings.size()*0.95)]/1000.0
	facts.wall_hits_ms = hits
	if hits.size()!=7 or hits.max()>500:
		failures+=1
	print("ASTRA_BENCH ", facts)
