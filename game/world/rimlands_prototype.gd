class_name RimlandsPrototype
extends Node2D
## VERDANT SIGNAL — Unified Production Playable World (V11.0 The Art of Immersion).
##
## Directly connects the Broken Shore crash-site opening region (Zones A-F, y=1344..2880)
## continuously north into the approved V8.0 Living Forest Sanctuary (y=0..1536) in a single
## seamless 2304x2880 Y-sorted world with zero loading screens or teleport cuts:
##   - Preserves deterministic 3x3 WorldChunkStreamer (9/9 active chunks) & unmodified 88x88 Mara
##   - Runs all V8.0 Living Forest, V9.0 Broken Shore, and V10.0 Living World systems
##   - Adds V11.0 Immersion Layer: FieldCodex (27 discoveries + 4 Emergent Field Insights),
##     AcousticEchoVfx harmonic replies & cross-node relay echoes, contextual proximity prompts,
##     poetic region whispers, Field Journal ([Tab]/[J]), CaveReverb interior/arch routing,
##     spatial piezo-harmonic landmark drones, stealth-aware fauna & metallic-blight traces.

const GLF_CHUNK_VALIDATION: GDScript = preload("res://world/great_living_forest/chunk_validation.gd")
const BOOT_SCENE_PATH: String = "res://scenes/boot/main.tscn"
const HUD_REFRESH_INTERVAL: float = 0.14
const REGION_WHISPER_COOLDOWN: float = 2.4
const R05_CORRIDOR_MIN_Y: float = 365.0
const R05_CORRIDOR_MAX_Y: float = 565.0
const R05_MAX_SUIT_INTEGRITY: int = 3
# The last known authored legacy collision set, used only if its manifest is
# missing or invalid. This keeps the old rim and hazards rather than opening
# the world with no forest boundaries. Future edits must update both sources.
const GLF_FALLBACK_BOUNDARIES: Array[Dictionary] = [
	{"id":"river_deep_upper_pool", "x":-18, "y":-1245, "w":236, "h":175, "kind":"waterfall"},
	{"id":"river_deep_gorge_n", "x":-67, "y":-1028, "w":96, "h":282, "kind":"deep_water"},
	{"id":"river_deep_gorge_s", "x":-230, "y":-616, "w":96, "h":204, "kind":"deep_water"},
	{"id":"north_rim_west", "x":-512, "y":-1536, "w":1024, "h":160, "kind":"cliff"},
	{"id":"north_rim_east", "x":512, "y":-1536, "w":1536, "h":120, "kind":"boundary_ridge"},
	{"id":"west_canyon_rim", "x":-512, "y":-1376, "w":86, "h":1376, "kind":"cliff"},
	{"id":"east_r05_buffer_ridge", "x":1806, "y":-1416, "w":242, "h":1416, "kind":"boundary_ridge"},
	{"id":"sw_marsh_threshold", "x":-512, "y":-44, "w":840, "h":120, "kind":"boundary_ridge"},
]

var _mood_index: int = 0
var _hud_timer: float = 0.0
var _region_cooldown: float = 0.0
var _current_region_name: String = ""
var _adapter_short: String = "unknown"
var _last_scan_text: String = "Q Scan | E Sample | C Stealth | R Pebble Lure | F Sonic Deterrent | Tab Journal"
var _magical_lighting: MagicalWorldLighting = null
var _suit_integrity: int = R05_MAX_SUIT_INTEGRITY
var _suit_invuln_timer: float = 0.0
var _suit_regen_timer: float = 0.0
var _r05_warp_cycle: int = 0
var _glf_warp_cycle: int = 0
var _v1611_expansion_available: bool = false
var _v161_profile_enabled: bool = false
var _v161_profile_frames: Array[float] = []
var _glf_ambient_players: Array[AudioStreamPlayer2D] = []

@onready var _world_streamer: WorldChunkStreamer = $WorldChunkStreamer
@onready var _living_forest: VerdantLivingForest = $VerdantLivingForest
@onready var _broken_shore: VerdantBrokenShore = $VerdantBrokenShore
@onready var _basalt_steppe: VerdantBasaltSteppe = $VerdantBasaltSteppe
@onready var _player: PlayerController = $WorldChunkStreamer/YSortWorldLayer/Player
@onready var _vfx_layer: Node2D = $VfxLayer
@onready var _time_modulate: CanvasModulate = $TimeModulate
@onready var _hud: PrototypeHud = $PrototypeHud


func _ready() -> void:
	GameState.set_phase(&"verdant_broken_shore_world")
	_adapter_short = _build_adapter_label()

	var ysort_target: Node2D = _living_forest.get_ysort_world()
	_world_streamer.configure_great_forest(ysort_target, self)
	_player.stream_motion_guard = _world_streamer.limit_player_motion
	_open_northern_gateway()
	_build_great_forest_boundaries()
	_mount_great_forest_ambience()
	_broken_shore.mount_into_unified_ysort(ysort_target)
	_basalt_steppe.open_rimlands_ne_corridor(_living_forest)
	_basalt_steppe.mount_into_unified_ysort(ysort_target)
	if _player.get_parent() != ysort_target:
		_player.reparent(ysort_target, false)

	_player.position = VerdantBrokenShore.DEFAULT_SPAWN_POS
	_player.set_facing_row(PlayerController.DIR_RIGHT)
	_player.reset_physics_interpolation()
	_living_forest.bind_player(_player)

	_player.acoustic_pulse_emitted.connect(_on_player_acoustic_pulse)
	_player.water_ripple_requested.connect(_on_player_water_ripple)
	_player.field_sample_requested.connect(_on_player_field_sample)
	_player.footstep_triggered.connect(_on_player_footstep)
	_basalt_steppe.player_hit_by_predator.connect(_on_player_hit_by_predator)
	_basalt_steppe.predator_neutralized_event.connect(_on_predator_neutralized)

	_world_streamer.update_around_world_pos(_player.global_position)
	_mount_magical_world_lighting()
	if _magical_lighting != null:
		_basalt_steppe.set_lighting_quality(_magical_lighting.get_quality_preset())
	_apply_lighting_mood()
	_broken_shore.step_broken_shore(0.016, _player)
	_living_forest.step_living_ecosystem(0.016, _player, false)
	_basalt_steppe.step_steppe(0.016, _player.global_position, false, false, 0.0)
	_sync_unified_player_atmosphere(_player.global_position)

	var user_args: PackedStringArray = OS.get_cmdline_user_args()
	_v161_profile_enabled = "--v161-profile" in user_args
	if "--r05-start" in user_args:
		_warp_to_r05_zone(0)
	else:
		_current_region_name = _broken_shore.get_region_display_name(_player.global_position)
		_hud.announce_region(_current_region_name)

	if "--capture-v161-proofs" in user_args:
		call_deferred("_run_v161_capture")
	elif "--capture-v152-proofs" in user_args:
		call_deferred("_run_automated_v152_capture")
	elif "--capture-production-proofs" in user_args:
		call_deferred("_run_automated_production_capture")


func _exit_tree() -> void:
	# The AudioDirector is an autoload; scene-owned ambient loops would
	# otherwise keep playing after returning from the world to the boot screen.
	if is_instance_valid(AudioDirector):
		AudioDirector.stop_world_ambience()
		AudioDirector.stop_world_effects()
	for emitter: AudioStreamPlayer2D in _glf_ambient_players:
		if is_instance_valid(emitter):
			emitter.stop()
	_glf_ambient_players.clear()


