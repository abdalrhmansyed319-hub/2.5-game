class_name MagicalWorldLighting
extends Node2D
## VERDANT SIGNAL V13.0 — Hardware-Aware Magical World Lighting System.
##
## Engineered for Godot 4.7.2 GL Compatibility / Intel HD Graphics 3000 (640x360 native viewport,
## 1280x720 2x integer scale on 1366x768 @ 60 Hz):
##   - Layer 1: Grounded cool jade-indigo canopy contact shadows (under Y-sorted sprites)
##   - Layer 2: Soft dappled sunlit ground bounce pools beneath volumetric sun shafts
##   - Layer 3: World-anchored cool-shadow / warm-sun dappled canopy pass (blend_mul, 1 draw call)
##   - Layer 4: Sunlit golden highlight lift + subtle atmospheric depth veil (blend_add, 1 draw call)
##   - Layer 5: Localized organic multi-filament volumetric sun shafts (blend_add, low overdraw)
##   - Layer 6: Restrained pixel-art floating pollen motes illuminated strictly by world sunlight
##
## Architecture is ready for future weather and time-of-day systems via apply_atmosphere_preset()
## and blend_atmosphere_presets(), with zero multi-pass blur, zero PointLight2D shadow chains,
## zero hint_screen_texture stalls, and zero per-frame heap allocations.

enum QualityPreset {
	LOW = 0,
	MEDIUM = 1,
	HIGH = 2,
}

const QUALITY_NAMES: PackedStringArray = [
	"Low (HD 3000 Ultra-Lean)",
	"Medium (Balanced Magic)",
	"High (Rich Atmosphere)",
]

const MOTE_COUNTS: PackedInt32Array = PackedInt32Array([14, 34, 64])

const SHADER_CANOPY_SHADE: Shader = preload("res://shaders/magical_canopy_shade.gdshader")
const SHADER_SUN_GLOW_DEPTH: Shader = preload("res://shaders/magical_sun_glow_and_depth.gdshader")
const SHADER_SUN_SHAFT: Shader = preload("res://shaders/magical_sun_shaft.gdshader")

const TEX_DAPPLE: Texture2D = preload("res://assets/world/lighting/canopy_dapple_tile_256x256.png")
const TEX_SHAFT_WIDE: Texture2D = preload("res://assets/world/lighting/sun_shaft_wide_192x288.png")
const TEX_SHAFT_MID: Texture2D = preload("res://assets/world/lighting/sun_shaft_mid_144x256.png")
const TEX_SHAFT_SLENDER: Texture2D = preload("res://assets/world/lighting/sun_shaft_slender_112x224.png")
const TEX_GROUND_POOL: Texture2D = preload("res://assets/world/lighting/sun_ground_pool_192x112.png")
const TEX_SHADE_BLOB: Texture2D = preload("res://assets/world/lighting/canopy_shade_blob_192x128.png")
const TEX_MOTES: Texture2D = preload("res://assets/world/lighting/sun_mote_sprites_16x8.png")

var _world_size: Vector2 = Vector2(1152.0, 720.0)
var _quality: int = QualityPreset.MEDIUM
var _lighting_enabled: bool = true
var _time_sec: float = 0.0
var _active_preset_id: String = "warm_morning_sunlight"

var _lightmap_tex: Texture2D = null
var _lightmap_img: Image = null
var _lightmap_w: int = 0
var _lightmap_h: int = 0

var _ground_shadow_layer: Node2D = null
var _ground_pool_layer: Node2D = null
var _canopy_shade_sprite: Sprite2D = null
var _sun_glow_sprite: Sprite2D = null
var _shafts_layer: Node2D = null
var _motes_canvas: Node2D = null

var _canopy_mat: ShaderMaterial = null
var _glow_mat: ShaderMaterial = null
var _additive_mat: CanvasItemMaterial = null

var _shaft_nodes: Array[Sprite2D] = []
var _shaft_mats: Array[ShaderMaterial] = []
var _shaft_min_quality: PackedInt32Array = PackedInt32Array()
var _shaft_base_intensity: PackedFloat32Array = PackedFloat32Array()
var _pool_nodes: Array[Sprite2D] = []
var _pool_min_quality: PackedInt32Array = PackedInt32Array()
var _pool_base_scale: PackedFloat32Array = PackedFloat32Array()

