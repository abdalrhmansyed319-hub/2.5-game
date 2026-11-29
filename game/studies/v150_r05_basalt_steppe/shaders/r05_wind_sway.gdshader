shader_type canvas_item;
render_mode unshaded;

// VERDANT SIGNAL V15.0 — Subtle Katabatic Wind Micro-Lean Shader (Optional Medium Tier)
// Single sin() vertex offset anchored cleanly at sprite base (UV.y = 1.0 -> zero sway).
// Zero extra texture fetches; cleanly bypassed on Low Quality Preset.

uniform float wind_strength : hint_range(0.0, 4.0) = 1.4;
uniform float wind_speed : hint_range(0.0, 6.0) = 2.4;
uniform float phase_offset = 0.0;

void vertex() {
	float flex = clamp(1.0 - UV.y, 0.0, 1.0);
	float gust = sin(TIME * wind_speed + phase_offset) * 0.65 + sin(TIME * (wind_speed * 1.9) + phase_offset * 1.7) * 0.35;
	VERTEX.x += (0.55 + gust * 0.45) * wind_strength * flex * flex;
}
