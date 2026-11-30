extends SceneTree
## Geometry regression for the production stream guard. No world or renderer required.
var failures: int = 0

func _initialize() -> void:
	var streamer := WorldChunkStreamer.new()
	var box := Rect2(0, 0, 100, 100)
	# A sideways move must not disguise motion deeper into the nearest face.
	_check(streamer, box, Vector2(10, 50), Vector2(1, 40), 0.0, "left margin: diagonal deeper")
	_check(streamer, box, Vector2(90, 50), Vector2(-1, 40), 0.0, "right margin: diagonal deeper")
	_check(streamer, box, Vector2(50, 10), Vector2(40, 1), 0.0, "top margin: diagonal deeper")
	_check(streamer, box, Vector2(50, 90), Vector2(40, -1), 0.0, "bottom margin: diagonal deeper")
	_check(streamer, box, Vector2(10, 50), Vector2(-1, 40), 1.0, "left retreat")
	_check(streamer, box, Vector2(90, 50), Vector2(1, 40), 1.0, "right retreat")
	_check(streamer, box, Vector2(50, 10), Vector2(40, -1), 1.0, "top retreat")
	_check(streamer, box, Vector2(50, 90), Vector2(40, 1), 1.0, "bottom retreat")
	_check(streamer, box, Vector2(10, 10), Vector2(0, -1), 1.0, "corner tie retreat")
	_check(streamer, box, Vector2(-20, 50), Vector2(10, 0), 1.0, "outside no crossing")
	_check(streamer, box, Vector2(-20, 50), Vector2(40, 0), 0.499, "outside crossing")
	_check(streamer, box, Vector2(-20, -20), Vector2(10, 0), 1.0, "outside parallel")
	streamer.free()
	print("[V161 MOTION GEOMETRY] failures=%d" % failures)
	quit(0 if failures == 0 else 1)

func _check(streamer: WorldChunkStreamer, rect: Rect2, origin: Vector2, motion: Vector2, expected: float, label: String) -> void:
	var actual: float = streamer._segment_entry_fraction(origin, motion, rect)
	if not is_equal_approx(actual, expected):
		failures += 1
		push_error("[V161 MOTION GEOMETRY] %s expected %s got %s" % [label, expected, actual])