# Pre-allocated floating sun-mote buffers (ZERO per-frame heap allocations!)
var _mote_base_x: PackedFloat32Array = PackedFloat32Array()
var _mote_base_y: PackedFloat32Array = PackedFloat32Array()
var _mote_speed_x: PackedFloat32Array = PackedFloat32Array()
var _mote_speed_y: PackedFloat32Array = PackedFloat32Array()
var _mote_phase: PackedFloat32Array = PackedFloat32Array()
var _mote_twinkle_spd: PackedFloat32Array = PackedFloat32Array()
var _mote_variant: PackedInt32Array = PackedInt32Array()

# Active atmosphere profile values (structured for future time-of-day / weather blending)
var _shadow_tint: Color = Color(0.49, 0.68, 0.82, 1.0)
var _sun_mul_tint: Color = Color(1.04, 1.00, 0.90, 1.0)
var _sun_warm_lift: Color = Color(0.27, 0.195, 0.048, 1.0)
var _dapple_contrast: float = 0.52
var _shaft_strength: float = 0.96
var _ground_pool_strength: float = 0.22
var _depth_haze_color: Color = Color(0.98, 0.91, 0.66, 1.0)
var _depth_haze_strength: float = 0.082
var _mote_brightness: float = 1.15
var _player_shade_tint: Color = Color(0.80, 0.91, 0.98, 1.0)
var _player_sun_tint: Color = Color(1.07, 1.02, 0.91, 1.0)


func configure_world(
	world_size: Vector2,
	lightmap_tex: Texture2D,
	ground_shadow_parent: Node2D,
	ground_pool_parent: Node2D,
	props_data: Array,
	shafts_data: Array
) -> void:
	_world_size = world_size
	_lightmap_tex = lightmap_tex
	if _lightmap_tex != null:
		_lightmap_img = _lightmap_tex.get_image()
		if _lightmap_img != null:
			_lightmap_w = _lightmap_img.get_width()
			_lightmap_h = _lightmap_img.get_height()

	_additive_mat = CanvasItemMaterial.new()
	_additive_mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD

	_build_ground_layers(ground_shadow_parent, ground_pool_parent, props_data, shafts_data)
	_build_world_overlay_layers()
	_build_sun_shaft_layer(shafts_data)
	_build_mote_field(shafts_data)

	_quality = detect_recommended_quality()
	_apply_quality_and_uniforms()


static func detect_recommended_quality() -> int:
	# Default favors stable 60 Hz performance while keeping full intended atmosphere on Medium.
	var adapter: String = RenderingServer.get_video_adapter_name().to_lower()
	if adapter.contains("hd graphics 2000") or adapter.contains("gma "):
		return QualityPreset.LOW
	return QualityPreset.MEDIUM


static func build_unified_world_lightmap(world_size: Vector2 = Vector2(2304.0, 2880.0)) -> ImageTexture:
	# Bakes a compact 288x360 world-space canopy-shade & coastal-sunlight map once on startup
	# for the continuous 2304x2880 Living Forest (y=0..1536) + Broken Shore (y=1344..2880) world.
	var lw: int = 288
	var lh: int = 360
	var img: Image = Image.create(lw, lh, false, Image.FORMAT_RGBA8)

	# Sunlit clearings inside Living Forest + open sunlit Broken Shore beach & coves
	var forest_clearings: Array[Vector4] = [
		Vector4(1690.0, 770.0, 320.0, 220.0),   # Sunlit Chime Clearing
		Vector4(1670.0, 468.0, 230.0, 170.0),   # Waystone Shrine Clearing
		Vector4(1152.0, 1080.0, 290.0, 180.0),  # Southern Forest Path Break
		Vector4(1040.0, 1490.0, 260.0, 145.0),  # Inland Gateway / Waymarker Break
	]
	# Dense canopy shade clusters across western/northern forest + ecotone tree wall
	var canopy_zones: Array[Vector4] = [
		Vector4(610.0, 560.0, 340.0, 270.0),    # Shaded Western Grove
		Vector4(640.0, 960.0, 320.0, 250.0),    # Mossy Hollow Canopy
		Vector4(1120.0, 520.0, 300.0, 210.0),   # Root Archway / Colossal Reedwood Shade
		Vector4(620.0, 1520.0, 290.0, 160.0),   # Western Ecotone Tree Wall
		Vector4(1680.0, 1560.0, 280.0, 155.0),  # Eastern Ecotone Tree Wall
	]

	for py: int in range(lh):
		var wy: float = (float(py) + 0.5) * (world_size.y / float(lh))
		# Coastal openness smoothly transitions from shaded forest (y<1540) to open sunlit shore (y>1760)
		var coast_open: float = clampf((wy - 1500.0) / 310.0, 0.0, 1.0)
		coast_open = coast_open * coast_open * (3.0 - 2.0 * coast_open)
		for px: int in range(lw):
			var wx: float = (float(px) + 0.5) * (world_size.x / float(lw))
			var sun: float = lerpf(0.30, 0.88, coast_open)
			var warmth: float = coast_open * 0.28

			for c: Vector4 in forest_clearings:
				var dx: float = (wx - c.x) / c.z
				var dy: float = (wy - c.y) / c.w
				var d2: float = dx * dx + dy * dy
				if d2 < 1.0:
					var f: float = 1.0 - d2
					var clearing_open: float = f * f
					sun = maxf(sun, 0.30 + clearing_open * 0.62)
					warmth = maxf(warmth, clearing_open * 0.92)

			var shade_depth: float = 0.0
			for z: Vector4 in canopy_zones:
				var dx2: float = (wx - z.x) / z.z
				var dy2: float = (wy - z.y) / z.w
				var d2z: float = dx2 * dx2 + dy2 * dy2
				if d2z < 1.0:
					var fz: float = 1.0 - d2z
					shade_depth = maxf(shade_depth, fz * fz * 0.72)

			sun = clampf(sun * (1.0 - shade_depth * 0.66), 0.14, 0.94)
			warmth = clampf(warmth * (0.42 + 0.58 * sun), 0.0, 1.0)
			img.set_pixel(px, py, Color(sun, warmth, coast_open, 1.0))

	return ImageTexture.create_from_image(img)


