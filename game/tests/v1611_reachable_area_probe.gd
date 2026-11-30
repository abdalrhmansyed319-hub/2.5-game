extends SceneTree
## Approximate headless collision-grid flood fill, NOT graphical or manual traversal.
## Compare separate imported checkouts with the same script and renderer settings.
const STEP: int = 32
const MIN_X: int = -416
const MAX_X: int = 1792
const MIN_Y: int = -2432
const MAX_Y: int = 256


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var scene: PackedScene = load("res://world/rimlands_prototype.tscn") as PackedScene
	if scene == null:
		push_error("[V161 AREA] World unavailable")
		quit(1)
		return
	var world: Node2D = scene.instantiate() as Node2D
	root.add_child(world)
	world.set_physics_process(false)
	var streamer: Node = world.get_node("WorldChunkStreamer")
	streamer.set_process(false)
	# Load all authored chunks at once for the probe, so streamed prop collisions
	# do not disappear while sampling. This does not represent runtime residency.
	for y: int in range(-5, 1):
		for x: int in range(-1, 4):
			var chunk := Vector2i(x, y)
			if bool(streamer.call("_is_glf_chunk", chunk)):
				streamer.call("_load_chunk", chunk)
	await physics_frame
	var space: PhysicsDirectSpaceState2D = world.get_world_2d().direct_space_state
	var shape := CircleShape2D.new()
	shape.radius = 12.0
	var query := PhysicsShapeQueryParameters2D.new()
	query.shape = shape
	query.collision_mask = 11
	query.collide_with_areas = false
	var w: int = (MAX_X - MIN_X) / STEP + 1
	var h: int = (MAX_Y - MIN_Y) / STEP + 1
	var open := PackedByteArray()
	open.resize(w * h)
	for gy: int in range(h):
		for gx: int in range(w):
			var p := Vector2(MIN_X + gx * STEP, MIN_Y + gy * STEP)
			var clamped: Vector2 = world.call("_clamp_player_to_unified_world", p)
			if p.distance_squared_to(clamped) > 0.01:
				continue
			if p.y < 0.0:
				var chunk: Vector2i = streamer.call("world_to_chunk", p)
				if not bool(streamer.call("_is_glf_chunk", chunk)) or not bool(streamer.call("has_active_chunk", chunk)):
					continue
			elif p.x < 330.0:
				continue
			query.transform = Transform2D(0.0, p)
			if space.intersect_shape(query, 1).is_empty():
				open[gy * w + gx] = 1
	var start := Vector2i(roundi((1024.0 - MIN_X) / STEP), roundi((-96.0 - MIN_Y) / STEP))
	var start_index: int = start.y * w + start.x
	if open[start_index] == 0:
		push_error("[V161 AREA] Start point blocked; no area reported")
		world.queue_free()
		quit(1)
		return
	var queue := PackedInt32Array([start_index])
	open[start_index] = 2
	var i: int = 0
	var north_count: int = 0
	while i < queue.size():
		var index: int = queue[i]
		i += 1
		var x: int = index % w
		var y: int = index / w
		if MIN_Y + y * STEP < -1370:
			north_count += 1
		for offset: Vector2i in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
			var n := Vector2i(x, y) + offset
			if n.x < 0 or n.x >= w or n.y < 0 or n.y >= h:
				continue
			var ni: int = n.y * w + n.x
			if open[ni] == 1:
				query.transform = Transform2D(0.0, Vector2(MIN_X + x * STEP, MIN_Y + y * STEP))
				query.motion = Vector2(offset) * STEP
				var sweep: PackedFloat32Array = space.cast_motion(query)
				if sweep.size() < 2 or sweep[0] < 0.999:
					continue
				open[ni] = 2
				queue.append(ni)
	print("[V161 AREA] step=%d reachable_cells=%d estimated_area=%d north_cells=%d north_area=%d" % [STEP, queue.size(), queue.size() * STEP * STEP, north_count, north_count * STEP * STEP])
	for checkpoint: Vector2 in [Vector2(1024, -96), Vector2(1030, -1600), Vector2(1450, -2010), Vector2(360, -1810), Vector2(-240, -1850), Vector2(250, -2200)]:
		var gx: int = roundi((checkpoint.x - MIN_X) / STEP)
		var gy: int = roundi((checkpoint.y - MIN_Y) / STEP)
		print("[V161 AREA] checkpoint %s reachable=%s" % [str(checkpoint), str(open[gy * w + gx] == 2)])
	for arg: String in OS.get_cmdline_user_args():
		if arg.begins_with("--map="):
			var image := Image.create(w, h, false, Image.FORMAT_RGBA8)
			for gy: int in range(h):
				for gx: int in range(w):
					var state: int = open[gy * w + gx]
					var color := Color("19251f")
					if state == 1:
						color = Color("b58943")
					elif state == 2:
						color = Color("72bd77") if MIN_Y + gy * STEP >= -1370 else Color("33a5b0")
					image.set_pixel(gx, gy, color)
			image.save_png(arg.trim_prefix("--map="))
	world.queue_free()
	await process_frame
	quit(0)
