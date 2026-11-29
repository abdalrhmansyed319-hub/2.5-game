class_name MagicalLightingShowcase
extends Node2D
## VERDANT SIGNAL V13.0 — Dedicated Playable Magical World Lighting Showcase.
##
## Built strictly from approved production assets (Living Forest + V12.0 Broken Shore
## artisanal sand + unmodified 88x88 Mara Lin with V13.0 Last-Pressed 4-direction movement):
##   - [1]-[4] Switch between the 4 curated lighting demonstrations
##   - [WASD / Arrows] Walk Mara freely across Cathedral Grove, Sunlit Glade, Shaded Path & Coast
##   - [C] Toggle Camera Mode (Composed Showcase Framing vs. Free Follow Mara)
##   - [L] Cycle Quality Tier (Low / Medium / High — Intel HD Graphics 3000 aware)
##   - [B] Toggle Lighting ON / OFF (instant Before vs. After comparison)
##   - [H] Hide / Show HUD overlay for clean visual inspection
##   - [F9] Save native 640x360 screenshot; pass --capture-v130-showcase for full automated capture.

const DATA_PATH: String = "res://assets/world/lighting/v130_lighting_showcase_data.json"
const TEX_FLOOR: Texture2D = preload("res://assets/world/lighting/v130_showcase_floor_1152x720.png")
const TEX_LIGHTMAP: Texture2D = preload("res://assets/world/lighting/v130_showcase_lightmap_288x180.png")
const TEX_FOREST_TUFTS: Texture2D = preload("res://assets/world/living_forest/sprites/living_grass_tufts_24x24_6x8.png")
const TEX_COASTAL_TUFTS: Texture2D = preload("res://assets/world/broken_shore/animated/coastal_grass_tufts_24x24_6x8.png")
const SHADER_FOLIAGE_SWAY: Shader = preload("res://shaders/foliage_sway.gdshader")
const PLAYER_SCENE: PackedScene = preload("res://characters/player/player.tscn")

const WORLD_W: float = 1152.0
const WORLD_H: float = 720.0
const HUD_UPDATE_INTERVAL: float = 0.18

var _presets: Array[Dictionary] = []
var _current_preset_idx: int = 0
var _follow_player_camera: bool = false
var _hud_visible: bool = true
var _hud_timer: float = 0.0
var _frame_time_ms: float = 16.67
var _min_fps: float = 999.0
var _max_frame_ms: float = 0.0
var _adapter_name: String = "unknown"
var _time_sec: float = 0.0

var _tuft_sprites: Array[Sprite2D] = []
var _tuft_phases: PackedFloat32Array = PackedFloat32Array()

var _ground_shadow_layer: Node2D = null
var _ground_pool_layer: Node2D = null
var _ysort_layer: Node2D = null
var _canopy_layer: Node2D = null
var _lighting: MagicalWorldLighting = null
var _player: PlayerController = null
var _showcase_cam: Camera2D = null
var _hud_canvas: CanvasLayer = null
var _hud_panel: PanelContainer = null
var _hud_title: Label = null
var _hud_meta: Label = null
var _hud_controls: Label = null


func _ready() -> void:
	_adapter_name = RenderingServer.get_video_adapter_name()
	if _adapter_name.is_empty():
		_adapter_name = "Headless / Unknown"

	var manifest: Dictionary = _load_manifest()
	_build_scene_hierarchy(manifest)
	_build_hud()

	if not _presets.is_empty():
		apply_showcase_view(0, true)

	if "--capture-v130-showcase" in OS.get_cmdline_user_args():
		call_deferred("_run_automated_showcase_capture")


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey:
		var kev: InputEventKey = event as InputEventKey
		if not kev.pressed or kev.echo:
			return
		match kev.keycode:
			KEY_1:
				apply_showcase_view(0, true)
			KEY_2:
				apply_showcase_view(1, true)
			KEY_3:
				apply_showcase_view(2, true)
			KEY_4:
				apply_showcase_view(3, true)
			KEY_L:
				if _lighting != null:
					_lighting.cycle_quality_preset()
					_refresh_hud_text()
			KEY_B:
				if _lighting != null:
					_lighting.set_lighting_enabled(not _lighting.is_lighting_enabled())
					_sync_player_tint()
					_refresh_hud_text()
			KEY_C:
				_follow_player_camera = not _follow_player_camera
				_sync_camera_mode()
				_refresh_hud_text()
			KEY_H:
				_hud_visible = not _hud_visible
				if _hud_panel != null:
					_hud_panel.visible = _hud_visible
			KEY_F9:
				_save_viewport_png("user://v130_godot_manual_640x360.png")


