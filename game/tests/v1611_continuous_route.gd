extends SceneTree
## Headless, controller-driven route through production streaming and collisions.
## Not a rendered test. Planning preloads chunk collisions, then unloads them;
## movement itself uses the ordinary streamer and no waypoint teleports.
const STEP: int = 32
const MIN_X: int = -416
const MAX_X: int = 1792
const MIN_Y: int = -2432
const MAX_Y: int = 480
const MAX_TICKS_PER_CELL: int = 100
var _open: PackedByteArray
var _width: int
var _height: int
var _space: PhysicsDirectSpaceState2D
var _query: PhysicsShapeQueryParameters2D


func _initialize() -> void:
	call_deferred("_run")


func _cell(p: Vector2) -> int:
	return roundi((p.y - MIN_Y) / STEP) * _width + roundi((p.x - MIN_X) / STEP)


func _pos(index: int) -> Vector2:
	return Vector2(MIN_X + (index % _width) * STEP, MIN_Y + (index / _width) * STEP)


func _find_path(start: int, finish: int) -> PackedInt32Array:
	var parent := PackedInt32Array()
	parent.resize(_open.size())
	parent.fill(-1)
	var queue := PackedInt32Array([start])
	parent[start] = start
	var i: int = 0
	while i < queue.size() and parent[finish] == -1:
		var index: int = queue[i]
		i += 1
		var x: int = index % _width
		var y: int = index / _width
		for offset: Vector2i in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
			var n := Vector2i(x, y) + offset
			if n.x < 0 or n.x >= _width or n.y < 0 or n.y >= _height:
				continue
			var ni: int = n.y * _width + n.x
			if _open[ni] == 0 or parent[ni] != -1:
				continue
			_query.transform = Transform2D(0.0, _pos(index))
			_query.motion = Vector2(offset) * STEP
			var sweep: PackedFloat32Array = _space.cast_motion(_query)
			if sweep.size() < 2 or sweep[0] < 0.999:
				continue
			parent[ni] = index
			queue.append(ni)
	if parent[finish] == -1:
		return PackedInt32Array()
	var result := PackedInt32Array()
	var current: int = finish
	while current != start:
		result.append(current)
		current = parent[current]
	result.reverse()
	return result


