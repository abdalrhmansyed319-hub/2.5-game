class_name PlayerController
extends CharacterBody2D
## Dr. Mara Lin top-down controller for VERDANT SIGNAL (V13.0 Last-Pressed 4-Direction Movement).
##
## Drives bit-for-bit unmodified 88x88 4-cardinal original character artwork
## (idle, walking, running — zero flip_h, zero fabricated frames), using a single
## authoritative 4-direction cardinal movement system (UP / DOWN / LEFT / RIGHT only):
##   - LAST PRESSED HELD DIRECTION WINS: the most recently pressed still-held direction
##     immediately becomes active and drives velocity, facing, and animation in lockstep.
##   - Releasing the active direction immediately restores the next most recently pressed
##     still-held direction; releasing all directions transitions cleanly to idle.
##   - Repeated key-echo press events never reorder or corrupt the held priority stack.
##   - Opposite directions never produce diagonal velocity (deterministic last-pressed wins
##     with instant opposing-axis inertia reset so 180-degree reversals feel crisp).
##   - Post-slide cardinal clamping guarantees move_and_slide() can never leave diagonal velocity.
## Preserves every production gameplay system: crouch-stealth, sprint/run, Acoustic Field Lens,
## field sampling, surface-aware wading & ripples, canopy overlap & foliage peek occlusion.

signal acoustic_pulse_emitted(world_pos: Vector2, scan_radius: float)
signal water_ripple_requested(world_pos: Vector2)
signal field_sample_requested(world_pos: Vector2)
signal footstep_triggered(is_running: bool)

const WALK_SPEED: float = 84.0
const RUN_SPEED: float = 128.0
const CROUCH_SPEED: float = 46.0
const LENS_SPEED: float = 38.0
const SHALLOW_WATER_FACTOR: float = 0.85
const ACCEL_RATE: float = 760.0
const FRICTION_RATE: float = 840.0

const LENS_SCAN_RADIUS: float = 112.0
const LENS_PULSE_INTERVAL: float = 0.55
const WATER_RIPPLE_INTERVAL: float = 0.34

const SHEET_COLS: int = 8
const SHEET_ROWS: int = 4

const STATE_IDLE: int = 0
const STATE_WALK: int = 1
const STATE_RUN: int = 2
const STATE_CROUCH: int = 3
const STATE_LENS: int = 4

# Exact row mapping in unmodified 88x88 8x4 strips: 0=south, 1=north, 2=east, 3=west
const DIR_NONE: int = -1
const DIR_DOWN: int = 0
const DIR_UP: int = 1
const DIR_RIGHT: int = 2
const DIR_LEFT: int = 3

const IDLE_FPS: float = 5.0
const WALK_FPS: float = 9.5
const RUN_FPS: float = 12.5
const CROUCH_FPS: float = 6.0

const TEX_IDLE: Texture2D = preload("res://assets/characters/player/mara_original/char_idle_88x88_8x4.png")
const TEX_WALK: Texture2D = preload("res://assets/characters/player/mara_original/char_walking_88x88_8x4.png")
const TEX_RUN: Texture2D = preload("res://assets/characters/player/mara_original/char_running_88x88_8x4.png")

var current_surface: String = "living_forest"
var is_crouching: bool = false
var is_running: bool = false
var is_scanning: bool = false
var canopy_overlap_count: int = 0

var _held_dirs: Array[int] = []
var _active_move_dir: int = DIR_NONE
var _facing_dir: int = DIR_RIGHT
var _anim_state: int = STATE_IDLE
var _anim_time: float = 0.0
var _frame_col: int = 0
var _lens_pulse_timer: float = 0.0
var _water_ripple_timer: float = 0.0
var _terrain_speed_mul: float = 1.0
# Optional production-world guard; absent in standalone controller scenes/tests.
var stream_motion_guard: Callable

@onready var _body_sprite: Sprite2D = $BodySprite
@onready var _peek_sprite: Sprite2D = $OcclusionPeekSprite
@onready var _shadow_sprite: Sprite2D = $ShadowSprite
@onready var _camera: Camera2D = $Camera2D


func _ready() -> void:
	motion_mode = CharacterBody2D.MOTION_MODE_FLOATING
	_setup_sprites()
	_apply_animation_frame()


func _input(event: InputEvent) -> void:
	# Record exact physical press order even when two directions occur in the same physics tick.
	if event.is_action_pressed("move_up", false):
		press_cardinal_dir(DIR_UP)
	elif event.is_action_released("move_up"):
		release_cardinal_dir(DIR_UP)
	if event.is_action_pressed("move_down", false):
		press_cardinal_dir(DIR_DOWN)
	elif event.is_action_released("move_down"):
		release_cardinal_dir(DIR_DOWN)
	if event.is_action_pressed("move_left", false):
		press_cardinal_dir(DIR_LEFT)
	elif event.is_action_released("move_left"):
		release_cardinal_dir(DIR_LEFT)
	if event.is_action_pressed("move_right", false):
		press_cardinal_dir(DIR_RIGHT)
	elif event.is_action_released("move_right"):
		release_cardinal_dir(DIR_RIGHT)


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("interact_sample"):
		field_sample_requested.emit(global_position)


