extends Node2D

## VERDANT SIGNAL V15.0 — R05 BASALT STEPPE (Steppe of Wind-Carved Basalt)
## Standalone Playable Vertical Slice Controller — Godot 4.7.2 GL Compatibility
##
## Features:
##   - Loads authoritative res://data/r05_world_layout.json (100% consistent with QA captures & docs)
##   - Unmodified Mara 88x88 4-direction last-pressed controller (WASD/Arrows + Shift + C + E/Space + Q)
##   - Stepped flood-basalt terraces (240..1,150 m canon elevation field), Wind-Flute Ravine & bridge,
##     L08 Whispering Monoliths, Keystone Horn-Beast Matriarch & Juvenile, Rift-Hound Rim Patrol,
##     Abandoned Surveyor-01 Piezo-Drill, and Northern Piezo-Stair Overlook to unbuilt R06 Quartz Peaks
##   - 6-track spatial R05 audio (katabatic wind, wind-flute cliffs, horn-beast call, piezo hum, footsteps)
##   - Live Reviewer Controls:
##       1..9, 0 -> Teleport to all 10 curated R05 zones
##       F3      -> Toggle Low / Medium Quality Preset (Intel HD 3000 optimization check)
##       F4      -> Toggle Collision Debug Overlay
##       F5      -> Toggle Compact Telemetry HUD (FPS, Elevation m, Zone, Quality, Coordinates)
##       --capture-proofs CLI flag -> Captures live Godot 4.7.2 screenshots when run on Windows

const LAYOUT_PATH := "res://data/r05_world_layout.json"

var layout_data: Dictionary = {}
var world_w: float = 2048.0
var world_h: float = 1280.0

var ysort_root: Node2D
var ground_decal_root: Node2D
var collider_root: StaticBody2D
var collision_debug_node: Node2D
var lighting: R05LightingAndAtmosphere
var mara: R05MaraController
var camera: Camera2D

# Animated entities & ecological actors
var wind_grass_sprites: Array[Dictionary] = []
var animated_props: Array[Dictionary] = []
var horn_beasts: Array[Dictionary] = []
var rift_hounds: Array[Dictionary] = []

# Audio loops (proximity mixed smoothly per frame)
var audio_wind: AudioStreamPlayer
var audio_flute: AudioStreamPlayer
var audio_drill: AudioStreamPlayer
var audio_horn_call: AudioStreamPlayer
var horn_call_cooldown: float = 0.0

# Discovery & HUD state
var discovered_ids: Dictionary = {}
var discovery_sites: Array = []
var zones: Array = []
var active_zone_id: String = ""
var toast_timer: float = 0.0

# UI Nodes
var hud_layer: CanvasLayer
var zone_banner: Label
var toast_panel: PanelContainer
var toast_title: Label
var toast_body: Label
var telemetry_label: Label
var controls_hint: Label
var show_telemetry: bool = true
var show_collision_debug: bool = false

# Frame timers for stepped pixel animation (conserves CPU/GPU on Intel HD 3000)
var grass_step_accum: float = 0.0
var prop_step_accum: float = 0.0
var fauna_step_accum: float = 0.0


func _ready() -> void:
	_load_layout()
	_build_terrain_and_layers()
	_build_colliders()
	_spawn_props_and_flora()
	_spawn_wildlife()
	_spawn_mara_and_camera()
	_setup_lighting_and_audio()
	_build_hud()

	# Honor optional CLI quality override (--low or --medium)
	for arg in OS.get_cmdline_user_args():
		if arg == "--low":
			lighting.apply_preset(R05LightingAndAtmosphere.QualityPreset.LOW)
		elif arg == "--medium":
			lighting.apply_preset(R05LightingAndAtmosphere.QualityPreset.MEDIUM)

	# Show welcoming entrance continuity banner
	_show_toast(
		"R05 BASALT STEPPE — WAYSTONE RIDGE ECOTONE",
		"Continuing NE from Rimlands Exit (1974, 466) / Relay Node 1. Press Q (Acoustic Lens) or E to inspect."
	)

	# Support automated Windows Godot 4.7.2 live screenshot verification when launched with --capture-proofs
	if OS.get_cmdline_user_args().has("--capture-proofs"):
		call_deferred("_run_live_capture_proofs")


