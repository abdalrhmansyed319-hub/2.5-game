extends SceneTree
## Measures synchronous instantiate/add_child after loading the PackedScene.
## Headless wall-clock and engine static memory only; not a GPU or release test.
func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var packed := load("res://world/rimlands_prototype.tscn") as PackedScene
	if packed == null:
		push_error("[V161 STARTUP] Missing production world")
		quit(1)
		return
	var before: float = Performance.get_monitor(Performance.MEMORY_STATIC)
	var started: int = Time.get_ticks_usec()
	var world: Node = packed.instantiate()
	root.add_child(world)
	print("[V161 STARTUP] ms=%.3f static_before=%.0f static_after=%.0f" % [float(Time.get_ticks_usec() - started) / 1000.0, before, Performance.get_monitor(Performance.MEMORY_STATIC)])
	world.queue_free()
	await process_frame
	quit(0)