func _physics_process(delta: float) -> void:
	var up_held: bool = Input.is_action_pressed("move_up")
	var down_held: bool = Input.is_action_pressed("move_down")
	var left_held: bool = Input.is_action_pressed("move_left")
	var right_held: bool = Input.is_action_pressed("move_right")

	is_crouching = Input.is_action_pressed("crouch_stealth")
	is_scanning = Input.is_action_pressed("toggle_acoustic_lens")
	is_running = (
		Input.is_action_pressed("sprint_dodge")
		and not is_crouching
		and not is_scanning
	)

	simulate_cardinal_physics_step(up_held, down_held, left_held, right_held, delta)
	_update_lens_pulses(delta)
	_update_water_ripples(delta)


func simulate_cardinal_physics_step(
	up_held: bool,
	down_held: bool,
	left_held: bool,
	right_held: bool,
	delta: float
) -> Vector2:
	var resolved_dir: int = step_cardinal_direction_state(
		up_held,
		down_held,
		left_held,
		right_held
	)
	var move_vec: Vector2 = cardinal_dir_to_vector(resolved_dir)
	var prev_pos: Vector2 = global_position
	var target_speed: float = _resolve_move_speed()
	velocity = _compute_strict_cardinal_velocity(velocity, resolved_dir, target_speed, delta)
	if stream_motion_guard.is_valid() and delta > 0.0:
		var allowed_motion: Vector2 = stream_motion_guard.call(global_position, velocity * delta)
		velocity = allowed_motion / delta
	move_and_slide()

	# Collision sliding or penetration recovery can move off the intended axis.
	# Recheck the actual displacement and reject the whole step if it enters an
	# unloaded chunk's margin. Returning to the prior position avoids placing
	# the body on a straight-line intermediate point inside an angled collider.
	if stream_motion_guard.is_valid():
		var actual_motion: Vector2 = global_position - prev_pos
		var allowed_actual: Vector2 = stream_motion_guard.call(prev_pos, actual_motion)
		if actual_motion.distance_squared_to(allowed_actual) > 0.000001:
			global_position = prev_pos
			velocity = Vector2.ZERO

	# Strictly strip any off-axis or reversed velocity induced by collision sliding on angled walls.
	velocity = clamp_velocity_to_cardinal(velocity, resolved_dir)

	var actual_speed: float = global_position.distance_to(prev_pos) / maxf(delta, 0.0001)
	_update_animation(delta, move_vec, actual_speed)
	return velocity


func press_cardinal_dir(dir_code: int) -> void:
	if dir_code == DIR_UP or dir_code == DIR_DOWN or dir_code == DIR_LEFT or dir_code == DIR_RIGHT:
		_register_dir_pressed(dir_code)
		_sync_active_from_held_stack()


func release_cardinal_dir(dir_code: int) -> void:
	_held_dirs.erase(dir_code)
	_sync_active_from_held_stack()


func step_cardinal_direction_state(
	up_held: bool,
	down_held: bool,
	left_held: bool,
	right_held: bool
) -> int:
	# 1. Reconcile ordered press-history stack with authoritative live held state (prevents stuck keys
	#    while NEVER reordering already-held directions on repeated frames or OS key-echo events).
	var i: int = _held_dirs.size() - 1
	while i >= 0:
		if not _is_dir_held(_held_dirs[i], up_held, down_held, left_held, right_held):
			_held_dirs.remove_at(i)
		i -= 1

	# Deterministic fallback registration order if a direction became held outside _input()
	# (e.g. simultaneous flag-mask test or focus regain while keys are down).
	if up_held and not _held_dirs.has(DIR_UP):
		_held_dirs.append(DIR_UP)
	if down_held and not _held_dirs.has(DIR_DOWN):
		_held_dirs.append(DIR_DOWN)
	if left_held and not _held_dirs.has(DIR_LEFT):
		_held_dirs.append(DIR_LEFT)
	if right_held and not _held_dirs.has(DIR_RIGHT):
		_held_dirs.append(DIR_RIGHT)

	# 2. LAST-PRESSED HELD DIRECTION WINS:
	#    The most recently pressed still-held direction (stack top) immediately becomes active —
	#    including across perpendicular AND opposite directions (deterministic, zero diagonals).
	#    Releasing the top direction immediately restores the previous still-held direction.
	_sync_active_from_held_stack()
	return _active_move_dir