static func build_unified_world_shafts() -> Array:
	return [
		{
			"id": "forest_chime_shaft",
			"texture": "wide",
			"x": 1680.0,
			"y": 690.0,
			"scaleX": 1.15,
			"scaleY": 1.08,
			"intensity": 0.36,
			"phase": 0.3,
			"minQuality": 0,
			"groundPoolX": 1690.0,
			"groundPoolY": 808.0,
			"groundPoolRx": 1.45,
			"groundPoolRy": 1.12,
		},
		{
			"id": "forest_waystone_shaft",
			"texture": "mid",
			"x": 1672.0,
			"y": 412.0,
			"scaleX": 1.02,
			"scaleY": 0.98,
			"intensity": 0.32,
			"phase": 1.4,
			"minQuality": 1,
			"groundPoolX": 1690.0,
			"groundPoolY": 506.0,
			"groundPoolRx": 1.22,
			"groundPoolRy": 0.96,
		},
		{
			"id": "forest_path_break_shaft",
			"texture": "mid",
			"x": 1146.0,
			"y": 1005.0,
			"scaleX": 1.06,
			"scaleY": 1.00,
			"intensity": 0.34,
			"phase": 2.2,
			"minQuality": 0,
			"groundPoolX": 1164.0,
			"groundPoolY": 1104.0,
			"groundPoolRx": 1.32,
			"groundPoolRy": 1.04,
		},
		{
			"id": "western_grove_sliver",
			"texture": "slender",
			"x": 768.0,
			"y": 642.0,
			"scaleX": 0.92,
			"scaleY": 0.96,
			"intensity": 0.28,
			"phase": 3.5,
			"minQuality": 1,
			"groundPoolX": 784.0,
			"groundPoolY": 742.0,
			"groundPoolRx": 1.05,
			"groundPoolRy": 0.86,
		},
		{
			"id": "ecotone_gateway_shaft",
			"texture": "wide",
			"x": 1044.0,
			"y": 1432.0,
			"scaleX": 1.12,
			"scaleY": 1.02,
			"intensity": 0.34,
			"phase": 4.2,
			"minQuality": 0,
			"groundPoolX": 1054.0,
			"groundPoolY": 1534.0,
			"groundPoolRx": 1.42,
			"groundPoolRy": 1.08,
		},
		{
			"id": "shore_waking_shaft",
			"texture": "wide",
			"x": 792.0,
			"y": 2168.0,
			"scaleX": 1.16,
			"scaleY": 1.00,
			"intensity": 0.24,
			"phase": 5.1,
			"minQuality": 1,
			"groundPoolX": 808.0,
			"groundPoolY": 2270.0,
			"groundPoolRx": 1.48,
			"groundPoolRy": 1.02,
		},
		{
			"id": "shore_eastern_cove_shaft",
			"texture": "slender",
			"x": 1612.0,
			"y": 2036.0,
			"scaleX": 1.00,
			"scaleY": 0.96,
			"intensity": 0.22,
			"phase": 0.9,
			"minQuality": 2,
			"groundPoolX": 1626.0,
			"groundPoolY": 2134.0,
			"groundPoolRx": 1.24,
			"groundPoolRy": 0.92,
		},
	]


