class_name GreatForestChunkStreamer
extends Node2D
## V16.1 development foundation. This node is NOT mounted in the production world.
## Streams only the baked ground plates; props, colliders and gateway integration
## are deliberately not implemented here. No narrative data is registered.

const CHUNK_SIZE: int = 512
const RADIUS: int = 1
const MANIFEST_PATH: String = "res://assets/world/great_living_forest/data/v161_living_spine_manifest.json"
const CHUNK_DIR: String = "res://assets/world/great_living_forest/chunks"

var _available: Dictionary = {}
var _active: Dictionary = {}
var _center: Vector2i = Vector2i(2147483647, 2147483647)
var _loads: int = 0
var _unloads: int = 0
var _ready_for_streaming: bool = false


func _ready() -> void:
	_ready_for_streaming = _read_manifest()


func _read_manifest() -> bool:
	if not FileAccess.file_exists(MANIFEST_PATH):
		push_error("Great Forest manifest is missing: " + MANIFEST_PATH)
		return false
	var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(MANIFEST_PATH))
	if not (raw is Dictionary):
		push_error("Great Forest manifest is invalid")
		return false
	var manifest: Dictionary = raw
	if int(manifest.get("chunkPx", 0)) != CHUNK_SIZE or not (manifest.get("activeChunks") is Array):
		push_error("Great Forest manifest has an invalid chunk layout")
		return false
	_available.clear()
	for entry: Variant in manifest["activeChunks"]:
		if not (entry is Dictionary):
			push_error("Great Forest manifest contains an invalid chunk")
			return false
		var chunk: Dictionary = entry
		if not chunk.has("cx") or not chunk.has("cy"):
			push_error("Great Forest chunk coordinates are missing")
			return false
		var coord := Vector2i(int(chunk["cx"]), int(chunk["cy"]))
		if _available.has(coord):
			push_error("Great Forest manifest contains duplicate coordinates: %s" % str(coord))
			return false
		_available[coord] = true
	return true


static func world_to_chunk(world_pos: Vector2) -> Vector2i:
	return Vector2i(floori(world_pos.x / CHUNK_SIZE), floori(world_pos.y / CHUNK_SIZE))


func update_around_world_pos(world_pos: Vector2) -> void:
	if not _ready_for_streaming:
		return
	var center: Vector2i = world_to_chunk(world_pos)
	if center == _center:
		return
	_center = center
	var wanted: Dictionary = {}
	for dy: int in range(-RADIUS, RADIUS + 1):
		for dx: int in range(-RADIUS, RADIUS + 1):
			var coord := center + Vector2i(dx, dy)
			if _available.has(coord):
				wanted[coord] = true
	for coord: Variant in _active.keys():
		if not wanted.has(coord):
			var old_plate: Node = _active[coord]
			remove_child(old_plate)
			old_plate.queue_free()
			_active.erase(coord)
			_unloads += 1
	for coord: Variant in wanted.keys():
		if not _active.has(coord):
			_load_ground(coord)


func _load_ground(coord: Vector2i) -> void:
	var resource_path: String = "%s/chunk_%d_%d.png" % [CHUNK_DIR, coord.x, coord.y]
	var texture: Texture2D = load(resource_path) as Texture2D
	if texture == null:
		push_error("Great Forest chunk texture could not load: " + resource_path)
		# Permit a future call at the same position to retry failed resources.
		_center = Vector2i(2147483647, 2147483647)
		return
	var plate := Sprite2D.new()
	plate.name = "Ground_%d_%d" % [coord.x, coord.y]
	plate.centered = false
	plate.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	plate.texture = texture
	plate.position = Vector2(coord.x * CHUNK_SIZE, coord.y * CHUNK_SIZE)
	add_child(plate)
	_active[coord] = plate
	_loads += 1


func get_streaming_telemetry() -> Dictionary:
	return {"center": _center, "active": _active.size(), "loads": _loads, "unloads": _unloads, "initialized": _ready_for_streaming}
