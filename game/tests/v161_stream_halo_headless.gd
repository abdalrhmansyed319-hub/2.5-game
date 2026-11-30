extends SceneTree
## Headless bookkeeping/CPU-memory probe, not a visibility or GPU benchmark.
## Godot --headless --path game --script res://tests/v161_stream_halo_headless.gd


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var packed := load("res://world/rimlands_prototype.tscn") as PackedScene
	if packed == null:
		push_error("[V161 HALO TEST] Cannot load world")
		quit(1)
		return
	var world: Node = packed.instantiate()
	root.add_child(world)
	world.set_physics_process(false)
	var streamer := world.get_node("WorldChunkStreamer") as WorldChunkStreamer
	streamer.set_process(false)
	streamer.update_around_world_pos(Vector2(1024, -768))
	var core_count: int = streamer.get_active_chunk_count()
	var core_nodes: int = streamer.get_streamed_node_count()
	var core_static: float = Performance.get_monitor(Performance.MEMORY_STATIC)
	var center: Vector2i = streamer.get_center_chunk()
	var failures: int = 0
	for y: int in range(-1, 2):
		for x: int in range(-1, 2):
			if not streamer.has_active_chunk(center + Vector2i(x, y)):
				failures += 1
	streamer.set_process(true)
	for i: int in range(30):
		await process_frame
	var halo_count: int = streamer.get_active_chunk_count()
	var halo_nodes: int = streamer.get_streamed_node_count()
	var halo_static: float = Performance.get_monitor(Performance.MEMORY_STATIC)
	var halo_disabled: bool = "--v161-no-halo" in OS.get_cmdline_user_args()
	if (not halo_disabled and halo_count <= core_count) or (halo_disabled and halo_count != core_count):
		failures += 1
	print("[V161 HALO TEST] core chunks=%d nodes=%d static_bytes=%.0f" % [core_count, core_nodes, core_static])
	print("[V161 HALO TEST] after halo chunks=%d nodes=%d static_bytes=%.0f delta_nodes=%d delta_static_bytes=%.0f" % [halo_count, halo_nodes, halo_static, halo_nodes - core_nodes, halo_static - core_static])
	print("[V161 HALO TEST] breakdown=%s" % str(streamer.get_streamed_node_breakdown()))
	print("[V161 HALO TEST] coordinates=%s" % str(streamer.get("_loaded_coords")))
	print("[V161 HALO TEST] failures=%d (headless, no rendered visibility or GPU measurement)" % failures)
	world.queue_free()
	quit(0 if failures == 0 else 1)
