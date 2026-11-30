extends SceneTree
## Production streamer west-edge timing probe; no player motion, renderer or GPU.
## Run with -- --v161-profile to include core/legacy timing lines.
var failures: int = 0

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var scene: PackedScene = load("res://world/rimlands_prototype.tscn") as PackedScene
	if scene == null:
		push_error("[V161 WEST] world scene unavailable")
		quit(1)
		return
	var world: Node = scene.instantiate()
	root.add_child(world)
	world.set_physics_process(false)
	var streamer := world.get_node("WorldChunkStreamer") as WorldChunkStreamer
	streamer.set_process(false)
	streamer.update_around_world_pos(Vector2(256, -1800))
	# Drain the same scheduled halo one item per call, without real frame pacing.
	var max_pending_ms: float = 0.0
	var pending_total_ms: float = 0.0
	var pending_peak_static: float = Performance.get_monitor(Performance.MEMORY_STATIC)
	var pending_peak_nodes: float = Performance.get_monitor(Performance.OBJECT_NODE_COUNT)
	while not (streamer.get("_glf_pending") as Array).is_empty() or not (streamer.get("_legacy_stage_pending") as Array).is_empty():
		var pending_start: int = Time.get_ticks_usec()
		streamer._process(0.016)
		var pending_ms: float = float(Time.get_ticks_usec() - pending_start) / 1000.0
		pending_total_ms += pending_ms
		max_pending_ms = maxf(max_pending_ms, pending_ms)
		pending_peak_static = maxf(pending_peak_static, Performance.get_monitor(Performance.MEMORY_STATIC))
		pending_peak_nodes = maxf(pending_peak_nodes, Performance.get_monitor(Performance.OBJECT_NODE_COUNT))
		var unfinished: Dictionary = streamer.get("_legacy_stages")
		for coord: Vector2i in unfinished.keys():
			if streamer.has_active_chunk(coord):
				failures += 1
				push_error("[V161 WEST] unfinished stage marked loaded")
			var active_water := streamer.get_node("WaterBaseLayer") as TileMapLayer
			for y: int in range(coord.y * 32, (coord.y + 1) * 32):
				for x: int in range(coord.x * 32, (coord.x + 1) * 32):
					if active_water.get_cell_source_id(Vector2i(x, y)) != -1:
						failures += 1
						push_error("[V161 WEST] unfinished stage leaked into active terrain")
						break
	var preloaded: int = 0
	for y: int in range(-5, -2):
		if streamer.has_active_chunk(Vector2i(-2, y)):
			preloaded += 1
	var expected: int = 3 if "--v161-prefetch-west" in OS.get_cmdline_user_args() or "--v161-stage-west" in OS.get_cmdline_user_args() else 0
	if preloaded != expected:
		failures += 1
		push_error("[V161 WEST] expected %d prefetched west chunks, got %d" % [expected, preloaded])
	var stages: Dictionary = streamer.get("_legacy_stages")
	var staging_enabled: bool = "--v161-stage-west" in OS.get_cmdline_user_args() and "--v161-prefetch-west" not in OS.get_cmdline_user_args()
	if not stages.is_empty():
		failures += 1
		push_error("[V161 WEST] completed stages were not released")
	print("[V161 WEST] prepared_west=%d stages=%d pending_total_ms=%.3f pending_max_ms=%.3f nodes=%d static_bytes=%.0f peak_all_nodes=%.0f peak_static_bytes=%.0f" % [preloaded, stages.size(), pending_total_ms, max_pending_ms, streamer.get_streamed_node_count(), Performance.get_monitor(Performance.MEMORY_STATIC), pending_peak_nodes, pending_peak_static])
	var start: int = Time.get_ticks_usec()
	streamer.update_around_world_pos(Vector2(-32, -1800))
	var elapsed: float = float(Time.get_ticks_usec() - start) / 1000.0
	var center := Vector2i(-1, -4)
	for y: int in range(-1, 2):
		for x: int in range(-1, 2):
			if not streamer.has_active_chunk(center + Vector2i(x, y)):
				failures += 1
	# Fingerprint the generated terrain cells across the three west chunks.
	# This does not cover props, collision polygons, rendering, or animation.
	var cells: PackedStringArray = []
	for layer_name: String in ["WaterBaseLayer", "GroundLayer", "EcotoneOverlayLayer", "CliffWallCollisionLayer", "GroundDecalShadowLayer"]:
		var layer := streamer.get_node(layer_name) as TileMapLayer
		for y: int in range(-5 * 32, -2 * 32):
			for x: int in range(-2 * 32, -1 * 32):
				var pos := Vector2i(x, y)
				var source: int = layer.get_cell_source_id(pos)
				if source != -1:
					cells.append("%s:%d,%d:%d:%s:%d" % [layer_name, x, y, source, str(layer.get_cell_atlas_coords(pos)), layer.get_cell_alternative_tile(pos)])
	print("[V161 WEST] terrain_cells=%d sha256=%s" % [cells.size(), "|".join(cells).sha256_text()])
	# Leaving the west edge must not retain its three extra legacy chunks.
	streamer.update_around_world_pos(Vector2(1280, -1800))
	for y: int in range(-5, -2):
		if streamer.has_active_chunk(Vector2i(-2, y)):
			failures += 1
			push_error("[V161 WEST] stale western chunk retained")
	# Start a partial off-tree stage, then abandon it: all of its layer objects
	# must be freed and no unfinished stage may survive the center change.
	streamer.update_around_world_pos(Vector2(256, -1800))
	if staging_enabled:
		while not (streamer.get("_glf_pending") as Array).is_empty():
			streamer._process(0.016)
		var partial: Dictionary = {}
		var props_ready: bool = false
		for attempt: int in range(40):
			streamer._process(0.016)
			partial = streamer.get("_legacy_stages")
			for stage: Dictionary in partial.values():
				if stage.has("props"):
					props_ready = true
					break
			if props_ready:
				break
		if partial.size() != 1 or not props_ready:
			failures += 1
			push_error("[V161 WEST] detached prop stage not created")
		var refs: Array[WeakRef] = []
		for stage: Dictionary in partial.values():
			for layer: TileMapLayer in stage["layers"]:
				refs.append(weakref(layer))
			if stage.has("props"):
				var bucket: Node = stage["props"]
				refs.append(weakref(bucket))
				for child: Node in bucket.get_children():
					refs.append(weakref(child))
		streamer.update_around_world_pos(Vector2(1280, -1800))
		for ref: WeakRef in refs:
			if ref.get_ref() != null:
				failures += 1
				push_error("[V161 WEST] canceled stage layer retained")
		if not (streamer.get("_legacy_stages") as Dictionary).is_empty():
			failures += 1
			push_error("[V161 WEST] canceled stage still registered")
		streamer.update_around_world_pos(Vector2(256, -1800))
		while not (streamer.get("_glf_pending") as Array).is_empty():
			streamer._process(0.016)
		streamer._process(0.016)
	# Crossing immediately before the pending queue is drained must still
	# synchronously complete the entire essential core.
	streamer.update_around_world_pos(Vector2(-32, -1800))
	for y: int in range(-5, -2):
		if not streamer.has_active_chunk(Vector2i(-2, y)):
			failures += 1
			push_error("[V161 WEST] immediate crossing missed essential west chunk")
	print("[V161 WEST] core_ready=%s synchronous_ms=%.3f failures=%d (headless)" % [str(failures == 0), elapsed, failures])
	world.queue_free()
	await process_frame
	quit(0 if failures == 0 else 1)