func _load_layout() -> void:
	var txt := FileAccess.get_file_as_string(LAYOUT_PATH)
	var parsed: Variant = JSON.parse_string(txt)
	if typeof(parsed) != TYPE_DICTIONARY:
		push_error("Failed to parse R05 layout JSON at " + LAYOUT_PATH)
		return
	layout_data = parsed
	world_w = float(layout_data.get("dimensions", {}).get("width", 2048))
	world_h = float(layout_data.get("dimensions", {}).get("height", 1280))
	zones = layout_data.get("zones", [])
	discovery_sites = layout_data.get("discoverySites", [])


func _build_terrain_and_layers() -> void:
	var floor_sprite := Sprite2D.new()
	floor_sprite.name = "R05SteppeFloor"
	floor_sprite.centered = false
	floor_sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	floor_sprite.texture = load("res://sprites/r05_steppe_floor_2048x1280.png")
	floor_sprite.z_index = -20
	add_child(floor_sprite)

	ground_decal_root = Node2D.new()
	ground_decal_root.name = "GroundDecals"
	ground_decal_root.z_index = -10
	add_child(ground_decal_root)

	ysort_root = Node2D.new()
	ysort_root.name = "YSortWorld"
	ysort_root.y_sort_enabled = true
	add_child(ysort_root)


func _build_colliders() -> void:
	collider_root = StaticBody2D.new()
	collider_root.name = "R05TerrainColliders"
	add_child(collider_root)

	for c in layout_data.get("terrainColliders", []):
		var cs := CollisionShape2D.new()
		var rect := RectangleShape2D.new()
		rect.size = Vector2(float(c["w"]), float(c["h"]))
		cs.shape = rect
		cs.position = Vector2(float(c["x"]), float(c["y"]))
		collider_root.add_child(cs)

	# Lightweight on-demand collision debug overlay node (F4)
	collision_debug_node = Node2D.new()
	collision_debug_node.name = "CollisionDebugOverlay"
	collision_debug_node.z_index = 60
	collision_debug_node.visible = false
	collision_debug_node.draw.connect(_draw_collision_debug)
	add_child(collision_debug_node)


