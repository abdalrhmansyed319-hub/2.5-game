extends Node
## Automated Production Smoke & V9.0 + V8.0 Unified Integration Verification Runner for Godot 4.7.2.
##
## Run via:
##   Godot_v4.7.2-stable_win64_console.exe --headless --path game res://tests/smoke_runner.tscn
##
## Executes inside the real production project.godot environment (autoloads, InputMap,
## physics layers, AudioBusLayout, strict GDScript warnings), verifies ALL Milestone 01,
## V8.0 Living Forest, AND V9.0 The Broken Shore scripts/scenes/shaders/resources,
## steps live unified RimlandsPrototype frames across BOTH The Broken Shore AND Living
## Forest, tests moods/gusts/lens/sampling/breached interior, and exits 0 on pass or 1 on fail.

const SCRIPTS_TO_CHECK: PackedStringArray = [
	"res://autoload/game_state.gd",
	"res://autoload/audio_director.gd",
	"res://resources/biome_data.gd",
	"res://resources/flora_species_data.gd",
	"res://resources/fauna_species_data.gd",
	"res://resources/weather_event_data.gd",
	"res://systems/asset_paths.gd",
	"res://systems/field_codex.gd",
	"res://systems/magical_world_lighting.gd",
	"res://scenes/boot/main.gd",
	"res://characters/player/player.gd",
	"res://world/rimlands_tileset_builder.gd",
	"res://world/world_chunk_streamer.gd",
	"res://world/living_forest/verdant_living_forest.gd",
	"res://world/broken_shore/verdant_broken_shore.gd",
	"res://world/basalt_steppe/basalt_apex_predator.gd",
	"res://world/basalt_steppe/basalt_rift_hound.gd",
	"res://world/basalt_steppe/verdant_basalt_steppe.gd",
	"res://world/broken_shore/sand_showcase_preview.gd",
	"res://world/lighting_showcase/magical_lighting_showcase.gd",
	"res://world/rimlands_prototype.gd",
	"res://world/props/singing_reedwood_tree.gd",
	"res://world/flora/flora_prop.gd",
	"res://world/landmarks/drop_pod_clearing.gd",
	"res://world/vfx/ground_ring_vfx.gd",
	"res://world/vfx/acoustic_echo_vfx.gd",
	"res://ui/prototype_hud.gd",
]

const SCENES_TO_CHECK: PackedStringArray = [
	"res://scenes/boot/main.tscn",
	"res://characters/player/player.tscn",
	"res://world/props/singing_reedwood_tree.tscn",
	"res://world/flora/flora_prop.tscn",
	"res://world/landmarks/drop_pod_clearing.tscn",
	"res://world/living_forest/verdant_living_forest.tscn",
	"res://world/broken_shore/verdant_broken_shore.tscn",
	"res://world/basalt_steppe/verdant_basalt_steppe.tscn",
	"res://world/broken_shore/sand_showcase_preview.tscn",
	"res://world/lighting_showcase/magical_lighting_showcase.tscn",
	"res://ui/prototype_hud.tscn",
	"res://world/rimlands_prototype.tscn",
]

const REQUIRED_INPUT_ACTIONS: PackedStringArray = [
	"move_left",
	"move_right",
	"move_up",
	"move_down",
	"crouch_stealth",
	"sprint_dodge",
	"interact_sample",
	"toggle_acoustic_lens",
	"open_field_codex",
	"pause_menu",
]

const FRAMES_TO_STEP: int = 12

var _failures: PackedStringArray = PackedStringArray()
var _step_frames_left: int = 0
var _prototype_instance: Node = null


func _ready() -> void:
	print("[SMOKE] === VERDANT SIGNAL Production V13.0 Godot 4.7.2 Headless Smoke Runner ===")
	_check_autoloads_and_inputs()
	_check_scripts_and_scenes()
	_check_assets_and_tileset()
	_check_boot_scene()
	_launch_prototype_for_live_steps()


func _physics_process(_delta: float) -> void:
	if _step_frames_left <= 0:
		return
	_step_frames_left -= 1
	if _step_frames_left == 0:
		_finish_smoke_run()


func _record_fail(msg: String) -> void:
	_failures.append(msg)
	push_error("[SMOKE FAIL] " + msg)


func _check_autoloads_and_inputs() -> void:
	var missing_buses: PackedStringArray = AudioDirector.verify_bus_layout()
	if not missing_buses.is_empty():
		_record_fail("Missing audio buses: " + ", ".join(missing_buses))
	else:
		print("[SMOKE] AudioBusLayout OK (%d buses)" % AudioServer.bus_count)

	for action_name: String in REQUIRED_INPUT_ACTIONS:
		if not InputMap.has_action(action_name):
			_record_fail("Missing required InputMap action: " + action_name)
	print("[SMOKE] InputMap actions verified (%d checked)" % REQUIRED_INPUT_ACTIONS.size())

	if GameState.DEFAULT_VIEWPORT_SIZE != Vector2i(640, 360):
		_record_fail("Expected DEFAULT_VIEWPORT_SIZE 640x360, got %s" % str(GameState.DEFAULT_VIEWPORT_SIZE))