func _physics_process(delta: float) -> void:
	_time_sec += delta
	_frame_time_ms = lerpf(_frame_time_ms, delta * 1000.0, 0.12)
	var cur_fps: float = Engine.get_frames_per_second()
	if cur_fps > 0.0 and cur_fps < _min_fps:
		_min_fps = cur_fps
	var cur_ms: float = delta * 1000.0
	if cur_ms > _max_frame_ms:
		_max_frame_ms = cur_ms

	if _player != null:
		_player.position = Vector2(
			clampf(_player.position.x, 72.0, WORLD_W - 72.0),
			clampf(_player.position.y, 120.0, 628.0)
		)
		# Automatically follow Mara if the player starts walking away from the fixed viewpoint
		if not _follow_player_camera and _player.velocity.length_squared() > 25.0:
			_follow_player_camera = true
			_sync_camera_mode()

	if _lighting != null:
		_lighting.step_lighting(delta)
	_sync_player_tint()
	_animate_tufts()

	_hud_timer += delta
	if _hud_timer >= HUD_UPDATE_INTERVAL:
		_hud_timer = 0.0
		_refresh_hud_text()


func apply_showcase_view(preset_idx: int, reposition_player: bool = true) -> void:
	if _presets.is_empty():
		return
	_current_preset_idx = posmod(preset_idx, _presets.size())
	var preset: Dictionary = _presets[_current_preset_idx]

	if _lighting != null:
		_lighting.apply_atmosphere_preset(preset)

	if reposition_player and _player != null:
		var mpos: Vector2 = _arr_to_vec2(preset.get("maraPos"), Vector2(560.0, 384.0))
		_player.reset_movement_input_state()
		_player.position = mpos
		_player.set_facing_row(int(preset.get("maraFacingRow", PlayerController.DIR_RIGHT)))
		_player.reset_physics_interpolation()

	_follow_player_camera = false
	if _showcase_cam != null:
		var cpos: Vector2 = _arr_to_vec2(preset.get("cameraCenter"), Vector2(576.0, 360.0))
		_showcase_cam.position = cpos
		_showcase_cam.reset_smoothing()
	_sync_camera_mode()
	_sync_player_tint()
	_refresh_hud_text()


func get_lighting_system() -> MagicalWorldLighting:
	return _lighting


func get_player() -> PlayerController:
	return _player


func get_preset_count() -> int:
	return _presets.size()


func _load_manifest() -> Dictionary:
	if not FileAccess.file_exists(DATA_PATH):
		push_error("V13.0 Showcase data missing: %s" % DATA_PATH)
		return {}
	var txt: String = FileAccess.get_file_as_string(DATA_PATH)
	var parsed: Variant = JSON.parse_string(txt)
	if parsed is Dictionary:
		var out: Dictionary = parsed
		return out
	push_error("V13.0 Showcase JSON invalid: %s" % DATA_PATH)
	return {}