func _spawn_props_and_flora() -> void:
	var sprite_cache: Dictionary = {}
	var load_tex := func(key: String) -> Texture2D:
		if sprite_cache.has(key):
			return sprite_cache[key]
		var file_map := {
			"r05_monolith_organ_grand": "res://sprites/r05_monolith_organ_grand.png",
			"r05_monolith_organ_arch": "res://sprites/r05_monolith_organ_arch.png",
			"r05_basalt_pillar_tall": "res://sprites/r05_basalt_pillar_tall.png",
			"r05_basalt_boulder_strata": "res://sprites/r05_basalt_boulder_strata.png",
			"r05_basalt_outcrop_windcarved": "res://sprites/r05_basalt_outcrop_windcarved.png",
			"r05_srv01_piezo_drill_anim": "res://sprites/r05_srv01_piezo_drill_anim_80x104_4x1.png",
			"r05_snap_burr_thistle_large": "res://sprites/r05_thistle_sway_52x48_4x1.png",
			"r05_snap_burr_thistle_cluster": "res://sprites/r05_snap_burr_thistle_cluster.png",
			"r05_sundrop_steppe_bulb": "res://sprites/r05_sundrop_steppe_bulb.png",
			"r05_waystone_cairn_marker": "res://sprites/r05_waystone_cairn_marker.png",
			"r05_wildlife_tracks_and_bones": "res://sprites/r05_wildlife_tracks_and_bones.png",
			"r05_ecotone_wind_reedwood": "res://sprites/r05_ecotone_wind_reedwood.png",
			"r05_wind_grain_grass": "res://sprites/r05_wind_grain_grass_32x28_6x3.png",
			"r05_horn_beast_anim": "res://sprites/r05_horn_beast_anim_120x96_4x1.png",
			"r05_rift_hound_anim": "res://sprites/r05_rift_hound_anim_56x38_4x1.png",
		}
		var path: String = file_map.get(key, "")
		var t: Texture2D = load(path) if path != "" else null
		sprite_cache[key] = t
		return t

	# 1. Animated silver-ochre Wind-Grain Grass tufts (sweeping NE katabatic wave!)
	var grass_tex: Texture2D = load_tex.call("r05_wind_grain_grass")
	for g in layout_data.get("windGrass", []):
		var sp := Sprite2D.new()
		sp.texture = grass_tex
		sp.hframes = 6
		sp.vframes = 3
		sp.centered = false
		sp.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		sp.position = Vector2(float(g["x"]) - 16.0, float(g["y"]) - 26.0)
		var row := int(g["row"])
		sp.frame_coords = Vector2i(0, clampi(row, 0, 2))
		ground_decal_root.add_child(sp)
		wind_grass_sprites.append({
			"node": sp,
			"row": clampi(row, 0, 2),
			"phase": float(g["phase"]),
		})

	# 2. Curated handcrafted geological landmarks, Waystone cairns, SRV-01 drill & flora clusters
	for p in layout_data.get("props", []):
		var key: String = str(p["sprite"])
		var tex: Texture2D = load_tex.call(key)
		if tex == null:
			continue

		var anchor := Node2D.new()
		anchor.name = str(p["id"])
		anchor.position = Vector2(float(p["x"]), float(p["y"]))

		var sp := Sprite2D.new()
		sp.texture = tex
		sp.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		sp.flip_h = bool(p.get("flipX", false))

		var is_anim := (key == "r05_snap_burr_thistle_large" or key == "r05_srv01_piezo_drill_anim")
		var fw := float(tex.get_width()) / (4.0 if is_anim else 1.0)
		var fh := float(tex.get_height())
		if is_anim:
			sp.hframes = 4
			sp.vframes = 1
			sp.frame = 0
		sp.centered = true
		sp.position = Vector2(0, -fh * 0.5 + 4.0)
		anchor.add_child(sp)

		# Subtle grounded oblique shadow under tall props
		if str(p.get("layer", "ysort")) != "ground_decal":
			var shd := Polygon2D.new()
			var rx := maxf(12.0, fw * 0.34)
			var ry := maxf(5.0, minf(24.0, fw * 0.13))
			var pts := PackedVector2Array()
			for i in range(12):
				var a := TAU * float(i) / 12.0
				pts.append(Vector2(cos(a) * rx + 6.0, sin(a) * ry + 1.0))
			shd.polygon = pts
			shd.color = Color(0.14, 0.09, 0.17, 0.32)
			shd.z_index = -1
			anchor.add_child(shd)

		if str(p.get("layer", "ysort")) == "ground_decal":
			ground_decal_root.add_child(anchor)
		else:
			ysort_root.add_child(anchor)

		if is_anim:
			animated_props.append({
				"node": sp,
				"phase": float(p["x"]) * 0.013,
				"rate": 3.4 if key == "r05_snap_burr_thistle_large" else 4.2,
			})

		# Solid base collision shape where defined
		var cw := float(p.get("colW", 0))
		var ch := float(p.get("colH", 0))
		if cw > 0.0 and ch > 0.0:
			var cs := CollisionShape2D.new()
			var rect := RectangleShape2D.new()
			rect.size = Vector2(cw, ch)
			cs.shape = rect
			cs.position = Vector2(float(p["x"]), float(p["y"]) - ch * 0.5 + float(p.get("colOffsetY", 0)))
			collider_root.add_child(cs)


