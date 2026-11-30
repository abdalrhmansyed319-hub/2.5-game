extends RefCounted
## Shared structural validation for authored Great Forest chunk data.
## Does not claim that authored positions, art or collisions look correct.

const CHUNK_PX: int = 512
const ROOT: String = "res://assets/world/great_living_forest/chunks/"

static func finite_number(value: Variant) -> bool:
	return (value is int or value is float) and is_finite(float(value))

static func whole_number(value: Variant) -> bool:
	return finite_number(value) and float(value) == floor(float(value))

static func validate(data: Variant, coord: Vector2i) -> bool:
	if not (data is Dictionary):
		return false
	if not whole_number(data.get("cx")) or not whole_number(data.get("cy")) or float(data["cx"]) != float(coord.x) or float(data["cy"]) != float(coord.y):
		return false
	if not whole_number(data.get("chunkPx")) or float(data["chunkPx"]) != float(CHUNK_PX):
		return false
	var origin: Variant = data.get("worldOrigin")
	if not (origin is Array) or origin.size() != 2 or not whole_number(origin[0]) or not whole_number(origin[1]) or float(origin[0]) != float(coord.x * CHUNK_PX) or float(origin[1]) != float(coord.y * CHUNK_PX):
		return false
	var expected_floor: String = ROOT + "chunk_%d_%d.png" % [coord.x, coord.y]
	if data.get("floorTexture") != expected_floor or not (data.get("props") is Array) or not (data.get("tufts") is Array):
		return false
	var ids: Dictionary = {}
	for value: Variant in data["props"]:
		if not (value is Dictionary):
			return false
		var prop: Dictionary = value
		var id: Variant = prop.get("id")
		var sprite: Variant = prop.get("sprite")
		if not (id is String) or id.is_empty() or ids.has(id) or not (sprite is String) or sprite.is_empty() or not sprite.ends_with(".png") or sprite.contains("/") or sprite.contains("\\") or sprite.contains(".."):
			return false
		ids[id] = true
		if not (prop.get("source") in ["v161", "v80"]) or not (prop.get("layer") in ["ysort", "canopy", "water_anim", "ground_overlay"]):
			return false
		if not finite_number(prop.get("x")) or not finite_number(prop.get("y")):
			return false
		if prop.has("scale") and (not finite_number(prop["scale"]) or float(prop["scale"]) <= 0.0):
			return false
		if prop.has("flipH") and not (prop["flipH"] is bool):
			return false
		if prop.has("animFrames") and (not whole_number(prop["animFrames"]) or float(prop["animFrames"]) < 1.0 or float(prop["animFrames"]) > 4096.0):
			return false
		if prop.has("animFps") and (not finite_number(prop["animFps"]) or float(prop["animFps"]) <= 0.0):
			return false
		if prop.has("collider"):
			var collider: Variant = prop["collider"]
			if not (collider is Dictionary) or prop.get("layer") != "ysort":
				return false
			for key: String in ["ox", "oy", "rx", "ry"]:
				if not finite_number(collider.get(key)):
					return false
			if float(collider["rx"]) <= 0.0 or float(collider["ry"]) <= 0.0:
				return false
	for value: Variant in data["tufts"]:
		if not (value is Dictionary) or not finite_number(value.get("x")) or not finite_number(value.get("y")) or not whole_number(value.get("species")):
			return false
		if float(value["species"]) < 0.0 or float(value["species"]) > 7.0:
			return false
		if float(value["x"]) < coord.x * CHUNK_PX or float(value["x"]) >= (coord.x + 1) * CHUNK_PX or float(value["y"]) < coord.y * CHUNK_PX or float(value["y"]) >= (coord.y + 1) * CHUNK_PX:
			return false
	return true