static func get_unified_world_mood_preset(mood_idx: int) -> Dictionary:
	match posmod(mood_idx, 3):
		1:
			# Golden Clearing — richer late-morning amber warmth & crisp dappled contrast
			return {
				"id": "world_golden_clearing",
				"shadowTint": [0.54, 0.70, 0.80],
				"sunMulTint": [1.05, 1.00, 0.88],
				"sunWarmLift": [0.24, 0.175, 0.042],
				"dappleContrast": 0.50,
				"shaftStrength": 0.96,
				"groundPoolStrength": 0.20,
				"depthHazeColor": [0.99, 0.90, 0.62],
				"depthHazeStrength": 0.072,
				"moteBrightness": 1.14,
				"playerShadeTint": [0.83, 0.91, 0.97],
				"playerSunTint": [1.06, 1.01, 0.91],
			}
		2:
			# Twilight Bioluminescence — luminous deep-teal shadows with cool cyan-gold glint
			return {
				"id": "world_twilight_biolum",
				"shadowTint": [0.46, 0.66, 0.86],
				"sunMulTint": [0.94, 0.99, 1.02],
				"sunWarmLift": [0.09, 0.16, 0.19],
				"dappleContrast": 0.36,
				"shaftStrength": 0.64,
				"groundPoolStrength": 0.15,
				"depthHazeColor": [0.58, 0.84, 0.95],
				"depthHazeStrength": 0.068,
				"moteBrightness": 1.25,
				"playerShadeTint": [0.78, 0.90, 1.00],
				"playerSunTint": [0.94, 1.02, 1.04],
			}
		_:
			# Morning Sunlight (Default) — balanced warm morning light + cool jade canopy shadows
			return {
				"id": "world_morning_sunlight",
				"shadowTint": [0.56, 0.73, 0.84],
				"sunMulTint": [1.03, 1.00, 0.92],
				"sunWarmLift": [0.20, 0.145, 0.036],
				"dappleContrast": 0.44,
				"shaftStrength": 0.86,
				"groundPoolStrength": 0.18,
				"depthHazeColor": [0.98, 0.92, 0.72],
				"depthHazeStrength": 0.064,
				"moteBrightness": 1.05,
				"playerShadeTint": [0.84, 0.93, 0.99],
				"playerSunTint": [1.05, 1.01, 0.93],
			}


func set_quality_preset(preset_idx: int) -> void:
	_quality = clampi(preset_idx, QualityPreset.LOW, QualityPreset.HIGH)
	_apply_quality_and_uniforms()


func cycle_quality_preset() -> int:
	set_quality_preset((_quality + 1) % 3)
	return _quality


func get_quality_preset() -> int:
	return _quality


func get_quality_label() -> String:
	return QUALITY_NAMES[_quality]


func set_lighting_enabled(enabled: bool) -> void:
	_lighting_enabled = enabled
	_apply_visibility()


func is_lighting_enabled() -> bool:
	return _lighting_enabled


func get_active_preset_id() -> String:
	return _active_preset_id


func get_active_shaft_count() -> int:
	if not _lighting_enabled:
		return 0
	var count: int = 0
	for i: int in range(_shaft_nodes.size()):
		if _shaft_nodes[i].visible:
			count += 1
	return count


func get_active_mote_count() -> int:
	if not _lighting_enabled:
		return 0
	return MOTE_COUNTS[_quality]


func apply_atmosphere_preset(preset: Dictionary) -> void:
	_active_preset_id = str(preset.get("id", "custom"))
	_shadow_tint = _arr_to_color(preset.get("shadowTint"), _shadow_tint)
	_sun_mul_tint = _arr_to_color(preset.get("sunMulTint"), _sun_mul_tint)
	_sun_warm_lift = _arr_to_color(preset.get("sunWarmLift"), _sun_warm_lift)
	_dapple_contrast = float(preset.get("dappleContrast", _dapple_contrast))
	_shaft_strength = float(preset.get("shaftStrength", _shaft_strength))
	_ground_pool_strength = float(preset.get("groundPoolStrength", _ground_pool_strength))
	_depth_haze_color = _arr_to_color(preset.get("depthHazeColor"), _depth_haze_color)
	_depth_haze_strength = float(preset.get("depthHazeStrength", _depth_haze_strength))
	_mote_brightness = float(preset.get("moteBrightness", _mote_brightness))
	_player_shade_tint = _arr_to_color(preset.get("playerShadeTint"), _player_shade_tint)
	_player_sun_tint = _arr_to_color(preset.get("playerSunTint"), _player_sun_tint)
	_apply_quality_and_uniforms()