func _process(delta: float) -> void:
	if not _v161_profile_enabled:
		return
	_v161_profile_frames.append(delta * 1000.0)
	if delta >= 0.05:
		print("[V161 PROFILE] slow_frame frame=%d delta_ms=%.3f center=%s" % [Engine.get_process_frames(), delta * 1000.0, str(_world_streamer.get_center_chunk())])
	if _v161_profile_frames.size() >= 600:
		_v161_profile_frames.sort()
		var count: int = _v161_profile_frames.size()
		print("[V161 PROFILE] frame ms median=%.3f p95=%.3f p99=%.3f max=%.3f (%d frames)" % [
			_v161_profile_frames[count / 2], _v161_profile_frames[int(float(count) * 0.95)],
			_v161_profile_frames[int(float(count) * 0.99)], _v161_profile_frames[count - 1], count
		])
		print("[V161 PROFILE] chunks=%d streamed_nodes=%d all_nodes=%.0f static_bytes=%.0f video_bytes=%.0f" % [
			_world_streamer.get_active_chunk_count(), _world_streamer.get_streamed_node_count(),
			Performance.get_monitor(Performance.OBJECT_NODE_COUNT), Performance.get_monitor(Performance.MEMORY_STATIC),
			Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED)
		])
		_v161_profile_frames.clear()


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("open_field_codex"):
		_hud.toggle_field_journal()
		return

	if event.is_action_pressed("use_tool_primary"):
		_handle_sonic_deterrent_tool()
		return

	if event.is_action_pressed("use_tool_secondary"):
		_handle_pebble_lure_tool()
		return

	if event is InputEventKey:
		var key_ev: InputEventKey = event as InputEventKey
		if not key_ev.pressed or key_ev.echo:
			return
		match key_ev.keycode:
			KEY_J:
				_hud.toggle_field_journal()
			KEY_T, KEY_F5:
				_mood_index = (_mood_index + 1) % VerdantLivingForest.MOOD_NAMES.size()
				_apply_lighting_mood()
			KEY_L:
				if _magical_lighting != null:
					_magical_lighting.cycle_quality_preset()
					_basalt_steppe.set_lighting_quality(_magical_lighting.get_quality_preset())
			KEY_B:
				if _magical_lighting != null:
					var next_on: bool = not _magical_lighting.is_lighting_enabled()
					_magical_lighting.set_lighting_enabled(next_on)
					_living_forest.set_legacy_sunbeams_scale(0.18 if next_on else 1.0)
			KEY_F3:
				_hud.toggle_telemetry()
			KEY_F4:
				var dbg_on: bool = _broken_shore.toggle_collision_debug()
				_living_forest.set_collision_debug(dbg_on)
				_basalt_steppe.set_collision_debug(dbg_on)
			KEY_F6, KEY_G:
				_broken_shore.trigger_wind_gust(3.0)
				_living_forest.trigger_wind_gust(3.0)
			KEY_F8:
				_warp_great_forest(_glf_warp_cycle)
				_glf_warp_cycle = (_glf_warp_cycle + 1) % 5
			KEY_F7:
				_warp_to_r05_zone(_r05_warp_cycle)
				_r05_warp_cycle = (_r05_warp_cycle + 1) % 5
			KEY_1:
				_warp_to_zone(0)
			KEY_2:
				_warp_to_zone(1)
			KEY_3:
				_warp_to_zone(2)
			KEY_4:
				_warp_to_zone(3)
			KEY_5:
				_warp_to_zone(4)
			KEY_6:
				_warp_to_zone(5)
			KEY_7:
				_warp_to_zone(6)
			KEY_8:
				_warp_to_zone(7)
			KEY_9:
				_warp_to_forest_zone(4)
			KEY_0:
				_warp_to_r05_zone(0)
			KEY_F9:
				_save_production_capture("prod_v152_manual_640x360.png")
			KEY_ESCAPE:
				if _hud.is_journal_open():
					_hud.set_journal_open(false)
					return
				var err: Error = get_tree().change_scene_to_file(BOOT_SCENE_PATH)
				if err != OK:
					push_warning("Could not return to boot scene: %d" % err)


func _physics_process(delta: float) -> void:
	_suit_invuln_timer = maxf(0.0, _suit_invuln_timer - delta)
	if _suit_integrity < R05_MAX_SUIT_INTEGRITY:
		_suit_regen_timer -= delta
		if _suit_regen_timer <= 0.0:
			_suit_integrity = mini(R05_MAX_SUIT_INTEGRITY, _suit_integrity + 1)
			_suit_regen_timer = 7.5

	var clamp_motion: Vector2 = _clamp_player_to_unified_world(_player.position) - _player.position
	_player.position += _world_streamer.limit_player_motion(_player.global_position, clamp_motion)
	_world_streamer.update_around_world_pos(_player.global_position)

	var ppos: Vector2 = _player.global_position
	_update_unified_camera_limits(ppos)

	var in_r05: bool = _basalt_steppe.is_world_pos_in_r05(ppos)
	var in_shore: bool = (not in_r05) and _broken_shore.is_position_in_broken_shore(ppos)
	var surf: String = (
		_basalt_steppe.get_surface_type_at(ppos)
		if in_r05
		else (
			_broken_shore.get_surface_type_at(ppos)
			if in_shore
			else _living_forest.get_surface_type_at(ppos)
		)
	)
	var speed_mul: float = (
		1.0
		if in_r05
		else (
			_broken_shore.compute_terrain_speed_multiplier(ppos)
			if in_shore
			else _living_forest.compute_terrain_speed_multiplier(ppos)
		)
	)
	if ppos.y >= -318.0 and ppos.y <= -194.0 and ppos.x >= -288.0 and ppos.x <= 108.0:
		surf = "shallow_water"
		speed_mul = minf(speed_mul, 0.78)
	_player.set_surface_type(surf)
	_player.set_terrain_speed_multiplier(speed_mul)

	_broken_shore.step_broken_shore(delta, _player)
	_living_forest.step_living_ecosystem(delta, _player, false)
	_basalt_steppe.step_steppe(
		delta,
		ppos,
		_player.is_crouching,
		_player.is_running,
		_player.velocity.length()
	)
	if _magical_lighting != null:
		_magical_lighting.step_lighting(delta)
	_sync_unified_player_atmosphere(ppos)

	if _region_cooldown > 0.0:
		_region_cooldown = maxf(0.0, _region_cooldown - delta)

	_hud_timer += delta
	if _hud_timer >= HUD_REFRESH_INTERVAL:
		_hud_timer = 0.0
		_refresh_exploration_prompts(ppos, in_shore, in_r05)
		_refresh_hud(delta, surf, in_shore, in_r05)


func _sync_unified_player_atmosphere(ppos: Vector2) -> void:
	var ecotone_t: float = clampf((ppos.y - 1360.0) / 220.0, 0.0, 1.0)
	var r05_t: float = _basalt_steppe.get_r05_blend_weight(ppos)
	var forest_tint: Color = _living_forest.compute_forest_player_tint(ppos)
	var coastal_tint: Color = _broken_shore.compute_coastal_player_tint(ppos)
	var steppe_tint: Color = Color(1.04, 1.01, 0.94, 1.0)
	var base_tint: Color = forest_tint.lerp(coastal_tint, ecotone_t).lerp(steppe_tint, r05_t)
	if _magical_lighting != null and _magical_lighting.is_lighting_enabled() and r05_t < 0.85:
		var light_tint: Color = _magical_lighting.compute_player_tint(ppos)
		base_tint = base_tint.lerp(light_tint, 0.55 * (1.0 - r05_t))
	if _suit_invuln_timer > 0.0 and int(floor(_suit_invuln_timer * 18.0)) % 2 == 0:
		base_tint = Color(1.35, 0.72, 0.62, 1.0)
	_player.set_lighting_tint(base_tint)

	var occluded: bool = (
		(r05_t < 0.5 and _living_forest.compute_forest_player_occlusion(ppos))
		or _broken_shore.compute_coastal_player_occlusion(ppos)
	)
	_player.set_occluded_peek(occluded)

	var in_interior: bool = _broken_shore.is_in_meridian_interior()
	var in_reverb_space: bool = in_interior or _living_forest.is_under_root_arch()
	AudioDirector.set_interior_reverb(in_reverb_space)

	var gust: float = maxf(
		_living_forest.get_current_gust_strength(),
		_broken_shore.get_current_gust_strength()
	)
	AudioDirector.update_biome_ambience(ppos.y, gust, in_interior)

	var landmark_prox: float = maxf(
		_broken_shore.get_harmonic_landmark_proximity(ppos),
		_living_forest.get_harmonic_landmark_proximity(ppos)
	)
	AudioDirector.update_landmark_resonance(landmark_prox, _living_forest.is_twilight_biolum_mood())


