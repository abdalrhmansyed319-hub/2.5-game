extends SceneTree
## Repeated production-world create/free and audio-player ownership check.
## Headless lifetime probe; does not measure audible playback or real GPU/audio drivers.
var failures: int = 0

func _initialize() -> void:
	call_deferred("_run")

func check(value: bool, message: String) -> void:
	if not value:
		failures += 1
		push_error("[V161 AUDIO LIFECYCLE] " + message)

func collect_players(node: Node, output: Array[Node]) -> void:
	if node is AudioStreamPlayer or node is AudioStreamPlayer2D or node is AudioStreamPlayer3D:
		output.append(node)
	for child: Node in node.get_children():
		collect_players(child, output)

func _run() -> void:
	var packed := load("res://world/rimlands_prototype.tscn") as PackedScene
	if packed == null:
		push_error("[V161 AUDIO LIFECYCLE] Missing production world")
		quit(1)
		return
	await create_timer(0.2).timeout
	var baseline_nodes: int = int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))
	var baseline_objects: int = int(Performance.get_monitor(Performance.OBJECT_COUNT))
	print("[V161 AUDIO LIFECYCLE] baseline nodes=%d objects=%d static_bytes=%.0f" % [baseline_nodes, baseline_objects, Performance.get_monitor(Performance.MEMORY_STATIC)])
	var director := root.get_node_or_null("AudioDirector")
	if director == null:
		push_error("[V161 AUDIO LIFECYCLE] Missing AudioDirector autoload")
		quit(1)
		return
	for iteration: int in range(4):
		var world: Node = packed.instantiate()
		root.add_child(world)
		await create_timer(0.2).timeout
		var players: Array[Node] = []
		collect_players(world, players)
		var refs: Array[WeakRef] = []
		var playing: int = 0
		for player: Node in players:
			refs.append(weakref(player))
			if bool(player.get("playing")):
				playing += 1
		check(players.size() >= 5 and playing >= 5, "production audio fixture did not start expected world ambience")
		for name: String in ["CoastalAmbiencePlayer", "ForestAmbiencePlayer"]:
			var global_player: Node = director.get_node_or_null(name)
			check(global_player != null and bool(global_player.get("playing")), name + " did not start for world")
		director.call("play_footstep", "grass", false, false)
		var footstep: Node = director.get_node_or_null("FootstepFoleyPlayer")
		check(footstep != null and bool(footstep.get("playing")), "footstep fixture did not play")
		var world_ref: WeakRef = weakref(world)
		players.clear()
		world.queue_free()
		world = null
		await process_frame
		await create_timer(0.5).timeout
		check(world_ref.get_ref() == null, "world root retained after free")
		for reference: WeakRef in refs:
			check(reference.get_ref() == null, "world audio player node retained after free")
		for name: String in ["CoastalAmbiencePlayer", "ForestAmbiencePlayer", "LandmarkResonancePlayer", "FootstepFoleyPlayer", "AcousticLensChimePlayer", "FieldFeedbackPlayer", "WildlifeVoicePlayer", "InsightHarmonicPlayer"]:
			var global_player: Node = director.get_node_or_null(name)
			check(global_player != null and not bool(global_player.get("playing")), name + " kept playing after world exit")
		var nodes: int = int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))
		var objects: int = int(Performance.get_monitor(Performance.OBJECT_COUNT))
		check(nodes == baseline_nodes, "node count did not return to baseline")
		print("[V161 AUDIO LIFECYCLE] cycle=%d players=%d playing=%d nodes=%d objects=%d static_bytes=%.0f failures=%d" % [iteration + 1, refs.size(), playing, nodes, objects, Performance.get_monitor(Performance.MEMORY_STATIC), failures])
	# AudioDirector is an autoload and intentionally outlives world scenes.
	# Print instance IDs so verbose shutdown diagnostics can be correlated.
	if director != null:
		var globals: Array[Node] = []
		collect_players(director, globals)
		for node: Node in globals:
			if node is AudioStreamPlayer:
				var p: AudioStreamPlayer = node as AudioStreamPlayer
				if p.playing:
					print("[V161 AUDIO LIFECYCLE] autoload=%s stream_id=%d playback_id=%d" % [p.name, p.stream.get_instance_id(), p.get_stream_playback().get_instance_id()])
					if "--v161-test-stop-autoload" in OS.get_cmdline_user_args():
						p.stop()
		if "--v161-test-stop-autoload" in OS.get_cmdline_user_args():
			await create_timer(0.5).timeout
	print("[V161 AUDIO LIFECYCLE] failures=%d" % failures)
	quit(0 if failures == 0 else 1)
