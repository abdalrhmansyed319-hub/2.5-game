shader_type canvas_item;

// VERDANT SIGNAL V15.2 — R05 Wind-Grain Grass & Snap-Burr Thistle Sway
// Lightweight single-pass vertex displacement anchored cleanly at the sprite base.

uniform float wind_strength : hint_range(0.0, 6.0) = 1.9;
uniform float wind_speed : hint_range(0.2, 8.0) = 2.8;
uniform float phase_offset = 0.0;

void vertex() {
	float height_factor = clamp(1.0 - UV.y, 0.0, 1.0);
	float gust = sin(TIME * wind_speed + phase_offset + VERTEX.x * 0.08);
	float secondary = sin(TIME * wind_speed * 1.93 + phase_offset * 1.7) * 0.32;
	VERTEX.x += (gust + secondary + 0.35) * wind_strength * height_factor * height_factor;
}
