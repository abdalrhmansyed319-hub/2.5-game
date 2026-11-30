extends SceneTree
## Production controller + streamer boundary failure exercise; not a rendered gameplay test.
var failures: int = 0


func _initialize() -> void:
	call_deferred("_run")


func check(condition: bool, message: String) -> void:
	if not condition:
		failures += 1
		push_error("[V161 BOUNDARY TEST] " + message)


func _run() -> void:
	var packed: PackedScene = load("res://world/rimlands_prototype.tscn") as PackedScene
	if packed == null:
		push_error("[V161 BOUNDARY TEST] Missing production scene")
		quit(1)
		return
	var world: Node = packed.instantiate()
	root.add_child(world)
	world.set_physics_process(false)
	var streamer: WorldChunkStreamer = world.get_node("WorldChunkStreamer") as WorldChunkStreamer
	var player: PlayerController = world.get("_player") as PlayerController
	player.set_physics_process(false)
	streamer.set_process(false)
	# Isolate the streaming gate from environmental obstacles during this test.
	var collision_player: CollisionObject2D = player
	collision_player.collision_mask = 0
	var bad := Vector2i(2, -2)
	var streamer_node: Node = streamer
	var cache: Dictionary = streamer_node.get("_glf_data_cache")
	cache[bad] = {"cx": 999, "cy": 999, "props": [], "tufts": []}
	player.global_position = Vector2(1000, -750)
	streamer.update_around_world_pos(player.global_position)
	check(not streamer.has_active_chunk(bad), "Invalid neighbor was marked loaded")
	var before_warp: Vector2 = player.global_position
	var warped: bool = bool(world.call("_try_warp_player", Vector2(1280, -750)))
	check(not warped and player.global_position == before_warp, "Warp entered an unavailable destination")
	player.press_cardinal_dir(PlayerController.DIR_RIGHT)
	for i: int in range(30):
		await physics_frame
		player.simulate_cardinal_physics_step(false, false, false, true, 1.0 / 60.0)
	check(player.global_position.x <= 1012.01, "Player entered the missing neighbor's foot margin")
	check(player.global_position.x > 1000.0, "Player could not approach the boundary")
	cache.erase(bad)
	streamer.set_process(true)
	await create_timer(2.3).timeout
	check(streamer.has_active_chunk(bad), "Timed retry did not load the neighbor")
	for i: int in range(30):
		await physics_frame
		player.simulate_cardinal_physics_step(false, false, false, true, 1.0 / 60.0)
	check(player.global_position.x > 1024.0, "Movement did not resume across the recovered boundary")
	print("[V161 BOUNDARY TEST] final x=%.3f failures=%d" % [player.global_position.x, failures])
	world.queue_free()
	await process_frame
	quit(0 if failures == 0 else 1)
