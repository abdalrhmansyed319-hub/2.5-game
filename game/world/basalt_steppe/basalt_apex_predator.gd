class_name BasaltApexPredator
extends CharacterBody2D
## VERDANT SIGNAL V15.2 — Korrax Basalt-Stalker (Redesigned Oura-IV Apex Predator)
##
## Complete state-based predatory AI + 12-state (63-frame) frame-by-frame animation controller.
## Reuses production collision layers (Layer 1 world_solid, Layer 4 fauna_body) and audio buses
## (Tier2_Action / Tier3_World) with zero duplicate autoloads or conflicting global managers.

signal player_struck(predator_id: String, hit_origin: Vector2, knockback_dir: Vector2)
signal state_changed(predator_id: String, state_label: String)
signal predator_neutralized(predator_id: String, world_pos: Vector2)

enum AiState {
	IDLE = 0,
	PATROL = 1,
	SUSPICIOUS = 2,
	ALERT = 3,
	ROAR_WARNING = 4,
	STALK = 5,
	CHASE = 6,
	ATTACK_WINDUP = 7,
	ATTACK_STRIKE = 8,
	ATTACK_RECOVERY = 9,
	SEARCHING = 10,
	RETURN_TO_TERRITORY = 11,
	STAGGERED = 12,
	RETREAT = 13,
	DEAD = 14,
}

# Exact row mapping into res://assets/world/basalt_steppe/sprites/r05_apex_predator_128x96_6x12.png
const ANIM_IDLE: int = 0
const ANIM_WALK: int = 1
const ANIM_STALK: int = 2
const ANIM_CHARGE: int = 3
const ANIM_ALERT: int = 4
const ANIM_ROAR: int = 5
const ANIM_WINDUP: int = 6
const ANIM_STRIKE: int = 7
const ANIM_RECOVERY: int = 8
const ANIM_STAGGER: int = 9
const ANIM_RETREAT: int = 10
const ANIM_DEATH: int = 11

const ANIM_FRAME_COUNTS: PackedInt32Array = [6, 6, 6, 6, 4, 6, 4, 5, 4, 4, 6, 6]
const ANIM_FPS: PackedFloat32Array = [5.5, 7.5, 6.5, 12.5, 9.0, 9.0, 8.5, 13.5, 7.5, 10.0, 8.5, 7.0]
const ANIM_LOOPS: PackedInt32Array = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0]

const TEX_ATLAS: Texture2D = preload("res://assets/world/basalt_steppe/sprites/r05_apex_predator_128x96_6x12.png")
const SFX_ALERT: AudioStream = preload("res://audio/sfx/r05_predator_alert.wav")
const SFX_ROAR: AudioStream = preload("res://audio/sfx/r05_predator_roar.wav")
const SFX_ATTACK: AudioStream = preload("res://audio/sfx/r05_predator_attack.wav")
const SFX_STAGGER: AudioStream = preload("res://audio/sfx/r05_predator_stagger.wav")

const PATROL_SPEED: float = 42.0
const STALK_SPEED: float = 56.0
const SEARCH_SPEED: float = 50.0
const CHASE_SPEED: float = 126.0
const LUNGE_SPEED: float = 215.0
const RETREAT_SPEED: float = 68.0
const RETURN_SPEED: float = 58.0

const ATTACK_TRIGGER_RANGE: float = 74.0
const ATTACK_HIT_RANGE: float = 62.0
const STALK_TO_CHASE_RANGE: float = 148.0
const SAFE_ENTRY_CAIRN_WORLD: Vector2 = Vector2(2088.0, 466.0)
const ENTRY_SANCTUARY_RADIUS: float = 148.0

var predator_id: String = "stalker_alpha"
var display_name: String = "Korrax Basalt-Stalker"
var home_pos: Vector2 = Vector2.ZERO
var patrol_points: Array[Vector2] = []
var territory_radius: float = 300.0
var vision_range: float = 215.0
var hearing_range: float = 175.0

var ai_state: int = AiState.PATROL
var state_timer: float = 0.0
var awareness: float = 0.0
var max_poise_hp: int = 4
var poise_hp: int = 4
var facing_left: bool = true

