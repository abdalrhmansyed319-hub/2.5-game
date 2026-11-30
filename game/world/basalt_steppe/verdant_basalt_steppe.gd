class_name VerdantBasaltSteppe
extends Node2D
## VERDANT SIGNAL V15.2 — Production-Integrated R05 Basalt Steppe Region
##
## Modular region controller mounted continuously east of VerdantLivingForest NE exit (1974, 466)
## at WORLD_ORIGIN = Vector2(1880.0, -470.0), spanning world x = 1880..3928, y = -470..810.
## Reuses unified RimlandsPrototype YSortWorld, PlayerController, FieldCodex, AudioDirector buses,
## MagicalWorldLighting quality presets, and PrototypeHud — zero duplicate autoloads or controllers.

signal player_hit_by_predator(predator_id: String, hit_origin: Vector2, knockback_dir: Vector2)
signal predator_neutralized_event(predator_id: String, world_pos: Vector2)

const WORLD_ORIGIN: Vector2 = Vector2(1880.0, -470.0)
const REGION_SIZE: Vector2 = Vector2(2048.0, 1280.0)
const ENTRY_CAIRN_WORLD: Vector2 = Vector2(2088.0, 466.0)
const RESONANCE_SCAR_WORLD: Vector2 = Vector2(3572.0, 156.0)
const L08_MONOLITH_WORLD: Vector2 = Vector2(3248.0, 22.0)
const WIND_FLUTE_RAVINE_WORLD: Vector2 = Vector2(3030.0, 490.0)

const PLAYABLE_MIN_WORLD: Vector2 = Vector2(1974.0, -244.0)
const PLAYABLE_MAX_WORLD: Vector2 = Vector2(3828.0, 718.0)

const LAYOUT_JSON_PATH: String = "res://assets/world/basalt_steppe/data/r05_production_layout.json"
const SPRITE_DIR: String = "res://assets/world/basalt_steppe/sprites/"

const TEX_FLOOR: Texture2D = preload("res://assets/world/basalt_steppe/sprites/r05_steppe_floor_2048x1280.png")
const TEX_HORIZON: Texture2D = preload("res://assets/world/basalt_steppe/sprites/r05_r06_horizon_strip_2048x180.png")
const TEX_CLOUD_BAND: Texture2D = preload("res://assets/world/basalt_steppe/sprites/r05_cloud_shadow_band_512x256.png")
const TEX_GRASS_SHEET: Texture2D = preload("res://assets/world/basalt_steppe/sprites/r05_wind_grain_grass_32x28_6x3.png")
const TEX_WIND_STREAKS: Texture2D = preload("res://assets/world/basalt_steppe/sprites/r05_wind_streaks_and_motes_64x16.png")

const SHADER_CLOUD: Shader = preload("res://shaders/r05_cloud_shadow.gdshader")
const SHADER_WIND: Shader = preload("res://shaders/r05_wind_sway.gdshader")

const AMB_KATABATIC: AudioStream = preload("res://audio/ambient/r05_katabatic_wind_loop.wav")
const AMB_WIND_FLUTE: AudioStream = preload("res://audio/ambient/r05_wind_flute_cliff_loop.wav")
const AMB_SCAR_HUM: AudioStream = preload("res://audio/ambient/r05_resonance_scar_hum.wav")
const SFX_STEP_BASALT: AudioStream = preload("res://audio/sfx/r05_step_basalt.wav")
const SFX_STEP_GRASS: AudioStream = preload("res://audio/sfx/r05_step_steppe_grass.wav")
const SFX_PEBBLE_LURE: AudioStream = preload("res://audio/sfx/r05_pebble_lure.wav")
const SFX_SONIC_DETERRENT: AudioStream = preload("res://audio/sfx/r05_sonic_deterrent.wav")

const DETERRENT_COOLDOWN_SEC: float = 2.0
const PEBBLE_COOLDOWN_SEC: float = 1.6
const DETERRENT_RANGE_PX: float = 122.0
const PEBBLE_THROW_DIST_PX: float = 138.0

var _layout_data: Dictionary = {}
var _texture_cache: Dictionary = {}

var _ground_layer: Node2D = null
var _decals_layer: Node2D = null
var _grass_layer: Node2D = null
var _colliders_layer: Node2D = null
var _atmosphere_layer: Node2D = null
var _effects_layer: Node2D = null
var _ysort_mount: Node2D = null
var _debug_layer: Node2D = null

var _cloud_sprite: Sprite2D = null
var _cloud_mat: ShaderMaterial = null
var _wind_mat: ShaderMaterial = null

var _predators: Array[BasaltApexPredator] = []
var _rift_hounds: Array[BasaltRiftHound] = []
var _animated_props: Array[Dictionary] = []
var _wind_grass_nodes: Array[Dictionary] = []
var _wind_streaks: Array[Sprite2D] = []
var _active_pebbles: Array[Dictionary] = []
var _active_rings: Array[Dictionary] = []
var _debug_rects: Array[Rect2] = []

