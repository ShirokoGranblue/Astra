extends Node2D

# The plate is static. All distances are preview coordinates, independent of Body.
func _draw() -> void:
	_band(0, 292, Color("10142b"), Color("303659"))
	_band(292, 560, Color("303659"), Color("797296"))
	_sky()
	_ridge([370,329,395,358,406,461,430,489,442,417,422,398,345,376,308,346], Color("4d5075"))
	_ridge([405,461,430,453,477,463,503,489,495,468,460,486,426,425,366,396], Color("3f4369"))
	_band(425, 542, Color("8982a100"), Color("8b84acbd"))
	_skyline()
	_band(439, 544, Color("9785ab00"), Color("afa3c251"))
	_ridge([475,482,508,489,515,520,536,522,530,509,515,508,488,493,475,471], Color("272b49"))
	for side in [1.0, -1.0]:
		draw_set_transform(Vector2(0 if side > 0 else 1280, 0), 0, Vector2(side, 1))
		_arch()
	draw_set_transform(Vector2.ZERO)
	_dais()


func _band(y: float, bottom: float, top_color: Color, bottom_color: Color) -> void:
	draw_polygon(PackedVector2Array([Vector2(0, y), Vector2(1280, y), Vector2(1280, bottom), Vector2(0, bottom)]),
		PackedColorArray([top_color, top_color, bottom_color, bottom_color]))


func _star(p: Vector2, w: float, h: float, tone: Color) -> void:
	var points := PackedVector2Array()
	for i in range(8):
		var v := Vector2.from_angle(i * PI / 4.0) * Vector2(w, h)
		points.append(p + v * (1.0 if i % 2 == 0 else 0.27))
	draw_colored_polygon(points, tone)


func _sky() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 5491
	for i in range(274):
		var p := Vector2(rng.randf_range(36, 1244), rng.randf_range(44, 431))
		var alpha := rng.randf_range(0.16, 0.8) * (1.0 - p.y / 550.0)
		draw_circle(p, rng.randf_range(0.42, 1.36), Color(0.86, 0.89, 1.0, alpha), true, -1, true)
	var constellation := PackedVector2Array([
		Vector2(194, 256), Vector2(275, 210), Vector2(304, 225),
		Vector2(376, 159), Vector2(350, 124), Vector2(435, 101)])
	draw_polyline(constellation, Color("c1c6f445"), 0.9, true)
	for p in constellation:
		_star(p, 4.2, 6.3, Color("dddff9e8"))
		draw_line(p - Vector2(0, 4), p + Vector2(0, 4), Color("e3e6ffd2"), 0.9, true)
	for p in [Vector2(242, 329), Vector2(410, 258), Vector2(751, 117), Vector2(935, 264), Vector2(1087, 312), Vector2(904, 151)]:
		_star(p, 3, 5, Color("ffdc9eb6"))
	var moon := Vector2(1016, 188)
	for i in range(10, 0, -1):
		draw_circle(moon, 36 + 7 * i, Color("cacfff06"), true, -1, true)
	var arc := PackedVector2Array()
	var phi := -0.72
	var angle := acos(0.275)
	for i in range(61):
		arc.append(moon + 35 * Vector2.from_angle(phi + angle + (TAU - 2 * angle) * i / 60))
	for i in range(1, 40):
		arc.append(moon + Vector2.from_angle(phi) * 19.25 + 35 * Vector2.from_angle(phi + PI + angle - 2 * angle * i / 40))
	draw_colored_polygon(arc, Color("f3e7c1"))
	_star(moon + Vector2(13,-8), 4, 7, Color("ffedb9"))
	draw_arc(moon, 52, 0.45, 4.41, 65, Color("edd7aa46"), 1.0, true)
	_star(moon + Vector2.from_angle(0.45) * 52, 3, 5, Color("fcdb9d"))


func _ridge(heights: Array, tone: Color) -> void:
	var ridge := PackedVector2Array()
	for i in range(heights.size() - 1):
		var a := Vector2(1280.0 * i / (heights.size() - 1), heights[i])
		var b := Vector2(1280.0 * (i + 1) / (heights.size() - 1), heights[i+1])
		ridge.append(a)
		ridge.append(a.lerp(b, 0.27) + Vector2(0, sin(i * 4.73) * 9))
		ridge.append(a.lerp(b, 0.41) + Vector2(0, cos(i * 7.34) * 6))
		ridge.append(a.lerp(b, 0.76) + Vector2(0, sin(i * 3.58) * 4))
	ridge.append(Vector2(1280, heights.back()))
	ridge.append(Vector2(1280, 560))
	ridge.append(Vector2(0, 560))
	draw_colored_polygon(ridge, tone)