var _patrol_index: int = 0
var _last_known_pos: Vector2 = Vector2.ZERO
var _lunge_dir: Vector2 = Vector2.LEFT
var _strike_hit_applied: bool = false
var _search_flip_timer: float = 0.0
var _roar_cooldown: float = 0.0
var _invuln_timer: float = 0.0

var _sprite: Sprite2D = null
var _col_shape: CollisionShape2D = null
var _sfx_player: AudioStreamPlayer2D = null

var _anim_row: int = ANIM_IDLE
var _anim_col: int = 0
var _anim_time: float = 0.0


func _ready() -> void:
	collision_layer = 8 # Layer 4: fauna_body
	collision_mask = 1 # Layer 1: world_solid
	motion_mode = CharacterBody2D.MOTION_MODE_FLOATING

	_sprite = Sprite2D.new()
	_sprite.name = "BodySprite"
	_sprite.texture = TEX_ATLAS
	_sprite.hframes = 6
	_sprite.vframes = 12
	_sprite.centered = true
	# Feet in 128x96 frame sit at y = 88 -> offset y = 48 - 88 = -40!
	_sprite.offset = Vector2(0.0, -40.0)
	_sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	add_child(_sprite)

	_col_shape = CollisionShape2D.new()
	var shape := CapsuleShape2D.new()
	shape.radius = 12.0
	shape.height = 38.0
	_col_shape.shape = shape
	_col_shape.rotation = PI * 0.5
	_col_shape.position = Vector2(0.0, -4.0)
	add_child(_col_shape)

	_sfx_player = AudioStreamPlayer2D.new()
	_sfx_player.name = "PredatorVoice"
	_sfx_player.bus = "Tier2_Action"
	_sfx_player.max_distance = 520.0
	_sfx_player.attenuation = 1.3
	add_child(_sfx_player)

	_apply_sprite_frame()


func configure_territory(
	p_id: String,
	p_name: String,
	world_home: Vector2,
	world_waypoints: Array[Vector2],
	p_territory_radius: float,
	p_vision_range: float,
	p_hearing_range: float,
	start_facing_left: bool
) -> void:
	predator_id = p_id
	display_name = p_name
	home_pos = world_home
	global_position = world_home
	patrol_points = world_waypoints
	territory_radius = p_territory_radius
	vision_range = p_vision_range
	hearing_range = p_hearing_range
	facing_left = start_facing_left
	poise_hp = max_poise_hp
	_enter_state(AiState.PATROL)


func is_alive() -> bool:
	return ai_state != AiState.DEAD


func is_threatening() -> bool:
	return (
		ai_state == AiState.ALERT
		or ai_state == AiState.ROAR_WARNING
		or ai_state == AiState.STALK
		or ai_state == AiState.CHASE
		or ai_state == AiState.ATTACK_WINDUP
		or ai_state == AiState.ATTACK_STRIKE
	)


func get_state_label() -> String:
	match ai_state:
		AiState.IDLE:
			return "IDLE"
		AiState.PATROL:
			return "PATROL"
		AiState.SUSPICIOUS:
			return "SUSPICIOUS"
		AiState.ALERT:
			return "ALERT"
		AiState.ROAR_WARNING:
			return "ROAR"
		AiState.STALK:
			return "STALK"
		AiState.CHASE:
			return "CHASE"
		AiState.ATTACK_WINDUP:
			return "WINDUP"
		AiState.ATTACK_STRIKE:
			return "STRIKE"
		AiState.ATTACK_RECOVERY:
			return "RECOVERY"
		AiState.SEARCHING:
			return "SEARCHING"
		AiState.RETURN_TO_TERRITORY:
			return "RETURN"
		AiState.STAGGERED:
			return "STAGGERED"
		AiState.RETREAT:
			return "RETREAT"
		_:
			return "DEAD"


