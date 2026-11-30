extends SceneTree
## Production-streamer failure injection. Run after project import:
## Godot --headless --path game --script res://tests/v161_production_stream_failure.gd
## This does not verify visible rendering, traversal, performance or GPU memory.

var _failures: int = 0


func _initialize() -> void:
	call_deferred("_run")


func _check(condition: bool, label: String) -> void:
	if not condition:
		_failures += 1
		push_error("[V161 STREAM TEST] " + label)


func _run() -> void:
	var scene: PackedScene = load("res://world/rimlands_prototype.tscn") as PackedScene
	if scene == null:
		push_error("[V161 STREAM TEST] Production scene failed to load")
		quit(1)
		return
	var world: Node = scene.instantiate()
	root.add_child(world)
	var streamer: WorldChunkStreamer = world.get_node_or_null("WorldChunkStreamer") as WorldChunkStreamer
	if streamer == null:
		push_error("[V161 STREAM TEST] Missing production streamer")
		quit(1)
		return
	# Keep the production world's physics callback from resetting our injected
	# center to the stationary player's spawn while the streamer retries.
	world.set_physics_process(false)
	var original_center: Vector2i = streamer.get_center_chunk()
	_check(streamer.has_active_chunk(original_center), "Initial center was not loaded")
	var bad_coord := Vector2i(-1, -3)
	_check(not streamer.has_active_chunk(bad_coord), "Failure fixture already loaded")
	var streamer_node: Node = streamer
	var cache: Dictionary = streamer_node.get("_glf_data_cache")
	# Override the in-memory parsed data, leaving all artwork and JSON on disk intact.
	cache[bad_coord] = {"cx": 999, "cy": 999, "props": [], "tufts": []}
	streamer.call("update_around_world_pos", Vector2(-256, -1280))
	_check(not streamer.has_active_chunk(bad_coord), "Invalid chunk was published as loaded")
	_check(streamer.has_active_chunk(original_center), "Failed replacement discarded the prior center")
	cache.erase(bad_coord)
	await create_timer(2.3).timeout
	_check(streamer.has_active_chunk(bad_coord), "Timed retry did not recover after invalid data was removed")
	var count: int = streamer.get_active_chunk_count()
	streamer.call("_load_chunk", bad_coord)
	_check(streamer.get_active_chunk_count() == count, "Duplicate load changed the active count")
	print("[V161 STREAM TEST] failures: %d" % _failures)
	world.queue_free()
	quit(0 if _failures == 0 else 1)
