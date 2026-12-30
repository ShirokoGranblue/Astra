extends Control

signal command(action: String)
var host
var sans := SystemFont.new()
var serif := SystemFont.new()
var mono := SystemFont.new()
var hover := ""
const GOLD := Color("f5d19b")
const WHITE := Color("f1edfa")
const LILAC := Color("b4abda")
const MUTED := Color("999dbd")
const BUTTONS := {
	"plain": Rect2(857,19,112,38), "line": Rect2(981,19,120,38), "zoom": Rect2(1113,19,129,38),
	"pause": Rect2(537,650,93,45), "next": Rect2(642,650,97,45),
	"reset": Rect2(751,650,93,45), "speed": Rect2(856,650,124,45),
	"attack": Rect2(1004,646,238,53),
}

func _ready() -> void:
	sans.font_names = PackedStringArray(["Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans CJK SC", "Segoe UI"])
	serif.font_names = PackedStringArray(["Georgia", "Times New Roman"])
	mono.font_names = PackedStringArray(["Consolas", "Courier New"])
	mouse_exited.connect(func(): hover = "")

func _process(_delta: float) -> void:
	queue_redraw()

func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouse:
		hover = ""
		for name in BUTTONS:
			if BUTTONS[name].has_point(event.position):
				hover = name
				break
		mouse_default_cursor_shape = CURSOR_ARROW if hover.is_empty() else CURSOR_POINTING_HAND
		if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
			if not hover.is_empty():
				command.emit(hover)
				accept_event()

func label(txt: String, x: float, y: float, size: int, tone: Color, font: Font = null) -> void:
	draw_string(font if font else sans, Vector2(x,y), txt, HORIZONTAL_ALIGNMENT_LEFT, -1, size, tone)

func line(x0: float, y0: float, x1: float, y1: float, tone: Color, width: float = 1.0) -> void:
	draw_line(Vector2(x0,y0),Vector2(x1,y1),tone,width,true)

func diamond(x: float, y: float, r: float, tone: Color) -> void:
	draw_colored_polygon(PackedVector2Array([Vector2(x-r,y),Vector2(x,y-r),Vector2(x+r,y),Vector2(x,y+r)]),tone)

func panel(r: Rect2, fill: Color, stroke: Color, bite: int = 7) -> void:
	var x := r.position.x
	var y := r.position.y
	var u := r.end.x
	var v := r.end.y
	var pts := PackedVector2Array([Vector2(x+bite,y),Vector2(u,y),Vector2(u,v-bite),Vector2(u-bite,v),Vector2(x,v),Vector2(x,y+bite),Vector2(x+bite,y)])
	draw_colored_polygon(pts,fill)
	draw_polyline(pts,stroke,1.0,true)

func button(id: String, cap: String, key: String, active := false) -> void:
	var r: Rect2 = BUTTONS[id]
	var c := r.get_center()
	var lit := active or hover == id
	var fill := Color("38375b") if lit else Color("191d37")
	panel(r, fill, GOLD if hover == id else Color("8e82b9") if lit else Color("494967"))
	var offset := 15 if r.size.x > 100 else 12
	label(key, r.position.x + offset, c.y+5, 16, GOLD if lit else LILAC, mono)
	label(cap, r.position.x+offset+24, c.y+6, 15, WHITE if lit else Color("d4d2e9"))

func _draw() -> void:
	var player = host.actor
	if host.ground:
		line(80,600,1200,600,Color("65dfd7ae"),1.0)
		diamond(640,600,4,Color("65dfd7"))
		label("P  448 / 672", 93,592,15,Color("85efe8"),mono)
	draw_rect(Rect2(0,0,1280,75), Color("0e1125ed"))
	line(0,75,1280,75,Color("8876928f"))
	# Four-pointed brooch, framed by the same stepped gold setting as the blade.
	diamond(54,38,20, GOLD)
	diamond(54,38,17, Color("272446"))
	diamond(54,38,10, Color("8e8bff"))
	diamond(54,38,6, Color("ded5ff"))
	line(29,38,46,38,GOLD,1.4)
	line(62,38,79,38,GOLD,1.4)
	line(54,13,54,29,GOLD,1.4)
	line(54,47,54,63,GOLD,1.4)
	label("A S T R A",95,47,27,WHITE,serif)
	line(245,25,245,52,Color("555474"))
	label("战斗预演",268,45,19,GOLD)
	button("plain","纯色底" if not host.plain else "星夜", "B", host.plain)
	button("line","地面线","G",host.ground)
	button("zoom","原尺寸" if host.closer else "放大", "Z",host.closer)

	draw_rect(Rect2(0,626,1280,94),Color("0e1125fa"))
	line(0,626,1280,626,Color("83769d99"))
	line(38,626,163,626, GOLD,2)
	diamond(163,626,4,GOLD)
	var swinging: bool = player.attacking
	var extent := 93.0 if swinging else 384.0
	var progress := clampf(float(player.elapsed)/extent,0,1)
	var accent := GOLD if swinging else Color("bcaff9")
	label(player.exposure_name(),38,668,19,WHITE)
	if player.flash() > 0.0:
		label("命中",160,668,17,GOLD)
	elif player.paused:
		label("已暂停",160,668,15,LILAC)
	var duration: float = extent / 96.0 / player.rate
	label("%5.3f / %5.3f s" % [duration * progress, duration],335,667,16,MUTED,mono)
	line(39,687,490,687,Color("393951"),4)
	line(39,687,39+451*progress,687,accent,4)
	if swinging:
		diamond(39+451*35/93.0,687,6,GOLD)
	diamond(39+451*progress,687,5,WHITE)
	button("pause","继续" if player.paused else "暂停","P",player.paused)
	button("next","步进","→")
	button("reset","复位","R")
	button("speed","半速" if player.rate==1.0 else "原速","S",player.rate<1.0)
	var r: Rect2 = BUTTONS.attack
	panel(r, Color("ffdfaa") if hover=="attack" else Color("ebc58e"), Color("fff0c7"),10)
	var ink := Color("2a2130")
	diamond(1031,673,8,ink)
	diamond(1031,673,4,GOLD)
	label("已排队" if player.queued else "再斩" if swinging else "斜劈",1053,680,21,ink)
	line(1137,660,1137,685, Color("9f795c"))
	label("SPACE",1160,679,17,ink,mono)
