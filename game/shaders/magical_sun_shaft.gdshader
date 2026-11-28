shader_type canvas_item;
render_mode blend_add;
// VERDANT SIGNAL V13.0 — Organic Multi-Filament Volumetric Sun Shaft Shader
// Target: Godot 4.7.2 GL Compatibility / Intel HD Graphics 3000
// Localized world-anchored additive sun rays with gentle canopy breathing & subtle filament shimmer.

uniform float shaft_alpha = 0.34;
uniform float phase_offset = 0.0;
uniform float breathe_speed = 0.68;
uniform int quality_tier = 1; // 0 = Low (static), 1 = Medium (breathing), 2 = High (breathing + filament shimmer)
uniform vec3 shaft_tint = vec3(1.0, 0.96, 0.84);

void fragment() {
	vec4 tex = texture(TEXTURE, UV);
	float mod_gain = 1.0;
	if (quality_tier >= 1) {
		mod_gain = 0.90 + 0.10 * sin(TIME * breathe_speed + phase_offset);
	}
	if (quality_tier >= 2) {
		float fil = 0.94 + 0.06 * sin(UV.x * 20.0 - UV.y * 6.0 + TIME * 0.85 + phase_offset * 1.7);
		mod_gain *= fil;
	}
	float a = tex.a * shaft_alpha * mod_gain;
	COLOR = vec4(tex.rgb * shaft_tint * a, 1.0);
}