var _wind_player: AudioStreamPlayer = null
var _flute_player: AudioStreamPlayer = null
var _scar_player: AudioStreamPlayer = null
var _sfx_player: AudioStreamPlayer = null

var _time_sec: float = 0.0
var _deterrent_cd: float = 0.0
var _pebble_cd: float = 0.0
var _show_debug: bool = false
var _quality_preset: int = 1
var _mounted: bool = false


func _ready() -> void:
	position = WORLD_ORIGIN
	_load_layout_json()
	_build_base_layers()
	_build_terrain_colliders()
	_build_wind_grass_field()
	_build_atmosphere_layers()
	_build_audio_players()
	_register_r05_codex_entries()


func _exit_tree() -> void:
	# These loop callbacks and their playback belong to this scene, not the
	# global director. Stop them explicitly before their nodes are freed.
	for player: AudioStreamPlayer in [_wind_player, _flute_player, _scar_player, _sfx_player]:
		if is_instance_valid(player):
			player.stop()


func open_rimlands_ne_corridor(living_forest: Node2D) -> void:
	## Opens the canonical Waystone Ridge NE exit passage (y = 370..560, x ~ 1940..2070)
	## cleanly at runtime so Mara walks straight from Waystone Spiral (1694, 466) into R05
	## without modifying verdant_living_forest.tscn on disk (preserving V8/V10/V12 checks!).
	if living_forest == null:
		return
	var ysort_node: Node = living_forest.get_node_or_null("YSortWorld")
	if ysort_node != null:
		var blockers: PackedStringArray = PackedStringArray([
			"perim_e_tr0",
			"perim_e_bush_0",
			"perim_e_bush_1",
		])
		for bname: String in blockers:
			var bnode: Node = ysort_node.get_node_or_null(bname)
			if bnode != null and bnode is Node2D:
				var bn2: Node2D = bnode
				bn2.visible = false
				bn2.process_mode = Node.PROCESS_MODE_DISABLED
				_disable_child_colliders(bn2)

		# Reposition ne_titan_e slightly north-east to frame the northern side of the open pass!
		var ne_titan: Node = ysort_node.get_node_or_null("ne_titan_e")
		if ne_titan != null and ne_titan is Node2D:
			var nt2: Node2D = ne_titan
			nt2.position = Vector2(1934.0, 344.0)

	var perim_canopy: Node = living_forest.get_node_or_null("PerimeterCanopyLayer")
	if perim_canopy != null:
		var crown: Node = perim_canopy.get_node_or_null("perim_e_tr0_crown")
		if crown != null and crown is CanvasItem:
			var c_item: CanvasItem = crown
			c_item.visible = false


func mount_into_unified_ysort(ysort_target: Node2D) -> void:
	if _mounted or ysort_target == null:
		return
	_mounted = true
	_ysort_mount = ysort_target
	_build_ysort_props(ysort_target)
	_build_predators_and_hounds(ysort_target)


func is_world_pos_in_r05(world_pos: Vector2) -> bool:
	return world_pos.x >= 1968.0 and world_pos.y <= 810.0 and world_pos.y >= -470.0


func get_r05_blend_weight(world_pos: Vector2) -> float:
	if world_pos.y > 900.0:
		return 0.0
	return clampf((world_pos.x - 1830.0) / 310.0, 0.0, 1.0)


func get_r05_zone_name(world_pos: Vector2) -> String:
	var local: Vector2 = world_pos - WORLD_ORIGIN
	if local.y < 330.0:
		return "Piezo-Stair Overlook (R06 Horizon)"
	if local.distance_to(Vector2(1692.0, 626.0)) < 195.0:
		return "The Resonance Scar"
	if local.distance_to(Vector2(1368.0, 520.0)) < 240.0:
		return "Whispering Monoliths (L08)"
	if local.y > 830.0 and local.x > 840.0 and local.x < 1460.0:
		return "Wind-Flute Ravine"
	if local.x < 360.0:
		return "Waystone Ridge Ecotone"
	return "Basalt Steppe"


func get_surface_type_at(world_pos: Vector2) -> String:
	var local: Vector2 = world_pos - WORLD_ORIGIN
	# Exposed rocky basalt plateaus around L08, Resonance Scar, Ravine bridge, & north parapet
	if local.distance_to(Vector2(1368.0, 560.0)) < 185.0:
		return "basalt"
	if local.distance_to(Vector2(1692.0, 626.0)) < 145.0:
		return "basalt"
	if local.y < 340.0 or (local.x > 1060.0 and local.x < 1240.0 and local.y > 890.0):
		return "basalt"
	return "steppe_grass"


func play_r05_footstep(world_pos: Vector2, is_running: bool) -> void:
	if _sfx_player == null:
		return
	var surf: String = get_surface_type_at(world_pos)
	_sfx_player.stream = SFX_STEP_BASALT if surf == "basalt" else SFX_STEP_GRASS
	_sfx_player.volume_db = -8.5 if is_running else -13.0
	_sfx_player.pitch_scale = (1.06 if is_running else 0.94) + randf() * 0.12
	_sfx_player.play()
	# Alert nearby Korrax predators to loud footsteps!
	var sound_r: float = 175.0 if is_running else 84.0
	for pred: BasaltApexPredator in _predators:
		if is_instance_valid(pred):
			pred.notify_sound_stimulus(world_pos, sound_r, false)


