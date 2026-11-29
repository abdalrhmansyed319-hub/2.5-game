class_name BasaltRiftHound
extends Node2D
## VERDANT SIGNAL V15.2 — Preserved Approved Small Fauna: Rift-Hound Scout (fa_12)
##
## Retains the exact approved V15.0 visual direction (r05_rift_hound_anim_56x38_4x1.png)
## and ecological scavenging role while adding intelligent apex-predator avoidance:
##   - FORAGE: Calm periodic hops & alert scenting within home territory
##   - WARY_WATCH: Freezes alertly facing an approaching Korrax Basalt-Stalker (> flee radius)
##   - FLEE_PREDATOR: Smooth decisive sprint directly away from nearby or charging predators
##     (never freezes inside attack range, never bounces erratically)
##   - YIELD_TO_MARA: Steps politely clear if Mara sprints right beside it, stays calm if crouched

enum HoundState {
	FORAGE = 0,
	WARY_WATCH = 1,
	FLEE_PREDATOR = 2,
	YIELD_TO_MARA = 3,
}

const TEX_HOUND: Texture2D = preload("res://assets/world/basalt_steppe/sprites/r05_rift_hound_anim_56x38_4x1.png")

const FORAGE_SPEED: float = 34.0
const FLEE_SPEED: float = 112.0
const YIELD_SPEED: float = 68.0

var hound_id: String = "rift_hound_a"
var home_pos: Vector2 = Vector2.ZERO
var patrol_radius: float = 60.0
var alert_predator_radius: float = 195.0
var flee_predator_radius: float = 142.0
var region_min_bounds: Vector2 = Vector2(1974.0, -220.0)
var region_max_bounds: Vector2 = Vector2(3820.0, 700.0)

var hound_state: int = HoundState.FORAGE
var _sprite: Sprite2D = null
var _target_pos: Vector2 = Vector2.ZERO
var _velocity: Vector2 = Vector2.ZERO
var _facing_left: bool = false
var _pause_timer: float = 0.0
var _anim_time: float = 0.0
var _flee_cooldown: float = 0.0


func _ready() -> void:
	_sprite = Sprite2D.new()
	_sprite.name = "HoundSprite"
	_sprite.texture = TEX_HOUND
	_sprite.hframes = 4
	_sprite.vframes = 1
	_sprite.centered = true
	_sprite.offset = Vector2(0.0, -14.0)
	_sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	add_child(_sprite)


func configure_hound(
	h_id: String,
	world_home: Vector2,
	p_patrol_radius: float,
	p_alert_radius: float,
	p_flee_radius: float,
	min_bounds: Vector2,
	max_bounds: Vector2
) -> void:
	hound_id = h_id
	home_pos = world_home
	global_position = world_home
	_target_pos = world_home
	patrol_radius = p_patrol_radius
	alert_predator_radius = p_alert_radius
	flee_predator_radius = p_flee_radius
	region_min_bounds = min_bounds
	region_max_bounds = max_bounds
	_pause_timer = 0.5 + randf() * 1.2


func get_state_label() -> String:
	match hound_state:
		HoundState.WARY_WATCH:
			return "WARY_WATCH"
		HoundState.FLEE_PREDATOR:
			return "FLEE_PREDATOR"
		HoundState.YIELD_TO_MARA:
			return "YIELD_TO_MARA"
		_:
			return "FORAGE"