func _check_scripts_and_scenes() -> void:
	var ok_scripts: int = 0
	for path: String in SCRIPTS_TO_CHECK:
		var res: Resource = ResourceLoader.load(path)
		if res == null:
			_record_fail("Failed to load script: " + path)
		else:
			ok_scripts += 1
	print("[SMOKE] Scripts loaded: %d/%d" % [ok_scripts, SCRIPTS_TO_CHECK.size()])

	var ok_scenes: int = 0
	for path: String in SCENES_TO_CHECK:
		var res: Resource = ResourceLoader.load(path)
		if not (res is PackedScene):
			_record_fail("Failed to load PackedScene: " + path)
		else:
			ok_scenes += 1
	print("[SMOKE] Scenes loaded: %d/%d" % [ok_scenes, SCENES_TO_CHECK.size()])


func _check_assets_and_tileset() -> void:
	var loaded_tex: int = 0
	for asset_id: String in AssetPaths.ASSET_IDS:
		var tex: Texture2D = AssetPaths.load_texture(asset_id)
		if tex == null:
			_record_fail("Failed to load texture for " + asset_id)
		else:
			loaded_tex += 1
	print(
		"[SMOKE] M01 Textures loaded: %d/%d (placeholders active: %d)"
		% [
			loaded_tex,
			AssetPaths.ASSET_IDS.size(),
			AssetPaths.get_placeholder_count(),
		]
	)

	var missing_v80: PackedStringArray = AssetPaths.verify_v80_living_world_assets()
	if not missing_v80.is_empty():
		_record_fail("Missing V8.0 production assets: " + ", ".join(missing_v80))
	else:
		print("[SMOKE] V8.0 Living World & Unmodified Mara assets verified (%d paths)" % AssetPaths.V80_REQUIRED_PATHS.size())

	var missing_v90: PackedStringArray = AssetPaths.verify_v90_broken_shore_assets()
	if not missing_v90.is_empty():
		_record_fail("Missing V9.0 Broken Shore production assets: " + ", ".join(missing_v90))
	else:
		print("[SMOKE] V9.0 Broken Shore assets verified (%d paths)" % AssetPaths.V90_REQUIRED_PATHS.size())

	var missing_v100: PackedStringArray = AssetPaths.verify_v100_living_world_assets()
	if not missing_v100.is_empty():
		_record_fail("Missing V10.0 Living World assets/audio: " + ", ".join(missing_v100))
	else:
		print("[SMOKE] V10.0 Living World storytelling assets & audio verified (%d paths)" % AssetPaths.V100_REQUIRED_PATHS.size())

	var missing_v110: PackedStringArray = AssetPaths.verify_v110_immersion_assets()
	if not missing_v110.is_empty():
		_record_fail("Missing V11.0 Art of Immersion assets/audio: " + ", ".join(missing_v110))
	else:
		print("[SMOKE] V11.0 Art of Immersion micro-storytelling sprites & audio verified (%d paths)" % AssetPaths.V110_REQUIRED_PATHS.size())

	var missing_v120: PackedStringArray = AssetPaths.verify_v120_artisanal_sand_assets()
	if not missing_v120.is_empty():
		_record_fail("Missing V12.0 Artisanal Sand assets: " + ", ".join(missing_v120))
	else:
		print("[SMOKE] V12.0 Artisanal Sand collection verified (%d paths)" % AssetPaths.V120_REQUIRED_PATHS.size())

	var missing_v130: PackedStringArray = AssetPaths.verify_v130_magical_lighting_assets()
	if not missing_v130.is_empty():
		_record_fail("Missing V13.0 Magical Lighting assets: " + ", ".join(missing_v130))
	else:
		print("[SMOKE] V13.0 Magical Lighting System & Showcase verified (%d paths)" % AssetPaths.V130_REQUIRED_PATHS.size())

	var showcase_res: Resource = ResourceLoader.load("res://world/broken_shore/sand_showcase_preview.tscn")
	if showcase_res is PackedScene:
		var showcase_scene: PackedScene = showcase_res
		var showcase_node: Node = showcase_scene.instantiate()
		add_child(showcase_node)
		if showcase_node.has_method("get_showcase_summary"):
			var summary_raw: Variant = showcase_node.call("get_showcase_summary")
			if summary_raw is Dictionary:
				var summary: Dictionary = summary_raw
				if not bool(summary.get("atlas_loaded", false)) or int(summary.get("category_count", 0)) != 10:
					_record_fail("SandShowcasePreview failed summary check: " + str(summary))
				else:
					print("[SMOKE] SandShowcasePreview OK (categories=%d, tiling_sprites=%d)" % [
						int(summary.get("category_count", 0)),
						int(summary.get("tiling_sprites", 0)),
					])
		showcase_node.queue_free()
	else:
		_record_fail("Cannot instantiate SandShowcasePreview scene")

	var char_paths: PackedStringArray = PackedStringArray([
		AssetPaths.MARA_ORIG_IDLE_PATH,
		AssetPaths.MARA_ORIG_WALK_PATH,
		AssetPaths.MARA_ORIG_RUN_PATH,
	])
	for cp: String in char_paths:
		var ctex: Texture2D = AssetPaths.load_texture_path(cp)
		if ctex == null:
			_record_fail("Failed to load unmodified character texture: " + cp)
		elif ctex.get_size() != Vector2(704.0, 352.0):
			_record_fail("Unexpected unmodified character sheet dimensions for %s: %s" % [cp, str(ctex.get_size())])

	var ts: TileSet = RimlandsTileSetBuilder.build_tileset()
	if ts == null:
		_record_fail("RimlandsTileSetBuilder.build_tileset() returned null")
		return
	if not ts.has_source(RimlandsTileSetBuilder.SOURCE_AMBER_COAST):
		_record_fail("TileSet missing SOURCE_AMBER_COAST (0)")
	if not ts.has_source(RimlandsTileSetBuilder.SOURCE_SINGING_CANOPY):
		_record_fail("TileSet missing SOURCE_SINGING_CANOPY (1)")
	print("[SMOKE] RimlandsTileSetBuilder OK (sources=%d)" % ts.get_source_count())