func trigger_pebble_lure(origin_world: Vector2, facing_dir: Vector2) -> Dictionary:
	if _pebble_cd > 0.0:
		return {"ok": false, "reason": "cooldown"}
	_pebble_cd = PEBBLE_COOLDOWN_SEC
	var dir: Vector2 = facing_dir.normalized()
	if dir.length_squared() < 0.05:
		dir = Vector2.RIGHT
	var target: Vector2 = origin_world + dir * PEBBLE_THROW_DIST_PX
	target.x = clampf(target.x, PLAYABLE_MIN_WORLD.x + 12.0, PLAYABLE_MAX_WORLD.x - 12.0)
	target.y = clampf(target.y, PLAYABLE_MIN_WORLD.y + 12.0, PLAYABLE_MAX_WORLD.y - 12.0)
	_active_pebbles.append({
		"start": origin_world + Vector2(0.0, -18.0),
		"target": target,
		"t": 0.0,
		"duration": 0.36,
	})
	return {"ok": true, "target": target}


func trigger_sonic_deterrent(origin_world: Vector2) -> Dictionary:
	if _deterrent_cd > 0.0:
		return {"ok": false, "reason": "cooldown", "hits": 0, "neutralized": 0}
	_deterrent_cd = DETERRENT_COOLDOWN_SEC
	if _sfx_player != null:
		_sfx_player.stream = SFX_SONIC_DETERRENT
		_sfx_player.volume_db = -3.5
		_sfx_player.pitch_scale = 0.98 + randf() * 0.06
		_sfx_player.play()
	_active_rings.append({
		"pos": origin_world,
		"t": 0.0,
		"duration": 0.45,
		"max_r": DETERRENT_RANGE_PX,
		"color": Color(0.42, 0.96, 0.94, 0.90),
	})

	var hit_count: int = 0
	var neutralized_count: int = 0
	var any_wounded: bool = false
	for pred: BasaltApexPredator in _predators:
		if not is_instance_valid(pred) or not pred.is_alive():
			continue
		if pred.global_position.distance_to(origin_world) <= DETERRENT_RANGE_PX:
			var res: String = pred.apply_sonic_deterrent(origin_world, 1)
			if res != "ignored":
				hit_count += 1
				if res == "neutralized":
					neutralized_count += 1
				elif res == "wounded_stagger":
					any_wounded = true
	return {
		"ok": true,
		"hits": hit_count,
		"neutralized": neutralized_count,
		"wounded": any_wounded,
	}


func set_lighting_quality(quality_idx: int) -> void:
	_quality_preset = clampi(quality_idx, 0, 2)
	if _cloud_sprite != null:
		_cloud_sprite.visible = _quality_preset >= 1
	if _cloud_mat != null:
		_cloud_mat.set_shader_parameter("shadow_opacity", 0.20 if _quality_preset == 1 else 0.28)
	for idx: int in range(_wind_streaks.size()):
		var spr: Sprite2D = _wind_streaks[idx]
		if is_instance_valid(spr):
			spr.visible = (_quality_preset == 2) or (_quality_preset == 1 and (idx % 2) == 0)


func set_collision_debug(enabled: bool) -> void:
	_show_debug = enabled
	if _debug_layer != null:
		_debug_layer.visible = enabled
		_debug_layer.queue_redraw()


func get_predators() -> Array[BasaltApexPredator]:
	return _predators


func get_rift_hounds() -> Array[BasaltRiftHound]:
	return _rift_hounds


func get_nearest_predator_telemetry(world_pos: Vector2) -> Dictionary:
	var best_d: float = 999999.0
	var best_state: String = "NONE"
	var best_name: String = ""
	var alive_count: int = 0
	for pred: BasaltApexPredator in _predators:
		if not is_instance_valid(pred):
			continue
		if pred.is_alive():
			alive_count += 1
			var d: float = world_pos.distance_to(pred.global_position)
			if d < best_d:
				best_d = d
				best_state = pred.get_state_label()
				best_name = pred.display_name
	return {
		"alive_count": alive_count,
		"nearest_dist": best_d,
		"nearest_state": best_state,
		"nearest_name": best_name,
	}