func _spawn_wildlife() -> void:
	var horn_tex: Texture2D = load("res://sprites/r05_horn_beast_anim_120x96_4x1.png")
	var hound_tex: Texture2D = load("res://sprites/r05_rift_hound_anim_56x38_4x1.png")

	for w in layout_data.get("wildlife", []):
		var key: String = str(w["sprite"])
		var anchor := Node2D.new()
		anchor.name = str(w["id"])
		anchor.position = Vector2(float(w["x"]), float(w["y"]))

		var sp := Sprite2D.new()
		var is_horn := (key == "r05_horn_beast_anim")
		sp.texture = horn_tex if is_horn else hound_tex
		sp.hframes = 4
		sp.vframes = 1
		sp.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		sp.flip_h = bool(w.get("flipX", false))
		var s := float(w.get("scale", 1.0))
		sp.scale = Vector2(s, s)
		sp.position = Vector2(0, -(44.0 if is_horn else 17.0) * s)
		anchor.add_child(sp)

		var shd := Polygon2D.new()
		var rx := (38.0 if is_horn else 17.0) * s
		var ry := (12.0 if is_horn else 6.0) * s
		var pts := PackedVector2Array()
		for i in range(12):
			var a := TAU * float(i) / 12.0
			pts.append(Vector2(cos(a) * rx + 5.0, sin(a) * ry + 1.0))
		shd.polygon = pts
		shd.color = Color(0.14, 0.09, 0.17, 0.34)
		shd.z_index = -1
		anchor.add_child(shd)

		ysort_root.add_child(anchor)

		var rec := {
			"id": str(w["id"]),
			"anchor": anchor,
			"sprite": sp,
			"home": Vector2(float(w["x"]), float(w["y"])),
			"phase": float(w["x"]) * 0.02,
			"dir": -1.0 if bool(w.get("flipX", false)) else 1.0,
		}
		if is_horn:
			horn_beasts.append(rec)
		else:
			rift_hounds.append(rec)


func _spawn_mara_and_camera() -> void:
	mara = R05MaraController.new()
	mara.name = "Mara"
	var sp_data: Dictionary = layout_data.get("spawn", {"x": 208, "y": 936})
	mara.position = Vector2(float(sp_data["x"]), float(sp_data["y"]))
	var pb: Dictionary = layout_data.get("playableBounds", {})
	mara.world_bounds = Rect2(
		float(pb.get("minX", 84)),
		float(pb.get("minY", 226)),
		float(pb.get("maxX", 1948)) - float(pb.get("minX", 84)),
		float(pb.get("maxY", 1188)) - float(pb.get("minY", 226))
	)
	mara.surface_query = Callable(self, "_query_surface_at")
	mara.acoustic_lens_pulsed.connect(_on_mara_lens_pulse)
	mara.interact_requested.connect(_on_mara_interact)
	ysort_root.add_child(mara)

	camera = Camera2D.new()
	camera.name = "R05Camera"
	camera.limit_left = 0
	camera.limit_top = 0
	camera.limit_right = int(world_w)
	camera.limit_bottom = int(world_h)
	camera.position_smoothing_enabled = true
	camera.position_smoothing_speed = 7.0
	mara.add_child(camera)
	camera.make_current()


func _setup_lighting_and_audio() -> void:
	lighting = R05LightingAndAtmosphere.new()
	lighting.name = "R05LightingAndAtmosphere"
	add_child(lighting)
	lighting.setup(Vector2(world_w, world_h), "medium")

	# Attach restrained V13 warm/turquoise micro-glows ONLY to Sun-Drop Bulbs & Waystone Cairns
	for p in layout_data.get("props", []):
		var key := str(p["sprite"])
		var node := ysort_root.get_node_or_null(str(p["id"]))
		if node == null:
			continue
		if key == "r05_sundrop_steppe_bulb":
			lighting.attach_local_glow(node, Vector2(0, -11), Color(1.0, 0.72, 0.28), 0.72)
		elif key == "r05_waystone_cairn_marker":
			lighting.attach_local_glow(node, Vector2(0, -24), Color(0.45, 0.85, 0.88), 0.82)
		elif key == "r05_srv01_piezo_drill_anim":
			lighting.attach_local_glow(node, Vector2(0, -18), Color(0.45, 0.85, 0.88), 0.90)

	# 6-track bespoke R05 atmospheric soundscape
	audio_wind = _make_loop_player("res://audio/r05_katabatic_wind_loop.wav", -10.0)
	audio_flute = _make_loop_player("res://audio/r05_wind_flute_cliff_loop.wav", -32.0)
	audio_drill = _make_loop_player("res://audio/r05_piezo_drill_hum.wav", -40.0)
	audio_horn_call = AudioStreamPlayer.new()
	audio_horn_call.stream = load("res://audio/r05_horn_beast_call.wav")
	audio_horn_call.volume_db = -8.0
	add_child(audio_horn_call)


