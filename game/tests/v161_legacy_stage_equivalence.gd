extends SceneTree
## Compares real legacy chunk node trees after synchronous vs staged loading.
## Headless structural regression; it does not compare rendered output or physics ticks.
var failures: int = 0

func _initialize() -> void:
	call_deferred("_run")

func check(value: bool, label: String) -> void:
	if not value:
		failures += 1
		push_error("[V161 STAGE EQUIV] " + label)

func _describe(node: Node, rows: PackedStringArray) -> void:
	var line: String = node.get_class()
	if node is Node2D:
		var node2d: Node2D = node as Node2D
		line += " pos=%s scale=%s visible=%s" % [str(node2d.position), str(node2d.scale), str(node2d.visible)]
	if node is Sprite2D:
		var sprite: Sprite2D = node as Sprite2D
		var texture_path: String = sprite.texture.resource_path if sprite.texture != null else "none"
		line += " texture=%s region=%s rect=%s offset=%s flip=%s z=%d" % [texture_path, str(sprite.region_enabled), str(sprite.region_rect), str(sprite.offset), str(sprite.flip_h), sprite.z_index]
	if node is StaticBody2D:
		var body: StaticBody2D = node as StaticBody2D
		line += " layer=%d mask=%d" % [body.collision_layer, body.collision_mask]
	if node is Area2D:
		var area: Area2D = node as Area2D
		line += " layer=%d mask=%d monitoring=%s" % [area.collision_layer, area.collision_mask, str(area.monitoring)]
	if node is CollisionShape2D:
		var collision: CollisionShape2D = node as CollisionShape2D
		line += " shape=%s disabled=%s" % [collision.shape.get_class() if collision.shape != null else "none", str(collision.disabled)]
		if collision.shape is RectangleShape2D:
			var rect: RectangleShape2D = collision.shape as RectangleShape2D
			line += " size=%s" % str(rect.size)
		elif collision.shape is CapsuleShape2D:
			var capsule: CapsuleShape2D = collision.shape as CapsuleShape2D
			line += " radius=%s height=%s" % [str(capsule.radius), str(capsule.height)]
		elif collision.shape is CircleShape2D:
			var circle: CircleShape2D = collision.shape as CircleShape2D
			line += " radius=%s" % str(circle.radius)
		elif collision.shape is ConvexPolygonShape2D:
			var convex: ConvexPolygonShape2D = collision.shape as ConvexPolygonShape2D
			line += " points=%s" % str(convex.points)
	if node is FloraProp:
		line += " species=%d variant=%d night=%s" % [node.get("species_row"), node.get("variant_col"), str(node.get("_is_night"))]
	if node is SingingReedwoodTree:
		line += " tree_variant=%d" % node.get("tree_variant")
	rows.append(line)
	for child: Node in node.get_children():
		_describe(child, rows)

func _capture(staged: bool) -> Dictionary:
	var packed := load("res://world/rimlands_prototype.tscn") as PackedScene
	if packed == null:
		check(false, "missing production world")
		return {}
	var world: Node = packed.instantiate()
	root.add_child(world)
	world.set_physics_process(false)
	var streamer: Node = world.get_node("WorldChunkStreamer")
	streamer.set_process(false)
	streamer.set("_legacy_stage_enabled", staged)
	streamer.call("update_around_world_pos", Vector2(256,-1800))
	var night_applied: bool = false
	if not staged:
		streamer.call("set_night_mode", true)
		night_applied = true
	while not (streamer.get("_glf_pending") as Array).is_empty() or not (streamer.get("_legacy_stage_pending") as Array).is_empty():
		streamer.call("_process", 0.016)
		if staged and not night_applied:
			var stages: Dictionary = streamer.get("_legacy_stages")
			for stage: Dictionary in stages.values():
				if stage.has("props"):
					var bucket: Node = stage["props"]
					check(not bucket.is_inside_tree(), "prepared props entered live scene before activation")
					streamer.call("set_night_mode", true)
					night_applied = true
					break
	if not night_applied:
		# The original staging path has no prepared props; this still compares
		# regular day-to-night state before synchronous chunk construction.
		streamer.call("set_night_mode", true)
	streamer.call("update_around_world_pos", Vector2(-32,-1800))
	var coords: Array = streamer.get("_loaded_coords")
	var buckets: Array = streamer.get("_loaded_buckets")
	var result: Dictionary = {}
	for y: int in range(-5,-2):
		var coord := Vector2i(-2,y)
		var idx: int = coords.find(coord)
		check(idx >= 0, "missing west chunk " + str(coord))
		if idx >= 0:
			var rows := PackedStringArray()
			_describe(buckets[idx], rows)
			result[str(coord)] = {"hash": "|".join(rows).sha256_text(), "nodes": rows.size()}
	# Sample real 2D physics shapes after two physics steps. This grid cannot
	# establish continuous collision equivalence, but catches broad mismatches.
	await physics_frame
	await physics_frame
	var world2d: Node2D = world as Node2D
	var space: PhysicsDirectSpaceState2D = world2d.get_world_2d().direct_space_state
	var probe := CircleShape2D.new()
	probe.radius = 2.0
	var query := PhysicsShapeQueryParameters2D.new()
	query.shape = probe
	query.collision_mask = 1
	var occupied := PackedStringArray()
	for y: int in range(-5 * 512 + 16, -2 * 512, 32):
		for x: int in range(-2 * 512 + 16, -1 * 512, 32):
			query.transform = Transform2D(0.0, Vector2(x,y))
			if not space.intersect_shape(query, 1).is_empty():
				occupied.append("%d,%d" % [x,y])
	result["physics_grid"] = {"hash": "|".join(occupied).sha256_text(), "occupied": occupied.size()}
	var tree_samples := PackedStringArray()
	var tree_count: int = 0
	for y: int in range(-5,-2):
		var index: int = coords.find(Vector2i(-2,y))
		if index < 0:
			continue
		var bucket: Node = buckets[index]
		for child: Node in bucket.get_children():
			if child is SingingReedwoodTree:
				var tree: SingingReedwoodTree = child as SingingReedwoodTree
				tree_count += 1
				query.transform = Transform2D(0.0, tree.global_position + Vector2(0,-2))
				if not space.intersect_shape(query, 1).is_empty():
					tree_samples.append(str(tree.global_position))
	check(tree_count > 0 and tree_samples.size() == tree_count, "tree collider query fixture failed")
	result["tree_collisions"] = {"hash": "|".join(tree_samples).sha256_text(), "count": tree_samples.size()}
	world.queue_free()
	await process_frame
	return result

func _run() -> void:
	var baseline: Dictionary = await _capture(false)
	var staged: Dictionary = await _capture(true)
	check(baseline == staged and baseline.size() == 5, "legacy prop trees/physics grid differ: baseline=%s staged=%s" % [str(baseline), str(staged)])
	print("[V161 STAGE EQUIV] baseline=%s staged=%s failures=%d" % [str(baseline), str(staged), failures])
	quit(0 if failures == 0 else 1)
