extends SceneTree
## Four-direction production controller/streamer failure regression.
## Environmental collisions disabled to isolate the gate; not rendered gameplay.
var failures: int = 0

func _initialize() -> void:
	call_deferred("_run")

func check(value: bool, message: String) -> void:
	if not value:
		failures += 1
		push_error("[V161 DIRECTIONS] " + message)

func step(player: PlayerController, direction: int) -> void:
	player.press_cardinal_dir(direction)
	player.simulate_cardinal_physics_step(direction == PlayerController.DIR_UP, direction == PlayerController.DIR_DOWN, direction == PlayerController.DIR_LEFT, direction == PlayerController.DIR_RIGHT, 1.0 / 60.0)

func _run() -> void:
	var packed := load("res://world/rimlands_prototype.tscn") as PackedScene
	if packed == null:
		push_error("[V161 DIRECTIONS] Missing production world")
		quit(1)
		return
	var world := packed.instantiate()
	root.add_child(world)
	world.set_physics_process(false)
	var streamer := world.get_node("WorldChunkStreamer") as WorldChunkStreamer
	streamer.set_process(false)
	var player: PlayerController = world.get("_player") as PlayerController
	player.set_physics_process(false)
	var collision_player: CollisionObject2D = player
	collision_player.collision_mask = 0
	var cache: Dictionary = streamer.get("_glf_data_cache")
	var cases: Array[Dictionary] = [
		{"name":"east", "bad":Vector2i(2,-3), "start":Vector2(1000,-1280), "dir":PlayerController.DIR_RIGHT, "back":PlayerController.DIR_LEFT, "normal":Vector2.RIGHT},
		{"name":"west", "bad":Vector2i(0,-3), "start":Vector2(536,-1280), "dir":PlayerController.DIR_LEFT, "back":PlayerController.DIR_RIGHT, "normal":Vector2.LEFT},
		{"name":"north", "bad":Vector2i(1,-4), "start":Vector2(768,-1512), "dir":PlayerController.DIR_UP, "back":PlayerController.DIR_DOWN, "normal":Vector2.UP},
		{"name":"south", "bad":Vector2i(1,-2), "start":Vector2(768,-1048), "dir":PlayerController.DIR_DOWN, "back":PlayerController.DIR_UP, "normal":Vector2.DOWN},
	]
	for item: Dictionary in cases:
		var bad: Vector2i = item["bad"]
		var name: String = item["name"]
		var coords: Array = streamer.get("_loaded_coords")
		var idx: int = coords.find(bad)
		if idx >= 0:
			streamer._unload_chunk_at(idx)
		cache[bad] = {"cx":999, "cy":999, "props":[], "tufts":[]}
		var start: Vector2 = item["start"]
		var normal: Vector2 = item["normal"]
		player.global_position = start
		streamer.set("_current_center_chunk", Vector2i(99999,99999))
		streamer.update_around_world_pos(start)
		check(not streamer.has_active_chunk(bad), name + " invalid chunk published")
		for i: int in range(30):
			await physics_frame
			step(player, int(item["dir"]))
		var approach: float = (player.global_position - start).dot(normal)
		check(approach > 0.0 and approach <= 12.01, name + " did not stop at foot margin: " + str(approach))
		var stopped: Vector2 = player.global_position
		for i: int in range(10):
			await physics_frame
			step(player, int(item["back"]))
		check((player.global_position - stopped).dot(normal) < -1.0, name + " could not retreat")
		cache.erase(bad)
		streamer._sync_active_chunks(Vector2i(1,-3))
		check(streamer.has_active_chunk(bad), name + " did not recover")
		for i: int in range(60):
			await physics_frame
			step(player, int(item["dir"]))
		check((player.global_position - start).dot(normal) > 24.0, name + " did not cross after recovery")
		print("[V161 DIRECTIONS] %s approach=%.3f failures=%d" % [name, approach, failures])
	world.queue_free()
	await process_frame
	print("[V161 DIRECTIONS] failures=%d (collision mask disabled)" % failures)
	quit(0 if failures == 0 else 1)