func _check_boot_scene() -> void:
	var res: Resource = ResourceLoader.load("res://scenes/boot/main.tscn")
	if not (res is PackedScene):
		_record_fail("Cannot instantiate BootDiagnostics")
		return
	var inst: Node = (res as PackedScene).instantiate()
	add_child(inst)
	inst.queue_free()
	print("[SMOKE] BootDiagnostics instantiated & freed cleanly")


func _launch_prototype_for_live_steps() -> void:
	var res: Resource = ResourceLoader.load("res://world/rimlands_prototype.tscn")
	if not (res is PackedScene):
		_record_fail("Cannot instantiate RimlandsPrototype")
		_finish_smoke_run()
		return
	_prototype_instance = (res as PackedScene).instantiate()
	add_child(_prototype_instance)
	_step_frames_left = FRAMES_TO_STEP


func _finish_smoke_run() -> void:
	if _prototype_instance != null and is_instance_valid(_prototype_instance):
		var streamer_n: Node = _prototype_instance.get_node_or_null("WorldChunkStreamer")
		if streamer_n is WorldChunkStreamer:
			var wcs: WorldChunkStreamer = streamer_n as WorldChunkStreamer
			var chunk_count: int = wcs.get_active_chunk_count()
			var center: Vector2i = wcs.get_center_chunk()
			print("[SMOKE] WorldChunkStreamer active chunks: %d (core 9 plus optional GLF halo)" % chunk_count)
			for dy: int in range(-1, 2):
				for dx: int in range(-1, 2):
					var coord := center + Vector2i(dx, dy)
					if not wcs.has_active_chunk(coord):
						_record_fail("Missing core chunk %s" % str(coord))
			if chunk_count < 9 or chunk_count > 25:
				_record_fail("Unexpected active chunk count %d" % chunk_count)
		else:
			_record_fail("WorldChunkStreamer missing from RimlandsPrototype")

		var forest_n: Node = _prototype_instance.get_node_or_null("VerdantLivingForest")
		var shore_n: Node = _prototype_instance.get_node_or_null("VerdantBrokenShore")
		var player_ctrl: PlayerController = null

		if forest_n is VerdantLivingForest:
			var vlf: VerdantLivingForest = forest_n as VerdantLivingForest
			var p_in_ysort: Node = vlf.get_ysort_world().get_node_or_null("Player")
			if p_in_ysort is PlayerController:
				player_ctrl = p_in_ysort as PlayerController
			else:
				_record_fail("PlayerController was not reparented into unified YSortWorld")

		# 1. Verify V9.0 The Broken Shore (spawned on Zone A Waking Shore)
		if shore_n is VerdantBrokenShore and player_ctrl != null:
			var vbs: VerdantBrokenShore = shore_n as VerdantBrokenShore
			var shore_tufts: int = vbs.get_total_tuft_count()
			var shore_vis: int = vbs.get_visible_tuft_count()
			var shore_fauna: int = vbs.get_fauna_count()
			print(
				"[SMOKE] VerdantBrokenShore stepped %d ticks | tufts=%d/%d | fauna=%d | surface=%s"
				% [
					FRAMES_TO_STEP,
					shore_vis,
					shore_tufts,
					shore_fauna,
					vbs.get_surface_type_at(player_ctrl.global_position),
				]
			)
			if shore_tufts < 900:
				_record_fail("Expected >= 900 V10.0 Broken Shore coastal tufts, got %d" % shore_tufts)
			if shore_vis <= 0 or shore_vis > VerdantBrokenShore.GRASS_POOL_SIZE:
				_record_fail("Broken Shore visible culled tufts out of pool range: %d" % shore_vis)
			if shore_fauna != 14:
				_record_fail("Expected 14 coastal fauna (4 Gliders + 4 Crabs + 6 Spore-Moths), got %d" % shore_fauna)

			var surf_dry: String = vbs.get_surface_type_at(Vector2(748.0, 2288.0))
			var surf_shallow: String = vbs.get_surface_type_at(Vector2(1756.0, 2196.0))
			if surf_dry != "dry_sand":
				_record_fail("Expected dry_sand at Zone A spawn, got " + surf_dry)
			if surf_shallow != "shallow_water":
				_record_fail("Expected shallow_water inside eastern tidepool, got " + surf_shallow)

			var crash_scan: PackedStringArray = vbs.scan_coastal_sites(Vector2(1300.0, 2168.0), 112.0)
			if crash_scan.is_empty():
				_record_fail("Acoustic scan near ICV Meridian hull returned zero hits")
			var crash_sample: String = vbs.sample_nearest_coastal_feature(Vector2(1300.0, 2168.0))
			if crash_sample.is_empty():
				_record_fail("Field sample near ICV Meridian hull returned empty feature")

			# V10.0: Verify breached ICV Meridian cutaway interior settle & V10.0 Waymarker scan
			vbs.force_settle_interior_state(Vector2(1384.0, 2212.0))
			if not vbs.is_in_meridian_interior():
				_record_fail("Expected force_settle_interior_state at Zone B2 (1384, 2212) to enter Meridian interior")
			vbs.force_settle_interior_state(Vector2(748.0, 2288.0))
			if vbs.is_in_meridian_interior():
				_record_fail("Expected force_settle_interior_state at Zone A (748, 2288) to exit Meridian interior")

			var waymarker_scan: PackedStringArray = vbs.scan_coastal_sites(Vector2(1032.0, 1524.0), 112.0)
			if waymarker_scan.is_empty():
				_record_fail("V10.0 Acoustic scan near Ancient Harmonic Waymarker returned zero hits")

			AudioDirector.update_biome_ambience(2288.0, 0.25, false)
			AudioDirector.set_interior_reverb(true)
			AudioDirector.set_interior_reverb(false)
			AudioDirector.update_landmark_resonance(0.6, false)
			AudioDirector.play_footstep("sand", false, false)
			AudioDirector.play_footstep("metal", false, true)
			AudioDirector.play_acoustic_lens_chime(true)
			AudioDirector.play_sample_confirm(true)
			AudioDirector.play_blight_static()
			AudioDirector.play_insight_discovery()
			AudioDirector.play_glider_mimic_call()

			# V11.0: Verify FieldCodex discovery, Emergent Insights & Region/Landmark APIs
			var codex_all: Array[Dictionary] = FieldCodex.get_all_entries()
			if codex_all.size() != 27:
				_record_fail("Expected 27 FieldCodex entries, got %d" % codex_all.size())
			var near_peg: Dictionary = FieldCodex.find_nearest_interactable(Vector2(468.0, 2224.0), false)
			if str(near_peg.get("id", "")) != "surveyor01_peg":
				_record_fail("Expected surveyor01_peg near (468, 2224), got " + str(near_peg.get("id", "")))
			var ins_check: Array[Dictionary] = FieldCodex.evaluate_new_insights(
				PackedStringArray(["surveyor01_peg", "meridian_nav_console"]),
				PackedStringArray()
			)
			if ins_check.is_empty():
				_record_fail("Expected Emergent Insight unlock for surveyor01_peg + meridian_nav_console")
			if vbs.get_region_display_name(Vector2(748.0, 2288.0)).is_empty():
				_record_fail("Expected non-empty coastal region display name")
			if vbs.get_harmonic_landmark_proximity(Vector2(1032.0, 1524.0)) <= 0.5:
				_record_fail("Expected strong harmonic landmark proximity at Ancient Waymarker Stone")
			var hud_n: Node = _prototype_instance.get_node_or_null("PrototypeHud")
			if hud_n is PrototypeHud:
				var ph: PrototypeHud = hud_n as PrototypeHud
				ph.announce_region("THE BROKEN SHORE — Waking Sand")
				ph.update_proximity_prompt("[Q] Acoustic Scan • [E] Sample")
				ph.show_field_observation("BIO-SCAN", "Test", "Smoke check note")
				ph.toggle_field_journal()
				ph.set_journal_open(false)
			else:
				_record_fail("PrototypeHud missing from RimlandsPrototype")
		else:
			_record_fail("VerdantBrokenShore missing from RimlandsPrototype")

		# 2. Verify continuous transition into V8.0 Living Forest Sanctuary
		if forest_n is VerdantLivingForest and player_ctrl != null:
			var vlf2: VerdantLivingForest = forest_n as VerdantLivingForest
			player_ctrl.position = VerdantLivingForest.DEFAULT_SPAWN_POS
			player_ctrl.reset_physics_interpolation()
			if player_ctrl.get_camera() != null:
				player_ctrl.get_camera().reset_smoothing()
				player_ctrl.get_camera().reset_physics_interpolation()
			vlf2.step_living_ecosystem(0.016, player_ctrl, false)
			var total_tufts: int = vlf2.get_total_tuft_count()
			var visible_tufts: int = vlf2.get_visible_tuft_count()
			var critters: int = vlf2.get_critter_count()
			print(
				"[SMOKE] VerdantLivingForest continuity verified | tufts=%d/%d | critters=%d | mood=%s"
				% [visible_tufts, total_tufts, critters, vlf2.get_mood_name()]
			)
			if total_tufts < 600:
				_record_fail("Expected >= 600 living forest tufts, got %d" % total_tufts)
			if visible_tufts <= 0 or visible_tufts > VerdantLivingForest.GRASS_POOL_SIZE:
				_record_fail("Living Forest visible culled tufts out of pool range: %d" % visible_tufts)
			if critters != 7:
				_record_fail("Expected 7 living woodland critters, got %d" % critters)

			for m_idx: int in range(3):
				vlf2.apply_lighting_mood(m_idx)
			vlf2.apply_lighting_mood(0)
			vlf2.set_legacy_sunbeams_scale(0.18)
			vlf2.step_living_ecosystem(0.016, player_ctrl, false)
			var sunbeams_node: Node = vlf2.get_node_or_null("AtmosphericLightingLayer/SunbeamsOverlay")
			if sunbeams_node is Sprite2D:
				var sb_alpha: float = (sunbeams_node as Sprite2D).modulate.a
				if sb_alpha > 0.25:
					_record_fail("VerdantLivingForest reset legacy sunbeam alpha after step_living_ecosystem: %.3f" % sb_alpha)
			vlf2.trigger_wind_gust(2.0)
			var scan_hits: PackedStringArray = vlf2.scan_ecological_sites(Vector2(1694.0, 466.0), 112.0)
			if scan_hits.is_empty():
				_record_fail("Acoustic scan near Waystone Spiral returned zero hits")
			var sample_name: String = vlf2.sample_nearest_feature(Vector2(1694.0, 466.0))
			if sample_name.is_empty():
				_record_fail("Field sample near Waystone Spiral returned empty feature")

			# 3. Verify V13.0 strict 4-direction LAST-PRESSED priority matrix (all 12 transitions + 16 masks + post-slide)
			_verify_four_direction_movement(player_ctrl)
		else:
			_record_fail("VerdantLivingForest missing from RimlandsPrototype")

		_prototype_instance.queue_free()

	# 4. Verify V13.0 Dedicated Magical World Lighting Showcase scene + Low/Med/High tiers
	_verify_v130_lighting_showcase()

	# Let queued scene frees and audio-server playback cleanup run before exit.
	_stop_audio_tree(get_tree().root)
	await get_tree().create_timer(0.1).timeout
	if _failures.is_empty():
		print("[SMOKE] RESULT: PASS (0 smoke assertion failures)")
		get_tree().quit(0)
		return
	print("[SMOKE] RESULT: FAIL (%d failures)" % _failures.size())
	get_tree().quit(1)