func _skyline() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 2941
	for i in range(68):
		var x := i * 19.0
		var y := rng.randf_range(466, 505) - 38 * pow(absf(x - 640.0) / 640, 2)
		draw_rect(Rect2(x, y, 22, 550-y), Color("34385a"))
		if i % 4 == 0:
			draw_rect(Rect2(x + 6, y + 6, 2, 5), Color("d9ae747a"))
	for tower in [Vector3(126, 399, 19), Vector3(181, 346, 12), Vector3(199, 392, 17),
		Vector3(224, 301, 20), Vector3(247, 351, 10), Vector3(268, 374, 13),
		Vector3(355, 408, 15), Vector3(406, 440, 9), Vector3(892, 415, 11),
		Vector3(930, 398, 12), Vector3(978, 384, 16), Vector3(1069, 355, 16),
		Vector3(1112, 275, 23), Vector3(1140, 326, 16), Vector3(1167, 307, 11)]:
		var x: float = tower.x
		var r: float = tower.z
		var base: float = tower.y + 4.1 * r
		draw_rect(Rect2(x-r,base,2*r,540-base), Color("303556"))
		draw_rect(Rect2(x-r,base,r*0.68,540-base), Color("44486c"))
		draw_colored_polygon(PackedVector2Array([Vector2(x-r-4,base),Vector2(x,tower.y),Vector2(x+r+4,base)]),Color("2f3357"))
		draw_colored_polygon(PackedVector2Array([Vector2(x-r-4,base),Vector2(x,tower.y),Vector2(x-r*0.32,base)]),Color("47486d"))
		draw_rect(Rect2(x-r-2,base,2*r+4,3), Color("646084"))
		draw_line(Vector2(x,tower.y-11),Vector2(x,tower.y+12),Color("353957"),1.5)
		for j in range(3):
			var window := Vector2(x + r * (j-1) * 0.5, base+13)
			draw_line(window,window+Vector2(0,8),Color("efc88b93") if j != 2 else Color("635f80"),2.5,true)


func _arch() -> void:
	# Layered ribs are mirrored together with the projecting capitals.
	var sweep := Curve2D.new()
	sweep.add_point(Vector2(74,254),Vector2.ZERO, Vector2(14,-143))
	sweep.add_point(Vector2(431,-2),Vector2(-118,66))
	var arch := sweep.get_baked_points()
	draw_polyline(arch,Color("171a31"),64,true)
	draw_polyline(arch,Color("474363"),54,true)
	draw_polyline(arch,Color("22243e"),49,true)
	draw_polyline(arch,Color("897455"),35,true)
	draw_polyline(arch,Color("14182d"),33,true)
	draw_polyline(arch,Color("655771"),10,true)
	draw_polyline(arch,Color("302f4c"),7,true)
	for index in range(2):
		var p := Vector2(157,143) if index == 0 else Vector2(207,98)
		var bottom := p + Vector2(0, 119 if index == 0 else 83)
		draw_line(p,bottom,Color("cfab705f"),1)
		draw_circle(bottom,11,Color("ccaa77a8"),false,1,true)
		_star(bottom,7,23,Color("d3b179"))
		_star(bottom,3,12,Color("ffe8ad"))
		draw_circle(bottom + Vector2(0,32),2,Color("ddbd8e"))
	draw_rect(Rect2(0,0,70,555),Color("10132a"))
	draw_rect(Rect2(21,0,30,555),Color("262743"))
	draw_rect(Rect2(40,0,8,555),Color("3a3855"))
	draw_rect(Rect2(61,0,8,555),Color("46425a"))
	for i in [85,97]:
		draw_rect(Rect2(i,236,8,314),Color("191c35"))
		draw_rect(Rect2(i+6,236,2,314),Color("77708a"))
	draw_rect(Rect2(67,239,25,309),Color("242741"))
	draw_rect(Rect2(79,249,2,244),Color("766344"))
	for j in [0, 1]:
		var p := Vector2(77,233 if j == 0 else 512)
		var d := 1 if j == 0 else -1
		draw_colored_polygon(PackedVector2Array([p+Vector2(-51,-17*d),p+Vector2(51,-17*d),p+Vector2(23,24*d),p+Vector2(-23,24*d)]),Color("30314e"))
		for step in range(3):
			var span := 55 - step * 10
			draw_rect(Rect2(p.x-span,p.y+d*(step*19-17),2*span,7), Color("17192f"))
			draw_rect(Rect2(p.x-span,p.y+d*(step*19-17),2*span,1.6),Color("897556"))
		_star(p,10,20,Color("b39467"))
	draw_circle(Vector2(80,373),18,Color("b7936399"),false,1,true)
	_star(Vector2(80,373),18,48,Color("c2a170"))
	_star(Vector2(80,373),10,31,Color("303452"))
	_star(Vector2(80,373),4,10,Color("e0c79c"))
	draw_rect(Rect2(0,535,137,19),Color("181c36"))


func _dais() -> void:
	_band(540,720,Color("3c3c5d"),Color("171c36"))
	draw_rect(Rect2(0,540,1280,4),Color("1d223e"))
	draw_rect(Rect2(0,540,1280,1),Color("9d8e9e"))
	var center := Vector2(640,605)
	for n in range(32):
		var dir := Vector2.from_angle(n * TAU / 32.0) * Vector2(1.0,0.109)
		var reach := minf(1424.0, (545.0 - center.y) / dir.y) if dir.y < 0.0 else 1424.0
		draw_line(center+dir*392,center+dir*reach,Color("1c213a"),1.5,true)
	for r in [372,384,461,493,500]:
		var ring := PackedVector2Array()
		for i in range(257):
			ring.append(center + Vector2.from_angle(i*TAU/256) * Vector2(r,r*0.109))
		draw_polyline(ring,Color("aea08283") if r != 493 else Color("111930"),1.25,true)
	for i in range(64):
		var dir := Vector2.from_angle(i*TAU/64) * Vector2(1.0,0.109)
		if i % 4 == 0:
			_star(center + dir * 424, 13, 3, Color("d9b6749c"))
		else:
			draw_line(center+dir*450,center+dir*460,Color("f3d8ab75"),1.0,true)