func _build_scene_hierarchy(manifest: Dictionary) -> void:
	# 1. Floor sprite (composed from approved V8.0 Living Forest + V12.0 Broken Shore artisanal sand)
	var floor_sp: Sprite2D = Sprite2D.new()
	floor_sp.name = "ShowcaseTerrainFloor"
	floor_sp.centered = false
	floor_sp.texture = TEX_FLOOR
	floor_sp.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	floor_sp.z_index = -10
	add_child(floor_sp)

	_ground_shadow_layer = Node2D.new()
	_ground_shadow_layer.name = "GroundShadowLayer"
	_ground_shadow_layer.z_index = -5
	add_child(_ground_shadow_layer)

	_ground_pool_layer = Node2D.new()
	_ground_pool_layer.name = "GroundBouncePoolLayer"
	_ground_pool_layer.z_index = -3
	add_child(_ground_pool_layer)

	_ysort_layer = Node2D.new()
	_ysort_layer.name = "YSortWorld"
	_ysort_layer.y_sort_enabled = true
	add_child(_ysort_layer)

	_canopy_layer = Node2D.new()
	_canopy_layer.name = "OverheadCanopyLayer"
	_canopy_layer.z_index = 22
	add_child(_canopy_layer)

	# 2. Extract presets
	_presets.clear()
	var raw_presets: Variant = manifest.get("presets", [])
	if raw_presets is Array:
		var parr: Array = raw_presets
		for item: Variant in parr:
			if item is Dictionary:
				var pd: Dictionary = item
				_presets.append(pd)

	# 3. Populate grass tufts
	var raw_tufts: Variant = manifest.get("tufts", [])
	if raw_tufts is Array:
		var tarr: Array = raw_tufts
		_tuft_sprites.clear()
		_tuft_phases.clear()
		var idx: int = 0
		for raw_t: Variant in tarr:
			if not (raw_t is Dictionary):
				continue
			var td: Dictionary = raw_t
			var sp: Sprite2D = Sprite2D.new()
			sp.texture = TEX_COASTAL_TUFTS if str(td.get("biome", "forest")) == "coastal" else TEX_FOREST_TUFTS
			sp.hframes = 6
			sp.vframes = 8
			sp.frame_coords = Vector2i(int(td.get("col", 0)), int(td.get("row", 0)))
			sp.offset = Vector2(0.0, -8.0)
			sp.position = Vector2(roundf(float(td.get("x", 0.0))), roundf(float(td.get("y", 0.0))))
			sp.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
			_ysort_layer.add_child(sp)
			_tuft_sprites.append(sp)
			_tuft_phases.append(float(idx) * 0.43)
			idx += 1

	# 4. Populate production props & overhead canopies
	var props_arr: Array = []
	var raw_props: Variant = manifest.get("props", [])
	if raw_props is Array:
		props_arr = raw_props
	var tex_cache: Dictionary = {}
	var prop_idx: int = 0
	for raw_p: Variant in props_arr:
		if not (raw_p is Dictionary):
			continue
		var p: Dictionary = raw_p
		var rel_path: String = str(p.get("assetPath", ""))
		var full_res: String = "res://" + rel_path
		var tex: Texture2D = null
		if tex_cache.has(full_res):
			var cached: Variant = tex_cache[full_res]
			if cached is Texture2D:
				tex = cached
		else:
			var loaded: Resource = ResourceLoader.load(full_res)
			if loaded is Texture2D:
				tex = loaded
				tex_cache[full_res] = tex
		if tex == null:
			continue

		var px: float = float(p.get("x", 0.0))
		var py: float = float(p.get("y", 0.0))
		var off_y: float = float(p.get("offsetY", 0.0))
		var sway_kind: int = int(p.get("swayKind", 0))
		var layer_name: String = str(p.get("layer", "ysort"))

		var sp: Sprite2D = Sprite2D.new()
		sp.name = str(p.get("id", "prop_%d" % prop_idx))
		sp.texture = tex
		sp.offset = Vector2(0.0, off_y)
		if sway_kind > 0:
			var smat: ShaderMaterial = ShaderMaterial.new()
			smat.shader = SHADER_FOLIAGE_SWAY
			smat.set_shader_parameter("sway_kind", sway_kind)
			smat.set_shader_parameter("sway_amp", 1.1 if sway_kind == 1 else 1.4)
			smat.set_shader_parameter("sway_speed", 0.85)
			smat.set_shader_parameter("sway_phase", float(prop_idx) * 0.71)
			smat.set_shader_parameter("world_x", px)
			smat.set_shader_parameter("gust_factor", 0.0)
			sp.material = smat

		var col_rx: float = float(p.get("colRx", 0.0))
		var col_ry: float = float(p.get("colRy", 0.0))
		if layer_name == "canopy":
			sp.position = Vector2(px, py)
			_canopy_layer.add_child(sp)
		elif col_rx > 0.0 and col_ry > 0.0:
			var body: StaticBody2D = StaticBody2D.new()
			body.name = str(p.get("id", "solid_%d" % prop_idx))
			body.position = Vector2(px, py)
			body.collision_layer = 1
			body.collision_mask = 0
			body.add_child(sp)
			var col_node: CollisionPolygon2D = CollisionPolygon2D.new()
			var col_off_y: float = float(p.get("colOffY", 0.0))
			col_node.polygon = _make_octagon(col_rx, col_ry, col_off_y)
			body.add_child(col_node)
			_ysort_layer.add_child(body)
		else:
			sp.position = Vector2(px, py)
			_ysort_layer.add_child(sp)
		prop_idx += 1

	# 5. Spawn playable Mara Lin (V13.0 Last-Pressed 4-Direction Movement)
	var player_node: Node = PLAYER_SCENE.instantiate()
	if player_node is PlayerController:
		_player = player_node
		_ysort_layer.add_child(_player)
		var pcam: Camera2D = _player.get_camera()
		if pcam != null:
			pcam.limit_left = 0
			pcam.limit_top = 0
			pcam.limit_right = int(WORLD_W)
			pcam.limit_bottom = int(WORLD_H)
			pcam.position_smoothing_enabled = true
			pcam.position_smoothing_speed = 7.0

	# 6. Dedicated Showcase Framing Camera (snaps cleanly to exact 640x360 compositions)
	_showcase_cam = Camera2D.new()
	_showcase_cam.name = "ShowcaseFramingCamera"
	_showcase_cam.limit_left = 0
	_showcase_cam.limit_top = 0
	_showcase_cam.limit_right = int(WORLD_W)
	_showcase_cam.limit_bottom = int(WORLD_H)
	_showcase_cam.position_smoothing_enabled = false
	add_child(_showcase_cam)

	# 7. Mount V13.0 Hardware-Aware Magical World Lighting System
	var shafts_arr: Array = []
	var raw_shafts: Variant = manifest.get("sunShafts", [])
	if raw_shafts is Array:
		shafts_arr = raw_shafts

	_lighting = MagicalWorldLighting.new()
	_lighting.name = "MagicalWorldLighting"
	add_child(_lighting)
	_lighting.configure_world(
		Vector2(WORLD_W, WORLD_H),
		TEX_LIGHTMAP,
		_ground_shadow_layer,
		_ground_pool_layer,
		props_arr,
		shafts_arr
	)