func notify_sound_stimulus(sound_pos: Vector2, sound_radius: float, is_lure: bool = false) -> void:
	if ai_state == AiState.DEAD or ai_state == AiState.STAGGERED or ai_state == AiState.ATTACK_STRIKE:
		return
	var dist: float = global_position.distance_to(sound_pos)
	var effective_reach: float = maxf(hearing_range, sound_radius)
	if dist > effective_reach:
		return
	if sound_pos.distance_to(SAFE_ENTRY_CAIRN_WORLD) < ENTRY_SANCTUARY_RADIUS:
		return

	# Distraction lures override patrol/idle/searching/stalking and pull the predator cleanly!
	if is_lure and (
		ai_state == AiState.IDLE
		or ai_state == AiState.PATROL
		or ai_state == AiState.SUSPICIOUS
		or ai_state == AiState.SEARCHING
		or ai_state == AiState.RETURN_TO_TERRITORY
		or ai_state == AiState.STALK
	):
		_last_known_pos = sound_pos
		awareness = maxf(awareness, 0.55)
		_face_towards(sound_pos)
		_enter_state(AiState.SUSPICIOUS)
		return

	if ai_state == AiState.IDLE or ai_state == AiState.PATROL or ai_state == AiState.RETURN_TO_TERRITORY:
		_last_known_pos = sound_pos
		awareness = clampf(awareness + (0.65 if dist < 110.0 else 0.38), 0.0, 1.0)
		_face_towards(sound_pos)
		if awareness >= 0.85:
			_enter_state(AiState.ALERT)
		else:
			_enter_state(AiState.SUSPICIOUS)
	elif ai_state == AiState.SUSPICIOUS or ai_state == AiState.SEARCHING:
		_last_known_pos = sound_pos
		_face_towards(sound_pos)
		state_timer = maxf(state_timer, 2.2)


func apply_sonic_deterrent(origin: Vector2, force_bonus: int = 1) -> String:
	if ai_state == AiState.DEAD or _invuln_timer > 0.0:
		return "ignored"
	_invuln_timer = 0.45
	# Interrupting WINDUP or hitting during RECOVERY deals bonus poise disruption!
	var bonus: int = 2 if (ai_state == AiState.ATTACK_WINDUP or ai_state == AiState.ATTACK_RECOVERY) else force_bonus
	poise_hp = maxi(0, poise_hp - bonus)
	var push_dir: Vector2 = (global_position - origin).normalized()
	if push_dir.length_squared() < 0.01:
		push_dir = Vector2.RIGHT if facing_left else Vector2.LEFT
	velocity = push_dir * 125.0
	_face_towards(origin)
	_play_sfx(SFX_STAGGER, -1.0, 0.94 + randf() * 0.12)

	if poise_hp <= 0:
		_enter_state(AiState.DEAD)
		if _col_shape != null:
			_col_shape.set_deferred("disabled", true)
		predator_neutralized.emit(predator_id, global_position)
		return "neutralized"

	_enter_state(AiState.STAGGERED)
	if poise_hp == 1:
		# Wounded predator will retreat defensively after staggering!
		return "wounded_stagger"
	return "staggered"


