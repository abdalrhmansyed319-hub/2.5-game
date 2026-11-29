extends CharacterBody2D
class_name R05MaraController

## VERDANT SIGNAL V15.0 — R05 Basalt Steppe Mara Controller (Unmodified Behavior & Sprites)
## Preserves the canonical V13.0 4-direction last-pressed controller & bit-for-bit unmodified
## 88x88 8x4 Mara sprite sheets (row 0=South, 1=North, 2=East, 3=West).
## Zero modifications to Mara's approved visuals, proportions, or core handling.

signal acoustic_lens_pulsed(world_pos: Vector2)
signal interact_requested(world_pos: Vector2)

const WALK_SPEED := 84.0
const RUN_SPEED := 128.0
const CROUCH_SPEED := 46.0
const LENS_SPEED := 38.0

const IDLE_FPS := 5.5
const WALK_FPS := 9.2
const RUN_FPS := 13.0
const CROUCH_FPS := 6.0

const DIR_SOUTH := 0
const DIR_NORTH := 1
const DIR_EAST := 2
const DIR_WEST := 3

const ACTION_TO_DIR := {
	&"move_down": DIR_SOUTH,
	&"move_up": DIR_NORTH,
	&"move_right": DIR_EAST,
	&"move_left": DIR_WEST,
}

const DIR_VECTORS := {
	DIR_SOUTH: Vector2.DOWN,
	DIR_NORTH: Vector2.UP,
	DIR_EAST: Vector2.RIGHT,
	DIR_WEST: Vector2.LEFT,
}

var tex_idle: Texture2D
var tex_walk: Texture2D
var tex_run: Texture2D

var sprite: Sprite2D
var shadow_poly: Polygon2D
var lens_ring: Line2D
var footstep_player: AudioStreamPlayer

var sfx_step_basalt: AudioStream
var sfx_step_grass: AudioStream

var facing_dir: int = DIR_EAST
var anim_frame: float = 0.0
var active_dir_stack: Array[int] = []
var is_lens_active: bool = false
var lens_pulse_timer: float = 0.0
var step_timer: float = 0.0
var world_bounds: Rect2 = Rect2(84, 226, 1864, 962)

# Callback supplied by world to query surface ('basalt' vs 'grass') for authentic footsteps
var surface_query: Callable


func _ready() -> void:
	z_index = 0
	motion_mode = CharacterBody2D.MOTION_MODE_FLOATING
	floor_stop_on_slope = false

	# Canonical collision capsule/rect anchored cleanly at Mara's boots (y=0)
	var col := CollisionShape2D.new()
	var rect := RectangleShape2D.new()
	rect.size = Vector2(20, 12)
	col.shape = rect
	col.position = Vector2(0, -4)
	add_child(col)

	# Grounded cool plum-brown oblique cast shadow ellipse (upper-left golden sun -> SE shadow)
	shadow_poly = Polygon2D.new()
	var pts := PackedVector2Array()
	for i in range(14):
		var a := TAU * float(i) / 14.0
		pts.append(Vector2(cos(a) * 14.0 + 4.0, sin(a) * 5.5 + 1.0))
	shadow_poly.polygon = pts
	shadow_poly.color = Color(0.14, 0.09, 0.17, 0.38)
	shadow_poly.z_index = -1
	add_child(shadow_poly)

	# Bit-for-bit unmodified Mara 88x88 sheets copied locally inside isolated V15.0 study
	tex_idle = load("res://sprites/mara/char_idle_88x88_8x4.png")
	tex_walk = load("res://sprites/mara/char_walking_88x88_8x4.png")
	tex_run = load("res://sprites/mara/char_running_88x88_8x4.png")

	sprite = Sprite2D.new()
	sprite.texture = tex_idle
	sprite.hframes = 8
	sprite.vframes = 4
	sprite.centered = true
	sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	sprite.position = Vector2(0, -26) # Grounds boots cleanly at local (0, 0) for crisp Y-sorting
	add_child(sprite)

	# Subtle turquoise Acoustic Field Lens pulse ring (no screen-reading shaders)
	lens_ring = Line2D.new()
	lens_ring.width = 1.5
	lens_ring.default_color = Color(0.51, 0.74, 0.77, 0.0)
	lens_ring.closed = true
	lens_ring.z_index = 2
	add_child(lens_ring)

	# Surface-aware footstep audio player
	footstep_player = AudioStreamPlayer.new()
	footstep_player.volume_db = -10.5
	add_child(footstep_player)
	sfx_step_basalt = load("res://audio/r05_step_basalt.wav")
	sfx_step_grass = load("res://audio/r05_step_steppe_grass.wav")

	_apply_sprite_frame(tex_idle, 0)