func _refresh_exploration_prompts(ppos: Vector2, in_shore: bool, in_r05: bool = false) -> void:
	# 1. Poetic region arrival whispers (with gentle hysteresis cooldown)
	var region_name: String = (
		_basalt_steppe.get_r05_zone_name(ppos)
		if in_r05
		else (
			_broken_shore.get_region_display_name(ppos)
			if in_shore
			else _living_forest.get_region_display_name(ppos)
		)
	)
	if region_name != _current_region_name and _region_cooldown <= 0.0:
		_current_region_name = region_name
		_region_cooldown = REGION_WHISPER_COOLDOWN
		_hud.announce_region(region_name)

	# 2. Unobtrusive contextual proximity prompt for nearest valid discovery
	var in_interior: bool = _broken_shore.is_in_meridian_interior()
	var nearest: Dictionary = FieldCodex.find_nearest_interactable(ppos, in_interior)
	if nearest.is_empty():
		if in_r05:
			var pt: Dictionary = _basalt_steppe.get_nearest_predator_telemetry(ppos)
			var pdist: float = float(pt.get("nearest_dist", 9999.0))
			var pstate: String = str(pt.get("nearest_state", "NONE"))
			if pdist < 260.0 and pstate != "NONE":
				_hud.update_proximity_prompt(
					"KORRAX [%s]  •  [C] Stealth  •  [R] Pebble Lure  •  [F] Sonic Burst  •  Suit %d/%d"
					% [pstate, _suit_integrity, R05_MAX_SUIT_INTEGRITY]
				)
				return
		_hud.update_proximity_prompt("")
		return
	var sid: String = str(nearest.get("id", ""))
	var sname: String = str(nearest.get("name", ""))
	if GameState.is_site_sampled(sid):
		_hud.update_proximity_prompt("✓ %s  •  [Q] Re-Scan  •  [Tab/J] Journal" % sname)
	elif GameState.is_site_scanned(sid):
		_hud.update_proximity_prompt("[E] Sample: %s  •  [Q] Acoustic Scan" % sname)
	else:
		_hud.update_proximity_prompt("[Q] Acoustic Scan  •  [E] Sample: %s" % sname)


func _refresh_hud(delta: float, surf: String, in_shore: bool, in_r05: bool = false) -> void:
	var fps: float = Engine.get_frames_per_second()
	var frame_ms: float = delta * 1000.0
	var chunk_c: Vector2i = _world_streamer.get_center_chunk()
	var vis_tufts: int = _broken_shore.get_visible_tuft_count() + _living_forest.get_visible_tuft_count()
	var tot_tufts: int = _broken_shore.get_total_tuft_count() + _living_forest.get_total_tuft_count()
	var bent_tufts: int = _broken_shore.get_active_bent_tuft_count() + _living_forest.get_active_bent_tuft_count()
	var zone_label: String = (
		("R05 Steppe: " + _basalt_steppe.get_r05_zone_name(_player.global_position))
		if in_r05
		else (
			_broken_shore.get_zone_status_label(_player.global_position)
			if in_shore
			else ("Living Forest: " + _living_forest.get_zone_status_label(_player.global_position))
		)
	)
	var world_line: String = "CHUNK:(%d,%d)[%d] | TUFTS:%d/%d (bent:%d) | %s" % [
		chunk_c.x,
		chunk_c.y,
		_world_streamer.get_active_chunk_count(),
		vis_tufts,
		tot_tufts,
		bent_tufts,
		zone_label,
	]
	var gust_tag: String = "GUST" if _living_forest.get_current_gust_strength() > 0.35 else "breeze"
	var actor_line: String = "MARA:%s(%s) | SURF:%s | SUIT:%d/%d | MOOD:%s | WIND:%s | LOG:%d | INS:%d" % [
		_player.get_state_label(),
		_player.get_facing_label(),
		surf,
		_suit_integrity,
		R05_MAX_SUIT_INTEGRITY,
		_living_forest.get_mood_name(),
		gust_tag,
		GameState.get_discovered_count(),
		GameState.get_insight_count(),
	]
	_hud.update_telemetry(
		fps,
		frame_ms,
		_adapter_short,
		world_line,
		actor_line,
		_last_scan_text
	)


func _mount_magical_world_lighting() -> void:
	var shadow_anchor: Node2D = Node2D.new()
	shadow_anchor.name = "V130UnifiedGroundShadows"
	shadow_anchor.z_index = -4
	add_child(shadow_anchor)

	var pool_anchor: Node2D = Node2D.new()
	pool_anchor.name = "V130UnifiedGroundPools"
	pool_anchor.z_index = -2
	add_child(pool_anchor)

	_magical_lighting = MagicalWorldLighting.new()
	_magical_lighting.name = "MagicalWorldLighting"
	add_child(_magical_lighting)
	var world_size := Vector2(2304.0, 2880.0)
	var lmap: ImageTexture = MagicalWorldLighting.build_unified_world_lightmap(world_size)
	var shafts: Array = MagicalWorldLighting.build_unified_world_shafts()
	_magical_lighting.configure_world(
		world_size,
		lmap,
		shadow_anchor,
		pool_anchor,
		[],
		shafts
	)
	_living_forest.set_legacy_sunbeams_scale(0.18)


func _apply_lighting_mood() -> void:
	var modulate_tint: Color = _living_forest.apply_lighting_mood(_mood_index)
	_broken_shore.apply_lighting_mood(_mood_index)
	_time_modulate.color = modulate_tint
	var is_twilight: bool = _living_forest.is_twilight_biolum_mood()
	_world_streamer.set_night_mode(is_twilight)
	if _magical_lighting != null:
		_magical_lighting.apply_atmosphere_preset(
			MagicalWorldLighting.get_unified_world_mood_preset(_mood_index)
		)


func _try_warp_player(destination: Vector2) -> bool:
	# Prepare before repositioning. On failure keep the existing player position
	# and resynchronize around it rather than teleporting into absent terrain.
	var previous: Vector2 = _player.global_position
	_world_streamer.update_around_world_pos(destination)
	var center: Vector2i = _world_streamer.world_to_chunk(destination)
	for dy: int in range(-1, 2):
		for dx: int in range(-1, 2):
			if not _world_streamer.has_active_chunk(center + Vector2i(dx, dy)):
				push_warning("[V161 STREAM] Warp blocked; destination core incomplete: %s" % str(destination))
				_world_streamer.update_around_world_pos(previous)
				return false
	_player.global_position = destination
	return true


func _warp_to_zone(zone_idx: int) -> void:
	var warp: Dictionary = _broken_shore.get_warp_point(zone_idx)
	if warp.is_empty():
		return
	if not _try_warp_player(_dict_vec2(warp, "pos", VerdantBrokenShore.DEFAULT_SPAWN_POS)):
		return
	_player.set_facing_row(_dict_int(warp, "dir", 2))
	_player.reset_physics_interpolation()
	var cam: Camera2D = _player.get_camera()
	if cam != null:
		cam.reset_smoothing()
		cam.reset_physics_interpolation()
	_broken_shore.force_settle_interior_state(_player.global_position)
	_broken_shore.step_broken_shore(0.016, _player)
	_living_forest.step_living_ecosystem(0.016, _player, false)
	_sync_unified_player_atmosphere(_player.global_position)
	_region_cooldown = 0.0
	_refresh_exploration_prompts(_player.global_position, _broken_shore.is_position_in_broken_shore(_player.global_position))