func step_steppe(
	delta: float,
	player_pos: Vector2,
	player_is_crouching: bool,
	player_is_running: bool,
	player_speed: float
) -> void:
	_time_sec += delta
	_deterrent_cd = maxf(0.0, _deterrent_cd - delta)
	_pebble_cd = maxf(0.0, _pebble_cd - delta)

	var in_r05: bool = is_world_pos_in_r05(player_pos)
	var r05_weight: float = get_r05_blend_weight(player_pos)

	# 1. Step all 3 Korrax Basalt-Stalker Apex Predators!
	for pred: BasaltApexPredator in _predators:
		if is_instance_valid(pred):
			pred.step_predator(
				delta,
				player_pos,
				player_is_crouching,
				player_is_running,
				player_speed,
				in_r05
			)

	# 2. Step all 3 Preserved Rift-Hound Scouts (with live predator-avoidance!)
	for hound: BasaltRiftHound in _rift_hounds:
		if is_instance_valid(hound):
			hound.step_hound(delta, _predators, player_pos, player_is_crouching, player_is_running)

	# 3. Animate The Resonance Scar mineral veins, Snap-Burr Thistles & Wind-Grain Grass!
	for ap: Dictionary in _animated_props:
		var spr_v: Variant = ap.get("sprite", null)
		if spr_v is Sprite2D:
			var sp: Sprite2D = spr_v
			var fcount: int = _dict_int(ap, "frames", 4)
			var fps: float = _dict_float(ap, "fps", 4.0)
			var ph: float = _dict_float(ap, "phase", 0.0)
			sp.frame = posmod(int(floor(_time_sec * fps + ph)), fcount)

	for wg: Dictionary in _wind_grass_nodes:
		var gspr_v: Variant = wg.get("sprite", null)
		if gspr_v is Sprite2D:
			var gsp: Sprite2D = gspr_v
			var row: int = _dict_int(wg, "row", 0)
			var ph: float = _dict_float(wg, "phase", 0.0)
			var col: int = posmod(int(floor(_time_sec * 5.2 + ph * 6.0)), 6)
			gsp.frame_coords = Vector2i(col, row)

	# 4. Drift katabatic wind streaks cleanly across open steppe
	for idx: int in range(_wind_streaks.size()):
		var ws: Sprite2D = _wind_streaks[idx]
		if not is_instance_valid(ws) or not ws.visible:
			continue
		ws.position.x -= (96.0 + float(idx % 3) * 28.0) * delta
		ws.position.y += sin(_time_sec * 1.4 + float(idx)) * 6.0 * delta
		if ws.position.x < -80.0:
			ws.position.x = REGION_SIZE.x + 80.0
			ws.position.y = 220.0 + fmod(float(idx) * 147.0, 920.0)

	# 5. Update active Pebble Lure projectiles & Acoustic Ring VFX
	_step_pebbles_and_rings(delta)

	# 6. Crossfade spatial R05 soundscape cleanly with zero overlap mud
	_update_spatial_audio(player_pos, r05_weight)


func _step_pebbles_and_rings(delta: float) -> void:
	var needs_redraw: bool = not _active_pebbles.is_empty() or not _active_rings.is_empty()

	var pi: int = _active_pebbles.size() - 1
	while pi >= 0:
		var peb: Dictionary = _active_pebbles[pi]
		var t: float = _dict_float(peb, "t", 0.0) + delta
		var dur: float = _dict_float(peb, "duration", 0.36)
		peb["t"] = t
		if t >= dur:
			var land_pos: Vector2 = _dict_vec2(peb, "target", Vector2.ZERO)
			_on_pebble_landed(land_pos)
			_active_pebbles.remove_at(pi)
		pi -= 1

	var ri: int = _active_rings.size() - 1
	while ri >= 0:
		var ring: Dictionary = _active_rings[ri]
		var rt: float = _dict_float(ring, "t", 0.0) + delta
		var rdur: float = _dict_float(ring, "duration", 0.45)
		ring["t"] = rt
		if rt >= rdur:
			_active_rings.remove_at(ri)
		ri -= 1

	if needs_redraw and _effects_layer != null:
		_effects_layer.queue_redraw()


func _on_pebble_landed(land_pos: Vector2) -> void:
	if _sfx_player != null:
		_sfx_player.stream = SFX_PEBBLE_LURE
		_sfx_player.volume_db = -5.0
		_sfx_player.pitch_scale = 0.96 + randf() * 0.1
		_sfx_player.play()
	_active_rings.append({
		"pos": land_pos,
		"t": 0.0,
		"duration": 0.72,
		"max_r": 96.0,
		"color": Color(0.98, 0.84, 0.46, 0.90),
	})
	for pred: BasaltApexPredator in _predators:
		if is_instance_valid(pred):
			pred.notify_sound_stimulus(land_pos, 245.0, true)


func _update_spatial_audio(player_pos: Vector2, r05_weight: float) -> void:
	if _wind_player != null:
		var wind_db: float = lerpf(-52.0, -13.5, r05_weight)
		_wind_player.volume_db = wind_db

	if _flute_player != null:
		var d_ravine: float = player_pos.distance_to(WIND_FLUTE_RAVINE_WORLD)
		var d_l08: float = player_pos.distance_to(L08_MONOLITH_WORLD)
		var best_flute: float = minf(d_ravine, d_l08)
		var flute_w: float = clampf(1.0 - best_flute / 460.0, 0.0, 1.0) * r05_weight
		_flute_player.volume_db = lerpf(-56.0, -14.0, flute_w)

	if _scar_player != null:
		var d_scar: float = player_pos.distance_to(RESONANCE_SCAR_WORLD)
		var scar_w: float = clampf(1.0 - d_scar / 340.0, 0.0, 1.0) * r05_weight
		_scar_player.volume_db = lerpf(-58.0, -12.5, scar_w)