func blend_atmosphere_presets(preset_a: Dictionary, preset_b: Dictionary, weight: float) -> void:
	# Future-ready hook for smooth time-of-day or dynamic weather transitions
	var t: float = clampf(weight, 0.0, 1.0)
	_active_preset_id = "%s->%s" % [str(preset_a.get("id", "a")), str(preset_b.get("id", "b"))]
	_shadow_tint = _arr_to_color(preset_a.get("shadowTint"), _shadow_tint).lerp(
		_arr_to_color(preset_b.get("shadowTint"), _shadow_tint), t
	)
	_sun_mul_tint = _arr_to_color(preset_a.get("sunMulTint"), _sun_mul_tint).lerp(
		_arr_to_color(preset_b.get("sunMulTint"), _sun_mul_tint), t
	)
	_sun_warm_lift = _arr_to_color(preset_a.get("sunWarmLift"), _sun_warm_lift).lerp(
		_arr_to_color(preset_b.get("sunWarmLift"), _sun_warm_lift), t
	)
	_dapple_contrast = lerpf(float(preset_a.get("dappleContrast", 0.5)), float(preset_b.get("dappleContrast", 0.5)), t)
	_shaft_strength = lerpf(float(preset_a.get("shaftStrength", 0.9)), float(preset_b.get("shaftStrength", 0.9)), t)
	_ground_pool_strength = lerpf(
		float(preset_a.get("groundPoolStrength", 0.22)),
		float(preset_b.get("groundPoolStrength", 0.22)),
		t
	)
	_depth_haze_color = _arr_to_color(preset_a.get("depthHazeColor"), _depth_haze_color).lerp(
		_arr_to_color(preset_b.get("depthHazeColor"), _depth_haze_color), t
	)
	_depth_haze_strength = lerpf(
		float(preset_a.get("depthHazeStrength", 0.075)),
		float(preset_b.get("depthHazeStrength", 0.075)),
		t
	)
	_mote_brightness = lerpf(float(preset_a.get("moteBrightness", 1.0)), float(preset_b.get("moteBrightness", 1.0)), t)
	_player_shade_tint = _arr_to_color(preset_a.get("playerShadeTint"), _player_shade_tint).lerp(
		_arr_to_color(preset_b.get("playerShadeTint"), _player_shade_tint), t
	)
	_player_sun_tint = _arr_to_color(preset_a.get("playerSunTint"), _player_sun_tint).lerp(
		_arr_to_color(preset_b.get("playerSunTint"), _player_sun_tint), t
	)
	_apply_quality_and_uniforms()


func sample_sunlight_at(world_pos: Vector2) -> float:
	if _lightmap_img == null or _lightmap_w <= 0 or _lightmap_h <= 0:
		return 0.75
	var u: float = clampf(world_pos.x / maxf(_world_size.x, 1.0), 0.0, 0.999)
	var v: float = clampf(world_pos.y / maxf(_world_size.y, 1.0), 0.0, 0.999)
	var px: int = clampi(int(u * float(_lightmap_w)), 0, _lightmap_w - 1)
	var py: int = clampi(int(v * float(_lightmap_h)), 0, _lightmap_h - 1)
	return _lightmap_img.get_pixel(px, py).r


func compute_player_tint(world_pos: Vector2) -> Color:
	if not _lighting_enabled:
		return Color(1.0, 1.0, 1.0, 1.0)
	var sun: float = sample_sunlight_at(world_pos)
	return _player_shade_tint.lerp(_player_sun_tint, sun)


func step_lighting(delta: float) -> void:
	_time_sec += delta
	if _motes_canvas != null and _lighting_enabled:
		_motes_canvas.queue_redraw()