func _warp_to_forest_zone(forest_idx: int) -> void:
	var warp: Dictionary = _living_forest.get_warp_point(forest_idx)
	if warp.is_empty():
		return
	if not _try_warp_player(_dict_vec2(warp, "pos", VerdantLivingForest.DEFAULT_SPAWN_POS)):
		return
	_player.set_facing_row(_dict_int(warp, "dir", 2))
	_player.reset_physics_interpolation()
	var cam: Camera2D = _player.get_camera()
	if cam != null:
		cam.reset_smoothing()
		cam.reset_physics_interpolation()
	_broken_shore.force_settle_interior_state(_player.global_position)
	_broken_shore.step_broken_shore(0.016, _player)
	_living_forest.step_living_ecosystem(0.016, _player, false)
	_sync_unified_player_atmosphere(_player.global_position)
	_region_cooldown = 0.0
	_refresh_exploration_prompts(_player.global_position, _broken_shore.is_position_in_broken_shore(_player.global_position))


func _on_player_footstep(is_running: bool) -> void:
	var ppos: Vector2 = _player.global_position
	if _basalt_steppe.is_world_pos_in_r05(ppos):
		if not _player.is_crouching:
			_basalt_steppe.play_r05_footstep(ppos, is_running)
		return
	var surf: String = _player.current_surface
	var kind: String = "grass"
	if surf == "shallow_water":
		kind = "water"
	elif surf == "spacecraft_grating":
		kind = "metal"
	elif surf == "dry_sand" or surf == "damp_sand" or surf == "wet_sand":
		kind = "sand"
	AudioDirector.play_footstep(kind, is_running, _player.is_crouching)


func _clamp_player_to_unified_world(pos: Vector2) -> Vector2:
	# Composite seamless L-shaped playable volume:
	#   - Rimlands (Broken Shore + Living Forest): x in [330, 1974], y in [290, 2520]
	#   - Continuous Waystone Ridge NE Corridor: y in [365, 565] crosses smoothly across x = 1974!
	#   - R05 Basalt Steppe (x >= 1974): x in [1974, 3828], y in [-244, 718]
	if pos.y < 290.0 and pos.x < 1880.0:
		var north_limit: float = -2450.0 if _v1611_expansion_available else -1370.0
		return Vector2(clampf(pos.x, -426.0, 1806.0), clampf(pos.y, north_limit, 290.0))
	if pos.x >= 1974.0:
		var clamped_r05_x: float = clampf(pos.x, VerdantBasaltSteppe.PLAYABLE_MIN_WORLD.x, VerdantBasaltSteppe.PLAYABLE_MAX_WORLD.x)
		var clamped_r05_y: float = clampf(pos.y, VerdantBasaltSteppe.PLAYABLE_MIN_WORLD.y, VerdantBasaltSteppe.PLAYABLE_MAX_WORLD.y)
		return Vector2(clamped_r05_x, clamped_r05_y)
	if pos.x >= 1954.0 and pos.y >= R05_CORRIDOR_MIN_Y and pos.y <= R05_CORRIDOR_MAX_Y:
		return Vector2(pos.x, clampf(pos.y, R05_CORRIDOR_MIN_Y, R05_CORRIDOR_MAX_Y))
	return _living_forest.clamp_player_to_world(pos)


func _update_unified_camera_limits(ppos: Vector2) -> void:
	var cam: Camera2D = _player.get_camera()
	if cam == null:
		return
	if ppos.y < 290.0 and ppos.x < 1880.0:
		cam.limit_left = -512
		cam.limit_right = 2048
		cam.limit_top = -2560 if _v1611_expansion_available else -1536
		cam.limit_bottom = 2860
		return
	var in_r05_wing: bool = ppos.x >= 1860.0 and ppos.y <= 840.0
	if in_r05_wing:
		cam.limit_left = 240 if ppos.x < 2160.0 else 1880
		cam.limit_right = 3928
		cam.limit_top = -470 if ppos.x >= 2020.0 else 200
		cam.limit_bottom = 810 if ppos.x >= 2160.0 else 2860
	else:
		cam.limit_left = VerdantLivingForest.CAM_LIMIT_LEFT
		cam.limit_right = VerdantLivingForest.CAM_LIMIT_RIGHT
		cam.limit_top = VerdantLivingForest.CAM_LIMIT_TOP
		cam.limit_bottom = VerdantLivingForest.CAM_LIMIT_BOTTOM


func _handle_pebble_lure_tool() -> void:
	var ppos: Vector2 = _player.global_position
	if not _basalt_steppe.is_world_pos_in_r05(ppos) and ppos.x < 1850.0:
		return
	var fdir: Vector2 = _facing_label_to_vector(_player.get_facing_label())
	var res: Dictionary = _basalt_steppe.trigger_pebble_lure(ppos, fdir)
	if _dict_bool(res, "ok", false):
		_last_scan_text = "PEBBLE LURE [R]: Distraction thrown — nearby Korrax predators will investigate!"


func _handle_sonic_deterrent_tool() -> void:
	var ppos: Vector2 = _player.global_position
	if not _basalt_steppe.is_world_pos_in_r05(ppos) and ppos.x < 1850.0:
		return
	var res: Dictionary = _basalt_steppe.trigger_sonic_deterrent(ppos)
	if not _dict_bool(res, "ok", false):
		return
	var hits: int = _dict_int(res, "hits", 0)
	var neutralized: int = _dict_int(res, "neutralized", 0)
	var wounded: bool = _dict_bool(res, "wounded", false)
	if neutralized > 0:
		_last_scan_text = "SONIC OVERLOAD [F]: Korrax Basalt-Stalker neutralized!"
		_hud.show_field_observation(
			"ACOUSTIC DETERRENT",
			"Apex Threat Neutralized",
			"Sustained resonant overload collapsed the Korrax Basalt-Stalker's cranial equilibrium.",
			Color(0.46, 0.98, 0.92, 1.0),
			4.6
		)
	elif wounded:
		_last_scan_text = "SONIC DETERRENT [F]: Predator staggered & retreating!"
		_hud.show_field_observation(
			"ACOUSTIC DETERRENT",
			"Predator Driven Back",
			"The Korrax Basalt-Stalker recoiled under acoustic overload and is backing away defensively.",
			Color(0.54, 0.96, 0.88, 1.0),
			3.8
		)
	elif hits > 0:
		_last_scan_text = "SONIC DETERRENT [F]: Predator staggered! Break line-of-sight or follow up!"
	else:
		_last_scan_text = "SONIC DETERRENT [F]: Pulse emitted (no predator within 122 px)."


func _on_player_hit_by_predator(_predator_id: String, _hit_origin: Vector2, knockback_dir: Vector2) -> void:
	if _suit_invuln_timer > 0.0:
		return
	_suit_invuln_timer = 1.25
	_suit_regen_timer = 8.0
	_suit_integrity = maxi(0, _suit_integrity - 1)
	var knockback_target: Vector2 = _clamp_player_to_unified_world(_player.position + knockback_dir.normalized() * 24.0)
	_player.position += _world_streamer.limit_player_motion(_player.global_position, knockback_target - _player.position)

	if _suit_integrity <= 0:
		_suit_integrity = R05_MAX_SUIT_INTEGRITY
		if not _try_warp_player(VerdantBasaltSteppe.ENTRY_CAIRN_WORLD):
			push_warning("[V161 STREAM] Emergency retreat unavailable; retaining current position")
		_player.set_facing_row(PlayerController.DIR_RIGHT)
		_player.reset_physics_interpolation()
		var cam: Camera2D = _player.get_camera()
		if cam != null:
			cam.reset_smoothing()
		_hud.show_field_observation(
			"EMERGENCY STABILIZER",
			"Regrouped at Waystone Ridge Cairn",
			"Suit integrity breached — emergency retreat engaged. Use [C] crouch behind basalt rock, [R] pebble lure, or [F] sonic burst.",
			Color(1.0, 0.56, 0.36, 1.0),
			6.0
		)
		_last_scan_text = "SUIT BREACHED: Emergency fallback to Waystone Ridge Cairn (Integrity restored 3/3)."
		return

	_hud.show_field_observation(
		"SUIT IMPACT",
		"Korrax Strike! (%d/%d Integrity)" % [_suit_integrity, R05_MAX_SUIT_INTEGRITY],
		"Sprint [Shift] to evade lunges, duck behind boulders, throw a Pebble Lure [R], or trigger Sonic Burst [F]!",
		Color(1.0, 0.44, 0.32, 1.0),
		4.2
	)
	_last_scan_text = "HIT BY KORRAX! Suit Integrity %d/%d — Press [F] Sonic Burst or sprint behind basalt cover!" % [
		_suit_integrity,
		R05_MAX_SUIT_INTEGRITY,
	]