func _run() -> void:
	var packed: PackedScene = load("res://world/rimlands_prototype.tscn") as PackedScene
	if packed == null:
		push_error("[V161 ROUTE] Production world did not load")
		quit(1)
		return
	var world: Node2D = packed.instantiate() as Node2D
	root.add_child(world)
	world.set_physics_process(false)
	var streamer: Node = world.get_node("WorldChunkStreamer")
	streamer.set_process(false)
	var player: PlayerController = world.get("_player") as PlayerController
	player.set_physics_process(false)
	for y: int in range(-5, 1):
		for x: int in range(-1, 4):
			var chunk := Vector2i(x, y)
			if bool(streamer.call("_is_glf_chunk", chunk)):
				streamer.call("_load_chunk", chunk)
	await physics_frame
	_space = world.get_world_2d().direct_space_state
	var shape := CircleShape2D.new()
	shape.radius = 14.0
	_query = PhysicsShapeQueryParameters2D.new()
	_query.shape = shape
	_query.collision_mask = 11
	_width = (MAX_X - MIN_X) / STEP + 1
	_height = (MAX_Y - MIN_Y) / STEP + 1
	_open.resize(_width * _height)
	for y: int in range(_height):
		for x: int in range(_width):
			var index: int = y * _width + x
			var p: Vector2 = _pos(index)
			var clamped: Vector2 = world.call("_clamp_player_to_unified_world", p)
			if p.distance_squared_to(clamped) > 0.01:
				continue
			if p.y < 0.0 and not bool(streamer.call("_is_glf_chunk", streamer.call("world_to_chunk", p))):
				continue
			if p.y >= 0.0 and p.x < 330:
				continue
			_query.transform = Transform2D(0.0, p)
			_query.motion = Vector2.ZERO
			if _space.intersect_shape(_query, 1).is_empty():
				_open[index] = 1
	var checkpoints: Array[Vector2] = [Vector2(1088, 320), Vector2(1024, -96), Vector2(1024, -1600), Vector2(1440, -2016), Vector2(352, -1824), Vector2(-224, -1856), Vector2(-96, -672), Vector2(256, -1088)]
	var path := PackedInt32Array()
	for i: int in range(checkpoints.size() - 1):
		var from: int = _cell(checkpoints[i])
		var dest: int = _cell(checkpoints[i + 1])
		if _open[from] == 0 or _open[dest] == 0:
			push_error("[V161 ROUTE] Blocked checkpoint %s -> %s" % [str(checkpoints[i]), str(checkpoints[i + 1])])
			quit(1)
			return
		var leg: PackedInt32Array = _find_path(from, dest)
		if leg.is_empty():
			push_error("[V161 ROUTE] No collision-grid path from %s to %s" % [str(checkpoints[i]), str(checkpoints[i + 1])])
			quit(1)
			return
		path.append_array(leg)
		print("[V161 ROUTE] planned leg %s -> %s: %d cells" % [str(checkpoints[i]), str(checkpoints[i + 1]), leg.size()])
	# Remove planning-only preloads, then start real streaming at S01 once.
	var loaded: Array = streamer.get("_loaded_coords")
	for index: int in range(loaded.size() - 1, -1, -1):
		streamer.call("_unload_chunk_at", index)
	streamer.set("_current_center_chunk", Vector2i(99999, 99999))
	if not bool(world.call("_try_warp_player", checkpoints[0])):
		push_error("[V161 ROUTE] Could not prepare initial S01 point")
		quit(1)
		return
	streamer.set_process(true)
	world.set_physics_process(true)
	await physics_frame
	var ticks: int = 0
	var distance: float = 0.0
	var max_nodes: int = 0
	var max_static: float = 0.0
	var worst_step_us: int = 0
	var start_time: int = Time.get_ticks_usec()
	print("[V161 ROUTE] BEGIN LIVE STREAMING")
	for index: int in path:
		var target: Vector2 = _pos(index)
		var reached: bool = false
		for tick: int in range(MAX_TICKS_PER_CELL):
			await physics_frame
			var difference: Vector2 = target - player.global_position
			if difference.length() < 2.0:
				reached = true
				break
			var vertical: bool = absf(difference.y) > absf(difference.x)
			var direction: int = PlayerController.DIR_UP if vertical and difference.y < 0 else PlayerController.DIR_DOWN if vertical else PlayerController.DIR_LEFT if difference.x < 0 else PlayerController.DIR_RIGHT
			player.press_cardinal_dir(direction)
			var previous: Vector2 = player.global_position
			var began: int = Time.get_ticks_usec()
			player.simulate_cardinal_physics_step(direction == PlayerController.DIR_UP, direction == PlayerController.DIR_DOWN, direction == PlayerController.DIR_LEFT, direction == PlayerController.DIR_RIGHT, 1.0 / 60.0)
			worst_step_us = maxi(worst_step_us, Time.get_ticks_usec() - began)
			distance += previous.distance_to(player.global_position)
			ticks += 1
			var coord: Vector2i = streamer.call("world_to_chunk", player.global_position)
			if not bool(streamer.call("has_active_chunk", coord)):
				push_error("[V161 ROUTE] Player entered unloaded chunk %s" % str(coord))
				quit(1)
				return
			if ticks % 60 == 0:
				max_nodes = maxi(max_nodes, int(streamer.call("get_streamed_node_count")))
				max_static = maxf(max_static, Performance.get_monitor(Performance.MEMORY_STATIC))
		if not reached:
			push_error("[V161 ROUTE] Stalled at %s moving toward %s after %d ticks" % [str(player.global_position), str(target), MAX_TICKS_PER_CELL])
			quit(1)
			return
	print("[V161 ROUTE] PASS waypoints=%d ticks=%d distance=%.1f elapsed_s=%.2f worst_controller_step_ms=%.3f peak_streamed_nodes=%d peak_static_bytes=%.0f" % [path.size(), ticks, distance, float(Time.get_ticks_usec() - start_time) / 1000000.0, float(worst_step_us) / 1000.0, max_nodes, max_static])
	world.queue_free()
	await process_frame
	quit(0)
