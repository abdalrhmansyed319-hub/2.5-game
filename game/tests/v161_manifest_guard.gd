extends SceneTree
## Manifest validation and actual production boundary installation.
## To test failure injection, mutate files only in a disposable project copy and
## pass -- --v161-expect-expansion-off. Never alter approved source assets.
var failures: int = 0

func _initialize() -> void:
	call_deferred("_run")

func check(condition: bool, message: String) -> void:
	if not condition:
		failures += 1
		push_error("[V161 MANIFEST] " + message)

func _run() -> void:
	var path := "res://assets/world/great_living_forest/data/v1611_northern_expansion.json"
	var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	var expect_off: bool = "--v161-expect-expansion-off" in OS.get_cmdline_user_args()
	var model: Node = load("res://world/rimlands_prototype.gd").new()
	if not expect_off:
		check(raw is Dictionary, "fixture manifest did not parse")
		if raw is Dictionary:
			var data: Dictionary = raw
			check(bool(model.call("_valid_northern_expansion_manifest", data)), "real manifest rejected")
			var altered: Dictionary = data.duplicate(true)
			altered["chunkCoordinates"][0] = altered["chunkCoordinates"][1].duplicate()
			check(not bool(model.call("_valid_northern_expansion_manifest", altered)), "duplicate chunk accepted")
			altered = data.duplicate(true)
			altered["chunkCoordinates"][0] = [0.5, -5]
			check(not bool(model.call("_valid_northern_expansion_manifest", altered)), "fractional coordinate accepted")
			altered = data.duplicate(true)
			altered["chunkCoordinates"][0] = [4, -5]
			check(not bool(model.call("_valid_northern_expansion_manifest", altered)), "unexpected coordinate accepted")
			altered = data.duplicate(true)
			altered["removePreviousBoundaryIds"] = ["north_rim_west", "north_rim_west"]
			check(not bool(model.call("_valid_northern_expansion_manifest", altered)), "duplicate removed boundary accepted")
			altered = data.duplicate(true)
			altered["colliders"].pop_back()
			check(not bool(model.call("_valid_northern_expansion_manifest", altered)), "missing collider accepted")
			altered = data.duplicate(true)
			altered["colliders"][0]["w"] = 0
			check(not bool(model.call("_valid_northern_expansion_manifest", altered)), "zero-width collider accepted")
			altered = data.duplicate(true)
			altered["colliders"][0]["x"] = "invalid"
			check(not bool(model.call("_valid_northern_expansion_manifest", altered)), "nonnumeric collider accepted")
			altered = data.duplicate(true)
			altered["colliders"][0]["x"] += 1
			check(not bool(model.call("_valid_northern_expansion_manifest", altered)), "changed collider position accepted")
			altered = data.duplicate(true)
			altered["colliders"][0]["kind"] = "cliff"
			check(not bool(model.call("_valid_northern_expansion_manifest", altered)), "changed collider kind accepted")
			altered = data.duplicate(true)
			altered["colliders"][0]["id"] = altered["colliders"][1]["id"]
			check(not bool(model.call("_valid_northern_expansion_manifest", altered)), "duplicate collider accepted")
			var base: Variant = JSON.parse_string(FileAccess.get_file_as_string("res://assets/world/great_living_forest/data/v161_living_spine_manifest.json"))
			check(base is Dictionary and bool(model.call("_valid_base_boundaries", base.get("colliders"))), "base collider records rejected")
			if base is Dictionary:
				var broken_base: Array = base["colliders"].duplicate(true)
				broken_base[0]["w"] = 1
				check(not bool(model.call("_valid_base_boundaries", broken_base)), "altered base collider accepted")
	model.free()
	var packed := load("res://world/rimlands_prototype.tscn") as PackedScene
	if packed == null:
		push_error("[V161 MANIFEST] Missing production world")
		quit(1)
		return
	var world := packed.instantiate()
	root.add_child(world)
	world.set_physics_process(false)
	check(bool(world.get("_v1611_expansion_available")) != expect_off, "wrong expansion availability")
	var boundaries: Node = world.get_node_or_null("GreatForestBoundaries")
	check(boundaries != null, "missing boundary body")
	if boundaries != null:
		var expected_count: int = 8 if expect_off else 15
		check(boundaries.get_child_count() == expected_count, "wrong number of installed boundary shapes")
		var old_west: bool = false
		var old_east: bool = false
		var found: Dictionary = {}
		for child: Node in boundaries.get_children():
			if child is CollisionShape2D:
				var collision: CollisionShape2D = child as CollisionShape2D
				if collision.shape is RectangleShape2D:
					var box: RectangleShape2D = collision.shape as RectangleShape2D
					var rect := Rect2(collision.position - box.size * 0.5, box.size)
					var key: String = "%d,%d,%d,%d" % [int(rect.position.x), int(rect.position.y), int(rect.size.x), int(rect.size.y)]
					check(not found.has(key), "duplicate installed geometry")
					found[key] = true
					old_west = old_west or (box.size == Vector2(1024,160) and collision.position == Vector2(0,-1456))
					old_east = old_east or (box.size == Vector2(1536,120) and collision.position == Vector2(1280,-1476))
		check(old_west == expect_off and old_east == expect_off, "original northern rim installed incorrectly")
		var required: Array[String] = ["-18,-1245,236,175", "-67,-1028,96,282", "-230,-616,96,204", "-512,-1376,86,1376", "1806,-1416,242,1416", "-512,-44,840,120"]
		if expect_off:
			required.append_array(["-512,-1536,1024,160", "512,-1536,1536,120"])
		else:
			required.append_array(["-512,-2560,2560,100", "-512,-2460,86,1084", "1806,-2460,242,1044", "145,-1800,55,210", "105,-1590,55,54", "128,-1995,50,100", "75,-2090,55,95", "-20,-2230,100,140", "0,-2460,54,230"])
		for key: String in required:
			check(found.has(key), "missing installed boundary " + key)
	print("[V161 MANIFEST] expected_off=%s failures=%d" % [str(expect_off), failures])
	world.queue_free()
	await process_frame
	quit(0 if failures == 0 else 1)