func _on_predator_neutralized(_predator_id: String, world_pos: Vector2) -> void:
	_spawn_echo(world_pos, "sample_burst", 0.0, 1.2)


func _warp_to_r05_zone(r05_idx: int) -> void:
	var targets: Array[Vector2] = [
		Vector2(1960.0, 466.0), # 0: Seamless Rimlands NE Exit -> R05 Bridge
		Vector2(3030.0, 490.0), # 1: Wind-Flute Ravine & Basalt Arch
		Vector2(3195.0, 152.0), # 2: L08 Whispering Monoliths & Korrax Territory
		Vector2(3470.0, 184.0), # 3: The Resonance Scar Natural Monument
		Vector2(3355.0, -178.0), # 4: Piezo-Stair Overlook (R06 Horizon)
	]
	var idx: int = clampi(r05_idx, 0, targets.size() - 1)
	if not _try_warp_player(targets[idx]):
		return
	_player.set_facing_row(PlayerController.DIR_UP if idx == 4 else PlayerController.DIR_RIGHT)
	_player.reset_physics_interpolation()
	_update_unified_camera_limits(_player.global_position)
	var cam: Camera2D = _player.get_camera()
	if cam != null:
		cam.reset_smoothing()
		cam.reset_physics_interpolation()
	_basalt_steppe.step_steppe(0.016, _player.global_position, false, false, 0.0)
	_sync_unified_player_atmosphere(_player.global_position)
	_region_cooldown = 0.0
	_refresh_exploration_prompts(_player.global_position, false, _basalt_steppe.is_world_pos_in_r05(_player.global_position))


func _facing_label_to_vector(label: String) -> Vector2:
	match label:
		"north":
			return Vector2.UP
		"south":
			return Vector2.DOWN
		"west":
			return Vector2.LEFT
		_:
			return Vector2.RIGHT


func _run_automated_v152_capture() -> void:
	_hud.set_telemetry_visible(false)
	var shots: Array[Dictionary] = [
		{"name": "prod_v152_01_seamless_rimlands_r05_bridge.png", "r05": 0, "dbg": false, "hud": false},
		{"name": "prod_v152_02_r05_wind_flute_ravine.png", "r05": 1, "dbg": false, "hud": false},
		{"name": "prod_v152_03_r05_l08_predator_territory.png", "r05": 2, "dbg": false, "hud": false},
		{"name": "prod_v152_04_r05_resonance_scar.png", "r05": 3, "dbg": false, "hud": false},
		{"name": "prod_v152_05_r05_r06_overlook.png", "r05": 4, "dbg": false, "hud": false},
		{"name": "prod_v152_06_r05_collision_ai_debug.png", "r05": 2, "dbg": true, "hud": true},
	]
	for shot: Dictionary in shots:
		var dbg_b: bool = _dict_bool(shot, "dbg", false)
		_broken_shore.set_collision_debug(dbg_b)
		_living_forest.set_collision_debug(dbg_b)
		_basalt_steppe.set_collision_debug(dbg_b)
		_hud.set_telemetry_visible(_dict_bool(shot, "hud", false))
		_warp_to_r05_zone(_dict_int(shot, "r05", 0))
		await get_tree().physics_frame
		await get_tree().process_frame
		await get_tree().process_frame
		await RenderingServer.frame_post_draw
		_save_production_capture(_dict_str(shot, "name", "prod_v152_shot.png"))
	print("[PROD-V152] Automated 6-shot R05 production capture complete! FPS=%.1f" % Engine.get_frames_per_second())
	get_tree().quit(0)


func _on_player_acoustic_pulse(world_pos: Vector2, scan_radius: float) -> void:
	var ring := GroundRingVfx.new()
	_vfx_layer.add_child(ring)
	ring.configure(2, world_pos, 8.0)

	# Keep existing biome visual glow boosts & scannable flora animations active
	var hits: PackedStringArray = _broken_shore.scan_coastal_sites(world_pos, scan_radius)
	var forest_hits: PackedStringArray = _living_forest.scan_ecological_sites(world_pos, scan_radius)
	for fh: String in forest_hits:
		if not hits.has(fh):
			hits.append(fh)

	var radius_sq: float = scan_radius * scan_radius
	for node: Node in get_tree().get_nodes_in_group("scannable_flora"):
		if node is FloraProp:
			var flora: FloraProp = node as FloraProp
			if flora.global_position.distance_squared_to(world_pos) <= radius_sq:
				var species_name: String = flora.trigger_acoustic_scan_response()
				if not hits.has(species_name):
					hits.append(species_name)

	# V11.0 Unified FieldCodex harmonic echo replies, cross-node echoes & Mara observation cards!
	var in_interior: bool = _broken_shore.is_in_meridian_interior()
	var codex_hits: Array[Dictionary] = FieldCodex.find_in_scan_radius(
		world_pos,
		in_interior,
		maxf(scan_radius, FieldCodex.SCAN_ECHO_RANGE_PX)
	)

	var has_blight: bool = false
	var primary_entry: Dictionary = {}
	var primary_dist: float = 999999.0

	for entry: Dictionary in codex_hits:
		var sid: String = str(entry.get("id", ""))
		var sname: String = str(entry.get("name", ""))
		var skind: String = str(entry.get("kind", "organic"))
		var spos: Vector2 = _dict_vec2(entry, "pos", world_pos)
		var dist: float = world_pos.distance_to(spos)
		if dist < primary_dist:
			primary_dist = dist
			primary_entry = entry
		if not hits.has(sname):
			hits.append(sname)
		if skind == "blight":
			has_blight = true

		GameState.record_scanned_site(sid, sname)
		var delay_s: float = clampf(dist / 620.0, 0.05, 0.24)
		_spawn_echo(spos, skind, delay_s, 1.0)

	# Sympathetic cross-landmark harmonic echo guiding curiosity organically across the map!
	if not primary_entry.is_empty():
		var linked_id: String = str(primary_entry.get("linked_id", ""))
		if not linked_id.is_empty():
			var linked: Dictionary = FieldCodex.find_by_id(linked_id)
			if not linked.is_empty():
				var lpos: Vector2 = _dict_vec2(linked, "pos", Vector2.ZERO)
				var to_linked: Vector2 = lpos - world_pos
				var echo_pos: Vector2 = lpos if to_linked.length() <= 240.0 else (world_pos + to_linked.normalized() * 118.0)
				_spawn_echo(echo_pos, str(linked.get("kind", "harmonic")), 0.42, 0.78)

	# Audio response: eerie damped static on blight, resonant chime otherwise + coastal glider mimicry!
	if has_blight:
		AudioDirector.play_blight_static()
	else:
		AudioDirector.play_acoustic_lens_chime(not hits.is_empty())

	if _broken_shore.is_position_in_broken_shore(world_pos) and not in_interior:
		if _broken_shore.trigger_glider_acoustic_response(world_pos):
			AudioDirector.play_glider_mimic_call()

	if not primary_entry.is_empty():
		var p_name: String = str(primary_entry.get("name", ""))
		var p_note: String = str(primary_entry.get("scan_note", ""))
		var p_kind: String = str(primary_entry.get("kind", "organic"))
		var badge: String = _badge_for_kind(p_kind, false)
		var accent: Color = _accent_for_kind(p_kind)
		_hud.show_field_observation(badge, p_name, p_note, accent, 5.4)
		_last_scan_text = ", ".join(hits)
		_evaluate_emergent_insights()
		return

	if not hits.is_empty():
		_last_scan_text = ", ".join(hits)
		_hud.show_field_observation(
			"ACOUSTIC SCAN",
			hits[0],
			"Resonant biological signature recorded in nearby foliage.",
			Color(0.54, 0.96, 0.88, 1.0),
			4.2
		)
		return

	# Subtle off-center harmonic compass whisper if an undiscovered site sits nearby (<= 440 px)
	var hint_entry: Dictionary = FieldCodex.find_nearest_undiscovered_hint(
		world_pos,
		in_interior,
		GameState.get_discovered_ids()
	)
	if not hint_entry.is_empty():
		var hpos: Vector2 = _dict_vec2(hint_entry, "pos", world_pos)
		var dir_vec: Vector2 = (hpos - world_pos).normalized()
		_spawn_echo(world_pos + dir_vec * 76.0, "direction_hint", 0.14, 0.82)
		var compass: String = _compass_label(dir_vec)
		_last_scan_text = "faint acoustic return to the %s" % compass
		_hud.show_field_observation(
			"FAINT RESONANCE",
			"Distant Acoustic Return (%s)" % compass.capitalize(),
			"A subtle harmonic echo answered from the %s — worth investigating closer." % compass,
			Color(0.52, 0.90, 0.94, 1.0),
			4.0
		)
		return

	_last_scan_text = "no resonant features within %d px" % int(scan_radius)
	_hud.show_field_observation(
		"ACOUSTIC SWEEP",
		"Quiet Horizon",
		"Only surf, wind, and familiar ground scatter within lens range.",
		Color(0.74, 0.84, 0.82, 1.0),
		2.8
	)


