extends Node2D
class_name R05LightingAndAtmosphere

## VERDANT SIGNAL V15.0 — R05 Basalt Steppe V13-Compatible Lighting & Quality Preset Controller
## Strictly engineered for Godot 4.7.2 GL Compatibility & Intel HD Graphics 3000:
##   - ZERO hint_screen_texture / ZERO PointLight2D shadow maps / ZERO MSAA / ZERO full-screen blur
##   - Supports 2 explicit presets: "low" (Intel HD 3000 safe floor) and "medium" (Balanced default)
##   - Automatic safe shader fallback if legacy OpenGL/GLES drivers reject custom fragment shaders

signal quality_changed(preset_name: String, fallback_active: bool)

enum QualityPreset { LOW, MEDIUM }

var current_preset: QualityPreset = QualityPreset.MEDIUM
var shader_fallback_active: bool = false

var world_modulate: CanvasModulate
var cloud_overlay: ColorRect
var cloud_material: ShaderMaterial
var wind_particles: CPUParticles2D
var sun_glow_nodes: Array[Sprite2D] = []

var world_size := Vector2(2048, 1280)


func setup(p_world_size: Vector2, start_preset: String = "medium") -> void:
	world_size = p_world_size
	_detect_hardware_fallback()

	# 1. Restrained V13 directional golden sunlight global modulation (zero overdraw!)
	world_modulate = CanvasModulate.new()
	world_modulate.name = "R05GoldenSunlightModulate"
	add_child(world_modulate)

	# 2. Single full-world scrolling cloud-shadow quad (Medium tier ONLY; hidden on Low/Fallback!)
	cloud_overlay = ColorRect.new()
	cloud_overlay.name = "R05TravellingCloudShadowQuad"
	cloud_overlay.position = Vector2.ZERO
	cloud_overlay.size = world_size
	cloud_overlay.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cloud_overlay.z_index = 40

	var cloud_shader: Shader = load("res://shaders/r05_cloud_shadow.gdshader")
	var cloud_mask: Texture2D = load("res://sprites/r05_cloud_shadow_band_512x256.png")
	if cloud_shader != null and cloud_mask != null and not shader_fallback_active:
		cloud_material = ShaderMaterial.new()
		cloud_material.shader = cloud_shader
		cloud_material.set_shader_parameter("cloud_mask", cloud_mask)
		cloud_material.set_shader_parameter("wind_velocity", Vector2(0.011, 0.005))
		cloud_material.set_shader_parameter("uv_scale", Vector2(1.15, 0.92))
		cloud_material.set_shader_parameter("shadow_opacity", 0.22)
		cloud_material.set_shader_parameter("horizon_fade_v", 0.145)
		cloud_overlay.material = cloud_material
	else:
		shader_fallback_active = true
		cloud_overlay.visible = false
	add_child(cloud_overlay)

	# 3. Ultra-lean katabatic wind-dust motes (CPUParticles2D, strictly <= 14 particles!)
	wind_particles = CPUParticles2D.new()
	wind_particles.name = "R05KatabaticWindMotes"
	wind_particles.z_index = 45
	wind_particles.emitting = true
	wind_particles.amount = 14
	wind_particles.lifetime = 5.5
	wind_particles.preprocess = 3.0
	wind_particles.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	wind_particles.emission_rect_extents = Vector2(360, 210)
	wind_particles.direction = Vector2(1.0, 0.18).normalized()
	wind_particles.spread = 8.0
	wind_particles.gravity = Vector2.ZERO
	wind_particles.initial_velocity_min = 34.0
	wind_particles.initial_velocity_max = 62.0
	wind_particles.scale_amount_min = 1.0
	wind_particles.scale_amount_max = 1.5
	wind_particles.color = Color(0.96, 0.90, 0.72, 0.42)
	var mote_tex: Texture2D = load("res://sprites/r05_wind_streaks_and_motes_64x16.png")
	if mote_tex != null:
		var atlas := AtlasTexture.new()
		atlas.atlas = mote_tex
		atlas.region = Rect2(0, 0, 32, 16)
		wind_particles.texture = atlas
	add_child(wind_particles)

	apply_preset(QualityPreset.LOW if start_preset.to_lower() == "low" else QualityPreset.MEDIUM)


func attach_local_glow(parent_node: Node2D, local_pos: Vector2, tint: Color, radius_scale: float = 1.0) -> void:
	# Soft additive micro-glow strictly on Sun-Drop Bulbs & Waystone seams (tiny 16x16 procedural gradient)
	var img := Image.create(16, 16, false, Image.FORMAT_RGBA8)
	for y in range(16):
		for x in range(16):
			var d := Vector2(float(x) - 7.5, float(y) - 7.5).length() / 7.5
			var a := clampf(1.0 - d, 0.0, 1.0)
			a = a * a * 0.48
			img.set_pixel(x, y, Color(tint.r, tint.g, tint.b, a))
	var tex := ImageTexture.create_from_image(img)
	var sp := Sprite2D.new()
	sp.texture = tex
	sp.position = local_pos
	sp.scale = Vector2.ONE * (2.4 * radius_scale)
	sp.z_index = 1
	var mat := CanvasItemMaterial.new()
	mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	sp.material = mat
	parent_node.add_child(sp)
	sun_glow_nodes.append(sp)


func track_camera(cam_pos: Vector2) -> void:
	if wind_particles != null:
		wind_particles.global_position = cam_pos


func toggle_preset() -> void:
	if current_preset == QualityPreset.MEDIUM:
		apply_preset(QualityPreset.LOW)
	else:
		apply_preset(QualityPreset.MEDIUM)


func apply_preset(preset: QualityPreset) -> void:
	current_preset = preset
	if preset == QualityPreset.MEDIUM and not shader_fallback_active:
		# Crisp golden directional raking sunlight + subtle travelling plum-indigo cloud shadows
		world_modulate.color = Color(1.03, 1.00, 0.94, 1.0)
		cloud_overlay.visible = true
		wind_particles.visible = true
		wind_particles.amount = 14
		for g in sun_glow_nodes:
			if is_instance_valid(g):
				g.visible = true
	else:
		# Conservative Intel HD 3000 Low Floor: zero custom fragment shader pass, minimal particles
		world_modulate.color = Color(1.01, 0.99, 0.95, 1.0)
		cloud_overlay.visible = false
		wind_particles.visible = true
		wind_particles.amount = 5
		for g in sun_glow_nodes:
			if is_instance_valid(g):
				g.visible = false

	emit_signal("quality_changed", get_preset_label(), shader_fallback_active)


func get_preset_label() -> String:
	if shader_fallback_active:
		return "LOW (HD3000 Safe Fallback)"
	return "MEDIUM (Balanced)" if current_preset == QualityPreset.MEDIUM else "LOW (Conservative)"


func _detect_hardware_fallback() -> void:
	# Honor explicit CLI override (--no-shaders / --fallback) and safely guard legacy Intel GPU strings
	var args := OS.get_cmdline_user_args()
	for arg in args:
		if arg == "--no-shaders" or arg == "--fallback":
			shader_fallback_active = true
			return
	var gpu := RenderingServer.get_video_adapter_name().to_lower()
	# Intel HD 3000 runs OpenGL 3.1 / Compatibility cleanly; only force fallback if adapter string reports software GDI
	if gpu.contains("gdi generic") or gpu.contains("microsoft basic render"):
		shader_fallback_active = true