func _make_loop_player(res_path: String, initial_db: float) -> AudioStreamPlayer:
	var p := AudioStreamPlayer.new()
	var s := load(res_path)
	if s is AudioStreamWAV:
		var wav := s as AudioStreamWAV
		wav.loop_mode = AudioStreamWAV.LOOP_FORWARD
		wav.loop_begin = 0
		wav.loop_end = maxi(0, int(wav.data.size() / 2) - 1)
	p.stream = s
	p.volume_db = initial_db
	add_child(p)
	p.play()
	return p


func _build_hud() -> void:
	hud_layer = CanvasLayer.new()
	hud_layer.name = "R05HUD"
	add_child(hud_layer)

	# Compact top-left Telemetry Bar (toggleable with F5)
	telemetry_label = Label.new()
	telemetry_label.position = Vector2(8, 6)
	telemetry_label.add_theme_font_size_override("font_size", 9)
	telemetry_label.add_theme_color_override("font_color", Color(0.95, 0.92, 0.84, 0.95))
	telemetry_label.add_theme_color_override("font_shadow_color", Color(0.11, 0.05, 0.12, 0.92))
	telemetry_label.add_theme_constant_override("shadow_offset_x", 1)
	telemetry_label.add_theme_constant_override("shadow_offset_y", 1)
	hud_layer.add_child(telemetry_label)

	# Top-center subtle Zone Banner
	zone_banner = Label.new()
	zone_banner.position = Vector2(120, 6)
	zone_banner.custom_minimum_size = Vector2(400, 18)
	zone_banner.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	zone_banner.add_theme_font_size_override("font_size", 10)
	zone_banner.add_theme_color_override("font_color", Color(0.96, 0.86, 0.62, 0.95))
	zone_banner.add_theme_color_override("font_shadow_color", Color(0.11, 0.05, 0.12, 0.92))
	zone_banner.add_theme_constant_override("shadow_offset_x", 1)
	zone_banner.add_theme_constant_override("shadow_offset_y", 1)
	hud_layer.add_child(zone_banner)

	# Bottom Field Codex Discovery Toast Panel
	toast_panel = PanelContainer.new()
	toast_panel.position = Vector2(56, 294)
	toast_panel.custom_minimum_size = Vector2(528, 44)
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.13, 0.09, 0.16, 0.88)
	style.border_color = Color(0.84, 0.67, 0.42, 0.85)
	style.set_border_width_all(1)
	style.set_corner_radius_all(3)
	style.content_margin_left = 8
	style.content_margin_right = 8
	style.content_margin_top = 4
	style.content_margin_bottom = 4
	toast_panel.add_theme_stylebox_override("panel", style)
	hud_layer.add_child(toast_panel)

	var vbox := VBoxContainer.new()
	toast_panel.add_child(vbox)
	toast_title = Label.new()
	toast_title.add_theme_font_size_override("font_size", 9)
	toast_title.add_theme_color_override("font_color", Color(0.96, 0.84, 0.56))
	vbox.add_child(toast_title)
	toast_body = Label.new()
	toast_body.add_theme_font_size_override("font_size", 8)
	toast_body.add_theme_color_override("font_color", Color(0.90, 0.92, 0.91))
	toast_body.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	vbox.add_child(toast_body)

	# Bottom-left unobtrusive hotkey legend
	controls_hint = Label.new()
	controls_hint.position = Vector2(8, 344)
	controls_hint.add_theme_font_size_override("font_size", 8)
	controls_hint.add_theme_color_override("font_color", Color(0.88, 0.88, 0.82, 0.78))
	controls_hint.add_theme_color_override("font_shadow_color", Color(0.10, 0.05, 0.11, 0.90))
	controls_hint.add_theme_constant_override("shadow_offset_x", 1)
	controls_hint.add_theme_constant_override("shadow_offset_y", 1)
	controls_hint.text = "WASD Move | Shift Run | Q Lens | E Inspect | 1-9,0 Zones | F3 Quality | F4 Colliders | F5 HUD"
	hud_layer.add_child(controls_hint)