func _on_player_field_sample(world_pos: Vector2) -> void:
	var in_interior: bool = _broken_shore.is_in_meridian_interior()
	var entry: Dictionary = FieldCodex.find_nearest_interactable(world_pos, in_interior)

	if not entry.is_empty():
		var sid: String = str(entry.get("id", ""))
		var sname: String = str(entry.get("name", ""))
		var skind: String = str(entry.get("kind", "organic"))
		var snote: String = str(entry.get("sample_note", ""))
		var spos: Vector2 = _dict_vec2(entry, "pos", world_pos)

		var newly_logged: bool = GameState.record_sampled_site(sid, sname)
		_spawn_echo(spos, "blight" if skind == "blight" else "sample_burst", 0.0, 1.05)
		if skind == "blight":
			AudioDirector.play_blight_static()
		else:
			AudioDirector.play_sample_confirm(newly_logged)

		var badge: String = _badge_for_kind(skind, true) if newly_logged else "FIELD LOGGED"
		var accent: Color = _accent_for_kind(skind)
		_hud.show_field_observation(badge, sname, snote, accent, 6.2)
		_last_scan_text = (
			"LOGGED SAMPLE: %s (%d total)" % [sname, GameState.get_sample_count()]
			if newly_logged
			else "ALREADY LOGGED: %s (%d total)" % [sname, GameState.get_sample_count()]
		)
		_evaluate_emergent_insights()
		return

	# Legacy fallback for any uncatalogued local landmark
	var feature_name: String = _broken_shore.sample_nearest_coastal_feature(world_pos)
	if feature_name.is_empty():
		feature_name = _living_forest.sample_nearest_feature(world_pos)
	if feature_name.is_empty():
		AudioDirector.play_sample_confirm(false)
		_last_scan_text = "move closer to wreckage, flora or traces to sample [E]"
		_hud.show_field_observation(
			"FIELD SAMPLER",
			"Out of Reach",
			"Move closer to wreckage, unusual flora, or resonant stone to collect a field sample.",
			Color(0.76, 0.82, 0.80, 1.0),
			2.8
		)
		return

	var newly_legacy: bool = GameState.record_field_sample(feature_name)
	AudioDirector.play_sample_confirm(newly_legacy)
	_last_scan_text = "LOGGED SAMPLE: %s (%d total)" % [feature_name, GameState.get_sample_count()]
	_hud.show_field_observation(
		"FIELD SAMPLE",
		feature_name,
		"Specimen sealed and archived in Mara's field journal.",
		Color(0.56, 0.98, 0.78, 1.0),
		4.8
	)


func _evaluate_emergent_insights() -> void:
	var new_insights: Array[Dictionary] = FieldCodex.evaluate_new_insights(
		GameState.get_discovered_ids(),
		GameState.unlocked_insight_ids
	)
	if new_insights.is_empty():
		return
	for ins: Dictionary in new_insights:
		var iid: String = str(ins.get("id", ""))
		var title: String = str(ins.get("title", "Field Insight"))
		var note: String = str(ins.get("note", ""))
		if GameState.record_unlocked_insight(iid, title, note):
			_hud.queue_field_observation(
				"FIELD INSIGHT",
				title,
				note,
				Color(1.0, 0.86, 0.48, 1.0),
				7.2,
				true
			)
			_last_scan_text = "INSIGHT UNLOCKED: " + title


func _spawn_echo(world_pos: Vector2, kind: String, delay_sec: float, scale_boost: float) -> void:
	var echo := AcousticEchoVfx.new()
	_vfx_layer.add_child(echo)
	echo.configure_echo(world_pos, kind, delay_sec, scale_boost)


func _badge_for_kind(kind: String, is_sample: bool) -> String:
	match kind:
		"blight":
			return "BLIGHT SAMPLE" if is_sample else "ACOUSTIC DAMPING"
		"surveyor":
			return "FORENSIC TRACE" if is_sample else "PRE-ARRIVAL TRACE"
		"meridian":
			return "WRECKAGE LOG" if is_sample else "TELEMETRY SCAN"
		"harmonic":
			return "HARMONIC SAMPLE" if is_sample else "HARMONIC ECHO"
		_:
			return "FIELD SAMPLE" if is_sample else "BIO-SCAN"


func _accent_for_kind(kind: String) -> Color:
	match kind:
		"blight":
			return Color(0.84, 0.72, 0.96, 1.0)
		"surveyor", "meridian":
			return Color(1.0, 0.80, 0.44, 1.0)
		"harmonic":
			return Color(0.48, 0.98, 0.96, 1.0)
		_:
			return Color(0.58, 0.96, 0.76, 1.0)


func _compass_label(dir_vec: Vector2) -> String:
	var ang: float = atan2(dir_vec.y, dir_vec.x)
	if ang >= -0.39 and ang < 0.39:
		return "east"
	if ang >= 0.39 and ang < 1.18:
		return "south-east"
	if ang >= 1.18 and ang < 1.96:
		return "south"
	if ang >= 1.96 and ang < 2.75:
		return "south-west"
	if ang >= -1.18 and ang < -0.39:
		return "north-east"
	if ang >= -1.96 and ang < -1.18:
		return "north"
	if ang >= -2.75 and ang < -1.96:
		return "north-west"
	return "west"


func _on_player_water_ripple(world_pos: Vector2) -> void:
	var ring := GroundRingVfx.new()
	_vfx_layer.add_child(ring)
	ring.configure(1, world_pos, 8.0)


func _build_adapter_label() -> String:
	var adapter: String = RenderingServer.get_video_adapter_name()
	if adapter.is_empty():
		adapter = "GL Compatibility"
	if adapter.length() > 28:
		return adapter.substr(0, 28)
	return adapter


func _save_production_capture(filename: String) -> void:
	var out_dir: String = ProjectSettings.globalize_path("res://godot_runtime_captures")
	DirAccess.make_dir_recursive_absolute(out_dir)
	var vp: Viewport = get_viewport()
	if vp == null:
		return
	var tex: ViewportTexture = vp.get_texture()
	if tex == null:
		return
	var img: Image = tex.get_image()
	if img == null:
		return
	var full_path: String = out_dir.path_join(filename)
	img.save_png(full_path)
	print("[PROD-V120] Captured runtime screenshot: " + full_path)


