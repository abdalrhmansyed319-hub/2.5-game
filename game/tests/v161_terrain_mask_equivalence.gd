extends SceneTree
## Compare the combined production masks against the former independent passes.
## Pure function coverage, not a graphical comparison.
func _initialize() -> void:
	var streamer := WorldChunkStreamer.new()
	var failures: int = 0
	var count: int = 0
	for y: int in range(-192, 193):
		for x: int in range(-128, 257):
			var combined: Vector2i = streamer._compute_terrain_masks(x, y)
			var sand: int = streamer._compute_wang_mask(x, y, 0.0)
			var moss: int = streamer._compute_wang_mask(x, y, 0.34)
			if combined != Vector2i(sand, moss):
				failures += 1
				if failures <= 5:
					push_error("[V161 MASKS] mismatch at (%d,%d)" % [x, y])
			count += 1
	streamer.free()
	print("[V161 MASKS] compared=%d failures=%d" % [count, failures])
	quit(0 if failures == 0 else 1)
