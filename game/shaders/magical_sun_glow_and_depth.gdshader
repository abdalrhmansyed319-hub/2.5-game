shader_type canvas_item;
render_mode blend_add;
// VERDANT SIGNAL V13.0 — Golden Sunlit Highlight Lift & Subtle Atmospheric Depth Shader
// Target: Godot 4.7.2 GL Compatibility / Intel HD Graphics 3000 (640x360 native viewport)
// Adds warm golden sunlight ONLY inside sunlit areas + delicate upper-air depth separation
// with ordered 4x4 dithering to prevent 8-bit color banding and preserve razor-sharp pixel art.

uniform sampler2D dapple_tex : filter_linear, repeat_enable;
uniform vec2 world_size = vec2(1152.0, 720.0);
uniform vec3 sun_warm_lift = vec3(0.27, 0.195, 0.048);
uniform vec3 depth_haze_color = vec3(0.98, 0.91, 0.66);
uniform float depth_haze_strength = 0.082;
uniform float dapple_contrast = 0.52;
uniform int quality_tier = 1; // 0 = Low, 1 = Medium, 2 = High

float bayer4x4(vec2 px) {
	vec2 p = mod(floor(px), 4.0);
	int idx = int(p.y) * 4 + int(p.x);
	float v = 0.0;
	if (idx == 0) v = 0.0;
	else if (idx == 1) v = 8.0;
	else if (idx == 2) v = 2.0;
	else if (idx == 3) v = 10.0;
	else if (idx == 4) v = 12.0;
	else if (idx == 5) v = 4.0;
	else if (idx == 6) v = 14.0;
	else if (idx == 7) v = 6.0;
	else if (idx == 8) v = 3.0;
	else if (idx == 9) v = 11.0;
	else if (idx == 10) v = 1.0;
	else if (idx == 11) v = 9.0;
	else if (idx == 12) v = 15.0;
	else if (idx == 13) v = 7.0;
	else if (idx == 14) v = 13.0;
	else v = 5.0;
	return (v / 16.0 - 0.5) / 255.0;
}

void fragment() {
	vec4 lm = texture(TEXTURE, UV);
	float lm_sun = lm.r;
	float lm_warm = lm.g;
	float lm_coast = lm.b;

	float sun_factor = lm_sun;
	float shimmer = 0.0;
	if (quality_tier >= 1) {
		vec2 world_px = UV * world_size;
		vec2 drift1 = vec2(sin(TIME * 0.42) * 0.018, cos(TIME * 0.31) * 0.014);
		vec3 dap1 = texture(dapple_tex, world_px / 256.0 + drift1).rgb;
		float dapple_sig = dap1.r * 0.68 + dap1.g * 0.32 - 0.5;
		if (quality_tier >= 2) {
			vec2 drift2 = vec2(-sin(TIME * 0.27) * 0.022, cos(TIME * 0.23) * 0.016);
			float dap2 = texture(dapple_tex, world_px / 320.0 + drift2).r;
			dapple_sig = dapple_sig * 0.72 + (dap2 - 0.5) * 0.28;
			shimmer = dap1.b * 0.055 * (1.0 - lm_coast * 0.75);
		}
		float canopy_edge = 0.32 + 0.68 * smoothstep(0.05, 0.38, lm_sun) * (1.0 - smoothstep(0.78, 0.99, lm_sun));
		sun_factor = clamp(lm_sun + dapple_sig * dapple_contrast * canopy_edge * (1.0 - lm_coast * 0.68), 0.0, 1.0);
	}

	float golden_mask = pow(smoothstep(0.32, 0.96, sun_factor), 1.45) * (0.45 + 0.55 * lm_warm);
	float coastal_tame = 1.0 - lm_coast * 0.36;
	float lift_gain = (golden_mask + shimmer * sun_factor) * coastal_tame * (quality_tier == 0 ? 0.72 : 1.0);

	float top_depth = pow(max(0.0, 1.0 - SCREEN_UV.y * 1.45), 1.65);
	float haze_gain = top_depth * depth_haze_strength * (quality_tier == 0 ? 0.45 : 1.0);

	vec3 add_col = sun_warm_lift * lift_gain + depth_haze_color * haze_gain + vec3(bayer4x4(FRAGCOORD.xy));
	COLOR = vec4(max(add_col, vec3(0.0)), 1.0);
}