func _build_hud() -> void:
	_hud_canvas = CanvasLayer.new()
	_hud_canvas.name = "ShowcaseHud"
	_hud_canvas.layer = 10
	add_child(_hud_canvas)

	_hud_panel = PanelContainer.new()
	_hud_panel.position = Vector2(8.0, 8.0)
	var sb: StyleBoxFlat = StyleBoxFlat.new()
	sb.bg_color = Color(0.05, 0.09, 0.11, 0.72)
	sb.border_color = Color(0.74, 0.66, 0.42, 0.55)
	sb.set_border_width_all(1)
	sb.set_corner_radius_all(3)
	sb.content_margin_left = 8.0
	sb.content_margin_right = 8.0
	sb.content_margin_top = 5.0
	sb.content_margin_bottom = 5.0
	_hud_panel.add_theme_stylebox_override("panel", sb)
	_hud_canvas.add_child(_hud_panel)

	var vbox: VBoxContainer = VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 2)
	_hud_panel.add_child(vbox)

	_hud_title = Label.new()
	_hud_title.add_theme_font_size_override("font_size", 10)
	_hud_title.add_theme_color_override("font_color", Color(0.99, 0.91, 0.64, 1.0))
	vbox.add_child(_hud_title)

	_hud_meta = Label.new()
	_hud_meta.add_theme_font_size_override("font_size", 8)
	_hud_meta.add_theme_color_override("font_color", Color(0.84, 0.92, 0.90, 1.0))
	vbox.add_child(_hud_meta)

	_hud_controls = Label.new()
	_hud_controls.add_theme_font_size_override("font_size", 7)
	_hud_controls.add_theme_color_override("font_color", Color(0.72, 0.80, 0.78, 0.95))
	_hud_controls.text = "[1-4] Views | [L] Quality | [B] Before/After | [C] Cam | [WASD] Walk | [H] HUD | [F9] Shot"
	vbox.add_child(_hud_controls)