func _unhandled_input(event: InputEvent) -> void:
	if not (event is InputEventKey) or not event.pressed or event.echo:
		return
	var k: int = (event as InputEventKey).keycode
	if k == KEY_F3:
		lighting.toggle_preset()
		_show_toast("QUALITY PRESET CHANGED", "Active profile: " + lighting.get_preset_label())
	elif k == KEY_F4:
		show_collision_debug = not show_collision_debug
		collision_debug_node.visible = show_collision_debug
		collision_debug_node.queue_redraw()
	elif k == KEY_F5:
		show_telemetry = not show_telemetry
		telemetry_label.visible = show_telemetry
		controls_hint.visible = show_telemetry
	elif k >= KEY_0 and k <= KEY_9:
		var num := 0 if k == KEY_0 else (k - KEY_0)
		_teleport_to_zone_key(num)


func _teleport_to_zone_key(num: int) -> void:
	for z in zones:
		if int(z.get("key", -1)) == num:
			mara.global_position = Vector2(float(z["x"]), float(z["y"]))
			if num == 0:
				mara.set_facing_by_name("north")
			else:
				mara.set_facing_by_name("east")
			_show_toast("ZONE %d — %s" % [num, str(z["name"]).to_upper()], str(z["description"]))
			return


func _process(delta: float) -> void:
	var t := Time.get_ticks_msec() * 0.001

	# 1. Stepped animated silver-ochre Wind-Grain Grass wave (8 Hz Medium / 4 Hz Low)
	var grass_interval := 0.125 if lighting.current_preset == R05LightingAndAtmosphere.QualityPreset.MEDIUM else 0.25
	grass_step_accum += delta
	if grass_step_accum >= grass_interval:
		grass_step_accum = 0.0
		for g in wind_grass_sprites:
			var wave_idx := int(floor((t * 3.4 + float(g["phase"])) * 1.4)) % 6
			(g["node"] as Sprite2D).frame_coords = Vector2i(wave_idx, int(g["row"]))

	# 2. Animated hero flora & abandoned SRV-01 drill pennant
	prop_step_accum += delta
	if prop_step_accum >= 0.16:
		prop_step_accum = 0.0
		for ap in animated_props:
			var idx := int(floor(t * float(ap["rate"]) + float(ap["phase"]))) % 4
			(ap["node"] as Sprite2D).frame = idx

	# 3. Scoped Wildlife Behaviors (Horn-Beast calm grazing + Rift-Hound cautious rim patrol!)
	fauna_step_accum += delta
	if fauna_step_accum >= 0.22:
		fauna_step_accum = 0.0
		for hb in horn_beasts:
			var idx := int(floor(t * 2.2 + float(hb["phase"]))) % 4
			(hb["sprite"] as Sprite2D).frame = idx

	for rh in rift_hounds:
		var home: Vector2 = rh["home"]
		var anchor: Node2D = rh["anchor"]
		var sp: Sprite2D = rh["sprite"]
		var patrol_x := home.x + sin(t * 0.55 + float(rh["phase"])) * 44.0
		var dx := patrol_x - anchor.position.x
		anchor.position.x = patrol_x
		anchor.position.y = home.y + cos(t * 0.4 + float(rh["phase"])) * 7.0
		sp.flip_h = dx > 0.0
		sp.frame = int(floor(t * 5.2 + float(rh["phase"]))) % 4

	# 4. Spatial R05 environmental audio mix (katabatic wind + wind-flute cliffs + SRV-01 drill hum)
	_update_spatial_audio(delta)

	# 5. Track wind particles to camera + refresh HUD & zone discovery
	lighting.track_camera(camera.get_screen_center_position())
	_update_zone_and_hud(delta)