func step_predator(
	delta: float,
	player_pos: Vector2,
	player_is_crouching: bool,
	player_is_running: bool,
	player_speed: float,
	player_in_r05: bool
) -> void:
	_roar_cooldown = maxf(0.0, _roar_cooldown - delta)
	_invuln_timer = maxf(0.0, _invuln_timer - delta)

	if ai_state == AiState.DEAD:
		velocity = velocity.move_toward(Vector2.ZERO, 240.0 * delta)
		_advance_animation(delta)
		queue_redraw()
		return

	var dist_to_player: float = global_position.distance_to(player_pos)
	var dist_from_home: float = global_position.distance_to(home_pos)
	var player_in_sanctuary: bool = (
		not player_in_r05
		or player_pos.distance_to(SAFE_ENTRY_CAIRN_WORLD) < ENTRY_SANCTUARY_RADIUS
	)
	var can_see_player: bool = (
		not player_in_sanctuary
		and _evaluate_vision(player_pos, dist_to_player, player_is_crouching, player_speed)
	)

	# Continuous acoustic hearing when Mara runs or walks nearby without crouching
	if not player_in_sanctuary and player_speed > 18.0:
		var noise_r: float = 170.0 if player_is_running else (24.0 if player_is_crouching else 86.0)
		if dist_to_player <= noise_r:
			notify_sound_stimulus(player_pos, noise_r, false)

	if can_see_player:
		_last_known_pos = player_pos
		var gain: float = 1.45 if dist_to_player < 120.0 else (0.55 if player_is_crouching else 0.95)
		awareness = clampf(awareness + delta * gain, 0.0, 1.0)
	else:
		awareness = maxf(0.0, awareness - delta * 0.22)

	state_timer -= delta

	match ai_state:
		AiState.IDLE:
			velocity = velocity.move_toward(Vector2.ZERO, 220.0 * delta)
			if can_see_player and awareness >= 0.45:
				_face_towards(player_pos)
				_enter_state(AiState.ALERT)
			elif state_timer <= 0.0:
				_enter_state(AiState.PATROL)

		AiState.PATROL:
			if can_see_player and awareness >= 0.42:
				_face_towards(player_pos)
				_enter_state(AiState.ALERT)
			elif patrol_points.is_empty():
				_enter_state(AiState.IDLE)
			else:
				var wp: Vector2 = patrol_points[_patrol_index % patrol_points.size()]
				var to_wp: Vector2 = wp - global_position
				if to_wp.length() <= 14.0:
					_patrol_index = (_patrol_index + 1) % patrol_points.size()
					_enter_state(AiState.IDLE)
				else:
					_move_along(to_wp.normalized(), PATROL_SPEED, delta)

		AiState.SUSPICIOUS:
			var to_clue: Vector2 = _last_known_pos - global_position
			if can_see_player and awareness >= 0.65:
				_face_towards(player_pos)
				_enter_state(AiState.ALERT)
			elif to_clue.length() <= 18.0 or state_timer <= 0.0:
				_enter_state(AiState.SEARCHING)
			else:
				_move_along(to_clue.normalized(), SEARCH_SPEED, delta)

		AiState.ALERT:
			velocity = velocity.move_toward(Vector2.ZERO, 300.0 * delta)
			_face_towards(_last_known_pos)
			if state_timer <= 0.0:
				if _roar_cooldown <= 0.0 and dist_to_player <= vision_range * 1.1:
					_roar_cooldown = 11.0
					_enter_state(AiState.ROAR_WARNING)
				elif can_see_player:
					_enter_state(AiState.STALK if dist_to_player > STALK_TO_CHASE_RANGE else AiState.CHASE)
				else:
					_enter_state(AiState.SEARCHING)

		AiState.ROAR_WARNING:
			velocity = velocity.move_toward(Vector2.ZERO, 320.0 * delta)
			_face_towards(player_pos if can_see_player else _last_known_pos)
			if state_timer <= 0.0:
				if player_in_sanctuary:
					_enter_state(AiState.RETURN_TO_TERRITORY)
				elif can_see_player:
					_enter_state(AiState.STALK if dist_to_player > STALK_TO_CHASE_RANGE else AiState.CHASE)
				else:
					_enter_state(AiState.SEARCHING)

		AiState.STALK:
			if player_in_sanctuary or dist_from_home > territory_radius * 1.15:
				_enter_state(AiState.RETURN_TO_TERRITORY)
			elif not can_see_player:
				_enter_state(AiState.SEARCHING)
			elif dist_to_player <= STALK_TO_CHASE_RANGE or state_timer <= 0.0:
				_enter_state(AiState.CHASE)
			else:
				var dir_s: Vector2 = (player_pos - global_position).normalized()
				_move_along(dir_s, STALK_SPEED, delta)

		AiState.CHASE:
			if player_in_sanctuary or dist_from_home > territory_radius * 1.35:
				_enter_state(AiState.RETURN_TO_TERRITORY)
			elif not can_see_player:
				if global_position.distance_to(_last_known_pos) <= 20.0:
					_enter_state(AiState.SEARCHING)
				else:
					_move_along((_last_known_pos - global_position).normalized(), CHASE_SPEED * 0.9, delta)
			elif dist_to_player <= ATTACK_TRIGGER_RANGE:
				_lunge_dir = (player_pos - global_position).normalized()
				if _lunge_dir.length_squared() < 0.01:
					_lunge_dir = Vector2.LEFT if facing_left else Vector2.RIGHT
				_face_towards(player_pos)
				_enter_state(AiState.ATTACK_WINDUP)
			else:
				_move_along((player_pos - global_position).normalized(), CHASE_SPEED, delta)

		AiState.ATTACK_WINDUP:
			# Fair unmistakable 0.48s coiled-back telegraph window so Mara can sprint/sidestep or counter with [F]!
			velocity = velocity.move_toward(Vector2.ZERO, 360.0 * delta)
			if state_timer > 0.18 and can_see_player:
				_lunge_dir = (player_pos - global_position).normalized()
				_face_towards(player_pos)
			if state_timer <= 0.0:
				_enter_state(AiState.ATTACK_STRIKE)

		AiState.ATTACK_STRIKE:
			# Explosive forward lunge during peak frames 0..2, braking during frames 3..4
			var speed_f: float = LUNGE_SPEED if state_timer > 0.16 else LUNGE_SPEED * 0.28
			velocity = _lunge_dir * speed_f
			if not _strike_hit_applied and _anim_col >= 1 and _anim_col <= 3:
				if not player_in_sanctuary and dist_to_player <= ATTACK_HIT_RANGE:
					_strike_hit_applied = true
					player_struck.emit(predator_id, global_position, _lunge_dir)
			if state_timer <= 0.0:
				_enter_state(AiState.ATTACK_RECOVERY)

		AiState.ATTACK_RECOVERY:
			velocity = velocity.move_toward(Vector2.ZERO, 240.0 * delta)
			if state_timer <= 0.0:
				if player_in_sanctuary or dist_from_home > territory_radius * 1.25:
					_enter_state(AiState.RETURN_TO_TERRITORY)
				elif can_see_player:
					_enter_state(AiState.CHASE if dist_to_player > ATTACK_TRIGGER_RANGE else AiState.STALK)
				else:
					_enter_state(AiState.SEARCHING)

		AiState.SEARCHING:
			var to_last: Vector2 = _last_known_pos - global_position
			if can_see_player and awareness >= 0.55:
				_face_towards(player_pos)
				_enter_state(AiState.CHASE)
			elif to_last.length() > 16.0:
				_move_along(to_last.normalized(), SEARCH_SPEED, delta)
			else:
				velocity = velocity.move_toward(Vector2.ZERO, 220.0 * delta)
				_search_flip_timer -= delta
				if _search_flip_timer <= 0.0:
					_search_flip_timer = 1.1
					facing_left = not facing_left
				if state_timer <= 0.0:
					_enter_state(AiState.RETURN_TO_TERRITORY)

		AiState.RETURN_TO_TERRITORY:
			if can_see_player and dist_from_home <= territory_radius * 0.9 and awareness >= 0.72:
				_face_towards(player_pos)
				_enter_state(AiState.ALERT)
			else:
				var to_home: Vector2 = home_pos - global_position
				if to_home.length() <= 24.0:
					poise_hp = mini(max_poise_hp, poise_hp + 1)
					_enter_state(AiState.PATROL)
				else:
					_move_along(to_home.normalized(), RETURN_SPEED, delta)

		AiState.STAGGERED:
			velocity = velocity.move_toward(Vector2.ZERO, 260.0 * delta)
			if state_timer <= 0.0:
				if poise_hp <= 1:
					_enter_state(AiState.RETREAT)
				elif can_see_player:
					_enter_state(AiState.CHASE)
				else:
					_enter_state(AiState.SEARCHING)

		AiState.RETREAT:
			# Defensive backing disengagement toward home while facing the player!
			var back_dir: Vector2 = (home_pos - global_position).normalized()
			if back_dir.length_squared() < 0.05:
				back_dir = (global_position - player_pos).normalized()
			velocity = velocity.move_toward(back_dir * RETREAT_SPEED, 260.0 * delta)
			_face_towards(player_pos)
			if state_timer <= 0.0 or global_position.distance_to(home_pos) <= 32.0:
				poise_hp = mini(max_poise_hp, poise_hp + 1)
				_enter_state(AiState.IDLE)

	move_and_slide()
	_advance_animation(delta)
	queue_redraw()


