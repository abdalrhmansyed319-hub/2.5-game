extends SceneTree
## Opt-in west staging: incomplete/canceled stages must never publish terrain;
## a failed core replacement retains the previous ring and retries normally.
var failures: int = 0

func _initialize() -> void:
	call_deferred("_run")

func check(value: bool, label: String) -> void:
	if not value:
		failures += 1
		push_error("[V161 STAGE FAILURE] " + label)

func _run() -> void:
	if "--v161-stage-west" not in OS.get_cmdline_user_args():
		push_error("[V161 STAGE FAILURE] Requires --v161-stage-west")
		quit(1)
		return
	var packed := load("res://world/rimlands_prototype.tscn") as PackedScene
	if packed == null:
		push_error("[V161 STAGE FAILURE] Missing production world")
		quit(1)
		return
	var world: Node = packed.instantiate()
	root.add_child(world)
	world.set_physics_process(false)
	var streamer: Node = world.get_node("WorldChunkStreamer")
	streamer.set_process(false)
	streamer.call("update_around_world_pos", Vector2(256,-1800))
	while not (streamer.get("_glf_pending") as Array).is_empty():
		streamer.call("_process", 0.016)
	streamer.call("_process", 0.016)
	var stages: Dictionary = streamer.get("_legacy_stages")
	check(stages.size() == 1, "expected one partial stage")
	var stage_refs: Array[WeakRef] = []
	for stage: Dictionary in stages.values():
		check(int(stage["row"]) < 32, "stage unexpectedly complete")
		for layer: TileMapLayer in stage["layers"]:
			stage_refs.append(weakref(layer))
	var before: Vector2i = streamer.call("get_center_chunk")
	var original_tileset: TileSet = streamer.get("_tileset")
	streamer.set("_tileset", null)
	streamer.call("update_around_world_pos", Vector2(-32,-1800))
	check(bool(streamer.call("has_active_chunk", before)), "failed core discarded previous center")
	for y: int in range(-5,-2):
		check(not bool(streamer.call("has_active_chunk", Vector2i(-2,y))), "failed core published west chunk")
	var water: TileMapLayer = streamer.get_node("WaterBaseLayer") as TileMapLayer
	for y: int in range(-5*32,-2*32):
		for x: int in range(-2*32,-1*32):
			if water.get_cell_source_id(Vector2i(x,y)) != -1:
				check(false, "failed stage modified live terrain")
				break
	streamer.set("_tileset", original_tileset)
	streamer.call("_sync_active_chunks", Vector2i(-1,-4))
	for y: int in range(-5,-2):
		check(bool(streamer.call("has_active_chunk", Vector2i(-2,y))), "retry did not complete core")
	for reference: WeakRef in stage_refs:
		check(reference.get_ref() == null, "partial stage not freed after synchronous fallback")
	# A world exit during another unfinished off-tree stage must free every
	# detached TileMapLayer, which is not automatically owned by the scene tree.
	streamer.call("update_around_world_pos", Vector2(1280,-1800))
	streamer.call("update_around_world_pos", Vector2(256,-1800))
	while not (streamer.get("_glf_pending") as Array).is_empty():
		streamer.call("_process", 0.016)
	# Stop after all tile rows and prop construction but before activation.
	# This explicitly checks ownership of detached prop trees on scene exit.
	var props_ready: bool = false
	for i: int in range(40):
		streamer.call("_process", 0.016)
		stages = streamer.get("_legacy_stages")
		for stage: Dictionary in stages.values():
			if stage.has("props"):
				props_ready = true
				break
		if props_ready:
			break
	check(props_ready and stages.size() == 1, "exit fixture did not create detached props")
	# An invalid TileSet must not publish a fully prepared prop bucket either.
	if props_ready and stages.size() == 1:
		var prepared_coord: Vector2i = stages.keys()[0]
		var prepared_bucket: Node = stages[prepared_coord]["props"]
		var retained_center: Vector2i = streamer.call("get_center_chunk")
		streamer.set("_tileset", null)
		check(not bool(streamer.call("_load_chunk", prepared_coord)), "invalid TileSet accepted prepared props")
		check(bool(streamer.call("has_active_chunk", retained_center)), "invalid prepared stage lost old center")
		check(not prepared_bucket.is_inside_tree(), "invalid prepared props published")
		check((streamer.get("_legacy_stages") as Dictionary).has(prepared_coord), "failed stage unexpectedly discarded")
		streamer.set("_tileset", original_tileset)
	var exit_refs: Array[WeakRef] = []
	for stage: Dictionary in stages.values():
		for layer: TileMapLayer in stage["layers"]:
			exit_refs.append(weakref(layer))
		if stage.has("props"):
			var bucket: Node = stage["props"]
			check(not bucket.is_inside_tree(), "staged props entered live scene")
			exit_refs.append(weakref(bucket))
			for child: Node in bucket.get_children():
				exit_refs.append(weakref(child))
	world.queue_free()
	await process_frame
	for reference: WeakRef in exit_refs:
		check(reference.get_ref() == null, "off-tree stage leaked after world exit")
	print("[V161 STAGE FAILURE] failures=%d" % failures)
	quit(0 if failures == 0 else 1)