func _update_spatial_audio(delta: float) -> void:
	var mp := mara.global_position
	var elev := _get_elevation_m(mp)
	# Higher terraces carry crisp stronger katabatic breeze
	audio_wind.volume_db = lerpf(-13.5, -6.5, clampf((elev - 260.0) / 860.0, 0.0, 1.0))

	# Wind-Flute Ravine (1150, 990) & L08 Whispering Monoliths (1368, 492) harmonic cliff acoustics!
	var d_ravine := mp.distance_to(Vector2(1150, 990))
	var d_l08 := mp.distance_to(Vector2(1380, 520))
	var flute_prox := maxf(1.0 - clampf(d_ravine / 420.0, 0.0, 1.0), 1.0 - clampf(d_l08 / 440.0, 0.0, 1.0))
	audio_flute.volume_db = lerpf(-38.0, -9.5, flute_prox * flute_prox)

	# Abandoned Surveyor-01 Piezo-Drill low electrical hum (1692, 626)
	var d_drill := mp.distance_to(Vector2(1692, 626))
	var drill_prox := 1.0 - clampf(d_drill / 280.0, 0.0, 1.0)
	audio_drill.volume_db = lerpf(-46.0, -11.5, drill_prox * drill_prox)

	# Peaceful Horn-Beast harmonic call when Mara approaches L08 Matriarch gently
	horn_call_cooldown = maxf(0.0, horn_call_cooldown - delta)
	if mp.distance_to(Vector2(1466, 586)) < 145.0 and horn_call_cooldown <= 0.0:
		audio_horn_call.play()
		horn_call_cooldown = 16.0


func _update_zone_and_hud(delta: float) -> void:
	var mp := mara.global_position
	var elev := _get_elevation_m(mp)

	# Find nearest curated zone label
	var best_z: Dictionary = {}
	var best_d := 999999.0
	for z in zones:
		var d := mp.distance_to(Vector2(float(z["x"]), float(z["y"])))
		if d < best_d:
			best_d = d
			best_z = z
	if not best_z.is_empty():
		var zid := str(best_z["id"])
		if zid != active_zone_id:
			active_zone_id = zid
			zone_banner.text = str(best_z["name"])

	if show_telemetry:
		var fps := Engine.get_frames_per_second()
		telemetry_label.text = "R05 BASALT STEPPE | %d FPS | %dm ASL | Codex %d/%d | %s | (%d, %d)" % [
			fps,
			int(round(elev)),
			discovered_ids.size(),
			discovery_sites.size(),
			lighting.get_preset_label(),
			int(round(mp.x)),
			int(round(mp.y)),
		]

	if toast_timer > 0.0:
		toast_timer -= delta
		toast_panel.visible = true
		toast_panel.modulate.a = clampf(toast_timer * 1.6, 0.0, 1.0)
	else:
		toast_panel.visible = false


func _on_mara_lens_pulse(pos: Vector2) -> void:
	# If near L08 Matriarch, trigger reciprocal harmonic Horn-Beast call!
	if pos.distance_to(Vector2(1466, 586)) < 220.0:
		audio_horn_call.play()
		horn_call_cooldown = 12.0
	_check_discovery_at(pos, 145.0)


func _on_mara_interact(pos: Vector2) -> void:
	_check_discovery_at(pos, 118.0)


func _check_discovery_at(pos: Vector2, bonus_radius: float) -> void:
	var nearest: Dictionary = {}
	var best_d := 999999.0
	for s in discovery_sites:
		var d := pos.distance_to(Vector2(float(s["x"]), float(s["y"])))
		var r := maxf(float(s.get("radius", 90)), bonus_radius)
		if d <= r and d < best_d:
			best_d = d
			nearest = s
	if nearest.is_empty():
		return
	var sid := str(nearest["id"])
	discovered_ids[sid] = true
	_show_toast(
		"[%s] %s (%dm)" % [str(nearest["code"]), str(nearest["name"]), int(nearest["elevationM"])],
		str(nearest["whisper"])
	)