func _evaluate_vision(
	player_pos: Vector2,
	dist: float,
	player_is_crouching: bool,
	player_speed: float
) -> bool:
	var eff_range: float = vision_range
	if player_is_crouching:
		eff_range *= 0.54
	elif player_speed > 90.0:
		eff_range *= 1.15
	if dist > eff_range:
		return false

	# Field-of-view check: predators see wide in front, shorter 360-degree proximity sense behind
	var to_p: Vector2 = (player_pos - global_position).normalized()
	var fwd: Vector2 = Vector2.LEFT if facing_left else Vector2.RIGHT
	var facing_dot: float = fwd.dot(to_p)
	if facing_dot < -0.15 and dist > eff_range * 0.44:
		return false

	# True world-solid obstacle raycast occlusion (hiding behind basalt monoliths/boulders works!)
	var space_state: PhysicsDirectSpaceState2D = get_world_2d().direct_space_state
	if space_state != null:
		var query := PhysicsRayQueryParameters2D.create(
			global_position + Vector2(0.0, -10.0),
			player_pos + Vector2(0.0, -10.0),
			1 # Layer 1: world_solid
		)
		query.collide_with_areas = false
		query.collide_with_bodies = true
		var hit: Dictionary = space_state.intersect_ray(query)
		if not hit.is_empty():
			return false
	return true


