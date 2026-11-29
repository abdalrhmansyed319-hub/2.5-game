extends SceneTree
## Run only after project import: Godot --headless --path game --script res://tests/v161_ground_streamer_smoke.gd
## This exercises the isolated ground streamer, NOT the production world or gameplay.

var _failures: int = 0


func _initialize() -> void:
	call_deferred("_run")


func _check(condition: bool, label: String) -> void:
	if not condition:
		_failures += 1
		push_error("[V161 GROUND SMOKE] " + label)


func _run() -> void:
	var streamer_script: Script = load("res://world/great_living_forest/forest_chunk_streamer.gd")
	if streamer_script == null:
		push_error("[V161 GROUND SMOKE] Could not load streamer script")
		quit(1)
		return
	var streamer: Node2D = Node2D.new()
	streamer.set_script(streamer_script)
	root.add_child(streamer)
	_check(bool(streamer.call("get_streaming_telemetry").get("initialized", false)), "Manifest failed to initialize")
	_check(streamer.call("world_to_chunk", Vector2(-0.1, -512.1)) == Vector2i(-1, -2), "Negative coordinates must floor")
	streamer.call("update_around_world_pos", Vector2(1024, -768))
	var first: Dictionary = streamer.call("get_streaming_telemetry")
	_check(int(first.get("active", -1)) == 9, "Expected 9 ground chunks in the interior")
	_check(int(first.get("loads", -1)) == 9, "Expected 9 initial loads")
	streamer.call("update_around_world_pos", Vector2(1024, -768))
	_check(int(streamer.call("get_streaming_telemetry").get("loads", -1)) == 9, "Same chunk must not reload")
	streamer.call("update_around_world_pos", Vector2(1536, 1))
	var second: Dictionary = streamer.call("get_streaming_telemetry")
	_check(int(second.get("active", -1)) == 4, "Expected 4 available ground chunks at the eastern gateway edge")
	_check(int(second.get("unloads", 0)) > 0, "Moving away must unload chunks")
	streamer.call("update_around_world_pos", Vector2(6000, 6000))
	_check(int(streamer.call("get_streaming_telemetry").get("active", -1)) == 0, "Leaving the footprint must unload all chunks")
	streamer.queue_free()
	print("[V161 GROUND SMOKE] failures: %d" % _failures)
	quit(0 if _failures == 0 else 1)