func _verify_v130_lighting_showcase() -> void:
	var packed: Resource = ResourceLoader.load("res://world/lighting_showcase/magical_lighting_showcase.tscn")
	if not (packed is PackedScene):
		_record_fail("Failed to load V13.0 MagicalLightingShowcase scene")
		return
	var ps: PackedScene = packed as PackedScene
	var inst: Node = ps.instantiate()
	if not (inst is MagicalLightingShowcase):
		_record_fail("MagicalLightingShowcase root script mismatch")
		if inst != null:
			inst.queue_free()
		return
	var showcase: MagicalLightingShowcase = inst as MagicalLightingShowcase
	add_child(showcase)

	var preset_cnt: int = showcase.get_preset_count()
	if preset_cnt != 4:
		_record_fail("Expected 4 curated lighting presets in V13.0 showcase, got %d" % preset_cnt)

	var lighting: MagicalWorldLighting = showcase.get_lighting_system()
	if lighting == null:
		_record_fail("MagicalWorldLighting missing from V13.0 showcase")
	else:
		for i: int in range(preset_cnt):
			showcase.apply_showcase_view(i, true)
			lighting.step_lighting(0.016)
		lighting.set_quality_preset(MagicalWorldLighting.QualityPreset.LOW)
		var low_shafts: int = lighting.get_active_shaft_count()
		var low_motes: int = lighting.get_active_mote_count()
		lighting.set_quality_preset(MagicalWorldLighting.QualityPreset.MEDIUM)
		var med_shafts: int = lighting.get_active_shaft_count()
		var med_motes: int = lighting.get_active_mote_count()
		lighting.set_quality_preset(MagicalWorldLighting.QualityPreset.HIGH)
		var high_shafts: int = lighting.get_active_shaft_count()
		var high_motes: int = lighting.get_active_mote_count()
		if low_motes != 14 or med_motes != 34 or high_motes != 64:
			_record_fail("V13.0 mote counts mismatch expected (14/34/64): got (%d/%d/%d)" % [low_motes, med_motes, high_motes])
		if not (low_shafts <= med_shafts and med_shafts <= high_shafts and low_motes < med_motes and med_motes < high_motes):
			_record_fail("V13.0 quality scaling non-monotonic: shafts=(%d,%d,%d) motes=(%d,%d,%d)" % [
				low_shafts, med_shafts, high_shafts, low_motes, med_motes, high_motes
			])
		lighting.set_lighting_enabled(false)
		if lighting.get_active_shaft_count() != 0 or lighting.get_active_mote_count() != 0:
			_record_fail("V13.0 lighting OFF toggle failed to hide shafts/motes")
		lighting.set_lighting_enabled(true)
		lighting.blend_atmosphere_presets(
			MagicalWorldLighting.get_unified_world_mood_preset(0),
			MagicalWorldLighting.get_unified_world_mood_preset(2),
			0.5
		)
		print(
			"[SMOKE] V13.0 MagicalLightingShowcase verified | presets=%d | shafts(L/M/H)=%d/%d/%d | motes(L/M/H)=%d/%d/%d"
			% [preset_cnt, low_shafts, med_shafts, high_shafts, low_motes, med_motes, high_motes]
		)

	showcase.queue_free()


