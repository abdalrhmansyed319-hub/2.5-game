shader_type canvas_item;
render_mode blend_mix, unshaded;

// VERDANT SIGNAL V15.0 — R05 Basalt Steppe Travelling Highland Cloud Shadow Shader
// Ultra-lean GL Compatibility / Intel HD 3000 safe:
//   - Zero screen-reading texture samplers
//   - 1 single texture fetch per pixel on 1 overlay quad
//   - Disabled cleanly on Low Quality Preset or unsupported-shader fallback

uniform sampler2D cloud_mask : repeat_enable, filter_linear;
uniform vec2 wind_velocity = vec2(0.011, 0.005);
uniform vec2 uv_scale = vec2(0.85, 0.85);
uniform float shadow_opacity : hint_range(0.0, 0.55) = 0.24;
uniform vec3 shadow_tint = vec3(0.16, 0.13, 0.26); // Cool plum-indigo highland shadow
uniform float horizon_fade_v = 0.14; // Keeps northern R06 alpine skyline luminous and un-darkened

void fragment() {
	vec2 drift_uv = UV * uv_scale - wind_velocity * TIME;
	float mask_val = texture(cloud_mask, drift_uv).r;
	float skyline_guard = smoothstep(horizon_fade_v - 0.03, horizon_fade_v + 0.05, UV.y);
	float alpha = mask_val * shadow_opacity * skyline_guard;
	COLOR = vec4(shadow_tint, alpha);
}