func _load_layout_json() -> void:
	if not FileAccess.file_exists(LAYOUT_JSON_PATH):
		push_warning("[R05] Missing layout JSON: " + LAYOUT_JSON_PATH)
		return
	var raw_text: String = FileAccess.get_file_as_string(LAYOUT_JSON_PATH)
	var parsed: Variant = JSON.parse_string(raw_text)
	if parsed is Dictionary:
		var d: Dictionary = parsed
		_layout_data = d


func _build_base_layers() -> void:
	_ground_layer = Node2D.new()
	_ground_layer.name = "GroundLayer"
	_ground_layer.z_index = -4
	add_child(_ground_layer)

	var floor_spr := Sprite2D.new()
	floor_spr.name = "R05SteppeFloor"
	floor_spr.texture = TEX_FLOOR
	floor_spr.centered = false
	floor_spr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_ground_layer.add_child(floor_spr)

	var horizon_spr := Sprite2D.new()
	horizon_spr.name = "R06QuartzHorizon"
	horizon_spr.texture = TEX_HORIZON
	horizon_spr.centered = false
	horizon_spr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	horizon_spr.z_index = 1
	_ground_layer.add_child(horizon_spr)

	_decals_layer = Node2D.new()
	_decals_layer.name = "DecalsLayer"
	_decals_layer.z_index = -3
	add_child(_decals_layer)

	_grass_layer = Node2D.new()
	_grass_layer.name = "WindGrassLayer"
	_grass_layer.z_index = -2
	add_child(_grass_layer)

	_colliders_layer = Node2D.new()
	_colliders_layer.name = "TerrainColliders"
	add_child(_colliders_layer)

	_effects_layer = Node2D.new()
	_effects_layer.name = "EffectsOverlay"
	_effects_layer.z_index = 25
	_effects_layer.draw.connect(_draw_effects_overlay)
	add_child(_effects_layer)

	_debug_layer = Node2D.new()
	_debug_layer.name = "CollisionDebugOverlay"
	_debug_layer.z_index = 40
	_debug_layer.visible = false
	_debug_layer.draw.connect(_draw_debug_overlay)
	add_child(_debug_layer)


func _build_terrain_colliders() -> void:
	var cols_v: Variant = _layout_data.get("colliders", [])
	if not (cols_v is Array):
		return
	var cols_arr: Array = cols_v
	for item_v: Variant in cols_arr:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v
		var cx: float = _dict_float(item, "x", 0.0)
		var cy: float = _dict_float(item, "y", 0.0)
		var cw: float = _dict_float(item, "w", 24.0)
		var ch: float = _dict_float(item, "h", 16.0)
		var body := StaticBody2D.new()
		body.name = "Col_" + _dict_str(item, "id", "terrain")
		body.position = Vector2(cx, cy)
		body.collision_layer = 1 # Layer 1: world_solid
		body.collision_mask = 0
		var cs := CollisionShape2D.new()
		var rect_shape := RectangleShape2D.new()
		rect_shape.size = Vector2(cw, ch)
		cs.shape = rect_shape
		body.add_child(cs)
		_colliders_layer.add_child(body)
		_debug_rects.append(Rect2(cx - cw * 0.5, cy - ch * 0.5, cw, ch))


func _build_wind_grass_field() -> void:
	_wind_mat = ShaderMaterial.new()
	_wind_mat.shader = SHADER_WIND
	_wind_mat.set_shader_parameter("wind_strength", 1.7)
	_wind_mat.set_shader_parameter("wind_speed", 2.9)

	var grass_v: Variant = _layout_data.get("windGrass", [])
	if not (grass_v is Array):
		return
	var grass_arr: Array = grass_v
	for idx: int in range(grass_arr.size()):
		# Keep Intel HD 3000 draw calls lean: render every 2nd tuft as live animated Sprite2D
		if (idx % 2) != 0:
			continue
		var g_v: Variant = grass_arr[idx]
		if not (g_v is Dictionary):
			continue
		var g: Dictionary = g_v
		var gx: float = _dict_float(g, "x", 0.0)
		var gy: float = _dict_float(g, "y", 0.0)
		var row: int = clampi(_dict_int(g, "row", 0), 0, 2)
		var ph: float = _dict_float(g, "phase", 0.0)
		var spr := Sprite2D.new()
		spr.texture = TEX_GRASS_SHEET
		spr.hframes = 6
		spr.vframes = 3
		spr.frame_coords = Vector2i(0, row)
		spr.centered = true
		spr.offset = Vector2(0.0, -10.0)
		spr.position = Vector2(gx, gy)
		spr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		_grass_layer.add_child(spr)
		_wind_grass_nodes.append({"sprite": spr, "row": row, "phase": ph})