func _verify_four_direction_movement(p: PlayerController) -> void:
	# This is an isolated controller matrix at synthetic positions, not a
	# streaming test. Boundary readiness is exercised separately.
	var saved_guard: Callable = p.stream_motion_guard
	p.stream_motion_guard = Callable()
	var dt: float = 0.05
	var orig_pos: Vector2 = p.global_position
	var dirs: PackedInt32Array = PackedInt32Array([
		PlayerController.DIR_UP,
		PlayerController.DIR_DOWN,
		PlayerController.DIR_LEFT,
		PlayerController.DIR_RIGHT,
	])

	# 1. All 4 individual directions (velocity, facing, and animation row match)
	var singles_ok: int = 0
	for d: int in dirs:
		if _verify_single_dir(p, orig_pos, d, dt, "DIR_%d" % d):
			singles_ok += 1

	# 2. ALL 12 ordered transitions between different cardinal directions (4 x 3 = 12, incl. 180-deg opposites!)
	#    Step A: hold first -> moves first
	#    Step B: press second while holding first -> IMMEDIATELY switches to second (LAST PRESSED WINS!)
	#    Step C: repeat-press first (simulated key echo) -> MUST NOT steal priority from second!
	#    Step D: release second while still holding first -> IMMEDIATELY resumes first!
	var transitions_ok: int = 0
	for first_dir: int in dirs:
		for second_dir: int in dirs:
			if first_dir == second_dir:
				continue
			if _verify_last_pressed_transition(p, orig_pos, first_dir, second_dir, dt, "T_%d_to_%d" % [first_dir, second_dir]):
				transitions_ok += 1

	# 3. Exact required 6-step nested stack sequence:
	#    1) Press UP -> UP
	#    2) Hold UP, press LEFT -> LEFT
	#    3) Hold UP+LEFT, press DOWN -> DOWN
	#    4) Release DOWN -> LEFT
	#    5) Release LEFT -> UP
	#    6) Release UP -> STOP + UP idle
	p.reset_movement_input_state()
	p.global_position = orig_pos
	p.press_cardinal_dir(PlayerController.DIR_UP)
	var s1: bool = _assert_strict_cardinal(p, p.simulate_cardinal_physics_step(true, false, false, false, dt), PlayerController.DIR_UP, "6-step #1 UP")
	p.press_cardinal_dir(PlayerController.DIR_LEFT)
	var s2: bool = _assert_strict_cardinal(p, p.simulate_cardinal_physics_step(true, false, true, false, dt), PlayerController.DIR_LEFT, "6-step #2 +LEFT")
	p.press_cardinal_dir(PlayerController.DIR_DOWN)
	var s3: bool = _assert_strict_cardinal(p, p.simulate_cardinal_physics_step(true, true, true, false, dt), PlayerController.DIR_DOWN, "6-step #3 +DOWN")
	p.release_cardinal_dir(PlayerController.DIR_DOWN)
	var s4: bool = _assert_strict_cardinal(p, p.simulate_cardinal_physics_step(true, false, true, false, dt), PlayerController.DIR_LEFT, "6-step #4 -DOWN->LEFT")
	p.release_cardinal_dir(PlayerController.DIR_LEFT)
	var s5: bool = _assert_strict_cardinal(p, p.simulate_cardinal_physics_step(true, false, false, false, dt), PlayerController.DIR_UP, "6-step #5 -LEFT->UP")
	p.release_cardinal_dir(PlayerController.DIR_UP)
	p.simulate_cardinal_physics_step(false, false, false, false, dt)
	var s6: bool = p.get_active_move_dir() == PlayerController.DIR_NONE and p.get_facing_dir() == PlayerController.DIR_UP and p.get_animation_facing_row() == PlayerController.DIR_UP
	if not s6:
		_record_fail("6-step #6 release UP -> idle failed: active=%d facing=%d anim=%d" % [p.get_active_move_dir(), p.get_facing_dir(), p.get_animation_facing_row()])
	var nested_ok: bool = s1 and s2 and s3 and s4 and s5 and s6

	# 4. Releasing an older/middle key while newest remains held MUST NOT interrupt newest,
	#    and rapid 8-step switching across all directions stays strictly cardinal with matching anim row.
	p.reset_movement_input_state()
	p.global_position = orig_pos
	p.press_cardinal_dir(PlayerController.DIR_RIGHT)
	p.press_cardinal_dir(PlayerController.DIR_UP)
	p.press_cardinal_dir(PlayerController.DIR_LEFT)
	p.release_cardinal_dir(PlayerController.DIR_UP)
	var mid_ok: bool = _assert_strict_cardinal(p, p.simulate_cardinal_physics_step(false, false, true, true, dt), PlayerController.DIR_LEFT, "Middle-release keeps newest LEFT")
	p.release_cardinal_dir(PlayerController.DIR_LEFT)
	var fallback_ok: bool = _assert_strict_cardinal(p, p.simulate_cardinal_physics_step(false, false, false, true, dt), PlayerController.DIR_RIGHT, "After newest release -> restores RIGHT")

	# 5. Rapid direction switching & 180-degree immediate reversal check (zero reversed-sign velocity!)
	p.reset_movement_input_state()
	p.global_position = orig_pos
	var rapid_seq: PackedInt32Array = PackedInt32Array([
		PlayerController.DIR_UP,
		PlayerController.DIR_RIGHT,
		PlayerController.DIR_DOWN,
		PlayerController.DIR_LEFT,
		PlayerController.DIR_RIGHT,
		PlayerController.DIR_UP,
		PlayerController.DIR_DOWN,
		PlayerController.DIR_LEFT,
	])
	var rapid_ok: bool = true
	for rdir: int in rapid_seq:
		p.press_cardinal_dir(rdir)
		var v_r: Vector2 = _step_from_held_pair(p, rdir, PlayerController.DIR_NONE, dt)
		if not _assert_strict_cardinal(p, v_r, rdir, "Rapid->%d" % rdir):
			rapid_ok = false
		p.release_cardinal_dir(rdir)

	# 6. Exhaustive 16-mask check (ALL 16 bitmasks 0..15 -> ZERO diagonal velocity, anim == facing!)
	var masks_ok: int = 0
	for mask: int in range(16):
		p.reset_movement_input_state()
		p.global_position = orig_pos
		var u: bool = (mask & 1) != 0
		var d: bool = (mask & 2) != 0
		var l: bool = (mask & 4) != 0
		var r: bool = (mask & 8) != 0
		var v_mask: Vector2 = p.simulate_cardinal_physics_step(u, d, l, r, dt)
		var is_diag: bool = absf(v_mask.x) > 0.001 and absf(v_mask.y) > 0.001
		if is_diag:
			_record_fail("4-dir Mask %d produced diagonal velocity: %s" % [mask, str(v_mask)])
		elif mask == 0 and (v_mask != Vector2.ZERO or p.get_active_move_dir() != PlayerController.DIR_NONE):
			_record_fail("4-dir Mask 0 moved: vel=%s active=%d" % [str(v_mask), p.get_active_move_dir()])
		elif mask != 0 and p.get_active_move_dir() == PlayerController.DIR_NONE:
			_record_fail("4-dir Mask %d did not pick deterministic last-pressed direction" % mask)
		elif p.get_animation_facing_row() != p.get_facing_dir():
			_record_fail("4-dir Mask %d anim row %d != facing %d" % [mask, p.get_animation_facing_row(), p.get_facing_dir()])
		else:
			masks_ok += 1

	# 7. Post-collision-slide clamp invariant across all 5 states (diagonal slide MUST zero off-axis!)
	var slide_dirs: PackedInt32Array = PackedInt32Array([
		PlayerController.DIR_UP,
		PlayerController.DIR_DOWN,
		PlayerController.DIR_LEFT,
		PlayerController.DIR_RIGHT,
		PlayerController.DIR_NONE,
	])
	for sd: int in slide_dirs:
		var clamped: Vector2 = PlayerController.clamp_velocity_to_cardinal(Vector2(62.0, -58.0), sd)
		if absf(clamped.x) > 0.001 and absf(clamped.y) > 0.001:
			_record_fail("Post-slide clamp for dir=%d left diagonal vel=%s" % [sd, str(clamped)])

	p.reset_movement_input_state()
	p.global_position = orig_pos
	p.reset_physics_interpolation()
	p.stream_motion_guard = saved_guard
	print(
		"[SMOKE] V13.0 LAST-PRESSED 4-dir matrix PASSED (%d/4 singles, %d/12 transitions, nested=%s, mid=%s, rapid=%s, %d/16 masks)"
		% [singles_ok, transitions_ok, str(nested_ok), str(mid_ok and fallback_ok), str(rapid_ok), masks_ok]
	)