func _sync_active_from_held_stack() -> void:
	if not _held_dirs.is_empty():
		_active_move_dir = _held_dirs[_held_dirs.size() - 1]
		_facing_dir = _active_move_dir
	else:
		_active_move_dir = DIR_NONE
	_apply_animation_frame(_active_move_dir != DIR_NONE and velocity.length_squared() >= 16.0)


func _is_dir_held(
	dir_code: int,
	up_held: bool,
	down_held: bool,
	left_held: bool,
	right_held: bool
) -> bool:
	match dir_code:
		DIR_UP:
			return up_held
		DIR_DOWN:
			return down_held
		DIR_LEFT:
			return left_held
		DIR_RIGHT:
			return right_held
		_:
			return false


func reset_movement_input_state() -> void:
	_held_dirs.clear()
	_active_move_dir = DIR_NONE
	velocity = Vector2.ZERO


func get_active_move_dir() -> int:
	return _active_move_dir


func get_facing_dir() -> int:
	return _facing_dir


func get_animation_facing_row() -> int:
	if _body_sprite != null:
		return _body_sprite.frame_coords.y
	return _facing_dir


func get_pending_dirs() -> Array[int]:
	return _held_dirs.duplicate()


static func cardinal_dir_to_vector(dir_code: int) -> Vector2:
	match dir_code:
		DIR_UP:
			return Vector2(0.0, -1.0)
		DIR_DOWN:
			return Vector2(0.0, 1.0)
		DIR_LEFT:
			return Vector2(-1.0, 0.0)
		DIR_RIGHT:
			return Vector2(1.0, 0.0)
		_:
			return Vector2.ZERO


static func clamp_velocity_to_cardinal(vel: Vector2, active_dir: int) -> Vector2:
	# Hard post-collision invariant: velocity NEVER contains simultaneous X and Y components.
	match active_dir:
		DIR_LEFT:
			return Vector2(minf(vel.x, 0.0), 0.0)
		DIR_RIGHT:
			return Vector2(maxf(vel.x, 0.0), 0.0)
		DIR_UP:
			return Vector2(0.0, minf(vel.y, 0.0))
		DIR_DOWN:
			return Vector2(0.0, maxf(vel.y, 0.0))
		_:
			if absf(vel.x) >= absf(vel.y):
				return Vector2(vel.x, 0.0)
			return Vector2(0.0, vel.y)


func set_surface_type(surface_name: String) -> void:
	current_surface = surface_name


func set_terrain_speed_multiplier(multiplier: float) -> void:
	_terrain_speed_mul = clampf(multiplier, 0.4, 1.2)


func set_occluded_peek(occluded: bool) -> void:
	_peek_sprite.visible = occluded


func set_lighting_tint(tint: Color) -> void:
	_body_sprite.modulate = tint


func set_facing_row(dir_row: int) -> void:
	_facing_dir = clampi(dir_row, 0, 3)
	_apply_animation_frame()


func notify_canopy_entered() -> void:
	canopy_overlap_count += 1


func notify_canopy_exited() -> void:
	canopy_overlap_count = maxi(0, canopy_overlap_count - 1)


func get_facing_label() -> String:
	match _facing_dir:
		DIR_UP:
			return "north"
		DIR_RIGHT:
			return "east"
		DIR_LEFT:
			return "west"
		_:
			return "south"


func get_state_label() -> String:
	match _anim_state:
		STATE_RUN:
			return "run"
		STATE_WALK:
			return "walk"
		STATE_CROUCH:
			return "crouch"
		STATE_LENS:
			return "lens_scan"
		_:
			return "idle"


func get_camera() -> Camera2D:
	return _camera


func _register_dir_pressed(dir_code: int) -> void:
	if not _held_dirs.has(dir_code):
		_held_dirs.append(dir_code)


func _compute_strict_cardinal_velocity(
	current_vel: Vector2,
	resolved_dir: int,
	target_speed: float,
	delta: float
) -> Vector2:
	# Guarantees strictly 1 non-zero velocity axis on every physics tick (diagonal is impossible)
	# and prevents reversed-sign inertia so movement velocity and facing animation ALWAYS match.
	match resolved_dir:
		DIR_LEFT:
			var base_x: float = minf(current_vel.x, 0.0)
			return Vector2(move_toward(base_x, -target_speed, ACCEL_RATE * delta), 0.0)
		DIR_RIGHT:
			var base_x: float = maxf(current_vel.x, 0.0)
			return Vector2(move_toward(base_x, target_speed, ACCEL_RATE * delta), 0.0)
		DIR_UP:
			var base_y: float = minf(current_vel.y, 0.0)
			return Vector2(0.0, move_toward(base_y, -target_speed, ACCEL_RATE * delta))
		DIR_DOWN:
			var base_y: float = maxf(current_vel.y, 0.0)
			return Vector2(0.0, move_toward(base_y, target_speed, ACCEL_RATE * delta))
		_:
			if absf(current_vel.x) >= absf(current_vel.y):
				return Vector2(move_toward(current_vel.x, 0.0, FRICTION_RATE * delta), 0.0)
			return Vector2(0.0, move_toward(current_vel.y, 0.0, FRICTION_RATE * delta))