func _run_automated_production_capture() -> void:
	_hud.set_telemetry_visible(false)
	var shots: Array[Dictionary] = [
		{"name": "prod_v120_01_zoneA_waking_shore.png", "zone": 0, "mood": 0, "dbg": false, "hud": false},
		{"name": "prod_v120_02_zoneB_meridian_crash.png", "zone": 1, "mood": 0, "dbg": false, "hud": false},
		{"name": "prod_v120_03_zoneB2_meridian_interior.png", "zone": 2, "mood": 0, "dbg": false, "hud": false},
		{"name": "prod_v120_04_zoneC_tidepool_coast.png", "zone": 3, "mood": 0, "dbg": false, "hud": false},
		{"name": "prod_v120_05_zoneD_basalt_ocean.png", "zone": 4, "mood": 0, "dbg": false, "hud": false},
		{"name": "prod_v120_06_zoneF_inland_gateway.png", "zone": 6, "mood": 0, "dbg": false, "hud": false},
		{"name": "prod_v120_07_meridian_twilight.png", "zone": 1, "mood": 2, "dbg": false, "hud": false},
		{"name": "prod_v120_08_collision_debug_crash.png", "zone": 1, "mood": 0, "dbg": true, "hud": true},
		{"name": "prod_v120_09_v80_forest_hub.png", "zone": 7, "mood": 0, "dbg": false, "hud": false},
	]
	for shot: Dictionary in shots:
		_mood_index = _dict_int(shot, "mood", 0)
		_apply_lighting_mood()
		var dbg_b: bool = _dict_bool(shot, "dbg", false)
		_broken_shore.set_collision_debug(dbg_b)
		_living_forest.set_collision_debug(dbg_b)
		_hud.set_telemetry_visible(_dict_bool(shot, "hud", false))
		_warp_to_zone(_dict_int(shot, "zone", 0))
		await get_tree().physics_frame
		await get_tree().process_frame
		await get_tree().process_frame
		await RenderingServer.frame_post_draw
		var fname: String = _dict_str(shot, "name", "prod_v120_shot.png")
		_save_production_capture(fname)
	print("[PROD-V120] Automated 9-shot capture complete! FPS=%.1f" % Engine.get_frames_per_second())
	get_tree().quit(0)


func _dict_vec2(d: Dictionary, key: String, fallback: Vector2) -> Vector2:
	var v: Variant = d.get(key, fallback)
	if v is Vector2:
		var p: Vector2 = v
		return p
	return fallback


func _dict_int(d: Dictionary, key: String, fallback: int) -> int:
	var v: Variant = d.get(key, fallback)
	if v is int:
		var n: int = v
		return n
	if v is float:
		var f: float = v
		return int(f)
	return fallback


func _dict_bool(d: Dictionary, key: String, fallback: bool) -> bool:
	var v: Variant = d.get(key, fallback)
	if v is bool:
		var b: bool = v
		return b
	return fallback


func _dict_str(d: Dictionary, key: String, fallback: String) -> String:
	var v: Variant = d.get(key, fallback)
	if v == null:
		return fallback
	return str(v)


func _open_northern_gateway() -> void:
	# Disable only the two perimeter trees and their overlapping roof sprites;
	# original scene nodes/assets remain intact for review and future restoration.
	for name: String in ["perim_n_tr4", "perim_n_tr5"]:
		var tree: Node = _living_forest.get_ysort_world().get_node_or_null(name)
		if tree is StaticBody2D:
			(tree as StaticBody2D).collision_layer = 0
			(tree as StaticBody2D).visible = false
	var canopy: Node = _living_forest.get_node_or_null("PerimeterCanopyLayer")
	if canopy != null:
		for name: String in ["perim_n_tr4_crown", "perim_n_tr5_crown", "perim_n_roof_5", "perim_n_roof_6"]:
			var item: Node = canopy.get_node_or_null(name)
			if item is CanvasItem:
				var gateway_sprite: CanvasItem = item
				gateway_sprite.visible = false


func _build_great_forest_boundaries() -> void:
	var manifest_path: String = "res://assets/world/great_living_forest/data/v161_living_spine_manifest.json"
	var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(manifest_path)) if FileAccess.file_exists(manifest_path) else null
	var base_valid: bool = raw is Dictionary and _valid_base_boundaries(raw.get("colliders"))
	var base_rects: Array = raw["colliders"] if base_valid else GLF_FALLBACK_BOUNDARIES
	if not base_valid:
		push_error("[V161 STREAM] Missing or invalid base boundaries; using authored fallback and retaining old rim")
	var expansion: Dictionary = _load_northern_expansion() if base_valid else {}
	if not base_valid:
		_v1611_expansion_available = false
	var removed: Array = expansion.get("removePreviousBoundaryIds", [])
	var boundary := StaticBody2D.new()
	boundary.name = "GreatForestBoundaries"
	boundary.collision_layer = 1
	boundary.collision_mask = 0
	add_child(boundary)
	var rects: Array = []
	for item: Variant in base_rects:
		if item is Dictionary and not removed.has(str(item.get("id", ""))):
			rects.append(item)
	if _v1611_expansion_available:
		rects.append_array(expansion.get("colliders", []))
	for raw_rect: Variant in rects:
		if not (raw_rect is Dictionary):
			continue
		var rect: Dictionary = raw_rect
		var shape := CollisionShape2D.new()
		var box := RectangleShape2D.new()
		box.size = Vector2(float(rect.get("w", 1)), float(rect.get("h", 1)))
		shape.shape = box
		shape.position = Vector2(float(rect.get("x", 0)), float(rect.get("y", 0))) + box.size * 0.5
		boundary.add_child(shape)


func _valid_base_boundaries(raw: Variant) -> bool:
	if not (raw is Array) or raw.size() != GLF_FALLBACK_BOUNDARIES.size():
		return false
	var expected: Dictionary = {}
	for record: Dictionary in GLF_FALLBACK_BOUNDARIES:
		expected[record["id"]] = record
	for value: Variant in raw:
		if not (value is Dictionary):
			return false
		var id: Variant = value.get("id")
		if not (id is String) or not expected.has(id):
			return false
		var reference: Dictionary = expected[id]
		for key: String in ["x", "y", "w", "h"]:
			if not GLF_CHUNK_VALIDATION.finite_number(value.get(key)) or float(value[key]) != float(reference[key]):
				return false
		if value.get("kind") != reference["kind"]:
			return false
		expected.erase(id)
	return expected.is_empty()