func _verify_single_dir(p: PlayerController, orig_pos: Vector2, exp_dir: int, dt: float, label: String) -> bool:
	p.reset_movement_input_state()
	p.global_position = orig_pos
	p.press_cardinal_dir(exp_dir)
	var vel: Vector2 = _step_from_held_pair(p, exp_dir, PlayerController.DIR_NONE, dt)
	return _assert_strict_cardinal(p, vel, exp_dir, "Single " + label)


func _verify_last_pressed_transition(
	p: PlayerController,
	orig_pos: Vector2,
	first_dir: int,
	second_dir: int,
	dt: float,
	seq_name: String
) -> bool:
	p.reset_movement_input_state()
	p.global_position = orig_pos
	p.press_cardinal_dir(first_dir)
	var v1: Vector2 = _step_from_held_pair(p, first_dir, PlayerController.DIR_NONE, dt)
	var ok_a: bool = _assert_strict_cardinal(p, v1, first_dir, seq_name + " [step 1 first]")

	p.press_cardinal_dir(second_dir)
	var v2: Vector2 = _step_from_held_pair(p, first_dir, second_dir, dt)
	var ok_b: bool = _assert_strict_cardinal(p, v2, second_dir, seq_name + " [step 2 last-pressed wins]")

	# Repeated key-echo press on first_dir MUST NOT corrupt priority order while second_dir is active!
	p.press_cardinal_dir(first_dir)
	var v2_echo: Vector2 = _step_from_held_pair(p, first_dir, second_dir, dt)
	var ok_echo: bool = _assert_strict_cardinal(p, v2_echo, second_dir, seq_name + " [step 2b echo immunity]")

	# Release newest (second_dir) while first_dir remains held -> MUST immediately restore first_dir!
	p.release_cardinal_dir(second_dir)
	var v3: Vector2 = _step_from_held_pair(p, first_dir, PlayerController.DIR_NONE, dt)
	var ok_c: bool = _assert_strict_cardinal(p, v3, first_dir, seq_name + " [step 3 restore older]")
	return ok_a and ok_b and ok_echo and ok_c