func _setup_sprites() -> void:
	_body_sprite.texture = TEX_IDLE
	_body_sprite.hframes = SHEET_COLS
	_body_sprite.vframes = SHEET_ROWS
	_body_sprite.centered = true
	_body_sprite.offset = Vector2(0.0, -31.0)
	_body_sprite.flip_h = false

	_peek_sprite.texture = TEX_IDLE
	_peek_sprite.hframes = SHEET_COLS
	_peek_sprite.vframes = SHEET_ROWS
	_peek_sprite.centered = true
	_peek_sprite.offset = Vector2(0.0, -31.0)
	_peek_sprite.flip_h = false
	_peek_sprite.visible = false

	# Keep shadow sprite hidden for 88x88 original artwork (boots carry baked contact shading; no dark ovals)
	_shadow_sprite.visible = false


func _resolve_move_speed() -> float:
	var base_speed: float = WALK_SPEED
	if is_scanning:
		base_speed = LENS_SPEED
	elif is_crouching:
		base_speed = CROUCH_SPEED
	elif is_running:
		base_speed = RUN_SPEED
	var mul: float = _terrain_speed_mul
	if current_surface == "shallow_water":
		mul = minf(mul, SHALLOW_WATER_FACTOR)
	return base_speed * mul


func _update_animation(delta: float, move_vec: Vector2, actual_speed: float) -> void:
	var is_moving: bool = (
		move_vec.length_squared() > 0.01
		and (actual_speed >= 4.0 or velocity.length() >= 4.0)
	)
	var next_state: int = STATE_IDLE
	if is_scanning:
		next_state = STATE_LENS
	elif is_crouching:
		next_state = STATE_CROUCH
	elif is_moving:
		next_state = STATE_RUN if (is_running and actual_speed > 92.0) else STATE_WALK

	if next_state != _anim_state:
		_anim_state = next_state
		_anim_time = 0.0
		_frame_col = 0

	var fps: float = IDLE_FPS
	if _anim_state == STATE_RUN:
		fps = RUN_FPS
	elif _anim_state == STATE_WALK:
		fps = WALK_FPS
	elif _anim_state == STATE_CROUCH:
		fps = CROUCH_FPS if is_moving else IDLE_FPS
	elif _anim_state == STATE_LENS:
		fps = CROUCH_FPS if is_moving else IDLE_FPS

	var prev_col: int = _frame_col
	_anim_time += delta * fps
	_frame_col = posmod(int(floor(_anim_time)), SHEET_COLS)
	if is_moving and _frame_col != prev_col and (_frame_col == 1 or _frame_col == 5):
		footstep_triggered.emit(_anim_state == STATE_RUN)
	_apply_animation_frame(is_moving)


func _apply_animation_frame(is_moving: bool = false) -> void:
	if _body_sprite == null or _peek_sprite == null:
		return
	# Strictly use ONLY the three unmodified original strips (never fabricate missing states)
	var target_tex: Texture2D = TEX_IDLE
	if _anim_state == STATE_RUN:
		target_tex = TEX_RUN
	elif _anim_state == STATE_WALK or ((_anim_state == STATE_CROUCH or _anim_state == STATE_LENS) and is_moving):
		target_tex = TEX_WALK

	if _body_sprite.texture != target_tex:
		_body_sprite.texture = target_tex
		_peek_sprite.texture = target_tex

	var fc := Vector2i(_frame_col, _facing_dir)
	_body_sprite.frame_coords = fc
	_peek_sprite.frame_coords = fc


func _update_lens_pulses(delta: float) -> void:
	if not is_scanning:
		_lens_pulse_timer = 0.0
		return
	_lens_pulse_timer -= delta
	if _lens_pulse_timer <= 0.0:
		_lens_pulse_timer = LENS_PULSE_INTERVAL
		acoustic_pulse_emitted.emit(global_position, LENS_SCAN_RADIUS)


func _update_water_ripples(delta: float) -> void:
	if current_surface != "shallow_water" or velocity.length_squared() < 16.0:
		_water_ripple_timer = 0.0
		return
	_water_ripple_timer -= delta
	if _water_ripple_timer <= 0.0:
		_water_ripple_timer = WATER_RIPPLE_INTERVAL
		water_ripple_requested.emit(global_position)
