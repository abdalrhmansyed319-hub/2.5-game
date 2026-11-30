extends SceneTree
## Production player and streamer with a synthetic angled solid collision.
## Tests one headless sliding direction, not all collision geometry or rendering.
var failures: int = 0

func _initialize() -> void:
	call_deferred("_run")

func check(value: bool, message: String) -> void:
	if not value:
		failures += 1
		push_error("[V161 SLIDE] " + message)

func _run() -> void:
	var scene := load("res://world/rimlands_prototype.tscn") as PackedScene
	if scene == null:
		push_error("[V161 SLIDE] Missing production world")
		quit(1)
		return
	var world := scene.instantiate()
	root.add_child(world)
	world.set_physics_process(false)
	var streamer := world.get_node("WorldChunkStreamer") as WorldChunkStreamer
	streamer.set_process(false)
	var player: PlayerController = world.get("_player") as PlayerController
	player.set_physics_process(false)
	var collision_player: CollisionObject2D = player
	collision_player.collision_mask = 1
	var bad := Vector2i(2,-3)
	var coords: Array = streamer.get("_loaded_coords")
	var index: int = coords.find(bad)
	if index >= 0:
		streamer._unload_chunk_at(index)
	var cache: Dictionary = streamer.get("_glf_data_cache")
	cache[bad] = {"cx":999, "cy":999, "props":[], "tufts":[]}
	player.global_position = Vector2(1001,-1320)
	streamer.set("_current_center_chunk", Vector2i(99999,99999))
	streamer.update_around_world_pos(player.global_position)
	check(not streamer.has_active_chunk(bad), "invalid neighbor was published")
	var wall := StaticBody2D.new()
	wall.collision_layer = 1
	wall.collision_mask = 0
	world.add_child(wall)
	var collider := CollisionShape2D.new()
	var segment := SegmentShape2D.new()
	segment.a = Vector2(950,-1350)
	segment.b = Vector2(1050,-1250)
	collider.shape = segment
	wall.add_child(collider)
	var max_x: float = player.global_position.x
	var saw_collision: bool = false
	for i: int in range(140):
		await physics_frame
		player.press_cardinal_dir(PlayerController.DIR_DOWN)
		player.simulate_cardinal_physics_step(false, true, false, false, 1.0 / 60.0)
		max_x = maxf(max_x, player.global_position.x)
		saw_collision = saw_collision or player.get_slide_collision_count() > 0
	check(saw_collision, "angled collision did not occur")
	check(max_x <= 1012.001, "slide crossed the unloaded foot margin: x=" + str(max_x))
	# When the missing chunk becomes ready, the guard must not permanently block
	# the same collision slide.
	cache.erase(bad)
	streamer._sync_active_chunks(Vector2i(1,-3))
	check(streamer.has_active_chunk(bad), "neighbor failed to recover")
	for i: int in range(60):
		await physics_frame
		player.simulate_cardinal_physics_step(false, true, false, false, 1.0 / 60.0)
	check(player.global_position.x > 1012.5, "slide did not resume after recovery")
	print("[V161 SLIDE] guarded_max_x=%.3f recovered_x=%.3f failures=%d" % [max_x, player.global_position.x, failures])
	world.queue_free()
	await process_frame
	quit(0 if failures == 0 else 1)