# The old northern rim must not be removed for a malformed or partial manifest.
# This validates the known authored footprint and collider identities, not
# visual quality or the correctness of the collider shapes in the renderer.
func _valid_northern_expansion_manifest(data: Dictionary) -> bool:
	if data.get("version") != "v16.1.1-work-in-progress":
		return false
	var coordinates: Variant = data.get("chunkCoordinates")
	var removed: Variant = data.get("removePreviousBoundaryIds")
	var colliders: Variant = data.get("colliders")
	if not (coordinates is Array) or not (removed is Array) or not (colliders is Array):
		return false
	if coordinates.size() != 10 or removed.size() != 2 or colliders.size() != 9:
		return false
	var seen: Dictionary = {}
	for pair: Variant in coordinates:
		if not (pair is Array) or pair.size() != 2 or not _is_whole_number(pair[0]) or not _is_whole_number(pair[1]):
			return false
		if float(pair[0]) < -1 or float(pair[0]) > 3 or float(pair[1]) < -5 or float(pair[1]) > -4:
			return false
		var coord := Vector2i(int(pair[0]), int(pair[1]))
		if seen.has(coord):
			return false
		seen[coord] = true
	var expected_removed: Array[String] = ["north_rim_west", "north_rim_east"]
	for id: Variant in removed:
		if not (id is String) or not expected_removed.has(id):
			return false
		expected_removed.erase(id)
	if not expected_removed.is_empty():
		return false
	# Recorded source geometry is an explicit fail-closed contract. Deliberate
	# geometry edits require updating this contract and re-running the audit.
	var expected_colliders: Dictionary = {
		"north_rise_edge": [Rect2(-512,-2560,2560,100), "boundary_ridge"],
		"north_west_edge": [Rect2(-512,-2460,86,1084), "cliff"],
		"north_east_edge": [Rect2(1806,-2460,242,1044), "boundary_ridge"],
		"upper_channel_1": [Rect2(145,-1800,55,210), "deep_water"],
		"upper_channel_2": [Rect2(105,-1590,55,54), "deep_water"],
		"upper_channel_3": [Rect2(128,-1995,50,100), "deep_water"],
		"upper_channel_4": [Rect2(75,-2090,55,95), "deep_water"],
		"upper_cascade_pool": [Rect2(-20,-2230,100,140), "waterfall"],
		"upper_channel_5": [Rect2(0,-2460,54,230), "deep_water"],
	}
	for item: Variant in colliders:
		if not (item is Dictionary):
			return false
		var id: Variant = item.get("id")
		if not (id is String) or not expected_colliders.has(id):
			return false
		var expected: Array = expected_colliders[id]
		for key: String in ["x", "y", "w", "h"]:
			var value: Variant = item.get(key)
			if not (value is int or value is float) or not is_finite(float(value)):
				return false
		var actual := Rect2(float(item["x"]), float(item["y"]), float(item["w"]), float(item["h"]))
		if actual != expected[0] or item.get("kind") != expected[1]:
			return false
		expected_colliders.erase(id)
	return expected_colliders.is_empty()


func _is_whole_number(value: Variant) -> bool:
	if not (value is int or value is float):
		return false
	var number: float = float(value)
	return is_finite(number) and number == floor(number)


func _load_northern_expansion() -> Dictionary:
	_v1611_expansion_available = false
	var path: String = "res://assets/world/great_living_forest/data/v1611_northern_expansion.json"
	if not FileAccess.file_exists(path):
		push_error("[V161 STREAM] Northern expansion manifest missing; old boundary retained")
		return {}
	var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	if not (raw is Dictionary) or not _valid_northern_expansion_manifest(raw):
		push_error("[V161 STREAM] Invalid northern expansion manifest; old boundary retained")
		return {}
	var data: Dictionary = raw
	var prop_ids: Dictionary = {}
	var prop_textures: Dictionary = {}
	var tuft_atlas: Texture2D = ResourceLoader.load("res://assets/world/great_living_forest/sprites/glf_tufts_meadow_gorge_24x24_6x8.png") as Texture2D
	if tuft_atlas == null or tuft_atlas.get_width() != 144 or tuft_atlas.get_height() != 192:
		push_error("[V161 STREAM] Invalid northern tuft atlas; old boundary retained")
		return {}
	for pair: Variant in data["chunkCoordinates"]:
		var key := "%d_%d" % [int(pair[0]), int(pair[1])]
		var prefix: String = "%s/chunk_%s" % ["res://assets/world/great_living_forest/chunks", key]
		if not FileAccess.file_exists(prefix + ".json") or not ResourceLoader.exists(prefix + ".png"):
			push_error("[V161 STREAM] Missing northern chunk " + key + "; old boundary retained")
			return {}
		# exists() alone can succeed for an import remap whose target is gone.
		# Load one floor at a time; exported builds need not contain source PNGs.
		var floor_texture: Texture2D = ResourceLoader.load(prefix + ".png") as Texture2D
		if floor_texture == null or floor_texture.get_width() != 512 or floor_texture.get_height() != 512:
			push_error("[V161 STREAM] Invalid northern floor " + key + "; old boundary retained")
			return {}
		var chunk: Variant = JSON.parse_string(FileAccess.get_file_as_string(prefix + ".json"))
		if not GLF_CHUNK_VALIDATION.validate(chunk, Vector2i(int(pair[0]), int(pair[1]))):
			push_error("[V161 STREAM] Invalid northern chunk metadata " + key + "; old boundary retained")
			return {}
		var expected_subregion: String = "S04_REED_CHIME_GORGE" if int(pair[0]) <= 0 else "S02_CHIME_MEADOWS"
		if chunk.get("version") != "v16.1.1" or chunk.get("subregion") != expected_subregion or chunk.get("featheredGateway") != false:
			push_error("[V161 STREAM] Invalid northern chunk identity " + key + "; old boundary retained")
			return {}
		for prop: Dictionary in chunk["props"]:
			var id: String = prop["id"]
			if prop_ids.has(id):
				push_error("[V161 STREAM] Duplicate northern prop " + id + "; old boundary retained")
				return {}
			prop_ids[id] = true
			var directory: String = "res://assets/world/living_forest/sprites/" if prop["source"] == "v80" else "res://assets/world/great_living_forest/sprites/"
			var sprite_path: String = directory + str(prop["sprite"])
			if not prop_textures.has(sprite_path):
				prop_textures[sprite_path] = ResourceLoader.load(sprite_path) as Texture2D
			var sprite_value: Variant = prop_textures[sprite_path]
			var sprite: Texture2D = sprite_value if sprite_value is Texture2D else null
			var frames: int = int(prop.get("animFrames", 1))
			if sprite == null or sprite.get_width() <= 0 or sprite.get_height() <= 0 or sprite.get_width() % frames != 0:
				push_error("[V161 STREAM] Invalid northern prop texture " + sprite_path + "; old boundary retained")
				return {}
			if prop["sprite"] == "full_tree_broad_base.png" and not (ResourceLoader.load("res://assets/world/living_forest/sprites/crown_wide_b_flip.png") is Texture2D):
				push_error("[V161 STREAM] Missing broad-base crown; old boundary retained")
				return {}
	_v1611_expansion_available = true
	return data


func _warp_great_forest(index: int) -> void:
	var positions: Array[Vector2] = [Vector2(1106, 350), Vector2(1024, -92), Vector2(1180, -542), Vector2(-103, -680), Vector2(250, -1082)]
	if not _try_warp_player(positions[posmod(index, positions.size())]):
		return
	_player.reset_physics_interpolation()
	_world_streamer.update_around_world_pos(_player.global_position)
	_update_unified_camera_limits(_player.global_position)
	var camera: Camera2D = _player.get_camera()
	if camera != null:
		camera.reset_smoothing()
		camera.reset_physics_interpolation()


func _mount_great_forest_ambience() -> void:
	# Existing audio director remains responsible for global ambience and footsteps.
	for spec: Dictionary in [
		{"path": "res://audio/ambient/glf_meadow_breeze_loop.wav", "pos": Vector2(1000, -550), "distance": 900.0},
		{"path": "res://audio/ambient/glf_river_cascade_loop.wav", "pos": Vector2(0, -1150), "distance": 650.0},
	]:
		var audio: AudioStream = load(str(spec["path"])) as AudioStream
		if audio == null:
			push_warning("Great Forest ambient audio missing: " + str(spec["path"]))
			continue
		var emitter := AudioStreamPlayer2D.new()
		emitter.stream = audio
		emitter.position = spec["pos"]
		emitter.max_distance = float(spec["distance"])
		emitter.volume_db = -17.0
		emitter.finished.connect(emitter.play)
		add_child(emitter)
		_glf_ambient_players.append(emitter)
		emitter.play()


func _run_v161_capture() -> void:
	_hud.set_telemetry_visible(false)
	for i: int in range(5):
		_warp_great_forest(i)
		await get_tree().physics_frame
		await get_tree().process_frame
		await get_tree().process_frame
		await RenderingServer.frame_post_draw
		_save_production_capture("v161_runtime_%02d.png" % (i + 1))
	get_tree().quit(0)