func _build_ysort_props(ysort_target: Node2D) -> void:
	var props_v: Variant = _layout_data.get("props", [])
	if not (props_v is Array):
		return
	var props_arr: Array = props_v
	for item_v: Variant in props_arr:
		if not (item_v is Dictionary):
			continue
		var p: Dictionary = item_v
		var pid: String = _dict_str(p, "id", "prop")
		var spr_name: String = _dict_str(p, "sprite", "")
		var lx: float = _dict_float(p, "x", 0.0)
		var ly: float = _dict_float(p, "y", 0.0)
		var flip_x: bool = _dict_bool(p, "flipX", false)
		var layer_name: String = _dict_str(p, "layer", "ysort")
		var col_w: float = _dict_float(p, "colW", 0.0)
		var col_h: float = _dict_float(p, "colH", 0.0)

		var tex: Texture2D = _load_steppe_texture(spr_name)
		if tex == null:
			continue

		var is_scar_anim: bool = spr_name == "r05_resonance_scar_anim_164x156_4x1"
		var is_thistle_anim: bool = spr_name == "r05_snap_burr_thistle_large"
		var final_tex: Texture2D = tex
		var hframes: int = 1
		if is_scar_anim:
			hframes = 4
		elif is_thistle_anim:
			var sway_tex: Texture2D = _load_steppe_texture("r05_thistle_sway_52x48_4x1")
			if sway_tex != null:
				final_tex = sway_tex
				hframes = 4

		if layer_name == "ground_decal":
			var dec := Sprite2D.new()
			dec.name = "Decal_" + pid
			dec.texture = final_tex
			dec.flip_h = flip_x
			dec.position = Vector2(lx, ly)
			dec.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			_decals_layer.add_child(dec)
			continue

		var root_node: Node2D = StaticBody2D.new() if (col_w > 0.0 and col_h > 0.0) else Node2D.new()
		root_node.name = "R05_" + pid
		root_node.position = WORLD_ORIGIN + Vector2(lx, ly)
		if root_node is StaticBody2D:
			var sb: StaticBody2D = root_node
			sb.collision_layer = 1 # Layer 1: world_solid
			sb.collision_mask = 0
			var cs := CollisionShape2D.new()
			var rshape := RectangleShape2D.new()
			rshape.size = Vector2(col_w, col_h)
			cs.shape = rshape
			cs.position = Vector2(0.0, -col_h * 0.35)
			sb.add_child(cs)
			_debug_rects.append(Rect2(lx - col_w * 0.5, ly - col_h * 0.85, col_w, col_h))

		var spr := Sprite2D.new()
		spr.texture = final_tex
		spr.hframes = hframes
		spr.flip_h = flip_x
		spr.centered = true
		var frame_h: float = float(final_tex.get_height())
		spr.offset = Vector2(0.0, -frame_h * 0.5 + 6.0)
		spr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		if is_thistle_anim and _wind_mat != null:
			spr.material = _wind_mat
		root_node.add_child(spr)
		ysort_target.add_child(root_node)

		if hframes > 1:
			_animated_props.append({
				"sprite": spr,
				"frames": hframes,
				"fps": 2.8 if is_scar_anim else 4.2,
				"phase": fmod(lx * 0.017, 4.0),
			})


func _build_predators_and_hounds(ysort_target: Node2D) -> void:
	var preds_v: Variant = _layout_data.get("apexPredators", [])
	if preds_v is Array:
		var preds_arr: Array = preds_v
		for p_v: Variant in preds_arr:
			if not (p_v is Dictionary):
				continue
			var pd: Dictionary = p_v
			var pred := BasaltApexPredator.new()
			pred.name = "Pred_" + _dict_str(pd, "id", "stalker")
			ysort_target.add_child(pred)

			var home_w: Vector2 = _pair_to_vec2(pd.get("worldHome", [3315.0, 122.0]))
			var wps: Array[Vector2] = []
			var wps_v: Variant = pd.get("localPatrolWaypoints", [])
			if wps_v is Array:
				var wps_arr: Array = wps_v
				for wp_v: Variant in wps_arr:
					wps.append(WORLD_ORIGIN + _pair_to_vec2(wp_v))

			pred.configure_territory(
				_dict_str(pd, "id", "stalker"),
				_dict_str(pd, "displayName", "Korrax Basalt-Stalker"),
				home_w,
				wps,
				_dict_float(pd, "territoryRadius", 300.0),
				_dict_float(pd, "visionRange", 215.0),
				_dict_float(pd, "hearingRange", 175.0),
				_dict_bool(pd, "facingLeft", true)
			)
			pred.player_struck.connect(_on_predator_struck_player)
			pred.predator_neutralized.connect(_on_predator_neutralized)
			_predators.append(pred)

	var hounds_v: Variant = _layout_data.get("riftHounds", [])
	if hounds_v is Array:
		var hounds_arr: Array = hounds_v
		for h_v: Variant in hounds_arr:
			if not (h_v is Dictionary):
				continue
			var hd: Dictionary = h_v
			var hound := BasaltRiftHound.new()
			hound.name = "Hound_" + _dict_str(hd, "id", "rift_hound")
			ysort_target.add_child(hound)
			var h_home: Vector2 = _pair_to_vec2(hd.get("worldHome", [2645.0, 450.0]))
			hound.configure_hound(
				_dict_str(hd, "id", "rift_hound"),
				h_home,
				_dict_float(hd, "patrolRadius", 60.0),
				_dict_float(hd, "alertPredatorRadius", 195.0),
				_dict_float(hd, "fleePredatorRadius", 142.0),
				PLAYABLE_MIN_WORLD + Vector2(36.0, 36.0),
				PLAYABLE_MAX_WORLD - Vector2(36.0, 36.0)
			)
			_rift_hounds.append(hound)