func _build_ground_layers(
	ground_shadow_parent: Node2D,
	ground_pool_parent: Node2D,
	props_data: Array,
	shafts_data: Array
) -> void:
	_ground_shadow_layer = Node2D.new()
	_ground_shadow_layer.name = "CanopyContactShadows"
	ground_shadow_parent.add_child(_ground_shadow_layer)

	var blob_w: float = maxf(float(TEX_SHADE_BLOB.get_width()), 1.0)
	var blob_h: float = maxf(float(TEX_SHADE_BLOB.get_height()), 1.0)
	for raw_prop: Variant in props_data:
		if not (raw_prop is Dictionary):
			continue
		var p: Dictionary = raw_prop
		var rx: float = float(p.get("shadowRx", 0.0))
		var ry: float = float(p.get("shadowRy", 0.0))
		var strength: float = float(p.get("shadowStrength", 0.0))
		if rx <= 0.0 or ry <= 0.0 or strength <= 0.0:
			continue
		var sp: Sprite2D = Sprite2D.new()
		sp.texture = TEX_SHADE_BLOB
		sp.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
		sp.position = Vector2(
			float(p.get("x", 0.0)) + float(p.get("shadowOffX", 0.0)),
			float(p.get("y", 0.0)) + float(p.get("shadowOffY", 0.0))
		)
		sp.scale = Vector2((rx * 2.0) / blob_w, (ry * 2.0) / blob_h)
		var is_canopy: bool = str(p.get("layer", "ysort")) == "canopy"
		sp.modulate = Color(1.0, 1.0, 1.0, strength * (0.30 if is_canopy else 0.34))
		_ground_shadow_layer.add_child(sp)

	_ground_pool_layer = Node2D.new()
	_ground_pool_layer.name = "SunlitGroundBouncePools"
	ground_pool_parent.add_child(_ground_pool_layer)

	_pool_nodes.clear()
	_pool_min_quality.clear()
	_pool_base_scale.clear()
	for raw_shaft: Variant in shafts_data:
		if not (raw_shaft is Dictionary):
			continue
		var s: Dictionary = raw_shaft
		var pool: Sprite2D = Sprite2D.new()
		pool.texture = TEX_GROUND_POOL
		pool.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
		pool.material = _additive_mat
		pool.position = Vector2(float(s.get("groundPoolX", 0.0)), float(s.get("groundPoolY", 0.0)))
		pool.scale = Vector2(float(s.get("groundPoolRx", 1.0)), float(s.get("groundPoolRy", 1.0)))
		_ground_pool_layer.add_child(pool)
		_pool_nodes.append(pool)
		_pool_min_quality.append(int(s.get("minQuality", 0)))
		_pool_base_scale.append(float(s.get("intensity", 0.34)) / 0.38)


func _build_world_overlay_layers() -> void:
	_canopy_mat = ShaderMaterial.new()
	_canopy_mat.shader = SHADER_CANOPY_SHADE
	_canopy_mat.set_shader_parameter("dapple_tex", TEX_DAPPLE)
	_canopy_mat.set_shader_parameter("world_size", _world_size)

	_canopy_shade_sprite = Sprite2D.new()
	_canopy_shade_sprite.name = "WorldCanopyShadePass"
	_canopy_shade_sprite.centered = false
	_canopy_shade_sprite.texture = _lightmap_tex
	_canopy_shade_sprite.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_canopy_shade_sprite.material = _canopy_mat
	_canopy_shade_sprite.z_index = 45
	if _lightmap_w > 0 and _lightmap_h > 0:
		_canopy_shade_sprite.scale = Vector2(_world_size.x / float(_lightmap_w), _world_size.y / float(_lightmap_h))
	add_child(_canopy_shade_sprite)

	_glow_mat = ShaderMaterial.new()
	_glow_mat.shader = SHADER_SUN_GLOW_DEPTH
	_glow_mat.set_shader_parameter("dapple_tex", TEX_DAPPLE)
	_glow_mat.set_shader_parameter("world_size", _world_size)

	_sun_glow_sprite = Sprite2D.new()
	_sun_glow_sprite.name = "WorldSunGlowAndDepthPass"
	_sun_glow_sprite.centered = false
	_sun_glow_sprite.texture = _lightmap_tex
	_sun_glow_sprite.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_sun_glow_sprite.material = _glow_mat
	_sun_glow_sprite.z_index = 58
	if _lightmap_w > 0 and _lightmap_h > 0:
		_sun_glow_sprite.scale = Vector2(_world_size.x / float(_lightmap_w), _world_size.y / float(_lightmap_h))
	add_child(_sun_glow_sprite)


