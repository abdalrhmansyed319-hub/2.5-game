extends SceneTree
## Shared chunk validator regression and production streamer validation.
const VALIDATOR: GDScript = preload("res://world/great_living_forest/chunk_validation.gd")
const DIR: String = "res://assets/world/great_living_forest/chunks/"
var failures: int = 0

func _initialize() -> void:
	call_deferred("_run")

func check(value: bool, label: String) -> void:
	if not value:
		failures += 1
		push_error("[V161 CHUNK SCHEMA] " + label)

func _run() -> void:
	var world: Node = (load("res://world/rimlands_prototype.tscn") as PackedScene).instantiate()
	root.add_child(world)
	world.set_physics_process(false)
	var streamer: Node = world.get_node("WorldChunkStreamer")
	streamer.set_process(false)
	var checked: int = 0
	for y: int in range(-5, 1):
		for x: int in range(-1, 4):
			var coord := Vector2i(x,y)
			if not bool(streamer.call("_is_glf_chunk", coord)):
				continue
			var file: String = DIR + "chunk_%d_%d.json" % [x,y]
			var data: Variant = JSON.parse_string(FileAccess.get_file_as_string(file))
			check(VALIDATOR.validate(data, coord), "production schema rejected " + file)
			check(bool(streamer.call("_validate_glf_chunk", coord)), "production resource validation rejected " + file)
			checked += 1
	check(checked == 29, "unexpected authored chunk count")
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "chunk_-1_-5.json"))
	var coord := Vector2i(-1,-5)
	var altered: Dictionary = data.duplicate(true)
	altered["worldOrigin"][0] += 1
	check(not VALIDATOR.validate(altered, coord), "wrong origin accepted")
	altered = data.duplicate(true)
	altered["chunkPx"] = 0
	check(not VALIDATOR.validate(altered, coord), "wrong chunk size accepted")
	altered = data.duplicate(true)
	altered["floorTexture"] = DIR + "chunk_0_-5.png"
	check(not VALIDATOR.validate(altered, coord), "wrong floor accepted")
	altered = data.duplicate(true)
	altered["props"].append(altered["props"][0].duplicate(true))
	check(not VALIDATOR.validate(altered, coord), "duplicate prop accepted")
	altered = data.duplicate(true)
	altered["props"][0]["sprite"] = "../other.png"
	check(not VALIDATOR.validate(altered, coord), "sprite traversal accepted")
	altered = data.duplicate(true)
	altered["props"][0]["x"] = NAN
	check(not VALIDATOR.validate(altered, coord), "nonfinite prop accepted")
	altered = data.duplicate(true)
	altered["props"][0]["collider"] = {"ox":0,"oy":0,"rx":-1,"ry":10}
	check(not VALIDATOR.validate(altered, coord), "negative collider accepted")
	altered = data.duplicate(true)
	altered["props"][0]["animFrames"] = 0
	check(not VALIDATOR.validate(altered, coord), "invalid frame count accepted")
	altered = data.duplicate(true)
	altered["tufts"][0]["species"] = 8
	check(not VALIDATOR.validate(altered, coord), "invalid tuft species accepted")
	altered = data.duplicate(true)
	altered["tufts"][0]["x"] = 99999
	check(not VALIDATOR.validate(altered, coord), "tuft outside owner chunk accepted")
	var cache: Dictionary = streamer.get("_glf_data_cache")
	cache[coord] = altered
	check(not bool(streamer.call("_validate_glf_chunk", coord)), "streamer accepted malformed chunk")
	cache.erase(coord)
	print("[V161 CHUNK SCHEMA] production_chunks=%d failures=%d" % [checked, failures])
	world.queue_free()
	await process_frame
	quit(0 if failures == 0 else 1)