func step_hound(
	delta: float,
	predators: Array[BasaltApexPredator],
	player_pos: Vector2,
	player_is_crouching: bool,
	player_is_running: bool
) -> void:
	_flee_cooldown = maxf(0.0, _flee_cooldown - delta)

	# 1. Highest priority: check ALL live Korrax Basalt-Stalkers!
	var nearest_pred: BasaltApexPredator = null
	var nearest_pred_dist: float = 999999.0
	for pred: BasaltApexPredator in predators:
		if not is_instance_valid(pred) or not pred.is_alive():
			continue
		var d: float = global_position.distance_to(pred.global_position)
		if d < nearest_pred_dist:
			nearest_pred_dist = d
			nearest_pred = pred

	var predator_extra_danger: float = 42.0 if (nearest_pred != null and nearest_pred.is_threatening()) else 0.0

	if nearest_pred != null and nearest_pred_dist <= flee_predator_radius + predator_extra_danger:
		hound_state = HoundState.FLEE_PREDATOR
		_flee_cooldown = 1.4
		var away: Vector2 = (global_position - nearest_pred.global_position).normalized()
		if away.length_squared() < 0.01:
			away = Vector2.LEFT
		# Gently steer away from outer boundaries so the hound never corners itself!
		var to_home_bias: Vector2 = (home_pos - global_position).normalized() * 0.22
		var flee_dir: Vector2 = (away + to_home_bias).normalized()
		_velocity = _velocity.move_toward(flee_dir * FLEE_SPEED, 380.0 * delta)
		if absf(_velocity.x) > 4.0:
			_facing_left = _velocity.x < 0.0
	elif _flee_cooldown > 0.0 and nearest_pred != null:
		hound_state = HoundState.FLEE_PREDATOR
		var away2: Vector2 = (global_position - nearest_pred.global_position).normalized()
		_velocity = _velocity.move_toward(away2 * (FLEE_SPEED * 0.8), 320.0 * delta)
		if absf(_velocity.x) > 4.0:
			_facing_left = _velocity.x < 0.0
	elif nearest_pred != null and nearest_pred_dist <= alert_predator_radius + predator_extra_danger:
		# Wary sentinel watch: pause cleanly and face the approaching apex predator!
		hound_state = HoundState.WARY_WATCH
		_velocity = _velocity.move_toward(Vector2.ZERO, 320.0 * delta)
		_facing_left = nearest_pred.global_position.x < global_position.x
	else:
		# Check Mara proximity (crouched Mara can observe closely; sprinting Mara spooks gently!)
		var d_mara: float = global_position.distance_to(player_pos)
		var mara_spook_r: float = 34.0 if player_is_crouching else (92.0 if player_is_running else 56.0)
		if d_mara < mara_spook_r:
			hound_state = HoundState.YIELD_TO_MARA
			var away_m: Vector2 = (global_position - player_pos).normalized()
			if away_m.length_squared() < 0.01:
				away_m = Vector2.RIGHT
			_velocity = _velocity.move_toward(away_m * YIELD_SPEED, 280.0 * delta)
			if absf(_velocity.x) > 4.0:
				_facing_left = _velocity.x < 0.0
		else:
			hound_state = HoundState.FORAGE
			_step_forage(delta)

	global_position += _velocity * delta
	global_position.x = clampf(global_position.x, region_min_bounds.x, region_max_bounds.x)
	global_position.y = clampf(global_position.y, region_min_bounds.y, region_max_bounds.y)

	_update_visuals(delta)
	queue_redraw()


func _step_forage(delta: float) -> void:
	if _pause_timer > 0.0:
		_pause_timer -= delta
		_velocity = _velocity.move_toward(Vector2.ZERO, 220.0 * delta)
		return
	var to_t: Vector2 = _target_pos - global_position
	if to_t.length() <= 10.0:
		var ang: float = randf() * TAU
		var rad: float = randf() * patrol_radius
		_target_pos = home_pos + Vector2(cos(ang) * rad, sin(ang) * rad * 0.65)
		_pause_timer = 1.1 + randf() * 1.8
		_velocity = Vector2.ZERO
		return
	var dir: Vector2 = to_t.normalized()
	_velocity = _velocity.move_toward(dir * FORAGE_SPEED, 180.0 * delta)
	if absf(dir.x) > 0.08:
		_facing_left = dir.x < 0.0


func _update_visuals(delta: float) -> void:
	if _sprite == null:
		return
	_sprite.flip_h = _facing_left
	var spd: float = _velocity.length()
	if hound_state == HoundState.FLEE_PREDATOR:
		_anim_time += delta * 12.0
		_sprite.frame = posmod(int(floor(_anim_time)), 4)
	elif spd > 8.0:
		_anim_time += delta * 7.5
		_sprite.frame = posmod(int(floor(_anim_time)), 4)
	elif hound_state == HoundState.WARY_WATCH:
		_anim_time += delta * 4.5
		_sprite.frame = 0 if (int(floor(_anim_time)) % 2 == 0) else 1
	else:
		_anim_time += delta * 2.5
		_sprite.frame = 0 if (int(floor(_anim_time)) % 3 != 0) else 1


func _draw() -> void:
	# Subtle grounded basalt shadow
	var pts: PackedVector2Array = PackedVector2Array()
	for i: int in range(14):
		var a: float = (float(i) / 14.0) * TAU
		pts.append(Vector2(cos(a) * 14.5, sin(a) * 4.8))
	draw_colored_polygon(pts, Color(0.11, 0.06, 0.14, 0.30))

	# Small crisp amber sentinel pip when watching/fleeing an apex predator (aids player ecology reading!)
	if hound_state == HoundState.WARY_WATCH or hound_state == HoundState.FLEE_PREDATOR:
		draw_circle(Vector2(0.0, -32.0), 2.2, Color(0.98, 0.82, 0.36, 0.85))