func _build_sun_shaft_layer(shafts_data: Array) -> void:
	_shafts_layer = Node2D.new()
	_shafts_layer.name = "VolumetricSunShafts"
	_shafts_layer.z_index = 62
	add_child(_shafts_layer)

	_shaft_nodes.clear()
	_shaft_mats.clear()
	_shaft_min_quality.clear()
	_shaft_base_intensity.clear()

	for raw_shaft: Variant in shafts_data:
		if not (raw_shaft is Dictionary):
			continue
		var s: Dictionary = raw_shaft
		var tex_kind: String = str(s.get("texture", "mid"))
		var shaft_tex: Texture2D = TEX_SHAFT_MID
		if tex_kind == "wide":
			shaft_tex = TEX_SHAFT_WIDE
		elif tex_kind == "slender":
			shaft_tex = TEX_SHAFT_SLENDER

		var mat: ShaderMaterial = ShaderMaterial.new()
		mat.shader = SHADER_SUN_SHAFT
		mat.set_shader_parameter("phase_offset", float(s.get("phase", 0.0)))
		mat.set_shader_parameter("breathe_speed", 0.68)
		mat.set_shader_parameter("shaft_tint", Vector3(1.0, 0.96, 0.84))

		var sp: Sprite2D = Sprite2D.new()
		sp.name = str(s.get("id", "sun_shaft"))
		sp.texture = shaft_tex
		sp.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
		sp.material = mat
		sp.position = Vector2(float(s.get("x", 0.0)), float(s.get("y", 0.0)))
		sp.scale = Vector2(float(s.get("scaleX", 1.0)), float(s.get("scaleY", 1.0)))
		_shafts_layer.add_child(sp)

		_shaft_nodes.append(sp)
		_shaft_mats.append(mat)
		_shaft_min_quality.append(int(s.get("minQuality", 0)))
		_shaft_base_intensity.append(float(s.get("intensity", 0.34)))


func _build_mote_field(shafts_data: Array) -> void:
	var max_motes: int = MOTE_COUNTS[QualityPreset.HIGH]
	_mote_base_x.resize(max_motes)
	_mote_base_y.resize(max_motes)
	_mote_speed_x.resize(max_motes)
	_mote_speed_y.resize(max_motes)
	_mote_phase.resize(max_motes)
	_mote_twinkle_spd.resize(max_motes)
	_mote_variant.resize(max_motes)

	var shaft_count: int = shafts_data.size()
	for i: int in range(max_motes):
		var h1: float = _det_hash(i, 5101)
		var h2: float = _det_hash(i, 5107)
		if (i % 9) < 5 and shaft_count > 0:
			var raw_s: Variant = shafts_data[i % shaft_count]
			if raw_s is Dictionary:
				var sd: Dictionary = raw_s
				_mote_base_x[i] = float(sd.get("x", _world_size.x * 0.5)) + (h1 - 0.5) * 165.0
				_mote_base_y[i] = float(sd.get("y", _world_size.y * 0.5)) + (h2 - 0.35) * 190.0
			else:
				_mote_base_x[i] = 48.0 + h1 * (_world_size.x - 96.0)
				_mote_base_y[i] = 54.0 + h2 * (_world_size.y - 150.0)
		else:
			_mote_base_x[i] = 48.0 + h1 * (_world_size.x - 96.0)
			_mote_base_y[i] = 54.0 + h2 * (_world_size.y - 150.0)

		_mote_speed_x[i] = 0.35 + _det_hash(i, 5113) * 0.35
		_mote_speed_y[i] = 0.28 + _det_hash(i, 5119) * 0.30
		_mote_phase[i] = float(i) * 1.73
		_mote_twinkle_spd[i] = 1.4 + _det_hash(i, 5147) * 1.4
		_mote_variant[i] = i & 3

	_motes_canvas = Node2D.new()
	_motes_canvas.name = "SunCaughtPollenMotes"
	_motes_canvas.z_index = 68
	_motes_canvas.material = _additive_mat
	_motes_canvas.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_motes_canvas.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	_motes_canvas.draw.connect(_on_draw_motes)
	add_child(_motes_canvas)


func _on_draw_motes() -> void:
	if not _lighting_enabled or _motes_canvas == null:
		return
	var active_count: int = MOTE_COUNTS[_quality]
	for i: int in range(active_count):
		var wx: float = _mote_base_x[i] + sin(_time_sec * _mote_speed_x[i] + _mote_phase[i]) * 18.0
		var wy: float = _mote_base_y[i] + cos(_time_sec * _mote_speed_y[i] + _mote_phase[i] * 1.33) * 11.0
		var sun: float = sample_sunlight_at(Vector2(wx, wy))
		var sun_catch: float = clampf((sun - 0.28) / 0.57, 0.0, 1.0)
		sun_catch = sun_catch * sun_catch * (3.0 - 2.0 * sun_catch)
		var twinkle: float = 0.72 + 0.28 * sin(_time_sec * _mote_twinkle_spd[i] + float(i) * 3.1)
		var alpha: float = clampf((0.07 + sun_catch * 0.89) * twinkle * _mote_brightness, 0.0, 1.0)
		if alpha <= 0.02:
			continue
		var v_idx: int = _mote_variant[i]
		var dst_rect := Rect2(roundf(wx) - 2.0, roundf(wy) - 2.0, 4.0, 4.0)
		var src_rect := Rect2(float(v_idx * 4), 0.0, 4.0, 4.0)
		_motes_canvas.draw_texture_rect_region(TEX_MOTES, dst_rect, src_rect, Color(1.0, 1.0, 1.0, alpha))