func _refresh_hud_text() -> void:
	if _hud_title == null or _hud_meta == null or _lighting == null:
		return
	var view_name: String = "Showcase"
	if _current_preset_idx >= 0 and _current_preset_idx < _presets.size():
		view_name = str(_presets[_current_preset_idx].get("displayName", "Showcase"))
	var light_tag: String = "ON" if _lighting.is_lighting_enabled() else "OFF (BEFORE)"
	_hud_title.text = "V13.0 LIGHTING SHOWCASE — %s [%s]" % [view_name, light_tag]
	var fps_val: float = Engine.get_frames_per_second()
	var cam_tag: String = "Follow Mara" if _follow_player_camera else "Composed Frame"
	_hud_meta.text = "Quality: %s | %.0f FPS (%.2f ms) | Shafts: %d | Motes: %d | Cam: %s | GPU: %s" % [
		_lighting.get_quality_label(),
		fps_val,
		_frame_time_ms,
		_lighting.get_active_shaft_count(),
		_lighting.get_active_mote_count(),
		cam_tag,
		_adapter_name.left(26),
	]


func _sync_camera_mode() -> void:
	if _player != null:
		var pcam: Camera2D = _player.get_camera()
		if pcam != null:
			pcam.enabled = _follow_player_camera
			if _follow_player_camera:
				pcam.make_current()
	if _showcase_cam != null:
		_showcase_cam.enabled = not _follow_player_camera
		if not _follow_player_camera:
			_showcase_cam.make_current()


func _sync_player_tint() -> void:
	if _player != null and _lighting != null:
		_player.set_lighting_tint(_lighting.compute_player_tint(_player.global_position))


func _animate_tufts() -> void:
	var count: int = _tuft_sprites.size()
	for i: int in range(count):
		var sp: Sprite2D = _tuft_sprites[i]
		var wave: float = sin(_time_sec * 1.45 + _tuft_phases[i])
		var col: int = 1 if wave > 0.45 else (3 if wave < -0.45 else 0)
		if sp.frame_coords.x != col:
			sp.frame_coords = Vector2i(col, sp.frame_coords.y)


func _save_viewport_png(save_path: String) -> void:
	var img: Image = get_viewport().get_texture().get_image()
	if img != null:
		var err: Error = img.save_png(save_path)
		if err == OK:
			print("[V13.0 SHOWCASE] Saved capture: %s (%dx%d)" % [save_path, img.get_width(), img.get_height()])


func _run_automated_showcase_capture() -> void:
	if _hud_panel != null:
		_hud_panel.visible = false
	var dir_err: Error = DirAccess.make_dir_recursive_absolute("user://v130_godot_captures")
	if dir_err != OK and dir_err != ERR_ALREADY_EXISTS:
		push_warning("Could not create user://v130_godot_captures: %d" % dir_err)

	for i: int in range(_presets.size()):
		apply_showcase_view(i, true)
		var pid: String = str(_presets[i].get("id", "view_%d" % i))
		_lighting.set_quality_preset(MagicalWorldLighting.QualityPreset.MEDIUM)
		_lighting.set_lighting_enabled(false)
		await get_tree().process_frame
		await get_tree().process_frame
		_save_viewport_png("user://v130_godot_captures/godot_%s_before_640x360.png" % pid)

		_lighting.set_lighting_enabled(true)
		await get_tree().process_frame
		await get_tree().process_frame
		_save_viewport_png("user://v130_godot_captures/godot_%s_after_med_640x360.png" % pid)

	# Low / Medium / High captures on View 3 (Sunlight Breaking Through Canopy)
	apply_showcase_view(2, true)
	_lighting.set_lighting_enabled(true)
	for q: int in range(3):
		_lighting.set_quality_preset(q)
		await get_tree().process_frame
		await get_tree().process_frame
		_save_viewport_png("user://v130_godot_captures/godot_quality_%d_640x360.png" % q)

	print("[V13.0 SHOWCASE] Automated live capture complete. Adapter=%s | MinFPS=%.1f | MaxFrameMs=%.2f" % [
		_adapter_name,
		_min_fps,
		_max_frame_ms,
	])
	get_tree().quit(0)


static func _arr_to_vec2(raw_val: Variant, fallback: Vector2) -> Vector2:
	if raw_val is Array:
		var arr: Array = raw_val
		if arr.size() >= 2:
			return Vector2(float(arr[0]), float(arr[1]))
	return fallback


static func _make_octagon(rx: float, ry: float, off_y: float) -> PackedVector2Array:
	var pts: PackedVector2Array = PackedVector2Array()
	for i: int in range(8):
		var ang: float = (TAU * float(i)) / 8.0
		pts.append(Vector2(cos(ang) * rx, sin(ang) * ry + off_y))
	return pts