func set_facing_by_name(dir_name: String) -> void:
	match dir_name:
		"south": facing_dir = DIR_SOUTH
		"north": facing_dir = DIR_NORTH
		"east": facing_dir = DIR_EAST
		"west": facing_dir = DIR_WEST
	_apply_sprite_frame(tex_idle, 0)


func _unhandled_input(event: InputEvent) -> void:
	for action_name in ACTION_TO_DIR.keys():
		var dir_code: int = ACTION_TO_DIR[action_name]
		if event.is_action_pressed(action_name, false):
			active_dir_stack.erase(dir_code)
			active_dir_stack.append(dir_code)
		elif event.is_action_released(action_name):
			active_dir_stack.erase(dir_code)

	if event.is_action_pressed(&"acoustic_lens", false):
		is_lens_active = true
		lens_pulse_timer = 0.85
		emit_signal("acoustic_lens_pulsed", global_position)
	elif event.is_action_released(&"acoustic_lens"):
		is_lens_active = false

	if event.is_action_pressed(&"interact", false):
		emit_signal("interact_requested", global_position)


func _physics_process(delta: float) -> void:
	# Prune released directions in case window focus changed
	for i in range(active_dir_stack.size() - 1, -1, -1):
		var d: int = active_dir_stack[i]
		var still_pressed := false
		for action_name in ACTION_TO_DIR.keys():
			if ACTION_TO_DIR[action_name] == d and Input.is_action_pressed(action_name):
				still_pressed = true
				break
		if not still_pressed:
			active_dir_stack.remove_at(i)

	var move_vec := Vector2.ZERO
	if not active_dir_stack.is_empty():
		facing_dir = active_dir_stack.back()
		move_vec = DIR_VECTORS[facing_dir]

	var crouching := Input.is_action_pressed(&"crouch")
	var sprinting := Input.is_action_pressed(&"sprint") and not crouching and not is_lens_active

	var speed := WALK_SPEED
	var target_tex := tex_walk
	var fps := WALK_FPS

	if move_vec == Vector2.ZERO:
		speed = 0.0
		target_tex = tex_idle
		fps = IDLE_FPS
	elif is_lens_active:
		speed = LENS_SPEED
		target_tex = tex_walk
		fps = CROUCH_FPS
	elif crouching:
		speed = CROUCH_SPEED
		target_tex = tex_walk
		fps = CROUCH_FPS
	elif sprinting:
		speed = RUN_SPEED
		target_tex = tex_run
		fps = RUN_FPS

	velocity = move_vec * speed
	move_and_slide()

	# Keep Mara strictly inside playable R05 plateau bounds (south of R06 chasm rim)
	global_position.x = clampf(global_position.x, world_bounds.position.x, world_bounds.position.x + world_bounds.size.x)
	global_position.y = clampf(global_position.y, world_bounds.position.y, world_bounds.position.y + world_bounds.size.y)

	# Animate canonical 8-frame sheet cleanly
	anim_frame = fmod(anim_frame + delta * fps, 8.0)
	_apply_sprite_frame(target_tex, int(anim_frame))

	# Footstep cadence matching walk/run pace and local surface (basalt slab vs steppe grass)
	if speed > 1.0:
		var interval := 0.25 if sprinting else (0.46 if crouching or is_lens_active else 0.34)
		step_timer -= delta
		if step_timer <= 0.0:
			step_timer = interval
			_play_surface_step()
	else:
		step_timer = 0.08

	# Update visual Acoustic Lens ring ripple when pulsed
	if lens_pulse_timer > 0.0:
		lens_pulse_timer = maxf(0.0, lens_pulse_timer - delta)
		var progress := 1.0 - (lens_pulse_timer / 0.85)
		var radius := lerpf(14.0, 96.0, progress)
		var pts := PackedVector2Array()
		for i in range(28):
			var a := TAU * float(i) / 28.0
			pts.append(Vector2(cos(a) * radius, sin(a) * radius * 0.56 - 6.0))
		lens_ring.points = pts
		lens_ring.default_color = Color(0.56, 0.86, 0.88, (1.0 - progress) * 0.72)
	else:
		lens_ring.default_color = Color(0.56, 0.86, 0.88, 0.0)


func _apply_sprite_frame(tex: Texture2D, col_idx: int) -> void:
	if sprite == null or tex == null:
		return
	if sprite.texture != tex:
		sprite.texture = tex
	sprite.frame_coords = Vector2i(clampi(col_idx, 0, 7), clampi(facing_dir, 0, 3))


func _play_surface_step() -> void:
	if footstep_player == null:
		return
	var surf := "grass"
	if surface_query.is_valid():
		surf = str(surface_query.call(global_position))
	footstep_player.stream = sfx_step_basalt if surf == "basalt" else sfx_step_grass
	footstep_player.pitch_scale = randf_range(0.92, 1.09)
	footstep_player.play()