func _move_along(dir: Vector2, speed: float, delta: float) -> void:
	velocity = velocity.move_toward(dir * speed, 340.0 * delta)
	if absf(dir.x) > 0.08:
		facing_left = dir.x < 0.0


func _face_towards(target_pos: Vector2) -> void:
	var dx: float = target_pos.x - global_position.x
	if absf(dx) > 4.0:
		facing_left = dx < 0.0


func _enter_state(next_state: int) -> void:
	ai_state = next_state
	_anim_col = 0
	_anim_time = 0.0
	match next_state:
		AiState.IDLE:
			state_timer = 1.6 + randf() * 1.4
			_anim_row = ANIM_IDLE
		AiState.PATROL:
			state_timer = 8.0
			_anim_row = ANIM_WALK
		AiState.SUSPICIOUS:
			state_timer = 4.2
			_anim_row = ANIM_STALK
		AiState.ALERT:
			state_timer = 0.52
			_anim_row = ANIM_ALERT
			_play_sfx(SFX_ALERT, -2.0, 0.95 + randf() * 0.1)
		AiState.ROAR_WARNING:
			state_timer = 0.85
			_anim_row = ANIM_ROAR
			_play_sfx(SFX_ROAR, 0.0, 0.92 + randf() * 0.14)
		AiState.STALK:
			state_timer = 2.6
			_anim_row = ANIM_STALK
		AiState.CHASE:
			state_timer = 7.0
			_anim_row = ANIM_CHARGE
		AiState.ATTACK_WINDUP:
			state_timer = 0.48
			_strike_hit_applied = false
			_anim_row = ANIM_WINDUP
			_play_sfx(SFX_ALERT, -3.5, 1.18)
		AiState.ATTACK_STRIKE:
			state_timer = 0.38
			_anim_row = ANIM_STRIKE
			_play_sfx(SFX_ATTACK, 0.5, 0.96 + randf() * 0.1)
		AiState.ATTACK_RECOVERY:
			state_timer = 0.62
			_anim_row = ANIM_RECOVERY
		AiState.SEARCHING:
			state_timer = 3.8
			_search_flip_timer = 1.0
			_anim_row = ANIM_STALK
		AiState.RETURN_TO_TERRITORY:
			state_timer = 10.0
			_anim_row = ANIM_WALK
		AiState.STAGGERED:
			state_timer = 0.52
			_anim_row = ANIM_STAGGER
		AiState.RETREAT:
			state_timer = 2.2
			_anim_row = ANIM_RETREAT
		AiState.DEAD:
			state_timer = 999.0
			_anim_row = ANIM_DEATH

	_apply_sprite_frame()
	state_changed.emit(predator_id, get_state_label())