func _show_toast(title: String, body: String) -> void:
	toast_title.text = title
	toast_body.text = body
	toast_timer = 5.2
	toast_panel.visible = true
	toast_panel.modulate.a = 1.0


func _get_elevation_m(p: Vector2) -> float:
	var base := lerpf(1110.0, 260.0, clampf((p.y - 176.0) / (1280.0 - 176.0), 0.0, 1.0))
	var east := lerpf(-20.0, 40.0, clampf(p.x / 2048.0, 0.0, 1.0))
	return clampf(base + east, 240.0, 1150.0)


func _query_surface_at(p: Vector2) -> String:
	# Basalt sound on L08 bedrock amphitheater, ravine stone bridge, and upper basalt ridge
	if p.distance_to(Vector2(1425, 548)) < 175.0:
		return "basalt"
	if p.x >= 1094.0 and p.x <= 1208.0 and p.y >= 935.0 and p.y <= 1090.0:
		return "basalt"
	if p.y < 320.0:
		return "basalt"
	return "grass"


func _draw_collision_debug() -> void:
	if not show_collision_debug:
		return
	for c in layout_data.get("terrainColliders", []):
		var kind := str(c.get("kind", ""))
		var col := Color(0.95, 0.86, 0.55, 0.72)
		if kind == "r06_boundary":
			col = Color(0.92, 0.30, 0.20, 0.85)
		elif kind == "ravine_chasm":
			col = Color(0.55, 0.88, 0.92, 0.78)
		var r := Rect2(float(c["x"]) - float(c["w"]) * 0.5, float(c["y"]) - float(c["h"]) * 0.5, float(c["w"]), float(c["h"]))
		collision_debug_node.draw_rect(r, col, false, 1.5)
	for p in layout_data.get("props", []):
		var cw := float(p.get("colW", 0))
		var ch := float(p.get("colH", 0))
		if cw > 0.0 and ch > 0.0:
			var r := Rect2(float(p["x"]) - cw * 0.5, float(p["y"]) - ch + float(p.get("colOffsetY", 0)), cw, ch)
			collision_debug_node.draw_rect(r, Color(0.47, 0.72, 0.36, 0.80), false, 1.5)


func _run_live_capture_proofs() -> void:
	# Executed ONLY when user runs Godot 4.7.2 on Windows with --capture-proofs
	var out_dir := ProjectSettings.globalize_path("res://captures/live_godot")
	DirAccess.make_dir_recursive_absolute(out_dir)
	var shots := [
		{"name": "live_01_entrance_reveal.png", "pos": Vector2(208, 936), "facing": "east", "preset": R05LightingAndAtmosphere.QualityPreset.MEDIUM},
		{"name": "live_02_l08_whispering_monoliths.png", "pos": Vector2(1388, 586), "facing": "east", "preset": R05LightingAndAtmosphere.QualityPreset.MEDIUM},
		{"name": "live_03_wind_flute_ravine_bridge.png", "pos": Vector2(1148, 954), "facing": "east", "preset": R05LightingAndAtmosphere.QualityPreset.MEDIUM},
		{"name": "live_04_r06_piezo_stair_overlook.png", "pos": Vector2(1525, 288), "facing": "north", "preset": R05LightingAndAtmosphere.QualityPreset.MEDIUM},
		{"name": "live_05_l08_low_preset_hd3000.png", "pos": Vector2(1388, 586), "facing": "east", "preset": R05LightingAndAtmosphere.QualityPreset.LOW},
	]
	camera.position_smoothing_enabled = false
	for s in shots:
		lighting.apply_preset(s["preset"])
		mara.global_position = s["pos"]
		mara.set_facing_by_name(s["facing"])
		camera.reset_smoothing()
		await get_tree().process_frame
		await get_tree().process_frame
		await get_tree().process_frame
		var img := get_viewport().get_texture().get_image()
		img.save_png(out_dir.path_join(s["name"]))
	print("V15.0 R05 live Godot 4.7.2 proofs saved to: ", out_dir)
	get_tree().quit(0)
