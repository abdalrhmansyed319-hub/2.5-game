class_name SandShowcasePreview
extends Node2D
## V12.0 Artisanal Pixel-Art Sand Collection Interactive Preview Scene.
## Displays all 10 handcrafted 32x32 sand categories (8 seamless variants each)
## both as an atlas strip gallery and as live 5x5 multi-variant seamless tiling beds.

const MASTER_ATLAS_PATH: String = "res://assets/world/broken_shore/sand_artisanal/v120_artisanal_sand_master_atlas_256x320.png"
const CATALOG_PATH: String = "res://assets/world/broken_shore/sand_artisanal/v120_artisanal_sand_catalog.json"
const TILE_PX: int = 32
const VARIANTS_PER_CAT: int = 8
const TILING_GRID: int = 5
const CAMERA_SPEED: float = 280.0

var _camera: Camera2D = null
var _atlas_tex: Texture2D = null
var _category_count: int = 10
var _tiling_sprite_count: int = 0


func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_camera = Camera2D.new()
	_camera.name = "PreviewCamera"
	_camera.position = Vector2(360.0, 220.0)
	_camera.zoom = Vector2(1.5, 1.5)
	_camera.enabled = true
	add_child(_camera)

	_atlas_tex = AssetPaths.load_texture_path(MASTER_ATLAS_PATH)
	if _atlas_tex == null:
		push_warning("SandShowcasePreview: Missing artisanal sand master atlas at %s" % MASTER_ATLAS_PATH)
		return

	_build_showcase_layout()


func _process(delta: float) -> void:
	if _camera == null:
		return
	var pan: Vector2 = Vector2.ZERO
	if Input.is_action_pressed("move_right"):
		pan.x += 1.0
	elif Input.is_action_pressed("move_left"):
		pan.x -= 1.0
	if Input.is_action_pressed("move_down"):
		pan.y += 1.0
	elif Input.is_action_pressed("move_up"):
		pan.y -= 1.0
	if pan != Vector2.ZERO:
		_camera.position += pan.normalized() * CAMERA_SPEED * delta


func _unhandled_input(event: InputEvent) -> void:
	if _camera == null:
		return
	if event is InputEventKey:
		var key_ev: InputEventKey = event
		if key_ev.pressed and not key_ev.echo:
			match key_ev.keycode:
				KEY_1:
					_camera.zoom = Vector2(1.0, 1.0)
				KEY_2:
					_camera.zoom = Vector2(1.5, 1.5)
				KEY_3:
					_camera.zoom = Vector2(2.0, 2.0)


func get_showcase_summary() -> Dictionary:
	return {
		"atlas_loaded": _atlas_tex != null,
		"category_count": _category_count,
		"tiling_sprites": _tiling_sprite_count,
	}


func _build_showcase_layout() -> void:
	var labels: PackedStringArray = _load_category_labels()
	_category_count = labels.size()

	# Left column: 10-category contact gallery (all 8 seamless variants per row)
	var gallery_root: Node2D = Node2D.new()
	gallery_root.name = "StripGallery"
	gallery_root.position = Vector2(16.0, 24.0)
	add_child(gallery_root)

	for row_idx: int in range(_category_count):
		var strip_sprite: Sprite2D = Sprite2D.new()
		strip_sprite.name = "Strip_%02d" % (row_idx + 1)
		strip_sprite.texture = _atlas_tex
		strip_sprite.centered = false
		strip_sprite.region_enabled = true
		strip_sprite.region_rect = Rect2(
			0.0,
			float(row_idx * TILE_PX),
			float(VARIANTS_PER_CAT * TILE_PX),
			float(TILE_PX)
		)
		strip_sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		strip_sprite.position = Vector2(0.0, float(row_idx * (TILE_PX + 10)))
		gallery_root.add_child(strip_sprite)

	# Right grid: 3x3 live 5x5 seamless multi-variant tiling beds (Categories 1..9)
	var tiling_root: Node2D = Node2D.new()
	tiling_root.name = "SeamlessTilingBeds"
	tiling_root.position = Vector2(304.0, 24.0)
	add_child(tiling_root)

	var bed_px: int = TILING_GRID * TILE_PX
	var bed_gap: int = 12
	var tile_count: int = 0
	for cat_idx: int in range(mini(9, _category_count)):
		var grid_col: int = cat_idx % 3
		var grid_row: int = int(floor(float(cat_idx) / 3.0))
		var bed_origin: Vector2 = Vector2(
			float(grid_col * (bed_px + bed_gap)),
			float(grid_row * (bed_px + bed_gap))
		)
		for ty: int in range(TILING_GRID):
			for tx: int in range(TILING_GRID):
				var variant: int = _pick_variant(cat_idx, tx, ty)
				var cell: Sprite2D = Sprite2D.new()
				cell.texture = _atlas_tex
				cell.centered = false
				cell.region_enabled = true
				cell.region_rect = Rect2(
					float(variant * TILE_PX),
					float(cat_idx * TILE_PX),
					float(TILE_PX),
					float(TILE_PX)
				)
				cell.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
				cell.position = bed_origin + Vector2(float(tx * TILE_PX), float(ty * TILE_PX))
				tiling_root.add_child(cell)
				tile_count += 1
	_tiling_sprite_count = tile_count


func _pick_variant(cat_idx: int, tx: int, ty: int) -> int:
	# Category 5 (index 4): split cool sky-wet [0..3] on left, warm capillary-damp [4..7] on right
	if cat_idx == 4:
		var base_offset: int = 0 if tx < 3 else 4
		return base_offset + posmod(tx * 3 + ty * 5, 4)
	return posmod(tx * 3 + ty * 5 + cat_idx * 2, VARIANTS_PER_CAT)


func _load_category_labels() -> PackedStringArray:
	var fallback: PackedStringArray = PackedStringArray([
		"Fine Natural Sand",
		"Coarse Grain-Rich Sand",
		"Warm Golden Sand",
		"Darker Ochre & Amber Sand",
		"Wet Coastal Sand",
		"Wind-Shaped Sand Ripples",
		"Natural Sand Accumulations",
		"Sand with Small Stones & Pebbles",
		"Eroded & Water-Washed Sand",
		"Organic Sand Transitions",
	])
	if not FileAccess.file_exists(CATALOG_PATH):
		return fallback
	var file: FileAccess = FileAccess.open(CATALOG_PATH, FileAccess.READ)
	if file == null:
		return fallback
	var parsed: Variant = JSON.parse_string(file.get_as_text())
	file.close()
	if not (parsed is Dictionary):
		return fallback
	var dict: Dictionary = parsed
	var cats_raw: Variant = dict.get("categories", [])
	if not (cats_raw is Array):
		return fallback
	var cats: Array = cats_raw
	var result: PackedStringArray = PackedStringArray()
	for entry: Variant in cats:
		if entry is Dictionary:
			var entry_dict: Dictionary = entry
			result.append(str(entry_dict.get("name", "Sand Category")))
	return result if not result.is_empty() else fallback