func _advance_animation(delta: float) -> void:
	var fcount: int = ANIM_FRAME_COUNTS[_anim_row]
	var fps: float = ANIM_FPS[_anim_row]
	var loops: bool = ANIM_LOOPS[_anim_row] == 1

	# In SEARCHING when standing still, breathe in IDLE row cleanly rather than walking in place!
	if ai_state == AiState.SEARCHING and velocity.length() < 8.0:
		if _anim_row != ANIM_IDLE:
			_anim_row = ANIM_IDLE
			_anim_col = 0
			_anim_time = 0.0
			fcount = ANIM_FRAME_COUNTS[ANIM_IDLE]
			fps = ANIM_FPS[ANIM_IDLE]
			loops = true
	elif ai_state == AiState.SEARCHING and velocity.length() >= 8.0:
		if _anim_row != ANIM_STALK:
			_anim_row = ANIM_STALK
			_anim_col = 0
			_anim_time = 0.0
			fcount = ANIM_FRAME_COUNTS[ANIM_STALK]
			fps = ANIM_FPS[ANIM_STALK]
			loops = true

	_anim_time += delta * fps
	if loops:
		_anim_col = posmod(int(floor(_anim_time)), fcount)
	else:
		_anim_col = mini(fcount - 1, int(floor(_anim_time)))
	_apply_sprite_frame()


func _apply_sprite_frame() -> void:
	if _sprite == null:
		return
	# Atlas frames face LEFT naturally; flip_h = true turns the predator cleanly RIGHT!
	_sprite.flip_h = not facing_left
	_sprite.frame_coords = Vector2i(_anim_col, _anim_row)


func _play_sfx(stream: AudioStream, vol_db: float, pitch: float) -> void:
	if _sfx_player == null or stream == null:
		return
	_sfx_player.stream = stream
	_sfx_player.volume_db = vol_db
	_sfx_player.pitch_scale = pitch
	_sfx_player.play()


func _draw() -> void:
	# Grounded volcanic basalt contact shadow (never floats!)
	var sh_rx: float = 34.0 if ai_state != AiState.DEAD else 38.0
	var sh_ry: float = 10.5
	var pts: PackedVector2Array = PackedVector2Array()
	for i: int in range(18):
		var a: float = (float(i) / 18.0) * TAU
		pts.append(Vector2(cos(a) * sh_rx, sin(a) * sh_ry))
	draw_colored_polygon(pts, Color(0.11, 0.06, 0.14, 0.34))

	if ai_state == AiState.DEAD:
		return

	# Unmistakable telegraphed lunge danger marker on basalt floor during ATTACK_WINDUP!
	if ai_state == AiState.ATTACK_WINDUP:
		var pulse: float = 0.45 + 0.35 * sin(Time.get_ticks_msec() * 0.025)
		var tip: Vector2 = _lunge_dir * ATTACK_HIT_RANGE
		var perp: Vector2 = Vector2(-_lunge_dir.y, _lunge_dir.x) * 16.0
		var cone: PackedVector2Array = PackedVector2Array([Vector2.ZERO, tip + perp, tip - perp])
		draw_colored_polygon(cone, Color(0.96, 0.36, 0.16, 0.24 * pulse))
		draw_line(Vector2.ZERO, tip, Color(1.0, 0.82, 0.32, 0.72 * pulse), 1.6)

	# Restrained diegetic threat indicator right above cranial horns (only when suspicious/alert/roaring!)
	var cue_y: float = -74.0
	if ai_state == AiState.SUSPICIOUS or ai_state == AiState.SEARCHING:
		draw_circle(Vector2(0.0, cue_y), 3.0, Color(0.95, 0.78, 0.28, 0.88))
		draw_circle(Vector2(0.0, cue_y + 6.0), 1.4, Color(0.95, 0.78, 0.28, 0.88))
	elif ai_state == AiState.ALERT or ai_state == AiState.ROAR_WARNING or ai_state == AiState.ATTACK_WINDUP:
		draw_line(Vector2(0.0, cue_y - 4.0), Vector2(0.0, cue_y + 3.0), Color(1.0, 0.30, 0.18, 0.95), 2.5)
		draw_circle(Vector2(0.0, cue_y + 7.0), 1.6, Color(1.0, 0.86, 0.36, 0.95))