func _build_atmosphere_layers() -> void:
	_atmosphere_layer = Node2D.new()
	_atmosphere_layer.name = "SteppeAtmosphere"
	_atmosphere_layer.z_index = 20
	add_child(_atmosphere_layer)

	_cloud_mat = ShaderMaterial.new()
	_cloud_mat.shader = SHADER_CLOUD
	_cloud_mat.set_shader_parameter("shadow_opacity", 0.22)

	_cloud_sprite = Sprite2D.new()
	_cloud_sprite.name = "KatabaticCloudShadows"
	_cloud_sprite.texture = TEX_CLOUD_BAND
	_cloud_sprite.centered = false
	_cloud_sprite.scale = Vector2(REGION_SIZE.x / 512.0, REGION_SIZE.y / 256.0)
	_cloud_sprite.material = _cloud_mat
	_atmosphere_layer.add_child(_cloud_sprite)

	# Restrained drifting dry steppe wind streaks (only 10 lightweight sprites!)
	for i: int in range(10):
		var ws := Sprite2D.new()
		ws.texture = TEX_WIND_STREAKS
		ws.hframes = 1
		ws.vframes = 2
		ws.frame = i % 2
		ws.position = Vector2(fmod(float(i) * 231.0, REGION_SIZE.x), 210.0 + fmod(float(i) * 103.0, 960.0))
		ws.modulate = Color(1.0, 0.96, 0.88, 0.34)
		ws.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		_atmosphere_layer.add_child(ws)
		_wind_streaks.append(ws)


func _build_audio_players() -> void:
	_wind_player = AudioStreamPlayer.new()
	_wind_player.name = "R05KatabaticWind"
	_wind_player.bus = "Tier5_Atmosphere"
	_wind_player.stream = AMB_KATABATIC
	_wind_player.volume_db = -52.0
	add_child(_wind_player)
	_wind_player.finished.connect(_loop_wind)
	_wind_player.play()

	_flute_player = AudioStreamPlayer.new()
	_flute_player.name = "R05WindFlute"
	_flute_player.bus = "Tier3_World"
	_flute_player.stream = AMB_WIND_FLUTE
	_flute_player.volume_db = -56.0
	add_child(_flute_player)
	_flute_player.finished.connect(_loop_flute)
	_flute_player.play()

	_scar_player = AudioStreamPlayer.new()
	_scar_player.name = "R05ResonanceScarHum"
	_scar_player.bus = "Tier3_World"
	_scar_player.stream = AMB_SCAR_HUM
	_scar_player.volume_db = -58.0
	add_child(_scar_player)
	_scar_player.finished.connect(_loop_scar)
	_scar_player.play()

	_sfx_player = AudioStreamPlayer.new()
	_sfx_player.name = "R05SteppeSfx"
	_sfx_player.bus = "Tier2_Action"
	add_child(_sfx_player)


func _loop_wind() -> void:
	if _wind_player != null:
		_wind_player.play()


func _loop_flute() -> void:
	if _flute_player != null:
		_flute_player.play()


func _loop_scar() -> void:
	if _scar_player != null:
		_scar_player.play()


func _register_r05_codex_entries() -> void:
	var raw_v: Variant = _layout_data.get("codexEntries", [])
	if not (raw_v is Array):
		return
	var raw_arr: Array = raw_v
	var codex_list: Array[Dictionary] = []
	for item_v: Variant in raw_arr:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v
		var cat: String = _dict_str(item, "category", "R05")
		var kind_str: String = "harmonic" if (cat.contains("Landmark") or cat.contains("Geology")) else "organic"
		codex_list.append({
			"id": _dict_str(item, "id", ""),
			"name": _dict_str(item, "title", "Basalt Steppe Feature"),
			"region": "Basalt Steppe",
			"kind": kind_str,
			"pos": _pair_to_vec2(item.get("worldPos", [2088.0, 466.0])),
			"radius": _dict_float(item, "radius", 96.0),
			"interior_only": false,
			"linked_id": "waystone_spiral",
			"scan_note": _dict_str(item, "scanText", ""),
			"sample_note": _dict_str(item, "sampleText", ""),
		})
	FieldCodex.register_regional_entries("r05_basalt_steppe", codex_list)


func _on_predator_struck_player(p_id: String, hit_origin: Vector2, knockback_dir: Vector2) -> void:
	player_hit_by_predator.emit(p_id, hit_origin, knockback_dir)


func _on_predator_neutralized(p_id: String, world_pos: Vector2) -> void:
	predator_neutralized_event.emit(p_id, world_pos)