func _apply_quality_and_uniforms() -> void:
	if _canopy_mat != null:
		_canopy_mat.set_shader_parameter("shadow_tint", Vector3(_shadow_tint.r, _shadow_tint.g, _shadow_tint.b))
		_canopy_mat.set_shader_parameter("sun_mul_tint", Vector3(_sun_mul_tint.r, _sun_mul_tint.g, _sun_mul_tint.b))
		_canopy_mat.set_shader_parameter("dapple_contrast", _dapple_contrast)
		_canopy_mat.set_shader_parameter("quality_tier", _quality)

	if _glow_mat != null:
		_glow_mat.set_shader_parameter("sun_warm_lift", Vector3(_sun_warm_lift.r, _sun_warm_lift.g, _sun_warm_lift.b))
		_glow_mat.set_shader_parameter(
			"depth_haze_color",
			Vector3(_depth_haze_color.r, _depth_haze_color.g, _depth_haze_color.b)
		)
		_glow_mat.set_shader_parameter("depth_haze_strength", _depth_haze_strength)
		_glow_mat.set_shader_parameter("dapple_contrast", _dapple_contrast)
		_glow_mat.set_shader_parameter("quality_tier", _quality)

	var shaft_q_mul: float = 0.78 if _quality == QualityPreset.LOW else (1.08 if _quality == QualityPreset.HIGH else 1.0)
	for i: int in range(_shaft_nodes.size()):
		var allowed: bool = _shaft_min_quality[i] <= _quality
		_shaft_nodes[i].visible = _lighting_enabled and allowed
		_shaft_mats[i].set_shader_parameter("quality_tier", _quality)
		_shaft_mats[i].set_shader_parameter("shaft_alpha", _shaft_base_intensity[i] * _shaft_strength * shaft_q_mul)

	var pool_q_mul: float = 1.18 if _quality == QualityPreset.HIGH else 1.0
	for j: int in range(_pool_nodes.size()):
		var show_pool: bool = _lighting_enabled and _quality >= QualityPreset.MEDIUM and _pool_min_quality[j] <= _quality
		_pool_nodes[j].visible = show_pool
		var a: float = _ground_pool_strength * (0.65 + 0.35 * _pool_base_scale[j]) * pool_q_mul
		_pool_nodes[j].modulate = Color(1.0, 0.94, 0.72, clampf(a, 0.0, 0.65))

	_apply_visibility()


func _apply_visibility() -> void:
	if _ground_shadow_layer != null:
		_ground_shadow_layer.visible = _lighting_enabled
	if _ground_pool_layer != null:
		_ground_pool_layer.visible = _lighting_enabled and _quality >= QualityPreset.MEDIUM
	if _canopy_shade_sprite != null:
		_canopy_shade_sprite.visible = _lighting_enabled
	if _sun_glow_sprite != null:
		_sun_glow_sprite.visible = _lighting_enabled
	if _shafts_layer != null:
		_shafts_layer.visible = _lighting_enabled
		for i: int in range(_shaft_nodes.size()):
			_shaft_nodes[i].visible = _lighting_enabled and (_shaft_min_quality[i] <= _quality)
	if _motes_canvas != null:
		_motes_canvas.visible = _lighting_enabled
		_motes_canvas.queue_redraw()


static func _arr_to_color(raw_val: Variant, fallback: Color) -> Color:
	if raw_val is Array:
		var arr: Array = raw_val
		if arr.size() >= 3:
			return Color(float(arr[0]), float(arr[1]), float(arr[2]), 1.0)
	return fallback


static func _det_hash(idx: int, seed_val: int) -> float:
	var n: int = (idx * 374761393 + seed_val * 668265263) & 0x7fffffff
	n = ((n ^ (n >> 13)) * 1274126177) & 0x7fffffff
	n = (n ^ (n >> 16)) & 0x7fffffff
	return float(n % 100000) / 100000.0
