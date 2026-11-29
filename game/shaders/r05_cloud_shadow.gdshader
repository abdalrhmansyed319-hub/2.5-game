shader_type canvas_item;
render_mode blend_mul;

// VERDANT SIGNAL V15.2 — R05 Basalt Steppe Katabatic Cloud Shadow Band
// Single-pass multiplicative overlay (GL Compatibility / Intel HD 3000 friendly,
// zero framebuffer copy reads, zero multi-pass blur).

uniform vec2 drift_velocity = vec2(-0.018, 0.006);
uniform float shadow_opacity : hint_range(0.0, 0.55) = 0.24;
uniform vec3 shadow_tint = vec3(0.56, 0.62, 0.74);

void fragment() {
	vec2 uv_a = fract(UV * vec2(2.0, 1.5) + TIME * drift_velocity);
	vec2 uv_b = fract(UV * vec2(1.2, 0.9) + TIME * drift_velocity * 0.62 + vec2(0.37, 0.21));
	float mask_a = texture(TEXTURE, uv_a).r;
	float mask_b = texture(TEXTURE, uv_b).r;
	float shade = clamp((mask_a * 0.65 + mask_b * 0.35) * shadow_opacity, 0.0, 0.55);
	vec3 col = mix(vec3(1.0), shadow_tint, shade);
	COLOR = vec4(col, 1.0);
}