func _step_from_held_pair(p: PlayerController, dir_a: int, dir_b: int, dt: float) -> Vector2:
	var u: bool = dir_a == PlayerController.DIR_UP or dir_b == PlayerController.DIR_UP
	var d: bool = dir_a == PlayerController.DIR_DOWN or dir_b == PlayerController.DIR_DOWN
	var l: bool = dir_a == PlayerController.DIR_LEFT or dir_b == PlayerController.DIR_LEFT
	var r: bool = dir_a == PlayerController.DIR_RIGHT or dir_b == PlayerController.DIR_RIGHT
	return p.simulate_cardinal_physics_step(u, d, l, r, dt)


func _assert_strict_cardinal(p: PlayerController, vel: Vector2, exp_dir: int, tag: String) -> bool:
	var exp_vec: Vector2 = PlayerController.cardinal_dir_to_vector(exp_dir)
	var is_diag: bool = absf(vel.x) > 0.001 and absf(vel.y) > 0.001
	var sign_ok: bool = (
		(exp_vec.x > 0.0 and vel.x > 0.0 and absf(vel.y) <= 0.001)
		or (exp_vec.x < 0.0 and vel.x < 0.0 and absf(vel.y) <= 0.001)
		or (exp_vec.y > 0.0 and vel.y > 0.0 and absf(vel.x) <= 0.001)
		or (exp_vec.y < 0.0 and vel.y < 0.0 and absf(vel.x) <= 0.001)
	)
	if is_diag or not sign_ok or p.get_active_move_dir() != exp_dir or p.get_facing_dir() != exp_dir or p.get_animation_facing_row() != exp_dir:
		_record_fail(
			"4-dir %s failed: vel=%s active=%d facing=%d anim_row=%d expected=%d"
			% [tag, str(vel), p.get_active_move_dir(), p.get_facing_dir(), p.get_animation_facing_row(), exp_dir]
		)
		return false
	return true


func _stop_audio_tree(node: Node) -> void:
	if node is AudioStreamPlayer:
		(node as AudioStreamPlayer).stop()
	elif node is AudioStreamPlayer2D:
		(node as AudioStreamPlayer2D).stop()
	elif node is AudioStreamPlayer3D:
		(node as AudioStreamPlayer3D).stop()
	for child: Node in node.get_children():
		_stop_audio_tree(child)