func _draw_effects_overlay() -> void:
	for peb: Dictionary in _active_pebbles:
		var start_p: Vector2 = _dict_vec2(peb, "start", Vector2.ZERO) - WORLD_ORIGIN
		var end_p: Vector2 = _dict_vec2(peb, "target", Vector2.ZERO) - WORLD_ORIGIN
		var t: float = clampf(_dict_float(peb, "t", 0.0) / maxf(0.01, _dict_float(peb, "duration", 0.36)), 0.0, 1.0)
		var cur: Vector2 = start_p.lerp(end_p, t)
		var arc_h: float = sin(t * PI) * 28.0
		_effects_layer.draw_circle(cur, 2.2, Color(0.12, 0.08, 0.16, 0.36))
		_effects_layer.draw_circle(cur - Vector2(0.0, arc_h), 2.8, Color(0.95, 0.85, 0.56, 1.0))

	for ring: Dictionary in _active_rings:
		var center: Vector2 = _dict_vec2(ring, "pos", Vector2.ZERO) - WORLD_ORIGIN
		var t: float = clampf(_dict_float(ring, "t", 0.0) / maxf(0.01, _dict_float(ring, "duration", 0.45)), 0.0, 1.0)
		var max_r: float = _dict_float(ring, "max_r", 96.0)
		var col: Color = _dict_color(ring, "color", Color(0.45, 0.96, 0.94, 0.9))
		col.a *= (1.0 - t)
		_effects_layer.draw_arc(center, max_r * t, 0.0, TAU, 36, col, 2.2)


func _draw_debug_overlay() -> void:
	if not _show_debug:
		return
	for rect: Rect2 in _debug_rects:
		_debug_layer.draw_rect(rect, Color(1.0, 0.36, 0.24, 0.28), true)
		_debug_layer.draw_rect(rect, Color(1.0, 0.62, 0.38, 0.85), false, 1.2)
	for pred: BasaltApexPredator in _predators:
		if not is_instance_valid(pred):
			continue
		var lp: Vector2 = pred.global_position - WORLD_ORIGIN
		_debug_layer.draw_arc(lp, pred.vision_range, 0.0, TAU, 28, Color(1.0, 0.25, 0.2, 0.45), 1.0)
		_debug_layer.draw_arc(pred.home_pos - WORLD_ORIGIN, pred.territory_radius, 0.0, TAU, 32, Color(0.95, 0.78, 0.28, 0.3), 1.0)


func _disable_child_colliders(node: Node) -> void:
	for child: Node in node.get_children():
		if child is CollisionShape2D:
			var cs: CollisionShape2D = child
			cs.set_deferred("disabled", true)
		elif child is CollisionPolygon2D:
			var cp: CollisionPolygon2D = child
			cp.set_deferred("disabled", true)


func _load_steppe_texture(stem: String) -> Texture2D:
	if stem.is_empty():
		return null
	if _texture_cache.has(stem):
		var cached_v: Variant = _texture_cache.get(stem, null)
		if cached_v is Texture2D:
			var cached_t: Texture2D = cached_v
			return cached_t
	var full_path: String = SPRITE_DIR + stem + ".png"
	if not ResourceLoader.exists(full_path):
		push_warning("[R05] Missing texture: " + full_path)
		return null
	var res: Resource = ResourceLoader.load(full_path)
	if res is Texture2D:
		var tex: Texture2D = res
		_texture_cache[stem] = tex
		return tex
	return null


func _pair_to_vec2(val: Variant) -> Vector2:
	if val is Array:
		var arr: Array = val
		if arr.size() >= 2:
			return Vector2(float(arr[0]), float(arr[1]))
	return Vector2.ZERO


func _dict_str(d: Dictionary, key: String, fallback: String = "") -> String:
	var v: Variant = d.get(key, fallback)
	if v == null:
		return fallback
	return str(v)


func _dict_bool(d: Dictionary, key: String, fallback: bool = false) -> bool:
	var v: Variant = d.get(key, fallback)
	if v is bool:
		var b: bool = v
		return b
	return fallback


func _dict_int(d: Dictionary, key: String, fallback: int = 0) -> int:
	var v: Variant = d.get(key, fallback)
	if v is int:
		var iv: int = v
		return iv
	if v is float:
		var fv: float = v
		return int(fv)
	return fallback


func _dict_float(d: Dictionary, key: String, fallback: float = 0.0) -> float:
	var v: Variant = d.get(key, fallback)
	if v is float:
		var fv: float = v
		return fv
	if v is int:
		var iv: int = v
		return float(iv)
	return fallback


func _dict_vec2(d: Dictionary, key: String, fallback: Vector2 = Vector2.ZERO) -> Vector2:
	var v: Variant = d.get(key, fallback)
	if v is Vector2:
		var vec: Vector2 = v
		return vec
	return fallback


func _dict_color(d: Dictionary, key: String, fallback: Color) -> Color:
	var v: Variant = d.get(key, fallback)
	if v is Color:
		var c: Color = v
		return c
	return fallback
