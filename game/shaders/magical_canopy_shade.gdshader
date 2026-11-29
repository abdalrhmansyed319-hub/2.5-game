shader_type canvas_item;
render_mode blend_mul;
// VERDANT SIGNAL V13.0 — Hardware-Aware Cool-Shadow / Warm-Sun World Canopy Shader
// Target: Godot 4.7.2 GL Compatibility / Intel HD Graphics 3000 (640x360 native viewport)
// Cost: 1-2 texture fetches, zero screen-texture copies, zero loops, zero branching bloat.

uniform sampler2D dapple_tex : filter_linear, repeat_enable;
uniform vec2 world_size = vec2(1152.0, 720.0);
uniform vec3 shadow_tint = vec3(0.49, 0.68, 0.82);
uniform vec3 sun_mul_tint = vec3(1.04, 1.00, 0.90);
uniform float dapple_contrast = 0.52;
uniform int quality_tier = 1; // 0 = Low, 1 = Medium, 2 = High

void fragment() {
	vec4 lm = texture(TEXTURE, UV);
	float lm_sun = lm.r;
	float lm_coast = lm.b;

	float sun_factor = lm_sun;
	if (quality_tier >= 1) {
		vec2 world_px = UV * world_size;
		vec2 drift1 = vec2(sin(TIME * 0.42) * 0.018, cos(TIME * 0.31) * 0.014);
		vec3 dap1 = texture(dapple_tex, world_px / 256.0 + drift1).rgb;
		float dapple_sig = dap1.r * 0.68 + dap1.g * 0.32 - 0.5;
		if (quality_tier >= 2) {
			vec2 drift2 = vec2(-sin(TIME * 0.27) * 0.022, cos(TIME * 0.23) * 0.016);
			float dap2 = texture(dapple_tex, world_px / 320.0 + drift2).r;
			dapple_sig = dapple_sig * 0.72 + (dap2 - 0.5) * 0.28;
		}
		float canopy_edge = 0.32 + 0.68 * smoothstep(0.05, 0.38, lm_sun) * (1.0 - smoothstep(0.78, 0.99, lm_sun));
		sun_factor = clamp(lm_sun + dapple_sig * dapple_contrast * canopy_edge * (1.0 - lm_coast * 0.68), 0.0, 1.0);
	}

	vec3 mul_col = mix(shadow_tint, sun_mul_tint, sun_factor);
	// Soft foreground bottom grounding in Medium/High without crushing shadow detail
	if (quality_tier >= 1) {
		float fg = pow(smoothstep(0.66, 1.0, SCREEN_UV.y), 1.8) * 0.07;
		mul_col *= vec3(1.0 - fg * 0.9, 1.0 - fg * 0.65, 1.0 - fg * 0.4);
	}
	COLOR = vec4(mul_col, 1.0);
}
